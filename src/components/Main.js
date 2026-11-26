import React from "react";
import About from "./About";
import Contact from "./Contact";
import HeroSection from "./HeroSection";
import Skills from "./Skills";
import Services from "./Services";
import Workflow from "./Workflow";
import Experience from "./Experience";
import Works from "./Works";
import Footer from "./Footer";
import ScrollLaptop from "./ScrollLaptop";

const Main = ({ nav, handleNav, closeNav }) => {
	return (
		<div onClick={closeNav} className="main">
			<ScrollLaptop hero={<HeroSection nav={nav} handleNav={handleNav} />}>
				<About />
				<Services />
				<Workflow />
				<Skills />
				<Experience />
				<Works />
				<Contact />
				<Footer />
			</ScrollLaptop>
		</div>
	);
};

export default Main;
