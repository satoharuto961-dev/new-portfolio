import React, { useEffect, useRef } from "react";

// Brand palette (matches --accent, --accent-2, --accent-3 in App.css)
const COLORS = ["56, 189, 248", "139, 92, 246", "52, 211, 153"];
const LINK_DISTANCE = 140;
const MOUSE_RADIUS = 180;

const BackgroundCanvas = () => {
	const canvasRef = useRef(null);

	useEffect(() => {
		const canvas = canvasRef.current;
		const ctx = canvas.getContext("2d");
		const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

		let width = 0;
		let height = 0;
		let dpr = 1;
		let particles = [];
		let shootingStars = [];
		let ripples = [];
		let frameId = null;
		let time = 0;
		let nextStarAt = 120; // frames until the next shooting star
		const mouse = { x: -9999, y: -9999 };
		let lastScrollY = window.scrollY;
		let scrollVelocity = 0; // smoothed px/frame, used for the streak effect

		const createParticles = () => {
			// density scales with viewport area, capped for performance
			const count = Math.min(120, Math.floor((width * height) / 14000));
			particles = Array.from({ length: count }, () => ({
				x: Math.random() * width,
				y: Math.random() * height,
				vx: (Math.random() - 0.5) * 0.35,
				vy: (Math.random() - 0.5) * 0.35,
				r: Math.random() * 1.6 + 0.6,
				phase: Math.random() * Math.PI * 2, // twinkle offset
				twinkle: Math.random() * 0.03 + 0.01, // twinkle speed
				color: COLORS[Math.floor(Math.random() * COLORS.length)],
			}));
		};

		const resize = () => {
			// mobile browsers fire resize when the address bar hides on scroll;
			// only rebuild the particles when the width really changes
			const widthChanged = window.innerWidth !== width;
			dpr = Math.min(window.devicePixelRatio || 1, 2);
			width = window.innerWidth;
			height = window.innerHeight;
			canvas.width = width * dpr;
			canvas.height = height * dpr;
			canvas.style.width = `${width}px`;
			canvas.style.height = `${height}px`;
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			if (widthChanged) createParticles();
			if (reduceMotion) draw();
		};

		const spawnShootingStar = () => {
			const fromLeft = Math.random() < 0.5;
			const speed = Math.random() * 4 + 7;
			shootingStars.push({
				x: fromLeft ? Math.random() * width * 0.5 : width * (0.5 + Math.random() * 0.5),
				y: -20,
				vx: (fromLeft ? 1 : -1) * speed * 0.8,
				vy: speed * 0.6,
				life: 1,
				color: COLORS[Math.floor(Math.random() * COLORS.length)],
			});
		};

		const step = () => {
			time += 1;
			scrollVelocity *= 0.88;

			for (const p of particles) {
				// gentle push away from the cursor
				const dx = p.x - mouse.x;
				const dy = p.y - mouse.y;
				const dist = Math.hypot(dx, dy);
				if (dist < MOUSE_RADIUS && dist > 0) {
					const force = (1 - dist / MOUSE_RADIUS) * 0.6;
					p.x += (dx / dist) * force;
					p.y += (dy / dist) * force;
				}

				p.x += p.vx;
				p.y += p.vy;

				if (p.x < -20) p.x = width + 20;
				else if (p.x > width + 20) p.x = -20;
				if (p.y < -20) p.y = height + 20;
				else if (p.y > height + 20) p.y = -20;
			}

			// shooting stars
			nextStarAt -= 1;
			if (nextStarAt <= 0) {
				spawnShootingStar();
				nextStarAt = 180 + Math.random() * 240; // every ~3-7s
			}
			for (const s of shootingStars) {
				s.x += s.vx;
				s.y += s.vy;
				s.life -= 0.012;
			}
			shootingStars = shootingStars.filter(
				(s) => s.life > 0 && s.y < height + 50 && s.x > -50 && s.x < width + 50
			);

			// click ripples
			for (const r of ripples) {
				r.radius += 3.2;
				r.life -= 0.02;
			}
			ripples = ripples.filter((r) => r.life > 0);
		};

		const draw = () => {
			ctx.clearRect(0, 0, width, height);
			ctx.lineCap = "round";

			// links between nearby particles
			for (let i = 0; i < particles.length; i++) {
				const a = particles[i];
				for (let j = i + 1; j < particles.length; j++) {
					const b = particles[j];
					const dx = a.x - b.x;
					const dy = a.y - b.y;
					const distSq = dx * dx + dy * dy;
					if (distSq < LINK_DISTANCE * LINK_DISTANCE) {
						const alpha = (1 - Math.sqrt(distSq) / LINK_DISTANCE) * 0.22;
						ctx.strokeStyle = `rgba(${a.color}, ${alpha})`;
						ctx.lineWidth = 0.7;
						ctx.beginPath();
						ctx.moveTo(a.x, a.y);
						ctx.lineTo(b.x, b.y);
						ctx.stroke();
					}
				}

				// links to the cursor
				const mdx = a.x - mouse.x;
				const mdy = a.y - mouse.y;
				const mDist = Math.hypot(mdx, mdy);
				if (mDist < MOUSE_RADIUS) {
					ctx.strokeStyle = `rgba(${a.color}, ${(1 - mDist / MOUSE_RADIUS) * 0.4})`;
					ctx.lineWidth = 0.8;
					ctx.beginPath();
					ctx.moveTo(a.x, a.y);
					ctx.lineTo(mouse.x, mouse.y);
					ctx.stroke();
				}
			}

			// particles: twinkle, and stretch into streaks while the page is scrolling
			const streak = Math.max(-60, Math.min(60, scrollVelocity * 1.2));
			for (const p of particles) {
				const pulse = 0.5 + 0.5 * Math.sin(time * p.twinkle + p.phase);
				const alpha = 0.45 + pulse * 0.5;
				const radius = p.r * (0.85 + pulse * 0.35);

				if (Math.abs(streak) > 1.5) {
					// the tail trails against the scroll direction: scrolling down draws it
					// above the star, so the stars appear to stream down with the page
					const tail = -streak * (p.r / 2.2);
					const gradient = ctx.createLinearGradient(p.x, p.y, p.x, p.y + tail);
					gradient.addColorStop(0, `rgba(${p.color}, ${alpha})`);
					gradient.addColorStop(1, `rgba(${p.color}, 0)`);
					ctx.strokeStyle = gradient;
					ctx.lineWidth = radius * 1.6;
					ctx.beginPath();
					ctx.moveTo(p.x, p.y);
					ctx.lineTo(p.x, p.y + tail);
					ctx.stroke();
				}

				ctx.fillStyle = `rgba(${p.color}, ${alpha})`;
				ctx.beginPath();
				ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
				ctx.fill();
			}

			// shooting stars
			for (const s of shootingStars) {
				const tailX = s.x - s.vx * 14;
				const tailY = s.y - s.vy * 14;
				const gradient = ctx.createLinearGradient(s.x, s.y, tailX, tailY);
				gradient.addColorStop(0, `rgba(${s.color}, ${0.9 * s.life})`);
				gradient.addColorStop(1, `rgba(${s.color}, 0)`);
				ctx.strokeStyle = gradient;
				ctx.lineWidth = 1.6;
				ctx.beginPath();
				ctx.moveTo(s.x, s.y);
				ctx.lineTo(tailX, tailY);
				ctx.stroke();
			}

			// click ripples
			for (const r of ripples) {
				ctx.strokeStyle = `rgba(${r.color}, ${r.life * 0.5})`;
				ctx.lineWidth = 1.2;
				ctx.beginPath();
				ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
				ctx.stroke();
			}
		};

		const loop = () => {
			step();
			draw();
			frameId = requestAnimationFrame(loop);
		};

		const onMouseMove = (e) => {
			mouse.x = e.clientX;
			mouse.y = e.clientY;
		};
		const onMouseLeave = () => {
			mouse.x = -9999;
			mouse.y = -9999;
		};
		const onScroll = () => {
			const delta = window.scrollY - lastScrollY;
			lastScrollY = window.scrollY;
			scrollVelocity += delta * 0.35;
		};
		const onClick = (e) => {
			ripples.push({
				x: e.clientX,
				y: e.clientY,
				radius: 4,
				life: 1,
				color: COLORS[Math.floor(Math.random() * COLORS.length)],
			});
		};
		const onVisibility = () => {
			if (reduceMotion) return;
			if (document.hidden) {
				cancelAnimationFrame(frameId);
				frameId = null;
			} else if (!frameId) {
				loop();
			}
		};

		resize();
		window.addEventListener("resize", resize);
		document.addEventListener("visibilitychange", onVisibility);
		if (!reduceMotion) {
			window.addEventListener("mousemove", onMouseMove);
			window.addEventListener("scroll", onScroll, { passive: true });
			window.addEventListener("click", onClick);
			document.addEventListener("mouseleave", onMouseLeave);
			loop();
		}

		return () => {
			cancelAnimationFrame(frameId);
			window.removeEventListener("resize", resize);
			window.removeEventListener("mousemove", onMouseMove);
			window.removeEventListener("scroll", onScroll);
			window.removeEventListener("click", onClick);
			document.removeEventListener("mouseleave", onMouseLeave);
			document.removeEventListener("visibilitychange", onVisibility);
		};
	}, []);

	return <canvas ref={canvasRef} className="bg-canvas" aria-hidden="true" />;
};

export default BackgroundCanvas;
