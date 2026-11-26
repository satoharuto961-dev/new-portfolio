import React from "react";
import "../styles/Workflow.css";
import { motion } from "framer-motion";
import { WorkflowSteps, WorkflowPrinciples } from "../data/WorkflowData";
import {
	HiOutlineMegaphone,
	HiOutlineEye,
	HiOutlineHandRaised,
	HiOutlineCalendarDays,
} from "react-icons/hi2";

// One distinct geometric shape per stage (viewBox 0 0 100 100).
const SHAPES = {
	circle: <circle cx="50" cy="50" r="44" />,
	triangle: <polygon points="50,7 94,88 6,88" />,
	square: <rect x="9" y="9" width="82" height="82" rx="12" />,
	hexagon: <polygon points="50,5 89,27.5 89,72.5 50,95 11,72.5 11,27.5" />,
	diamond: <polygon points="50,4 96,50 50,96 4,50" />,
	star: (
		<polygon points="50,6 65.3,31 93.7,37.8 74.7,60 77,89.2 50,78 23,89.2 25.3,60 6.3,37.8 34.7,31" />
	),
};

// Colour steps from sky to violet so the sequence reads left to right.
const COLORS = ["#38bdf8", "#4cb0fa", "#60a5fa", "#7a92f8", "#8b7cf6", "#a78bfa"];

const PRINCIPLE_ICONS = {
	communication: <HiOutlineMegaphone />,
	transparency: <HiOutlineEye />,
	ownership: <HiOutlineHandRaised />,
	deadline: <HiOutlineCalendarDays />,
};

const Workflow = () => {
	const fadeUp = {
		hidden: { opacity: 0, y: 36 },
		visible: (i = 0) => ({
			opacity: 1,
			y: 0,
			transition: { duration: 0.65, delay: (i % 4) * 0.1, ease: [0.22, 1, 0.36, 1] },
		}),
	};

	const stepIn = {
		hidden: { opacity: 0, y: 24 },
		visible: (i) => ({
			opacity: 1,
			y: 0,
			transition: { duration: 0.55, delay: 0.15 + i * 0.12, ease: [0.22, 1, 0.36, 1] },
		}),
	};

	const nodeIn = {
		hidden: { scale: 0.4, rotate: -30, opacity: 0 },
		visible: (i) => ({
			scale: 1,
			rotate: 0,
			opacity: 1,
			transition: { type: "spring", stiffness: 260, damping: 18, delay: 0.15 + i * 0.12 },
		}),
	};

	const lineDraw = { duration: 1.2, delay: 0.1, ease: [0.22, 1, 0.36, 1] };

	return (
		<section className="workflow" id="workflow">
			<div className="container">
				<motion.div
					variants={fadeUp}
					initial="hidden"
					whileInView="visible"
					viewport={{ once: true, amount: 0.4 }}
					className="heading">
					<p className="heading-sub-text">How I work</p>
					<p className="heading-text">
						From <span className="gradient-text">idea to launch</span>
					</p>
					<p className="heading-lead">Six clear steps. You always know what comes next.</p>
				</motion.div>

				<motion.ol
					className="wf-track"
					initial="hidden"
					whileInView="visible"
					viewport={{ once: true, amount: 0.2 }}>
					{/* connector line: horizontal on desktop, vertical on smaller screens */}
					<span className="wf-line wf-line-h" aria-hidden="true">
						<motion.span
							className="wf-line-fill"
							variants={{ hidden: { scaleX: 0 }, visible: { scaleX: 1, transition: lineDraw } }}
						/>
					</span>
					<span className="wf-line wf-line-v" aria-hidden="true">
						<motion.span
							className="wf-line-fill"
							variants={{ hidden: { scaleY: 0 }, visible: { scaleY: 1, transition: lineDraw } }}
						/>
					</span>

					{WorkflowSteps.map((step, i) => (
						<li key={step.id} className="wf-step" style={{ "--c": COLORS[i % COLORS.length] }}>
							<motion.div className={`wf-node wf-${step.shape}`} custom={i} variants={nodeIn}>
								<svg viewBox="0 0 100 100" aria-hidden="true">
									{SHAPES[step.shape]}
								</svg>
								<span className="wf-num">{String(i + 1).padStart(2, "0")}</span>
							</motion.div>

							<motion.div className="wf-body" custom={i} variants={stepIn}>
								<h3 className="wf-title">{step.title}</h3>
								<p className="wf-subtitle">{step.subtitle}</p>
								<p className="wf-desc">{step.description}</p>
								<ul className="wf-outputs">
									{step.outputs.map((o) => (
										<li key={o}>{o}</li>
									))}
								</ul>
							</motion.div>
						</li>
					))}
				</motion.ol>

				<div className="workflow-principles">
					{WorkflowPrinciples.map((p, i) => (
						<motion.div
							key={p.title}
							custom={i}
							variants={fadeUp}
							initial="hidden"
							whileInView="visible"
							viewport={{ once: true, amount: 0.3 }}
							className="workflow-principle">
							<span className="principle-icon">{PRINCIPLE_ICONS[p.icon]}</span>
							<div>
								<p className="principle-title">{p.title}</p>
								<p className="principle-text">{p.text}</p>
							</div>
						</motion.div>
					))}
				</div>
			</div>
		</section>
	);
};

export default Workflow;
