import React from "react";
import { Element } from "react-scroll";
import { FiMaximize, FiMonitor } from "react-icons/fi";
import useScrollLaptop from "../hooks/useScrollLaptop";
import { KeyboardDeck, SunsetWallpaper } from "./LaptopArt";
import "../styles/ScrollLaptop.css";

/**
 * Homepage shell: the hero, and a 3D laptop whose screen holds the rest of the page.
 *
 * `hero` is the hero section and `children` are the sections shown on the screen. Scrolling
 * fades the hero, opens the laptop and brings it up to the camera until its screen frames
 * the page column; from there the page scrolls on that screen (all driven by
 * useScrollLaptop). Where that intro is not enabled, only the wrappers around the hero and
 * the sections are rendered and they lay out as a plain page.
 */
const ScrollLaptop = ({ hero, children }) => {
	const { refs, enabled, anchors, view, toggleView } = useScrollLaptop();
	const isComputer = view === "computer";

	return (
		<div ref={refs.intro} className={enabled ? "intro intro--3d" : "intro"}>
			<div ref={refs.pin} className="intro-pin">
				{hero}

				<div ref={refs.stage} className="device-stage">
					<div ref={refs.model} className="device-model">
						{enabled && (
							<div className="device-base" aria-hidden="true">
								{/* light and shadow under the base, painted once by the hook */}
								<canvas ref={refs.floor} className="device-floor" width="336" height="192" />
								<div className="device-deck">
									<KeyboardDeck idPrefix="deck" layer="dark" />
								</div>
								<div ref={refs.deckLight} className="device-deck-light">
									<KeyboardDeck idPrefix="deck-lit" layer="lit" />
								</div>
								<div className="device-edge-front" />
								<div className="device-edge-side is-left" />
								<div className="device-edge-side is-right" />
							</div>
						)}

						{/* the lid's screen is the page itself; the parts around it are decoration */}
						<div ref={refs.lid} className="device-lid">
							{enabled && (
								<>
									{/* outer face of the lid: what shows while the laptop is closed */}
									<div ref={refs.lidBack} className="device-part device-lid-back" aria-hidden="true">
										<span className="device-lid-logo">SH</span>
									</div>
									<div className="device-part device-lid-top" aria-hidden="true" />
									<div className="device-part device-lid-side is-left" aria-hidden="true" />
									<div className="device-part device-lid-side is-right" aria-hidden="true" />
								</>
							)}

							<div ref={refs.display} className="device-display">
								{enabled && <div ref={refs.backdrop} className="device-part device-backdrop" aria-hidden="true" />}
								<div ref={refs.content} className="device-content">
									{children}
								</div>
								{enabled && (
									<div ref={refs.wallpaper} className="device-part device-wallpaper" aria-hidden="true">
										<SunsetWallpaper idPrefix="device" preserveAspectRatio="xMidYMid slice" glare />
									</div>
								)}
							</div>

							{/* camera notch cut into the top of the screen */}
							{enabled && <div ref={refs.notch} className="device-part device-notch" aria-hidden="true" />}
						</div>
					</div>
				</div>
			</div>

			{/* switches how the intro ends: page on the laptop's screen, or screen filling the window */}
			{enabled && (
				<button
					type="button"
					className="theme-toggle view-toggle"
					onClick={toggleView}
					aria-label={isComputer ? "Show the page full screen" : "Show the page on the computer"}
					title={isComputer ? "Full screen view" : "Computer view"}>
					{isComputer ? <FiMaximize /> : <FiMonitor />}
				</button>
			)}

			{/* scroll track for the intro, then for the page scrolling on the laptop's screen, and
			    scroll targets where each section reaches the top of that screen */}
			{enabled && <div ref={refs.spacer} className="intro-spacer" />}
			{enabled && <div ref={refs.track} className="intro-track" />}
			{enabled &&
				anchors.map((anchor) => (
					<Element
						key={anchor.name}
						name={anchor.name}
						className="intro-anchor"
						style={{ top: anchor.top, height: anchor.height }}
					/>
				))}
		</div>
	);
};

export default ScrollLaptop;
