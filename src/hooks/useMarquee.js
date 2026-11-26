import { useEffect, useRef } from "react";

/**
 * Infinite, constant-speed marquee driven by requestAnimationFrame.
 * The track must render its items twice; the offset wraps every half-width.
 * - direction: -1 moves left, 1 moves right
 * - speed: pixels per second
 * Pauses on hover/focus, supports mouse/touch dragging and respects reduced motion.
 */
const useMarquee = ({ speed = 40, direction = -1 } = {}) => {
	const trackRef = useRef(null);
	const state = useRef({
		offset: 0,
		paused: false,
		dragging: false,
		moved: false,
		startX: 0,
		startOffset: 0,
		visible: true,
	});

	useEffect(() => {
		const track = trackRef.current;
		if (!track) return undefined;
		const s = state.current;
		const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

		const wrap = () => {
			const half = track.scrollWidth / 2;
			if (!half) return;
			while (s.offset <= -half) s.offset += half;
			while (s.offset > 0) s.offset -= half;
		};

		const paint = () => {
			track.style.transform = `translate3d(${s.offset}px, 0, 0)`;
		};

		let raf;
		let last = performance.now();
		const tick = (now) => {
			const dt = Math.min(0.05, (now - last) / 1000);
			last = now;
			if (s.visible && !s.paused && !s.dragging && !reduceMotion) {
				s.offset += direction * speed * dt;
				wrap();
				paint();
			}
			raf = requestAnimationFrame(tick);
		};
		wrap();
		paint();
		raf = requestAnimationFrame(tick);

		// Skip work while the row is off-screen.
		let io;
		if (typeof IntersectionObserver !== "undefined") {
			io = new IntersectionObserver(([entry]) => {
				s.visible = entry.isIntersecting;
			});
			io.observe(track);
		}

		// Pointer drag (mouse, pen and touch; vertical page scroll stays native via touch-action).
		const onDown = (e) => {
			if (e.pointerType === "mouse" && e.button !== 0) return;
			s.dragging = true;
			s.moved = false;
			s.startX = e.clientX;
			s.startOffset = s.offset;
			track.classList.add("is-dragging");
		};
		const onMove = (e) => {
			if (!s.dragging) return;
			const dx = e.clientX - s.startX;
			if (Math.abs(dx) > 5 && !s.moved) {
				s.moved = true;
				track.setPointerCapture?.(e.pointerId);
			}
			s.offset = s.startOffset + dx;
			wrap();
			paint();
		};
		const onUp = (e) => {
			if (!s.dragging) return;
			s.dragging = false;
			track.classList.remove("is-dragging");
			track.releasePointerCapture?.(e.pointerId);
			if (e.pointerType !== "mouse") s.paused = false;
		};
		// Swallow the click that ends a drag so links don't open.
		const onClick = (e) => {
			if (s.moved) {
				e.preventDefault();
				e.stopPropagation();
				s.moved = false;
			}
		};
		const pause = () => (s.paused = true);
		const resume = () => (s.paused = false);
		const onFocusOut = (e) => {
			if (!track.contains(e.relatedTarget)) resume();
		};
		const preventNativeDrag = (e) => e.preventDefault();

		track.addEventListener("pointerdown", onDown);
		window.addEventListener("pointermove", onMove);
		window.addEventListener("pointerup", onUp);
		window.addEventListener("pointercancel", onUp);
		track.addEventListener("click", onClick, true);
		track.addEventListener("mouseenter", pause);
		track.addEventListener("mouseleave", resume);
		track.addEventListener("focusin", pause);
		track.addEventListener("focusout", onFocusOut);
		track.addEventListener("dragstart", preventNativeDrag);
		window.addEventListener("resize", wrap);

		return () => {
			cancelAnimationFrame(raf);
			io?.disconnect();
			track.removeEventListener("pointerdown", onDown);
			window.removeEventListener("pointermove", onMove);
			window.removeEventListener("pointerup", onUp);
			window.removeEventListener("pointercancel", onUp);
			track.removeEventListener("click", onClick, true);
			track.removeEventListener("mouseenter", pause);
			track.removeEventListener("mouseleave", resume);
			track.removeEventListener("focusin", pause);
			track.removeEventListener("focusout", onFocusOut);
			track.removeEventListener("dragstart", preventNativeDrag);
			window.removeEventListener("resize", wrap);
		};
	}, [speed, direction]);

	return trackRef;
};

export default useMarquee;
