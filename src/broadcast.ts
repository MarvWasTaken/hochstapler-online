import { useLayoutEffect } from "react";
import type { View } from "./game";

// Measure real wrapping, including unbroken words and fallback fonts.
// Try balanced grids first and keep the largest font that fits both axes.
function fit(panel: HTMLElement, columns: number[], maximum: number) {
	let best = 0;
	let layout = columns[0];
	for (const count of columns) {
		panel.style.setProperty("--columns", String(count));
		let low = best + 1,
			high = maximum;
		while (low <= high) {
			const size = Math.floor((low + high) / 2);
			panel.style.fontSize = size + "px";
			if (
				panel.scrollHeight <= panel.clientHeight &&
				panel.scrollWidth <= panel.clientWidth
			) {
				best = size;
				layout = count;
				low = size + 1;
			} else high = size - 1;
		}
		if (best === maximum) break;
	}
	panel.style.setProperty("--columns", String(layout));
	panel.style.fontSize = Math.max(1, best) + "px";
	panel.scrollTop = 0;
}
export function useBroadcastLayout(view: View | undefined) {
	const compact =
		!!view &&
		view.reveals.length > 0 &&
		view.reveals.length <= 10 &&
		["ANSWER_REVEAL", "DISCUSSION", "VOTING", "ROUND_RESULTS"].includes(
			view.phase,
		);
	useLayoutEffect(() => {
		if (!view) return;
		const stage = document.querySelector<HTMLElement>(".screen section.card");
		const scores = document.querySelector<HTMLElement>(".screen aside");
		if (!stage || !scores) return;
		if (!compact) {
			stage.scrollTop = view.phase === "ANSWER_REVEAL" ? stage.scrollHeight : 0;
			return;
		}
		function measure() {
			if (!stage || !scores || !view) return;
			const n = view.reveals.length;
			const wide = stage.clientWidth > stage.clientHeight;
			const choices = (wide ? [2, 3, 4, 5, 1] : [1, 2, 3]).filter(
				(c) => c <= n,
			);
			fit(
				stage,
				choices,
				Math.ceil(Math.min(innerHeight * 0.04, innerWidth * 0.035)),
			);
			if (view.players.length <= 10)
				fit(
					scores,
					[1],
					Math.ceil(Math.min(innerHeight * 0.028, innerWidth * 0.022)),
				);
		}
		measure();
		const observer = new ResizeObserver(measure);
		for (const element of [stage, scores])
			observer.observe(element, { box: "border-box" });
		document.fonts.addEventListener("loadingdone", measure);
		return () => {
			observer.disconnect();
			document.fonts.removeEventListener("loadingdone", measure);
			for (const panel of [stage, scores]) {
				panel.style.removeProperty("font-size");
				panel.style.removeProperty("--columns");
			}
		};
	}, [view, compact]);
	return compact;
}
