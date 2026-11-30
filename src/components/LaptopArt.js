import React from "react";

// Artwork shared by the loader's laptop and the homepage laptop. Each instance takes an
// idPrefix so its SVG ids stay unique on the page.

// A silver aluminium notebook: the deck surface itself is the CSS background of whatever
// holds this SVG; the SVG draws everything on top of it (hinge, speakers, keys, trackpad).

// Keys on a 240 x 155 deck; whoever draws the deck supplies the perspective. Each row spans
// the keyboard's full width; widths are in key units, labels are what is printed on the key.
// "arrows" is the inverted-T block at the end of the bottom row.
const KEY_ROWS = [
	{
		height: 6.4,
		small: true,
		keys: [["esc", 1.5], ["F1"], ["F2"], ["F3"], ["F4"], ["F5"], ["F6"], ["F7"], ["F8"], ["F9"], ["F10"], ["F11"], ["F12"], ["touchid"]],
	},
	{ keys: [["`"], ["1"], ["2"], ["3"], ["4"], ["5"], ["6"], ["7"], ["8"], ["9"], ["0"], ["-"], ["="], ["delete", 1.5]] },
	{ keys: [["tab", 1.5], ["Q"], ["W"], ["E"], ["R"], ["T"], ["Y"], ["U"], ["I"], ["O"], ["P"], ["["], ["]"], ["\\"]] },
	{ keys: [["caps lock", 1.8], ["A"], ["S"], ["D"], ["F"], ["G"], ["H"], ["J"], ["K"], ["L"], [";"], ["'"], ["return", 1.7]] },
	{ keys: [["shift", 2.3], ["Z"], ["X"], ["C"], ["V"], ["B"], ["N"], ["M"], [","], ["."], ["/"], ["shift", 2.2]] },
	{ keys: [["fn"], ["control"], ["option"], ["command", 1.25], ["", 5], ["command", 1.25], ["option"], ["arrows", 3]] },
];

const KB_LEFT = 25;
const KB_WIDTH = 190;
const KB_TOP = 9;
const KEY_H = 11.2;
const GAP = 1.75;

const keyRect = (x, y, w, h, label, align = "center") => ({ x, y, w, h, label, align });

const KEYS = (() => {
	const keys = [];
	let rowTop = KB_TOP;
	for (const row of KEY_ROWS) {
		const y = rowTop; // fixed for this row, so the callback below never sees it change
		const h = row.height || KEY_H;
		const units = row.keys.reduce((sum, [, w = 1]) => sum + w, 0);
		const span = KB_WIDTH - GAP * (row.keys.length - 1);
		let x = KB_LEFT;
		row.keys.forEach(([label, w = 1], i) => {
			const width = (span * w) / units;
			if (label === "arrows") {
				// ← and → are half height at the bottom; ↑ and ↓ share the middle column
				const kw = (width - 2 * GAP) / 3;
				const half = (h - 0.9) / 2;
				keys.push(keyRect(x, y + h - half, kw, half, "◀"));
				keys.push(keyRect(x + kw + GAP, y, kw, half, "▲"));
				keys.push(keyRect(x + kw + GAP, y + h - half, kw, half, "▼"));
				keys.push(keyRect(x + 2 * (kw + GAP), y + h - half, kw, half, "▶"));
			} else {
				// wide modifier keys print their name in a corner, like the real thing
				const align = label.length > 3 ? (i < row.keys.length / 2 ? "left" : "right") : "center";
				keys.push(keyRect(x, y, width, h, label, align));
			}
			x += width + GAP;
		});
		rowTop += h + GAP;
	}
	return keys;
})();

const KB_BOTTOM = KEYS.reduce((max, k) => Math.max(max, k.y + k.h), 0);

