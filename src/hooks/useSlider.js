import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Scroll-snap slider: arrows, dots, mouse drag and optional autoplay.
 * Attach `trackRef` + `trackProps` to the scrolling element and spread
 * `hoverProps` on the wrapper to pause autoplay on hover/focus/touch.
 */
const useSlider = (count, { autoplay = 0 } = {}) => {
	const trackRef = useRef(null);
	const drag = useRef({ moved: false, startX: 0, startLeft: 0 });
	const [active, setActive] = useState(0);
	const [pages, setPages] = useState(1);
	const [paused, setPaused] = useState(false);

	// Width of one slide including the gap, and how many slides fit in view.
	const measure = useCallback(() => {
		const track = trackRef.current;
		if (!track || !track.children.length) return { step: 1, perView: 1 };
		const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
		const step = track.children[0].offsetWidth + gap || 1;
		const perView = Math.max(1, Math.round((track.clientWidth + gap) / step));
		return { step, perView };
	}, []);

	const updatePages = useCallback(() => {
		const { perView } = measure();
		setPages(Math.max(1, count - perView + 1));
	}, [measure, count]);

	const goTo = useCallback(
		(i) => {
			const track = trackRef.current;
			if (!track) return;
			const { step } = measure();
			const target = (i + pages) % pages;
			track.scrollTo({ left: target * step, behavior: "smooth" });
		},
		[measure, pages]
	);

	const reset = useCallback(() => {
		const track = trackRef.current;
		if (track) track.scrollTo({ left: 0 });
		setActive(0);
	}, []);

	const onScroll = () => {
		const track = trackRef.current;
		if (!track) return;
		const { step } = measure();
		setActive(Math.min(pages - 1, Math.round(track.scrollLeft / step)));
	};

	// Re-measure whenever the track's size or slide count changes.
	useEffect(() => {
		const track = trackRef.current;
		updatePages();
		if (!track || typeof ResizeObserver === "undefined") {
			window.addEventListener("resize", updatePages);
			return () => window.removeEventListener("resize", updatePages);
		}
		const ro = new ResizeObserver(updatePages);
		ro.observe(track);
		return () => ro.disconnect();
	}, [updatePages]);

	useEffect(() => {
		if (!autoplay) return undefined;
		const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		if (paused || reduceMotion || pages < 2) return undefined;
		const id = setInterval(() => goTo(active + 1), autoplay);
		return () => clearInterval(id);
	}, [autoplay, active, paused, pages, goTo]);

	// Mouse drag-to-scroll (touch devices already scroll natively).
	const onMouseDown = (e) => {
		if (e.button !== 0) return;
		const track = trackRef.current;
		if (!track) return;
		drag.current = { moved: false, startX: e.pageX, startLeft: track.scrollLeft };
		track.classList.add("is-dragging");

		const onMove = (ev) => {
			const dx = ev.pageX - drag.current.startX;
			if (Math.abs(dx) > 5) drag.current.moved = true;
			track.scrollLeft = drag.current.startLeft - dx;
		};

		const onUp = (ev) => {
			window.removeEventListener("mousemove", onMove);
			window.removeEventListener("mouseup", onUp);
			track.classList.remove("is-dragging");
			if (!drag.current.moved) return;
			const { step } = measure();
			const dx = ev.pageX - drag.current.startX;
			const startIndex = Math.round(drag.current.startLeft / step);
			// A short flick still advances one slide in the drag direction.
			let target = Math.round(track.scrollLeft / step);
			if (target === startIndex && Math.abs(dx) > 40) target += dx < 0 ? 1 : -1;
			target = Math.max(0, Math.min(pages - 1, target));
			track.scrollTo({ left: target * step, behavior: "smooth" });
		};

		window.addEventListener("mousemove", onMove);
		window.addEventListener("mouseup", onUp);
	};

	// Swallow the click that follows a drag so links inside slides don't fire.
	const onClickCapture = (e) => {
		if (drag.current.moved) {
			e.preventDefault();
			e.stopPropagation();
			drag.current.moved = false;
		}
	};

	return {
		trackRef,
		active,
		pages,
		goTo,
		reset,
		trackProps: {
			ref: trackRef,
			onScroll,
			onMouseDown,
			onClickCapture,
			onDragStart: (e) => e.preventDefault(),
		},
		hoverProps: {
			onMouseEnter: () => setPaused(true),
			onMouseLeave: () => setPaused(false),
			onFocus: () => setPaused(true),
			onBlur: () => setPaused(false),
			onTouchStart: () => setPaused(true),
		},
	};
};

export default useSlider;
