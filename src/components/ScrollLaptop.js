import React from "react";
import { Element } from "react-scroll";
import useScrollLaptop from "../hooks/useScrollLaptop";
import { KeyboardDeck, SunsetWallpaper } from "./LaptopArt";
import "../styles/ScrollLaptop.css";

/**
 * Homepage shell: the hero, and a 3D laptop whose screen holds the rest of the page.
 *
 * `hero` is the hero section and `children` are the sections shown on the screen. Scrolling
 * fades the hero, opens the laptop and pushes in until the screen is the viewport (the pose
 * is driven by useScrollLaptop). Where that intro is not enabled, only the wrappers around
 * the hero and the sections are rendered and they lay out as a plain page.
 */
const ScrollLaptop = ({ hero, children }) => {
	const { refs, enabled, anchors } = useScrollLaptop();

	return (
		<div ref={refs.intro} className={enabled ? "intro intro--3d" : "intro"}>
			<div ref={refs.pin} className="intro-pin">
				{hero}

				<div ref={refs.stage} className="device-stage">
					<div ref={refs.model} className="device-model">
						{enabled && (
							<div className="device-base" aria-hidden="true">
								{/* light and shadow under the base, painted once by the hook */}
								<canvas ref={refs.floor} className="device-floor" data-device-body width="336" height="192" />
								<div className="device-deck" data-device-body>
									<KeyboardDeck idPrefix="deck" layer="dark" />
								</div>
								<div ref={refs.deckLight} className="device-deck-light">
									<KeyboardDeck idPrefix="deck-lit" layer="lit" />
								</div>
								<div className="device-edge-front" data-device-body />
								<div className="device-edge-side is-left" data-device-body />
								<div className="device-edge-side is-right" data-device-body />
							</div>
						)}

						{/* the lid's screen is the page itself; the parts around it are decoration */}
						<div ref={refs.lid} className="device-lid">
							{enabled && (
								<>
									<div className="device-part device-lid-top" data-device-body aria-hidden="true" />
									<div className="device-part device-lid-side is-left" data-device-body aria-hidden="true" />
									<div className="device-part device-lid-side is-right" data-device-body aria-hidden="true" />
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

			{/* scroll track for the intro, and scroll targets where the sections sit once it has played */}
			{enabled && <div ref={refs.spacer} className="intro-spacer" />}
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
