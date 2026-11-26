export const WorkflowSteps = [
	{
		id: "discover",
		shape: "circle",
		title: "Discover",
		subtitle: "Requirements",
		description: "Understand your goals, users and scope.",
		outputs: ["Project brief", "User stories", "Priorities"],
	},
	{
		id: "plan",
		shape: "triangle",
		title: "Plan",
		subtitle: "Architecture",
		description: "Pick the stack and map out milestones.",
		outputs: ["Tech stack", "System design", "Roadmap"],
	},
	{
		id: "design",
		shape: "square",
		title: "Design",
		subtitle: "UI / UX",
		description: "Prototype the UI for your approval.",
		outputs: ["Wireframes", "Prototype", "Design system"],
	},
	{
		id: "build",
		shape: "hexagon",
		title: "Build",
		subtitle: "Agile sprints",
		description: "Weekly sprints with live demos.",
		outputs: ["Weekly demos", "Staging link", "Clean code"],
	},
	{
		id: "test",
		shape: "diamond",
		title: "Test",
		subtitle: "Quality",
		description: "Test, audit and polish every release.",
		outputs: ["Automated tests", "Perf audit", "Security review"],
	},
	{
		id: "launch",
		shape: "star",
		title: "Launch",
		subtitle: "Release",
		description: "Ship to web and stores, then support.",
		outputs: ["Deployment", "Store release", "Handover docs"],
	},
];

export const WorkflowPrinciples = [
	{
		icon: "communication",
		title: "Clear communication",
		text: "Regular updates and quick replies.",
	},
	{
		icon: "transparency",
		title: "Transparency",
		text: "Shared board, staging and repo access.",
	},
	{
		icon: "ownership",
		title: "Ownership",
		text: "I treat your product like my own.",
	},
	{
		icon: "deadline",
		title: "On-time delivery",
		text: "Realistic estimates and clear milestones.",
	},
];
