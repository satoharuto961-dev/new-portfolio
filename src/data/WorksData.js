import lookPriorImg from "../images/work (1).png";
import notifiImg from "../images/work (2).png";
import resilienceSoftImg from "../images/work (3).png";
import metaflowImg from "../images/work (4).png";
import viboxImg from "../images/work (5).png";
import credexonImg from "../images/work (6).png";
import eyefitImg from "../images/work (7).png";

import infaticaImg from "../images/projects/infatica.jpg";
import roboapplyImg from "../images/projects/roboapply.jpg";
import gladiaImg from "../images/projects/gladia.jpg";
import adalineImg from "../images/projects/adaline.jpg";
import foxClubImg from "../images/projects/fox-club-automation.jpg";
import synroImg from "../images/projects/synro.jpg";

import fishingImg from "../images/projects/fishing-in-denmark.jpg";
import boxheroImg from "../images/projects/boxhero.jpg";
import kasookooImg from "../images/projects/kasookoo.jpg";
import dryEyeImg from "../images/projects/dry-eye-follow-up.jpg";
import healthTunnelImg from "../images/projects/health-tunnel.jpg";
import v2vpnImg from "../images/projects/v2vpn.jpg";
import chatswapImg from "../images/projects/chatswap.jpg";
import transitpayImg from "../images/projects/transitpay.jpg";
import takingMondayImg from "../images/projects/taking-monday.jpg";

/*
 * links: { live, appStore, playStore } — any subset; none means private / NDA.
 * imagePosition: optional CSS object-position for the cover crop.
 */

export const WebProjects = [
	{
		id: "metaflow",
		accent: "#8b5cf6",
		title: "Metaflow",
		category: "AI / MarTech",
		description: "AI marketing agents for SEO, ads and outbound that drive pipeline.",
		image: metaflowImg,
		tags: ["AI Agents", "SEO", "Growth"],
		links: { live: "https://metaflow.life/" },
	},
	{
		id: "roboapply",
		accent: "#22c55e",
		title: "RoboApply",
		category: "AI / SaaS",
		description: "AI that applies to jobs for you, with tailored resumes and interview coaching.",
		image: roboapplyImg,
		tags: ["React", "Node.js", "Python", "OpenAI", "AWS"],
		links: { live: "https://roboapply.co/" },
	},
	{
		id: "adaline",
		accent: "#f97316",
		title: "Adaline AI",
		category: "AI / SaaS",
		description: "Build, test and monitor AI prompts and apps at scale.",
		image: adalineImg,
		tags: ["React", "Node.js", "OpenAI", "LangChain"],
		links: { live: "https://www.adaline.ai/" },
	},
	{
		id: "gladia",
		accent: "#c084fc",
		title: "Gladia",
		category: "AI / Speech API",
		description: "Real-time speech-to-text API in 100+ languages.",
		image: gladiaImg,
		tags: ["React", "Node.js", "Whisper", "WebSocket", "AWS"],
		links: { live: "https://www.gladia.io/" },
	},
	{
		id: "eyefit",
		accent: "#14b8a6",
		title: "eyefit.ai",
		category: "HealthTech",
		description: "Doctor-led eye care, powered by AI.",
		image: eyefitImg,
		tags: ["AI", "Healthcare", "Web App"],
		links: { live: "https://eyefit.ai/" },
	},
	{
		id: "synro",
		accent: "#38bdf8",
		title: "SynRo",
		category: "HealthTech",
		description: "Smart eye care: track comfort and get personal guidance.",
		image: synroImg,
		tags: ["React", "Vite", "Node.js", "MongoDB"],
		links: { live: "https://synro.life" },
	},
	{
		id: "infatica",
		accent: "#6366f1",
		title: "Infatica",
		category: "Data / Infrastructure",
		description: "Proxy and data-collection platform with 20M+ IPs worldwide.",
		image: infaticaImg,
		tags: ["React", "Python", "Go", "MongoDB", "Redis"],
		links: { live: "https://infatica.io/" },
	},
	{
		id: "notifi-network",
		accent: "#f43f5e",
		title: "notifi.Network",
		category: "Web3",
		description: "Notification infrastructure for web3 apps and wallets.",
		image: notifiImg,
		tags: ["Web3", "Engagement", "Platform"],
		links: { live: "https://notifi.network/" },
	},
	{
		id: "credexon",
		accent: "#eab308",
		title: "Credexon",
		category: "SaaS",
		description: "Gamification API that boosts loyalty and retention.",
		image: credexonImg,
		tags: ["API Integration", "Engagement", "B2B"],
		links: { live: "https://credexon.com/" },
	},
	{
		id: "lookprior",
		accent: "#ec4899",
		title: "LookPrior",
		category: "E-Commerce",
		description: "Marketplace where sellers list items with photos and video.",
		image: lookPriorImg,
		tags: ["Marketplace", "Mobile", "E-Commerce"],
		links: { live: "https://about.lookprior.com/" },
	},
	{
		id: "vibox",
		accent: "#ef4444",
		title: "VIBOX Gaming",
		category: "E-Commerce",
		description: "Online store for high-performance gaming PCs.",
		image: viboxImg,
		tags: ["E-Commerce", "Gaming PCs", "Retail"],
		links: { live: "https://stage.vibox.com/" },
	},
	{
		id: "fox-club-automation",
		accent: "#10b981",
		title: "Fox Club Automation",
		category: "Automation",
		description: "Automated golf tee-time booking with a live dashboard.",
		image: foxClubImg,
		tags: ["Python", "React", "Vite", "REST API"],
		links: { live: "https://automation.whitelotusbk.ai/" },
	},
	{
		id: "resilience-soft",
		accent: "#3b82f6",
		title: "Resilience Soft",
		category: "Agency",
		description: "Corporate website for a software consultancy.",
		image: resilienceSoftImg,
		tags: ["Consulting", "Enterprise", "Web Development"],
		links: { live: "https://www.resiliencesoft.com/" },
	},
];