const legendProps = (key) => {
	const long = key.label.length > 3;
	const size = long ? 2.1 : key.label.length > 1 ? 2.3 : 3.3;
	const pad = 1.3;
	if (key.align === "left") return { x: key.x + pad, y: key.y + key.h - pad, fontSize: size, textAnchor: "start" };
	if (key.align === "right") return { x: key.x + key.w - pad, y: key.y + key.h - pad, fontSize: size, textAnchor: "end" };
	return { x: key.x + key.w / 2, y: key.y + key.h / 2 + size * 0.36, fontSize: size, textAnchor: "middle" };
};

const Legends = ({ fill, opacity }) => (
	<g fill={fill} fillOpacity={opacity} fontFamily='-apple-system, "SF Pro Text", "Helvetica Neue", Arial, sans-serif'>
		{KEYS.filter((k) => k.label && k.label !== "touchid").map((k) => (
			<text key={`${k.x}-${k.y}`} {...legendProps(k)}>
				{k.label}
			</text>
		))}
	</g>
);

/** Width / depth of the deck artwork; a base built around it should keep this ratio. */
export const DECK_RATIO = 240 / 155;

/**
 * Keyboard, speakers and trackpad. The keys come in two states: unlit, and backlit with the
 * screen's light on them. `layer="all"` draws both in one SVG and the caller fades the lit
 * set through `litClassName`. `layer="dark"` and `layer="lit"` draw one set each, for
 * callers that stack two SVGs and fade the lit one as a whole.
 */
export const KeyboardDeck = ({ idPrefix, layer = "all", litClassName }) => {
	const dark = layer !== "lit";
	const lit = layer !== "dark";
	const pad = { x: 70, y: KB_BOTTOM + 6, w: 100 };
	pad.h = 150 - pad.y;
	return (
		<svg viewBox="0 0 240 155" aria-hidden="true">
			<defs>
				<g id={`${idPrefix}-keys`}>
					{KEYS.map((k) => (
						<rect key={`${k.x}-${k.y}`} x={k.x} y={k.y} width={k.w} height={k.h} rx="1.3" />
					))}
				</g>
				{dark && (
					<>
						<pattern id={`${idPrefix}-grille`} width="2.1" height="2.1" patternUnits="userSpaceOnUse">
							<circle cx="1.05" cy="1.05" r="0.5" fill="#3a3d43" />
						</pattern>
						<linearGradient id={`${idPrefix}-pad`} x1="0" y1="0" x2="0" y2="1">
							<stop offset="0" stopColor="#ffffff" stopOpacity="0.16" />
							<stop offset="1" stopColor="#ffffff" stopOpacity="0.04" />
						</linearGradient>
					</>
				)}
				{lit && (
					<linearGradient id={`${idPrefix}-key-lit`} x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#e9d5ff" stopOpacity="0.2" />
						<stop offset="1" stopColor="#e9d5ff" stopOpacity="0" />
					</linearGradient>
				)}
			</defs>

			{dark && (
				<>
					{/* hinge, and the lip the lid closes onto */}
					<rect x="18" y="0" width="204" height="2.6" rx="1.3" fill="#1b1c1f" />
					<rect x="0" y="2.6" width="240" height="0.5" fill="#ffffff" fillOpacity="0.35" />

					{/* speaker grilles either side of the keyboard */}
					<rect x="6" y={KB_TOP} width="14" height={KB_BOTTOM - KB_TOP} rx="1.2" fill={`url(#${idPrefix}-grille)`} />
					<rect x="220" y={KB_TOP} width="14" height={KB_BOTTOM - KB_TOP} rx="1.2" fill={`url(#${idPrefix}-grille)`} />

					{/* the keyboard sits in a shallow well milled into the deck */}
					<rect
						x={KB_LEFT - 1.8}
						y={KB_TOP - 1.8}
						width={KB_WIDTH + 3.6}
						height={KB_BOTTOM - KB_TOP + 3.6}
						rx="2.4"
						fill="#000000"
						fillOpacity="0.22"
						stroke="#ffffff"
						strokeOpacity="0.28"
						strokeWidth="0.35"
					/>
					<use href={`#${idPrefix}-keys`} fill="#0e0e10" stroke="#000000" strokeOpacity="0.6" strokeWidth="0.3" />
					<Legends fill="#d4d4d8" opacity="0.62" />

					{/* Touch ID: a ring around the top-right key */}
					{KEYS.filter((k) => k.label === "touchid").map((k) => (
						<rect
							key="touchid"
							x={k.x + 0.5}
							y={k.y + 0.5}
							width={k.w - 1}
							height={k.h - 1}
							rx="1"
							fill="none"
							stroke="#9ca3af"
							strokeOpacity="0.5"
							strokeWidth="0.35"
						/>
					))}

					{/* glass trackpad */}
					<rect
						x={pad.x}
						y={pad.y}
						width={pad.w}
						height={pad.h}
						rx="3.2"
						fill={`url(#${idPrefix}-pad)`}
						stroke="#000000"
						strokeOpacity="0.28"
						strokeWidth="0.45"
					/>
					<rect
						x={pad.x + 0.45}
						y={pad.y + 0.45}
						width={pad.w - 0.9}
						height={pad.h - 0.9}
						rx="2.8"
						fill="none"
						stroke="#ffffff"
						strokeOpacity="0.32"
						strokeWidth="0.3"
					/>
				</>
			)}

			{lit && (
				<g className={litClassName}>
					{/* the screen's light on the key caps, and the backlight through the legends */}
					<use href={`#${idPrefix}-keys`} fill={`url(#${idPrefix}-key-lit)`} />
					<Legends fill="#ffffff" opacity="0.95" />
				</g>
			)}
		</svg>
	);
};

