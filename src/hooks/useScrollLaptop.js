import { createRef, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { DECK_RATIO } from "../components/LaptopArt";

/**
 * Drives the scroll-linked laptop on the homepage (see ScrollLaptop).
 *
 * The page content lives inside the laptop's screen. While the visitor scrolls through
 * the intro the laptop is pinned and its pose follows the scroll position: closed and turned
 * away behind the hero copy; still closed, swung round to face the camera as the copy
 * clears; unfolding until it stands open; then brought up flat to the camera at its natural
 * size, its screen framing the page column with the rim and a strip
 * of keyboard still in view. The laptop then stays put and further scrolling moves the
 * page up the screen, one pixel per pixel scrolled.
 */

// Only where it can be driven by a wheel or trackpad and motion is welcome; phones,
// tablets and reduced-motion visitors get the plain page.
const ENABLE_QUERY =
	"(min-width: 900px) and (min-height: 600px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

// Screen size once the intro has played: as tall as fits with the rim above and a strip of
// keyboard below, and as wide as a laptop screen of that height, unless that would run
// into the round buttons at the window's right edge.
const SCREEN_ASPECT = 1.66; // width / height of the screen
const PAGE_COLUMN_W = 1160; // but never narrower than the page column (.container is 1200px less padding)
const MAX_ASPECT = 2; // a short window: wider than this no longer reads as a laptop
const SIDE_CLEARANCE = 90; // px either side of the screen; keeps the rim clear of the round buttons
const TOP_GAP = 18; // px between the window top and the lid
const KEYBOARD_PEEK = 44; // px of the base left in view under the lid
const MIN_ASPECT = 1.25; // narrower than this no longer reads as a laptop

// How the intro ends: "computer" keeps the laptop in view with the page scrolling on its
// screen; "full" brings the screen up to fill the window, the laptop's body out of sight.
export const VIEWS = ["computer", "full"];
const VIEW_KEY = "laptop-view";
const savedView = () => {
	const view = localStorage.getItem(VIEW_KEY);
	return VIEWS.includes(view) ? view : VIEWS[0];
};

const SMOOTHING_MS = 90; // time constant of the easing that trails the scroll position
const SNAP_PAST_END = 120; // px scrolled past the intro before the rest of the zoom is skipped

// Portions of the intro (0-1 of its scroll length) over which each change plays out.
const PHASE = {
	heroOut: [0, 0.16], // hero copy fades and lifts away
	heroOrbs: [0, 0.1], // the hero's blurred orbs go first: they are the costliest thing on screen
	heroVeil: [0.02, 0.22], // the veil dimming the laptop clears
	focus: [0.03, 0.3], // the closed laptop swings round to face the camera, centred
	unfold: [0.3, 0.62], // lid opens, and the camera settles on the open laptop
	wallpaper: [0.5, 0.68], // wallpaper dissolves into the page
	zoom: [0.66, 1], // laptop comes up flat to the camera at its natural size
	parallax: [0.55, 0.92], // pointer tilt fades out
	notch: [0.8, 0.95], // camera notch clears so it never covers the page
	backdrop: [0.9, 1], // full view only: the screen's backdrop clears to the window's background
};

const PAGE_CLICKABLE_FROM = 0.55; // before this the page is still under the lid or the wallpaper

// Camera pitch (rx) and yaw (ry) in degrees; lid 0 is upright, -90 is shut. hingeY is a
// fraction of the window's height, scale a multiple of the open pose's.
const CLOSED_LID = -90;
const HERO_POSE = { rx: -30, ry: -28, hingeY: 0.42, scale: 0.92 };
const FOCUS_POSE = { rx: -34, ry: 0, scale: 1 }; // centred in the window (see measure)
const OPEN_POSE = { rx: -16, ry: 0, lid: 14 };

const POINTER_YAW = 5;
const POINTER_PITCH = 3;

const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = ([from, to], v) => {
	const t = clamp((v - from) / (to - from));
	return t * t * (3 - 2 * t);
};

const sameAnchors = (a, b) =>
	a.length === b.length && a.every((x, i) => x.name === b[i].name && x.top === b[i].top && x.height === b[i].height);

// Coloured light and the contact shadow under the base. Both are soft, so they are painted
// once into a small canvas and stretched; as CSS they would be several megapixels of layer.
// The canvas overhangs the base (see .device-floor); the base sits at 20-80% x, 11-78% y.
const paintFloor = (canvas) => {
	const ctx = canvas.getContext("2d");
	const { width: w, height: h } = canvas;
	ctx.clearRect(0, 0, w, h);

	const glow = (cx, cy, rx, ry, rgb, alpha) => {
		ctx.save();
		ctx.translate(cx * w, cy * h);
		ctx.scale(rx * w, ry * h);
		const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
		gradient.addColorStop(0, `rgba(${rgb}, ${alpha})`);
		gradient.addColorStop(0.55, `rgba(${rgb}, ${alpha * 0.3})`);
		gradient.addColorStop(1, `rgba(${rgb}, 0)`);
		ctx.fillStyle = gradient;
		ctx.beginPath();
		ctx.arc(0, 0, 1, 0, Math.PI * 2);
		ctx.fill();
		ctx.restore();
	};
	// soft ambient light on the desk, and the screen's glow spilling out in front of the base
	glow(0.5, 0.5, 0.42, 0.5, "148, 163, 184", 0.14);
	glow(0.5, 0.84, 0.3, 0.2, "196, 181, 253", 0.22);

	// only the blurred shadow of this rectangle lands on the canvas; the rectangle is drawn off it
	const x = 0.2 * w;
	const y = 0.11 * h;
	ctx.shadowColor = "rgba(0, 0, 0, 0.75)";
	ctx.shadowBlur = 0.025 * w;
	ctx.shadowOffsetX = 2 * w;
	ctx.fillStyle = "#000";
	ctx.beginPath();
	if (ctx.roundRect) ctx.roundRect(x - 2 * w, y, 0.6 * w, 0.68 * h, 0.02 * w);
	else ctx.rect(x - 2 * w, y, 0.6 * w, 0.68 * h);
	ctx.fill();
};

const useScrollLaptop = () => {
	const refs = useMemo(
		() => ({
			intro: createRef(),
			pin: createRef(),
			stage: createRef(),
			model: createRef(),
			lid: createRef(),
			display: createRef(),
			content: createRef(),
			spacer: createRef(),
			floor: createRef(),
			deckLight: createRef(),
			backdrop: createRef(),
			wallpaper: createRef(),
			notch: createRef(),
			track: createRef(),
			lidBack: createRef(),
		}),
		[]
	);
	const [enabled, setEnabled] = useState(() => window.matchMedia(ENABLE_QUERY).matches);
	const [anchors, setAnchors] = useState([]);
	const [view, setView] = useState(savedView);
	const viewRef = useRef(view);
	const relayoutRef = useRef(null); // set while the laptop is running: re-poses it for a new view

	useEffect(() => {
		localStorage.setItem(VIEW_KEY, view);
		if (viewRef.current === view) return;
		viewRef.current = view;
		relayoutRef.current?.();
	}, [view]);

	const toggleView = useCallback(() => setView((v) => (v === "computer" ? "full" : "computer")), []);

	useEffect(() => {
		const query = window.matchMedia(ENABLE_QUERY);
		const update = () => setEnabled(query.matches);
		query.addEventListener("change", update);
		return () => query.removeEventListener("change", update);
	}, []);

	useLayoutEffect(() => {
		if (!enabled) return undefined;

		const el = Object.fromEntries(Object.entries(refs).map(([name, ref]) => [name, ref.current]));

		// The hero's pieces are faded by writing to each one. Driving them through a custom
		// property on the section would restyle every element inside it on every frame.
		const withOpacity = (nodes) => [...nodes].map((node) => ({ node, base: parseFloat(getComputedStyle(node).opacity) || 1 }));
		const hero = {
			copy: el.pin.querySelector(".hero-fade"),
			chrome: withOpacity(el.pin.querySelectorAll(".hero-marquee, .hero-scroll-hint")),
			veil: withOpacity(el.pin.querySelectorAll(".hero-overlay, .hero-grid")),
			orbs: withOpacity(el.pin.querySelectorAll(".hero-orb")),
		};

		// every inline style goes through here: skipped when unchanged, undone on cleanup
		const written = new Map();
		const write = (node, prop, value) => {
			if (!node) return;
			let props = written.get(node);
			if (!props) written.set(node, (props = {}));
			if (props[prop] === value) return;
			props[prop] = value;
			node.style.setProperty(prop, value);
		};

		let geo = null;
		let current = 0;
		let target = 0;
		let frame = 0;
		let lastTime = 0;
		let done = false;
		const pointer = { x: 0, y: 0, sx: 0, sy: 0 };

		const measure = () => {
			const stageWidth = el.stage.clientWidth;
			const viewport = window.innerHeight;

			const full = viewRef.current === "full";
			let width;
			let height;
			if (full) {
				// the screen is the window; a very wide window gets a screen running on below the fold
				// rather than one wider than a laptop's
				width = stageWidth;
				height = Math.max(viewport, width / MAX_ASPECT);
			} else {
				// the laptop's size once the intro has played (see SCREEN_ASPECT); the bezel and the chin
				// under the screen scale with the width (1.1 and 2.4 units below), so together they
				// take 0.035 of it from the height available
				height = (viewport - TOP_GAP - KEYBOARD_PEEK) / (1 + 0.035 * SCREEN_ASPECT);
				width = Math.max(height * SCREEN_ASPECT, Math.min(PAGE_COLUMN_W, height * MAX_ASPECT));
				width = Math.min(width, stageWidth - 2 * SIDE_CLEARANCE);
				height = Math.min(height, width / MIN_ASPECT); // a narrow window shows more of the keyboard instead
			}
			width = Math.round(width);
			height = Math.round(height);

			const unit = width / 100;
			const g = { width, viewport, height, bezel: unit * 1.1, chin: unit * 2.4, lidDepth: unit * 0.9, baseDepth: unit * 1.5 };
			g.lidWidth = width + 2 * g.bezel;
			g.lidHeight = g.bezel + height + g.chin;
			g.hinge = height + g.chin;
			g.deck = g.lidWidth / DECK_RATIO;
			g.full = full;
			g.top = full ? 0 : Math.round(TOP_GAP + g.bezel); // where the screen's top edge ends up
			g.visible = Math.min(height, viewport - g.top); // how much of the screen is in the window then
			g.length = el.spacer.offsetHeight;
			g.range = Math.max(0, el.content.offsetHeight - g.visible); // how far the page scrolls on the screen

			// open pose: the whole laptop fits the window, centred, at much the size it had when the
			// screen was as wide as the window
			const reach = g.lidHeight + g.deck * Math.sin((-OPEN_POSE.rx * Math.PI) / 180) * 1.25 + g.baseDepth;
			g.openScale = Math.min((0.52 * stageWidth) / width, (viewport * 0.8) / reach);
			g.openHingeY = (viewport - reach * g.openScale) / 2 + g.lidHeight * g.openScale;

			// focus pose: the closed laptop, a slab seen from above, centred in the window
			const slab = g.deck * Math.sin((-FOCUS_POSE.rx * Math.PI) / 180) * 1.2;
			g.focusScale = g.openScale * FOCUS_POSE.scale;
			g.focusHingeY = (viewport - slab * g.focusScale) / 2;

			const vars = {
				"--device-unit": unit,
				"--device-screen-w": width,
				"--device-screen-h": height,
				"--device-bezel": g.bezel,
				"--device-chin": g.chin,
				"--device-lid-depth": g.lidDepth,
				"--device-base-depth": g.baseDepth,
				"--device-lid-w": g.lidWidth,
				"--device-lid-h": g.lidHeight,
				"--device-hinge": g.hinge,
				"--device-deck": g.deck,
				"--device-perspective": stageWidth * 1.6,
				"--device-eye": viewport * 0.46,
			};
			for (const [name, value] of Object.entries(vars)) write(el.stage, name, `${value.toFixed(2)}px`);
			geo = g;

			// the page scrolls on the screen while the pin holds the laptop in place; this track gives
			// that scrolling its length
			write(el.track, "height", `${g.range}px`);

			// scroll targets: where each section sits at the top of the screen
			const next = [{ name: "home", top: 0, height: g.length }];
			for (const section of el.content.children) {
				if (section.id) next.push({ name: section.id, top: g.length + section.offsetTop, height: section.offsetHeight });
			}
			setAnchors((prev) => (sameAnchors(prev, next) ? prev : next));
		};

		const fade = (node, opacity) => {
			write(node, "opacity", opacity.toFixed(3));
			write(node, "visibility", opacity > 0.001 ? "visible" : "hidden");
		};

		const apply = (p) => {
			const g = geo;
			const focus = ease(PHASE.focus, p);
			const unfold = ease(PHASE.unfold, p);
			const zoom = ease(PHASE.zoom, p);

			// hero pose -> focus pose (both closed) -> open pose -> flat to the camera at natural
			// size, screen top at g.top
			let scale = lerp(lerp(g.openScale * HERO_POSE.scale, g.focusScale, focus), g.openScale, unfold);
			let hingeY = lerp(lerp(g.viewport * HERO_POSE.hingeY, g.focusHingeY, focus), g.openHingeY, unfold);
			let rx = lerp(lerp(HERO_POSE.rx, FOCUS_POSE.rx, focus), OPEN_POSE.rx, unfold);
			let ry = lerp(lerp(HERO_POSE.ry, FOCUS_POSE.ry, focus), OPEN_POSE.ry, unfold);
			let lid = lerp(CLOSED_LID, OPEN_POSE.lid, unfold);
			scale = Math.exp(lerp(Math.log(scale), 0, zoom)); // geometric, so the push-in keeps a steady pace
			hingeY = lerp(hingeY, g.hinge + g.top, zoom);
			rx = lerp(rx, 0, zoom);
			ry = lerp(ry, 0, zoom);
			lid = lerp(lid, 0, zoom);

			const tilt = 1 - ease(PHASE.parallax, p);
			ry += pointer.sx * POINTER_YAW * tilt;
			rx -= pointer.sy * POINTER_PITCH * tilt;

			const s = scale.toFixed(5);
			write(
				el.model,
				"transform",
				`translate3d(0px, ${(hingeY - g.hinge).toFixed(2)}px, 0px) scale3d(${s}, ${s}, ${s}) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg)`
			);
			write(el.lid, "transform", `rotateX(${lid.toFixed(3)}deg)`);
			// the lid's outer face only matters until the lid stands up
			write(el.lidBack, "visibility", lid < 0 ? "visible" : "hidden");

			const heroOut = ease(PHASE.heroOut, p);
			fade(hero.copy, 1 - heroOut);
			write(hero.copy, "transform", `translate3d(0px, ${(-heroOut * g.viewport * 0.09).toFixed(1)}px, 0px)`);
			for (const { node, base } of hero.chrome) fade(node, base * (1 - heroOut));
			const veil = 1 - ease(PHASE.heroVeil, p);
			for (const { node, base } of hero.veil) fade(node, base * veil);
			const orbs = 1 - ease(PHASE.heroOrbs, p);
			for (const { node, base } of hero.orbs) fade(node, base * orbs);

			// the page is drawn from the start, hidden under the opaque wallpaper, so it is already
			// rasterised when the wallpaper dissolves into it
			write(el.content, "pointer-events", p < PAGE_CLICKABLE_FROM ? "none" : "auto");
			fade(el.wallpaper, 1 - ease(PHASE.wallpaper, p));
			fade(el.notch, 1 - ease(PHASE.notch, p));
			// full view: the screen turns see-through at the end, so the window's background shows
			// behind the page as it does on the plain page
			fade(el.backdrop, g.full ? 1 - ease(PHASE.backdrop, p) : 1);

			// screen light on the keyboard follows the lid
			write(el.deckLight, "opacity", clamp((lid + 70) / 60).toFixed(3));
		};

		// past the intro the page moves up the screen as far as the visitor has scrolled; written
		// straight from the scroll event, not eased, so it tracks the wheel like native scrolling
		const scrollPage = () => {
			const offset = Math.round(clamp(window.scrollY - geo.length, 0, geo.range));
			write(el.content, "transform", `translate3d(0px, ${-offset}px, 0px)`);
		};

		const render = () => {
			const finished = current >= 1;
			if (finished !== done) {
				if (finished) apply(1); // leave every inline style at its end state
				done = finished;
				el.intro.toggleAttribute("data-done", done);
			}
			if (!done) apply(current);
		};

		const tick = (now) => {
			const dt = Math.min(50, now - lastTime);
			lastTime = now;
			const k = 1 - Math.exp(-dt / SMOOTHING_MS);
			current += (target - current) * k;
			if (Math.abs(target - current) < 0.0004) current = target;
			pointer.sx += (pointer.x - pointer.sx) * k;
			pointer.sy += (pointer.y - pointer.sy) * k;
			render();
			const settled =
				current === target && Math.abs(pointer.x - pointer.sx) < 0.002 && Math.abs(pointer.y - pointer.sy) < 0.002;
			frame = settled ? 0 : requestAnimationFrame(tick);
		};

		const kick = () => {
			if (frame) return;
			lastTime = performance.now();
			frame = requestAnimationFrame(tick);
		};

		const onScroll = () => {
			target = clamp(window.scrollY / geo.length);
			// well past the end (jump links, restored scroll position): skip the rest of the zoom
			if (window.scrollY > geo.length + SNAP_PAST_END) current = 1;
			scrollPage();
			kick();
		};

		const onResize = () => {
			measure();
			target = clamp(window.scrollY / geo.length);
			current = target;
			render();
			scrollPage();
		};

		const onPointerMove = (event) => {
			pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
			pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
			if (!done) kick();
		};

		// keyboard focus landing on part of the page that is not on the screen (or before the intro
		// has played): scroll the window so the focused element comes up the screen
		const onFocusIn = (event) => {
			let top = 0;
			for (let node = event.target; node && node !== el.content; node = node.offsetParent) top += node.offsetTop;
			const shown = window.scrollY - geo.length;
			if (done && top >= shown && top + event.target.offsetHeight <= shown + geo.visible) return;
			window.scrollTo({ top: Math.ceil(geo.length + clamp(top - geo.visible / 3, 0, geo.range)) });
		};

		// the display clips the page, which makes it a scroll container the browser may scroll on its
		// own to reveal a focused element; the page is positioned by scrollPage alone
		const onDisplayScroll = () => {
			el.display.scrollTop = 0;
			el.display.scrollLeft = 0;
		};

		// the fade-in is dropped once it has run, so the stage is not kept as a separate surface
		const onArrived = (event) => {
			if (event.target === el.stage) el.stage.setAttribute("data-arrived", "");
		};

		paintFloor(el.floor);
		measure();
		target = clamp(window.scrollY / geo.length);
		current = target;
		render();
		scrollPage();

		// a new view: re-measure and re-pose at once; the window stays where it is, so the page
		// keeps its place on the screen
		relayoutRef.current = () => {
			measure();
			apply(current);
			scrollPage();
		};

		const observer = new ResizeObserver(() => {
			measure();
			scrollPage();
		});
		observer.observe(el.content);
		window.addEventListener("scroll", onScroll, { passive: true });
		window.addEventListener("resize", onResize);
		window.addEventListener("mousemove", onPointerMove, { passive: true });
		el.content.addEventListener("focusin", onFocusIn);
		el.display.addEventListener("scroll", onDisplayScroll);
		el.stage.addEventListener("animationend", onArrived);

		return () => {
			cancelAnimationFrame(frame);
			relayoutRef.current = null;
			observer.disconnect();
			window.removeEventListener("scroll", onScroll);
			window.removeEventListener("resize", onResize);
			window.removeEventListener("mousemove", onPointerMove);
			el.content.removeEventListener("focusin", onFocusIn);
			el.display.removeEventListener("scroll", onDisplayScroll);
			el.stage.removeEventListener("animationend", onArrived);
			for (const [node, props] of written) for (const prop of Object.keys(props)) node.style.removeProperty(prop);
			el.intro.removeAttribute("data-done");
			el.stage.removeAttribute("data-arrived");
		};
	}, [enabled, refs]);

	return { refs, enabled, anchors, view, toggleView };
};

export default useScrollLaptop;
