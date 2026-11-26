import React from "react";
import "../styles/Works.css";
import { motion } from "framer-motion";
import { WebProjects, MobileProjects } from "../data/WorksData";
import useMarquee from "../hooks/useMarquee";
import {
	HiOutlineArrowUpRight,
	HiOutlineGlobeAlt,
	HiOutlineDevicePhoneMobile,
	HiOutlineLockClosed,
} from "react-icons/hi2";
import { SiAppstore, SiGoogleplay } from "react-icons/si";

// Same speed for both rows; only the direction differs.
const MARQUEE_SPEED = 45; // px per second

const domainOf = (url) => {
	try {
		return new URL(url).hostname.replace(/^www\./, "");
	} catch {
		return "";
	}
};

const ProjectCard = ({ project, index, hidden, kind }) => {
	const { links = {} } = project;
	const primary = links.live || links.appStore || links.playStore;
	const tab = hidden ? { tabIndex: -1 } : {};

	const Visual = primary ? "a" : "div";
	const visualProps = primary
		? { href: primary, target: "_blank", rel: "noreferrer", "aria-label": `Open ${project.title}`, ...tab }
		: {};

	// What the mock window's address bar shows.
	const barLabel = links.live
		? domainOf(links.live)
		: [links.appStore && "App Store", links.playStore && "Google Play"].filter(Boolean).join(" · ") ||
		  project.status ||
		  "Private build";

	return (
		<article
			className={`project-card project-${kind}`}
			style={{ "--a": project.accent || "#38bdf8" }}
			aria-hidden={hidden || undefined}>
			<Visual className="project-visual" {...visualProps}>
				<span className="project-glow" aria-hidden="true" />
				<span className="project-grid" aria-hidden="true" />
				<div className="project-window">
					<div className="project-window-bar">
						<span className="dots" aria-hidden="true">
							<i />
							<i />
							<i />
						</span>
						<span className="project-window-url">
							{kind === "mobile" ? <HiOutlineDevicePhoneMobile /> : <HiOutlineLockClosed />}
							{barLabel}
						</span>
					</div>
					<div className="project-window-shot">
						<img
							src={project.image}
							alt={hidden ? "" : `${project.title} screenshot`}
							className="project-image"
							loading="lazy"
							draggable="false"
							style={project.imagePosition ? { objectPosition: project.imagePosition } : undefined}
						/>
					</div>
				</div>
			</Visual>

			<div className="project-body">
				<span className="project-number" aria-hidden="true">
					{String(index + 1).padStart(2, "0")}
				</span>
				<span className="project-category">
					<i aria-hidden="true" />
					{project.category}
				</span>
				<h3 className="project-title">{project.title}</h3>
				<p className="project-desc">{project.description}</p>
				<ul className="project-tags">
					{project.tags.slice(0, 4).map((t) => (
						<li key={t}>{t}</li>
					))}
				</ul>

				<div className="project-links">
					{links.live && (
						<a className="project-link primary" href={links.live} target="_blank" rel="noreferrer" {...tab}>
							Visit live site <HiOutlineArrowUpRight />
						</a>
					)}
					{links.appStore && (
						<a className="project-link" href={links.appStore} target="_blank" rel="noreferrer" {...tab}>
							<SiAppstore /> App Store
						</a>
					)}
					{links.playStore && (
						<a className="project-link" href={links.playStore} target="_blank" rel="noreferrer" {...tab}>
							<SiGoogleplay /> Google Play
						</a>
					)}
					{!primary && (
						<span className="project-link muted">
							<HiOutlineLockClosed /> {project.status || "Private"}
						</span>
					)}
				</div>
			</div>
		</article>
	);
};

const ProjectRow = ({ id, kind, title, icon, items, direction }) => {
	const trackRef = useMarquee({ speed: MARQUEE_SPEED, direction });

	return (
		<div className="container projects-group" aria-labelledby={`${id}-title`}>
			<motion.div
				className="projects-group-head"
				initial={{ opacity: 0, y: 20 }}
				whileInView={{ opacity: 1, y: 0 }}
				viewport={{ once: true }}
				transition={{ duration: 0.5 }}>
				<span className="projects-group-icon">{icon}</span>
				<h3 id={`${id}-title`} className="projects-group-title">
					{title}
				</h3>
				<span className="projects-group-count">{items.length}</span>
				<span className="projects-group-line" aria-hidden="true" />
				<span className="projects-group-hint">
					{direction < 0 ? "←" : "→"} drag or hover to pause
				</span>
			</motion.div>

			<div className="projects-marquee">
				<div className="projects-track" ref={trackRef}>
					{items.map((p, i) => (
						<ProjectCard key={p.id} project={p} index={i} kind={kind} />
					))}
					{/* duplicate set for a seamless loop */}
					{items.map((p, i) => (
						<ProjectCard key={`${p.id}-clone`} project={p} index={i} kind={kind} hidden />
					))}
				</div>
			</div>
		</div>
	);
};

const Works = () => {
	return (
		<section className="works" id="works">
			<div className="container works-heading-wrap">
				<motion.div
					initial={{ opacity: 0, y: 24 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true }}
					transition={{ duration: 0.6 }}
					className="heading">
					<p className="heading-sub-text">Selected work</p>
					<p className="heading-text">
						Products I have <span className="gradient-text">designed, built and shipped</span>
					</p>
					<p className="heading-lead">Web platforms and mobile apps used by real customers.</p>
				</motion.div>
			</div>

			<ProjectRow
				id="web-projects"
				kind="web"
				title="Web Projects"
				icon={<HiOutlineGlobeAlt />}
				items={WebProjects}
				direction={-1}
			/>
			<ProjectRow
				id="mobile-projects"
				kind="mobile"
				title="Mobile Apps"
				icon={<HiOutlineDevicePhoneMobile />}
				items={MobileProjects}
				direction={1}
			/>
		</section>
	);
};

export default Works;
