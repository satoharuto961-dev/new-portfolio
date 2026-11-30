import { createRef, useEffect, useLayoutEffect, useMemo, useState } from "react";
import { DECK_RATIO } from "../components/LaptopArt";

/**
 * Drives the scroll-linked laptop on the homepage (see ScrollLaptop).
 *
 * The page content lives inside the laptop's screen. While the visitor scrolls through
 * the intro the laptop is pinned and its pose follows the scroll position: half closed
 * behind the hero copy, then open and facing the camera, then pushed in until the screen
 * sits exactly over the viewport. At that point every transform is the identity, so the
 * pin releases into ordinary scrolling with the content already in place.
 */

// Only where it can be driven by a wheel or trackpad and motion is welcome; phones,
// tablets and reduced-motion visitors get the plain page.
const ENABLE_QUERY =
	"(min-width: 900px) and (min-height: 600px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

// The screen takes the window's aspect ratio, within what still reads as a laptop.
const MIN_ASPECT = 1.25;
const MAX_ASPECT = 2;

const SMOOTHING_MS = 90; // time constant of the easing that trails the scroll position
const SNAP_PAST_END = 120; // px scrolled past the intro before the rest of the zoom is skipped

// Portions of the intro (0-1 of its scroll length) over which each change plays out.
const PHASE = {
	heroOut: [0, 0.18], // hero copy fades and lifts away
	heroOrbs: [0, 0.12], // the hero's blurred orbs go first: they are the costliest thing on screen
	heroVeil: [0.02, 0.26], // the veil dimming the laptop clears
	turn: [0.08, 0.6], // camera swings round to the front
	lid: [0.12, 0.58], // lid opens
	wallpaper: [0.34, 0.56], // wallpaper dissolves into the page
	zoom: [0.6, 1], // push in until the screen is the viewport
	parallax: [0.5, 0.9], // pointer tilt fades out
	backdrop: [0.9, 1], // screen backdrop clears so the page background shows through
	expand: [0.84, 1], // windows taller than the screen: the display grows, the body fades
	notch: [0.78, 0.94], // camera notch clears before it would sit over the page's navbar
};

const PAGE_CLICKABLE_FROM = 0.45; // before this the page is still under the lid or the wallpaper