export const MobileProjects = [
	{
		id: "transitpay",
		accent: "#3b82f6",
		title: "TransitPay",
		category: "FinTech",
		description: "Accept card payments anywhere with just a phone.",
		image: transitpayImg,
		imagePosition: "center 28%",
		tags: ["React Native", "Supabase", "PostgreSQL", "OpenAI"],
		links: {},
		status: "MVP",
	},
	{
		id: "boxhero",
		accent: "#6d8bff",
		title: "BoxHero",
		category: "Business",
		description: "Simple inventory tracking with barcode scanning.",
		image: boxheroImg,
		tags: ["Flutter", "Firebase", "Node.js", "WebRTC"],
		links: {
			appStore: "https://apps.apple.com/us/app/inventory-management-boxhero/id1325512157",
			playStore: "https://play.google.com/store/apps/details?id=com.bgpworks.boxhero",
		},
	},
	{
		id: "kasookoo",
		accent: "#f59e0b",
		title: "Kasookoo",
		category: "Communication",
		description: "A full business phone system in one app.",
		image: kasookooImg,
		tags: ["Kotlin", "Swift", "LiveKit / WebRTC", "Firebase"],
		links: {
			appStore: "https://apps.apple.com/us/app/kasookoo/id1451964697",
			playStore: "https://play.google.com/store/apps/details?id=com.kasookoo.android",
		},
	},
	{
		id: "health-tunnel",
		accent: "#a855f7",
		title: "Health Tunnel",
		category: "HealthTech",
		description: "Weight loss, clinics and pharmacy in one health app.",
		image: healthTunnelImg,
		tags: ["Flutter", "Dart", "Node.js", "MongoDB"],
		links: { playStore: "https://play.google.com/store/apps/details?id=com.healthtunnel" },
	},
	{
		id: "fishing-in-denmark",
		accent: "#0ea5e9",
		title: "Fishing in Denmark",
		category: "Travel / Maps",
		description: "Map of 1,600+ fishing spots across Denmark.",
		image: fishingImg,
		tags: ["Kotlin", "Swift", "Google Maps SDK", "Firebase"],
		links: {
			appStore: "https://apps.apple.com/us/app/fishing-in-denmark/id1574456738",
			playStore: "https://play.google.com/store/apps/details?id=fishing.in.denmark",
		},
	},
	{
		id: "dry-eye-follow-up",
		accent: "#06b6d4",
		title: "Dry Eye Follow-Up",
		category: "HealthTech",
		description: "Track dry-eye symptoms and share results with your doctor.",
		image: dryEyeImg,
		tags: ["Kotlin", "Swift", "Node.js", "Firebase"],
		links: {
			playStore: "https://play.google.com/store/apps/details?id=com.sbmsistemi.dryeyefollowup",
		},
	},
	{
		id: "chatswap",
		accent: "#ec4899",
		title: "ChatSwap",
		category: "Social",
		description: "Share skills through stories, live streams and video calls.",
		image: chatswapImg,
		tags: ["Kotlin", "Swift", "Node.js", "Mapbox"],
		links: {
			playStore: "https://play.google.com/store/apps/details?id=com.globalnetwork.chatswop&hl=en",
		},
	},
	{
		id: "v2vpn",
		accent: "#22c55e",
		title: "V2VPN",
		category: "Utility",
		description: "Fast, free VPN with one-tap connect.",
		image: v2vpnImg,
		tags: ["Kotlin", "Swift", "Java", "Node.js"],
		links: { playStore: "https://play.google.com/store/apps/details?id=com.wrongchao.v2vpn" },
	},
	{
		id: "taking-monday",
		accent: "#84cc16",
		title: "Taking Monday",
		category: "Community",
		description: "Community app with live counters and a shared wall.",
		image: takingMondayImg,
		imagePosition: "center center",
		tags: ["React Native", "Expo", "Firebase", "OpenAI"],
		links: {},
		status: "Private build",
	},
];
