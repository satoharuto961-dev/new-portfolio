import React from "react";
import "../styles/About.css";
import { motion } from "framer-motion";
import { HiOutlineCubeTransparent, HiOutlineUserGroup, HiOutlineDevicePhoneMobile, HiOutlineSparkles } from "react-icons/hi2";
import { FiMapPin, FiBriefcase, FiClock, FiGlobe } from "react-icons/fi";

const HIGHLIGHTS = [
	{
		icon: <HiOutlineCubeTransparent />,
		title: "System design",
		text: "Scalable architecture, APIs and cloud.",
	},
	{
		icon: <HiOutlineDevicePhoneMobile />,
		title: "Every platform",
		text: "Web, iOS and Android from one developer.",
	},
	{
		icon: <HiOutlineUserGroup />,
		title: "Team leadership",
		text: "Code reviews, mentoring and clear standards.",
	},
	{
		icon: <HiOutlineSparkles />,
		title: "AI engineering",
		text: "LLM features, RAG and agents in production.",
	},
];

const FACTS = [
	{ icon: <FiBriefcase />, label: "Role", value: "Full Stack & AI Engineer" },
	{ icon: <FiClock />, label: "Experience", value: "6+ years" },
	{ icon: <FiMapPin />, label: "Location", value: "Tokyo, Japan" },
	{ icon: <FiGlobe />, label: "Working with", value: "Teams worldwide" },
];

const About = () => {
	const fadeUp = {
		hidden: { opacity: 0, y: 36 },
		visible: (i = 0) => ({
			opacity: 1,
			y: 0,
			transition: { duration: 0.7, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] },
		}),
	};

	return (
		<section className="about" id="about">
			<div className="container">
				<motion.div
					variants={fadeUp}
					initial="hidden"
					whileInView="visible"
					viewport={{ once: true, amount: 0.4 }}
					className="heading">
					<p className="heading-sub-text">Who I am</p>
					<p className="heading-text">
						A senior engineer who ships <span className="gradient-text">end to end</span>
					</p>
				</motion.div>

				<div className="about-grid">
					<motion.div
						variants={fadeUp}
						initial="hidden"
						whileInView="visible"
						viewport={{ once: true, amount: 0.3 }}
						className="about-content">
						<p>
							I&apos;m <strong>Sato Haruto</strong>, a senior full stack engineer in Tokyo. I build
							web and mobile products with <strong>React</strong>, <strong>Next.js</strong>,{" "}
							<strong>Node.js</strong>, <strong>React Native</strong> and <strong>Flutter</strong>.
						</p>
						<p>
							I also add <strong>AI</strong> to products: assistants, smart search and agents
							that save real time. I own the whole journey, from database to App Store.
						</p>

						<ul className="about-facts">
							{FACTS.map((f) => (
								<li key={f.label}>
									<span className="about-fact-icon">{f.icon}</span>
									<div>
										<small>{f.label}</small>
										<span>{f.value}</span>
									</div>
								</li>
							))}
						</ul>
					</motion.div>

					<div className="about-highlights">
						{HIGHLIGHTS.map((h, i) => (
							<motion.article
								key={h.title}
								custom={i}
								variants={fadeUp}
								initial="hidden"
								whileInView="visible"
								viewport={{ once: true, amount: 0.3 }}
								whileHover={{ y: -6 }}
								className="about-highlight glass-card">
								<span className="about-highlight-icon">{h.icon}</span>
								<h3>{h.title}</h3>
								<p>{h.text}</p>
							</motion.article>
						))}
					</div>
				</div>
			</div>
		</section>
	);
};

export default About;