// Stars for the wallpaper, from a fixed seed so every render (and both laptops) shows the same sky.
const STARS = (() => {
	let seed = 20261130;
	const random = () => {
		seed = (seed + 0x6d2b79f5) | 0;
		let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
	return Array.from({ length: 150 }, () => {
		const size = random();
		return {
			x: (random() * 229).toFixed(1),
			y: (random() * 138).toFixed(1),
			r: (0.12 + size * size * 0.5).toFixed(2), // mostly faint pinpricks, a few brighter ones
			o: (0.35 + random() * 0.65).toFixed(2),
			tint: random() < 0.2 ? (random() < 0.5 ? "#bae6fd" : "#ddd6fe") : "#ffffff",
		};
	});
})();

// a few bright stars with a soft halo and a four-point glint
const BRIGHT_STARS = [
	[38, 26, 1],
	[121, 18, 0.8],
	[205, 52, 0.9],
	[72, 98, 0.7],
	[160, 34, 0.6],
];

/** Deep-space wallpaper shown on the laptop screen. `glare` adds a faint glass reflection. */
export const SpaceWallpaper = ({ idPrefix, preserveAspectRatio = "none", glare = false }) => {
	const id = (name) => `${idPrefix}-${name}`;
	const url = (name) => `url(#${id(name)})`;
	return (
		<svg viewBox="0 0 229 138" preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
			<defs>
				<linearGradient id={id("space")} x1="0" y1="0" x2="0.3" y2="1">
					<stop offset="0" stopColor="#03040c" />
					<stop offset="0.55" stopColor="#070a1f" />
					<stop offset="1" stopColor="#0d0824" />
				</linearGradient>
				{[
					["violet", "#7c3aed", 0.55],
					["blue", "#0284c7", 0.4],
					["pink", "#c026d3", 0.32],
					["band", "#c7d2fe", 0.12],
				].map(([name, color, opacity]) => (
					<radialGradient key={name} id={id(name)} cx="0.5" cy="0.5" r="0.5">
						<stop offset="0" stopColor={color} stopOpacity={opacity} />
						<stop offset="0.45" stopColor={color} stopOpacity={opacity * 0.45} />
						<stop offset="1" stopColor={color} stopOpacity="0" />
					</radialGradient>
				))}
				<radialGradient id={id("halo")} cx="0.5" cy="0.5" r="0.5">
					<stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
					<stop offset="1" stopColor="#ffffff" stopOpacity="0" />
				</radialGradient>
				{/* planet lit from the upper left, its night side fading into space */}
				<radialGradient id={id("planet")} cx="0.3" cy="0.25" r="0.85">
					<stop offset="0" stopColor="#8b5cf6" />
					<stop offset="0.35" stopColor="#4c1d95" />
					<stop offset="0.75" stopColor="#1e1145" />
					<stop offset="1" stopColor="#090616" />
				</radialGradient>
				<radialGradient id={id("atmosphere")} cx="0.5" cy="0.5" r="0.5">
					<stop offset="0.82" stopColor="#a78bfa" stopOpacity="0" />
					<stop offset="0.9" stopColor="#a78bfa" stopOpacity="0.35" />
					<stop offset="1" stopColor="#a78bfa" stopOpacity="0" />
				</radialGradient>
				<linearGradient id={id("ring")} x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stopColor="#c4b5fd" stopOpacity="0.1" />
					<stop offset="0.35" stopColor="#e9d5ff" stopOpacity="0.7" />
					<stop offset="1" stopColor="#7dd3fc" stopOpacity="0.15" />
				</linearGradient>
				<radialGradient id={id("moon")} cx="0.35" cy="0.3" r="0.8">
					<stop offset="0" stopColor="#e2e8f0" />
					<stop offset="1" stopColor="#334155" />
				</radialGradient>
			</defs>

			<rect width="229" height="138" fill={url("space")} />

			{/* nebula clouds and a faint band of the galaxy across the sky */}
			<ellipse cx="62" cy="44" rx="78" ry="42" fill={url("violet")} transform="rotate(-18 62 44)" />
			<ellipse cx="150" cy="78" rx="70" ry="38" fill={url("blue")} transform="rotate(12 150 78)" />
			<ellipse cx="196" cy="24" rx="48" ry="26" fill={url("pink")} />
			<ellipse cx="114" cy="62" rx="150" ry="22" fill={url("band")} transform="rotate(-24 114 62)" />

			{STARS.map((star) => (
				<circle key={`${star.x}-${star.y}`} cx={star.x} cy={star.y} r={star.r} fill={star.tint} fillOpacity={star.o} />
			))}
			{BRIGHT_STARS.map(([x, y, k]) => (
				<g key={`${x}-${y}`}>
					<circle cx={x} cy={y} r={4 * k} fill={url("halo")} />
					<path
						d={`M${x - 3.2 * k} ${y}H${x + 3.2 * k}M${x} ${y - 3.2 * k}V${y + 3.2 * k}`}
						stroke="#ffffff"
						strokeOpacity="0.55"
						strokeWidth="0.18"
						strokeLinecap="round"
					/>
					<circle cx={x} cy={y} r={0.55 * k} fill="#ffffff" />
				</g>
			))}

			{/* ringed planet low on the right, with a small moon */}
			<g transform="rotate(-14 184 104)">
				{/* far half of the ring, behind the planet */}
				<path d="M150 104 A34 7 0 0 1 218 104" fill="none" stroke={url("ring")} strokeWidth="1.6" />
				<circle cx="184" cy="104" r="22" fill={url("planet")} />
				<circle cx="184" cy="104" r="24.5" fill={url("atmosphere")} />
				{/* near half of the ring, across the planet's face */}
				<path d="M150 104 A34 7 0 0 0 218 104" fill="none" stroke={url("ring")} strokeWidth="1.6" />
			</g>
			<circle cx="148" cy="122" r="3" fill={url("moon")} />

			{glare && <polygon points="0,0 108,0 50,138 0,138" fill="#ffffff" opacity="0.045" />}
		</svg>
	);
};
