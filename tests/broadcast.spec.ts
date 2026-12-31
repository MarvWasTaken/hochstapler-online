import { test, expect } from "@playwright/test";

test("Zehn vollständige Antworten ohne Scrollen", async ({ page }) => {
	const players = Array.from({ length: 10 }, (_, i) => ({
		id: String(i),
		name: "W".repeat(20) + i,
		rank: 1,
		total: 123,
		active: true,
		online: true,
		voted: i < 5,
	}));
	const ids = players.map((p) => p.id);
	const reveals = ids.map((id) => ({ id, text: "W".repeat(159) + id }));
	let send: (phase: string, count: number) => void = () => {
		throw Error("Kein Broadcast");
	};
	await page.routeWebSocket("**/live", (ws) => {
		send = (phase, count) =>
			ws.send(
				JSON.stringify({
					phase,
					step: phase + count,
					players,
					me: "",
					admin: false,
					count: 1,
					config: { k: 4, limit: 0 },
					q: phase === "ROUND_RESULTS" ? "Frage ".repeat(50) : undefined,
					voted: 5,
					reveals: reveals.slice(0, count),
					result:
						phase === "ROUND_RESULTS"
							? {
									alt: "Alternative ".repeat(25),
									imps: ids.slice(0, 4),
									votes: Object.fromEntries(
										ids.map((id, i) => [
											id,
											[1, 2, 3, 4].map((n) => ids[(i + n) % 10]),
										]),
									),
									scores: Object.fromEntries(
										ids.map((id) => [id, { hits: 1, bluffs: 2, points: 3 }]),
									),
								}
							: undefined,
				}),
			);
		send("ANSWER_REVEAL", 1);
	});
	await page.goto("/?show=ABCDEF");
	const cards = page.locator(".answers article");
	await expect(cards).toHaveCount(1);
	await page.evaluate(() => document.fonts.ready);
	for (const [width, height] of [
		[1280, 720],
		[1920, 1080],
		[1024, 768],
		[844, 390],
		[390, 844],
	]) {
		await page.setViewportSize({ width, height });
		for (const phase of [
			"ANSWER_REVEAL",
			"DISCUSSION",
			"VOTING",
			"ROUND_RESULTS",
		]) {
			for (const count of phase === "ANSWER_REVEAL"
				? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
				: [10]) {
				send(phase, count);
				await expect(cards).toHaveCount(count);
				await expect(page.locator("main>h2")).toHaveText(
					{
						ANSWER_REVEAL: "Aufdecken",
						DISCUSSION: "Diskussion",
						VOTING: "Abstimmung",
						ROUND_RESULTS: "Auflösung",
					}[phase] || "",
				);
				await expect(page.locator(".answers h3")).toHaveText(
					reveals.slice(0, count).map((x) => x.text),
				);
				await expect
					.poll(
						() =>
							page.evaluate(() => {
								const nodes = [
									document.documentElement,
									...document.querySelectorAll<HTMLElement>(
										".card,.answers article,.question,.person,.qr-open svg",
									),
								];
								return nodes
									.filter((el) => {
										const box = el.getBoundingClientRect();
										return (
											el.scrollTop !== 0 ||
											(el.matches("html,.card") &&
												el.scrollHeight > el.clientHeight) ||
											(el.matches("html,.card") &&
												el.scrollWidth > el.clientWidth) ||
											box.bottom > innerHeight + 1 ||
											box.right > innerWidth + 1
										);
									})
									.map((el) => [
										el.className,
										el.scrollHeight,
										el.clientHeight,
										el.scrollWidth,
										el.clientWidth,
									]);
							}),
						{ timeout: 2500, message: [width, height, phase, count].join(" ") },
					)
					.toEqual([]);
			}
		}
	}
});
