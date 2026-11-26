import React, { useEffect, useState } from "react";
import { KeyboardDeck, SunsetWallpaper } from "./LaptopArt";
import "../styles/Loader.css";

// timeline (ms): the laptop unfolds while the ring fills, "Welcome" shows on its screen, then the loader fades out
const FILL_DELAY = 150;
const FILL_DURATION = 1800;
const WELCOME_DURATION = 1000;
const EXIT_DURATION = 450; // keep in sync with the .loader transition in Loader.css

const LID_OPEN_ANGLE = 108; // degrees between the deck and the fully opened lid
const START_TURN = -32; // the closed laptop starts turned away, then swings round to face the viewer

const WELCOME = "Welcome".split("");

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const Loader = ({ onComplete }) => {
	const [progress, setProgress] = useState(0);
	const [complete, setComplete] = useState(false);
	const [leaving, setLeaving] = useState(false);
	const [reduceMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

	useEffect(() => {
		let frame;
		const start = performance.now() + FILL_DELAY;
		const tick = (now) => {
			const t = clamp01((now - start) / FILL_DURATION);
			setProgress(easeInOutCubic(t));
			if (t < 1) frame = requestAnimationFrame(tick);
			else setComplete(true);
		};
		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	}, []);

	useEffect(() => {
		if (!complete) return undefined;
		const timer = setTimeout(() => setLeaving(true), WELCOME_DURATION);
		return () => clearTimeout(timer);
	}, [complete]);

	useEffect(() => {
		if (!leaving) return undefined;
		const timer = setTimeout(onComplete, EXIT_DURATION);
		return () => clearTimeout(timer);
	}, [leaving, onComplete]);

	const percent = Math.round(progress * 100);
	// with reduced motion the laptop is shown already open and only the ring fills
	const unfold = reduceMotion ? 1 : progress;
	const open = LID_OPEN_ANGLE * unfold;
	const stageStyle = {
		"--p": progress,
		"--cap": progress > 0.003 ? 1 : 0,
		"--open": `${open}deg`,
		"--turn": `${START_TURN * (1 - unfold)}deg`,
		"--screen": clamp01((open - 18) / 55), // the display wakes as the lid lifts
		"--light": clamp01((open - 25) / 60), // screen light reaching the keyboard
	};

	const className = ["loader", complete && "is-complete", leaving && "is-leaving"].filter(Boolean).join(" ");

	return (
		<div
			className={className}
			role="progressbar"
			aria-label="Loading"
			aria-valuemin={0}
			aria-valuemax={100}
			aria-valuenow={percent}>
			<div className="loader-stage" style={stageStyle}>
				{/* large progress ring around the whole computer */}
				<div className="loader-ring">
					<div className="loader-ring-track" />
					<div className="loader-ring-arc" />
					<div className="loader-ring-cap" />
					<div className="loader-ring-orbit">
						<div className="loader-ring-head" />
					</div>
				</div>

				<div className="laptop-halo" />
				<div className="laptop-scene" aria-hidden="true">
					<div className="laptop">
						<div className="laptop-floor-glow" />
						<div className="laptop-floor-shadow" />

						{/* base: keyboard deck with its front and side edges */}
						<div className="laptop-deck">
							<KeyboardDeck idPrefix="loader" litClassName="laptop-keys-lit" />
						</div>
						<div className="laptop-deck-light" />
						<div className="laptop-edge-front" />
						<div className="laptop-edge-left" />
						<div className="laptop-edge-right" />

						{/* lid: swings open on the hinge; screen on the inside, shell on the outside */}
						<div className="laptop-lid">
							<div className="laptop-screen">
								<div className="laptop-display">
									<SunsetWallpaper idPrefix="loader" glare />
									<div className="laptop-welcome">
										{WELCOME.map((letter, i) => (
											<span key={i} style={{ "--i": i }}>
												{letter}
											</span>
										))}
									</div>
								</div>
							</div>
							<div className="laptop-shell">
								<span className="laptop-logo">SH</span>
							</div>
							<div className="laptop-lid-edge" />
							<div className="laptop-lid-side laptop-lid-side-left" />
							<div className="laptop-lid-side laptop-lid-side-right" />
						</div>
					</div>
				</div>

				<div className="loader-percent" aria-hidden="true">
					{percent}
					<small>%</small>
				</div>
			</div>
		</div>
	);
};

export default Loader;
