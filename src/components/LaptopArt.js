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

/** Sunset wallpaper shown on the laptop screen. `glare` adds a faint glass reflection. */
export const SunsetWallpaper = ({ idPrefix, preserveAspectRatio = "none", glare = false }) => (
	<svg viewBox="0 0 229 138" preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
		<defs>
			<linearGradient id={`${idPrefix}-wall`} x1="0" y1="0" x2="0.35" y2="1">
				<stop offset="0" stopColor="#38bdf8" />
				<stop offset="0.38" stopColor="#8b5cf6" />
				<stop offset="0.64" stopColor="#ec4899" />
				<stop offset="0.84" stopColor="#f97316" />
				<stop offset="1" stopColor="#fbbf24" />
			</linearGradient>
			<radialGradient id={`${idPrefix}-sun`} cx="0.5" cy="0.5" r="0.5">
				<stop offset="0" stopColor="#fef3c7" stopOpacity="0.95" />
				<stop offset="0.35" stopColor="#fde68a" stopOpacity="0.6" />
				<stop offset="1" stopColor="#fb923c" stopOpacity="0" />
			</radialGradient>
		</defs>
		<rect width="229" height="138" fill={`url(#${idPrefix}-wall)`} />
		<circle cx="160" cy="114" r="36" fill={`url(#${idPrefix}-sun)`} />
		<circle cx="160" cy="113" r="9" fill="#fff7d6" />
		<path d="M0 120 C 36 109, 64 116, 92 112 S 154 103, 184 113 S 214 115, 229 108 L229 138 L0 138 Z" fill="#5b21b6" opacity="0.9" />
		<path d="M0 128 C 27 121, 53 126, 83 122 S 134 117, 167 124 S 211 125, 229 120 L229 138 L0 138 Z" fill="#1e1033" />
		{glare && <polygon points="0,0 108,0 50,138 0,138" fill="#ffffff" opacity="0.06" />}
	</svg>
);
