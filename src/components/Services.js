import React from "react";
import "../styles/Services.css";
import { motion } from "framer-motion";
import { ServicesData } from "../data/ServicesData";
import useSlider from "../hooks/useSlider";
import {
	HiOutlineCodeBracketSquare,
	HiOutlineDevicePhoneMobile,
	HiOutlineServerStack,
	HiOutlineShoppingCart,
	HiOutlineCloudArrowUp,
	HiOutlineCircleStack,
	HiOutlinePaintBrush,
	HiOutlineBolt,
	HiOutlineUserGroup,
	HiOutlineArrowPath,
	HiOutlineArrowRight,
	HiOutlineSparkles,
	HiOutlineChevronLeft,
	HiOutlineChevronRight,
} from "react-icons/hi2";
import { Link } from "react-scroll";

const ICONS = {
	web: <HiOutlineCodeBracketSquare />,
	mobile: <HiOutlineDevicePhoneMobile />,
	ai: <HiOutlineSparkles />,
	api: <HiOutlineServerStack />,
	cart: <HiOutlineShoppingCart />,
	cloud: <HiOutlineCloudArrowUp />,
	database: <HiOutlineCircleStack />,
	design: <HiOutlinePaintBrush />,
	performance: <HiOutlineBolt />,
	leadership: <HiOutlineUserGroup />,
	refresh: <HiOutlineArrowPath />,
};

const AUTOPLAY_MS = 5000;

const Services = () => {
	const { active, pages, goTo, trackProps, hoverProps } = useSlider(ServicesData.length, {
		autoplay: AUTOPLAY_MS,
	});

	const fadeUp = {
		hidden: { opacity: 0, y: 36 },
		visible: (i = 0) => ({
			opacity: 1,
			y: 0,
			transition: { duration: 0.65, delay: (i % 3) * 0.1, ease: [0.22, 1, 0.36, 1] },
		}),
	};

	return (
		<section className="services" id="services">
			<div className="container">
				<motion.div
					variants={fadeUp}
					initial="hidden"
					whileInView="visible"
					viewport={{ once: true, amount: 0.4 }}
					className="heading">
					<p className="heading-sub-text">What I can do for you</p>
					<p className="heading-text">
						Services from <span className="gradient-text">web to mobile to AI</span>
					</p>
					<p className="heading-lead">Everything you need to build, launch and grow your product.</p>
				</motion.div>

				<motion.div
					variants={fadeUp}
					initial="hidden"
					whileInView="visible"
					viewport={{ once: true, amount: 0.2 }}
					className="services-slider"
					{...hoverProps}
					aria-roledescription="carousel"
					aria-label="Services">
					<div className="services-track" {...trackProps}>
						{ServicesData.map((s, i) => (
							<motion.article
								key={s.id}
								whileHover={{ y: -8 }}
								className="services-card"
								aria-roledescription="slide"
								aria-label={`${i + 1} of ${ServicesData.length}`}>
								<span className="services-index">{String(i + 1).padStart(2, "0")}</span>
								<span className="services-icon">{ICONS[s.icon]}</span>
								<h3 className="services-title">{s.title}</h3>
								<p className="services-desc">{s.description}</p>
								<ul className="services-tags">
									{s.deliverables.map((d) => (
										<li key={d}>{d}</li>
									))}
								</ul>
							</motion.article>
						))}
					</div>

					<div className="services-controls">
						<button
							type="button"
							className="services-arrow"
							onClick={() => goTo(active - 1)}
							aria-label="Previous service">
							<HiOutlineChevronLeft />
						</button>
						<div className="services-dots">
							{Array.from({ length: pages }).map((_, i) => (
								<button
									key={i}
									type="button"
									className={`services-dot${i === active ? " is-active" : ""}`}
									onClick={() => goTo(i)}
									aria-label={`Go to slide ${i + 1}`}
									aria-current={i === active}
								/>
							))}
						</div>
						<button
							type="button"
							className="services-arrow"
							onClick={() => goTo(active + 1)}
							aria-label="Next service">
							<HiOutlineChevronRight />
						</button>
					</div>
				</motion.div>

				<motion.div
					variants={fadeUp}
					initial="hidden"
					whileInView="visible"
					viewport={{ once: true }}
					className="services-cta glass-card">
					<div>
						<p className="services-cta-title">Something else in mind?</p>
						<p className="services-cta-text">Tell me about your project and I&apos;ll suggest the best approach.</p>
					</div>
					<Link
						to="contact"
						smooth={true}
						duration={600}
						href="#contact"
						className="btn btn-primary">
						Let&apos;s talk <HiOutlineArrowRight />
					</Link>
				</motion.div>
			</div>
		</section>
	);
};

export default Services;
