import React from "react";

// Artwork shared by the loader's laptop and the homepage laptop. Each instance takes an
// idPrefix so its SVG gradient ids stay unique on the page.

// Keys laid out flat on a 240 x 155 deck; whoever draws the deck supplies the perspective.
// Widths are in key units, the last row holds the space bar.
const KEY_ROWS = [
	Array(14).fill(1),
	Array(14).fill(1),
	Array(13).fill(1),
	Array(12).fill(1),
	[1, 1, 1, 5.5, 1, 1, 1],
];

const KEYS = KEY_ROWS.flatMap((row, r) => {
	const gap = 2.4;
	const span = 196 - gap * (row.length - 1);
	const units = row.reduce((sum, w) => sum + w, 0);
	let x = 22;
	return row.map((w) => {
		const width = (span * w) / units;
		const key = { x: x.toFixed(2), y: (12 + r * 14.2).toFixed(2), width: width.toFixed(2) };
		x += width + gap;
		return key;
	});
});

/** Width / depth of the deck artwork; a base built around it should keep this ratio. */
export const DECK_RATIO = 240 / 155;

/**
 * Keyboard and trackpad. The keys come in two sets: dark ones, and ones lit by the screen.
 * `layer="all"` draws both in one SVG and the caller fades the lit set through
 * `litClassName`. `layer="dark"` and `layer="lit"` draw one set each, for callers that
 * stack two SVGs and fade the lit one as a whole.
 */
export const KeyboardDeck = ({ idPrefix, layer = "all", litClassName }) => (
	<svg viewBox="0 0 240 155" aria-hidden="true">
		<defs>
			{layer !== "dark" && (
				<linearGradient id={`${idPrefix}-key-lit`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#fda4af" stopOpacity="0.95" />
					<stop offset="0.55" stopColor="#f472b6" stopOpacity="0.55" />
					<stop offset="1" stopColor="#a78bfa" stopOpacity="0.25" />
				</linearGradient>
			)}
			<g id={`${idPrefix}-keys`}>
				{KEYS.map((key) => (
					<rect key={`${key.x}-${key.y}`} x={key.x} y={key.y} width={key.width} height="11.6" rx="1.6" />
				))}
			</g>
		</defs>
		{layer !== "lit" && <use href={`#${idPrefix}-keys`} fill="#0b0f1a" />}
		{layer !== "dark" && <use className={litClassName} href={`#${idPrefix}-keys`} fill={`url(#${idPrefix}-key-lit)`} />}
		{layer !== "lit" && (
			<rect x="82" y="92" width="76" height="50" rx="4" fill="#ffffff" fillOpacity="0.04" stroke="#ffffff" strokeOpacity="0.12" strokeWidth="0.6" />
		)}
	</svg>
);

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