// Camera pitch (rx) and yaw (ry) in degrees; lid 0 is upright, negative folds it shut.
const HERO_POSE = { rx: -13, ry: -27, lid: -57, hingeY: 0.6, scale: 1.02 };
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
		}),
		[]
	);
	const [enabled, setEnabled] = useState(() => window.matchMedia(ENABLE_QUERY).matches);
	const [anchors, setAnchors] = useState([]);

	useEffect(() => {
		const query = window.matchMedia(ENABLE_QUERY);
		const update = () => setEnabled(query.matches);
		query.addEventListener("change", update);
		return () => query.removeEventListener("change", update);
	}, []);

	useLayoutEffect(() => {
		if (!enabled) return undefined;

		const el = Object.fromEntries(Object.entries(refs).map(([name, ref]) => [name, ref.current]));
		const bodyParts = el.model.querySelectorAll("[data-device-body]");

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
			const width = el.stage.clientWidth;
			const viewport = window.innerHeight;
			const height = Math.round(width / clamp(width / viewport, MIN_ASPECT, MAX_ASPECT));
			const unit = width / 100;
			const g = { width, viewport, height, bezel: unit * 1.1, chin: unit * 2.4, lidDepth: unit * 0.9, baseDepth: unit * 1.5 };
			g.lidWidth = width + 2 * g.bezel;
			g.lidHeight = g.bezel + height + g.chin;
			g.hinge = height + g.chin;
			g.deck = g.lidWidth / DECK_RATIO;
			g.length = el.spacer.offsetHeight;

			// open pose: the whole laptop fits the window, centred
			const reach = g.lidHeight + g.deck * Math.sin((-OPEN_POSE.rx * Math.PI) / 180) * 1.25 + g.baseDepth;
			g.openScale = Math.min(0.52, (viewport * 0.8) / reach);
			g.openHingeY = (viewport - reach * g.openScale) / 2 + g.lidHeight * g.openScale;

			const vars = {
				"--device-unit": unit,
				"--device-screen-h": height,
				"--device-bezel": g.bezel,
				"--device-chin": g.chin,
				"--device-lid-depth": g.lidDepth,
				"--device-base-depth": g.baseDepth,
				"--device-lid-w": g.lidWidth,
				"--device-lid-h": g.lidHeight,
				"--device-hinge": g.hinge,
				"--device-deck": g.deck,
				"--device-perspective": width * 1.6,
				"--device-eye": viewport * 0.46,
			};
			for (const [name, value] of Object.entries(vars)) write(el.stage, name, `${value.toFixed(2)}px`);
			geo = g;

			// the display is clipped during the intro, so the pin carries the page's full height
			write(el.pin, "min-height", `${el.content.offsetHeight}px`);

			// scroll targets at the sections' positions once the intro has played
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
			const turn = ease(PHASE.turn, p);
			const zoom = ease(PHASE.zoom, p);

			// hero pose -> open pose -> identity
			let scale = lerp(g.openScale * HERO_POSE.scale, g.openScale, turn);
			let hingeY = lerp(g.viewport * HERO_POSE.hingeY, g.openHingeY, turn);
			let rx = lerp(HERO_POSE.rx, OPEN_POSE.rx, turn);
			let ry = lerp(HERO_POSE.ry, OPEN_POSE.ry, turn);
			let lid = lerp(HERO_POSE.lid, OPEN_POSE.lid, ease(PHASE.lid, p));
			scale = Math.exp(lerp(Math.log(scale), 0, zoom)); // geometric, so the push-in keeps a steady pace
			hingeY = lerp(hingeY, g.hinge, zoom);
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
			fade(el.backdrop, 1 - ease(PHASE.backdrop, p));
			fade(el.notch, 1 - ease(PHASE.notch, p));

			// a window taller than the screen: the display grows to fill it while the body fades away
			const expand = g.height < g.viewport ? ease(PHASE.expand, p) : 0;
			write(el.display, "height", `${lerp(g.height, Math.max(g.height, g.viewport), expand).toFixed(1)}px`);
			const body = 1 - clamp(expand / 0.8);
			for (const part of bodyParts) write(part, "opacity", body.toFixed(3));

			// screen light on the keyboard follows the lid
			write(el.deckLight, "opacity", (clamp((lid + 70) / 60) * body).toFixed(3));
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
			kick();
		};

		const onResize = () => {
			measure();
			target = clamp(window.scrollY / geo.length);
			current = target;
			render();
		};

		const onPointerMove = (event) => {
			pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
			pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
			if (!done) kick();
		};

		// keyboard focus landing in the page while it is still inside the laptop: play the intro
		// out and continue to where the focused element sits
		const onFocusIn = (event) => {
			if (done) return;
			let top = 0;
			for (let node = event.target; node && node !== el.content; node = node.offsetParent) top += node.offsetTop;
			window.scrollTo({ top: Math.ceil(geo.length + Math.max(0, top - geo.viewport / 3)) });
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

		const observer = new ResizeObserver(measure);
		observer.observe(el.content);
		window.addEventListener("scroll", onScroll, { passive: true });
		window.addEventListener("resize", onResize);
		window.addEventListener("mousemove", onPointerMove, { passive: true });
		el.content.addEventListener("focusin", onFocusIn);
		el.stage.addEventListener("animationend", onArrived);

		return () => {
			cancelAnimationFrame(frame);
			observer.disconnect();
			window.removeEventListener("scroll", onScroll);
			window.removeEventListener("resize", onResize);
			window.removeEventListener("mousemove", onPointerMove);
			el.content.removeEventListener("focusin", onFocusIn);
			el.stage.removeEventListener("animationend", onArrived);
			for (const [node, props] of written) for (const prop of Object.keys(props)) node.style.removeProperty(prop);
			el.intro.removeAttribute("data-done");
			el.stage.removeAttribute("data-arrived");
		};
	}, [enabled, refs]);

	return { refs, enabled, anchors };
};

export default useScrollLaptop;
