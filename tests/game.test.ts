import { pairs } from "../src/pairs";
import { test, expect } from "vitest";
import {
	lobby,
	add,
	play,
	snapshot,
	create,
	join,
	allowance,
	type Action,
} from "../src/game";
function game(k = 2) {
	const s = lobby({
		k,
		host: "Host",
		alternative: true,
		limit: 0,
		late: true,
		shuffle: true,
	});
	for (let i = 1; i < 5; i++) add(s, "Name" + i);
	const ids = s.players.map((x) => x.id);
	function act(a: Action, p = s.host) {
		play(s, p, s.step, a);
	}
	const setup = {
		type: "setup",
		k,
		ask: ids[1],
		alternative: true,
		shuffle: true,
	} as const;
	function start() {
		act(setup);
		act({ type: "questions", q: "Original", alt: "Andere" }, ids[1]);
		act({ type: "start" });
	}
	function poll() {
		start();
		for (const p of ids) act({ type: "answer", answer: p }, p);
		for (const _ of ids) act({ type: "reveal" });
		act({ type: "discuss" });
		act({ type: "poll" });
	}
	return { s, ids, act, setup, start, poll };
}
test("Eingaben, Namen, Mehrheit und Rechte", () => {
	const { s, act, setup, ids } = game();
	expect(create.safeParse({ ...s.config, k: 0 }).success).toBe(false);
	expect(join.safeParse({ name: "<script>" }).success).toBe(false);
	expect(() => add(s, "HOST")).toThrow();
	expect(() => act({ ...setup, k: 3 })).toThrow();
	expect(() => act(setup, ids[2])).toThrow();
	expect(() => act({ type: "start" })).toThrow();
	act(setup);
	expect(() => act({ type: "questions", q: "a", alt: "b" })).toThrow();
});
test("unabhängige Auslosung ohne Fragesteller", () => {
	const draws = new Set();
	for (let i = 0; i < 50; i++) {
		const { s, ids, start } = game();
		start();
		const imps = s.round!.imps;
		expect(imps).not.toContain(ids[1]);
		expect(new Set(imps).size).toBe(2);
		draws.add(
			imps
				.map((x) => ids.indexOf(x))
				.sort()
				.join(),
		);
	}
	expect(draws.size).toBeGreaterThan(1);
});
test("private Ansichten und unveränderliche Antworten", () => {
	const { s, ids, start, act } = game();
	start();
	const r = s.round!;
	act({ type: "answer", answer: "Versteckt" });
	expect(() => act({ type: "answer", answer: "Neu" })).toThrow();
	expect(() => act({ type: "reveal" })).toThrow();
	expect(JSON.stringify(snapshot(s))).not.toMatch(
		/Original|Andere|Versteckt|tokens|imps/,
	);
	for (const p of ids)
		expect(snapshot(s, p).private?.q).toBe(
			r.imps.includes(p) ? "Andere" : "Original",
		);
	const step = s.step;
	act({ type: "abort" });
	expect(() => play(s, s.host, step, { type: "end" })).toThrow();
	expect(s.count).toBe(0);
});
test("Stimmregeln, Wartezustand und Persistenz", () => {
	const { s, act, poll } = game();
	poll();
	const r = s.round!,
		p = r.ask,
		[a, b] = r.imps;
	add(s, "Spät");
	for (const votes of [[p, a], [a, a], [a], [a, s.players[5].id]])
		expect(() => act({ type: "vote", votes }, p)).toThrow();
	expect(allowance(r, p)).toBe(2);
	expect(allowance(r, a)).toBe(1);
	act({ type: "vote", votes: [a, b] }, p);
	expect(() => act({ type: "vote", votes: [a, b] }, p)).toThrow();
	const restored = JSON.parse(JSON.stringify(s));
	expect(snapshot(restored, p).private?.votes).toEqual([a, b]);
	expect(JSON.stringify(snapshot(restored))).not.toContain('"votes"');
});
test("Bluff nur gegen reguläre Spieler, Treffer und kumulierte Punkte", () => {
	const { s, act, poll } = game();
	for (let n = 1; n <= 2; n++) {
		poll();
		const r = s.round!,
			[a, b] = r.imps;
		const regular = r.order.filter((i) => !r.imps.includes(i));
		const before = s.players.map((x) => x.total);
		for (const p of regular)
			act({ type: "vote", votes: [b, regular.find((i) => i !== p)!] }, p);
		act({ type: "vote", votes: [b] }, a);
		act({ type: "vote", votes: [a] }, b);
		expect(r.scores[a]).toEqual({ bluffs: 3, hits: 1, points: 4 });
		expect(r.scores[b].bluffs).toBe(0);
		expect(() => act({ type: "vote", votes: [a] }, b)).toThrow();
		s.players.forEach((x, i) => {
			expect(x.total).toBe(before[i] + r.scores[x.id].points);
		});
		act({ type: "rank" });
		act({ type: "next" });
	}
});
test("Alibi, Gleichstand und Reset", () => {
	const { s, act, poll, ids } = game(1);
	poll();
	const r = s.round!,
		[a] = r.imps;
	for (const p of ids) act({ type: "vote", votes: [p === a ? r.ask : a] }, p);
	expect(r.scores[a].points).toBe(0);
	expect(snapshot(s).players.map((x) => x.rank)).toEqual([1, 1, 1, 1, 5]);
	act({ type: "rank" });
	act({ type: "end" });
	act({ type: "reset" });
	expect(s.players.every((x) => !x.total)).toBe(true);
});
test("Alternative Fragen verbergen Rolle und Stimmenzahl bis zur ersten Aufdeckung", () => {
	const { s, ids, start, act } = game();
	start();
	for (const id of ids) {
		act({ type: "answer", answer: "Test" }, id);
		const own = JSON.parse(JSON.stringify(snapshot(s, id))).private;
		expect(own).not.toHaveProperty("imp");
		expect(own).not.toHaveProperty("needed");
		expect(own.q).toBe(s.round?.imps.includes(id) ? "Andere" : "Original");
	}
	act({ type: "reveal" });
	for (const id of ids)
		expect(snapshot(s, id).private?.imp).toBe(s.round?.imps.includes(id));
	expect(snapshot(s).private).toBeUndefined();
});
test("Fragen erscheinen erst nach der letzten Stimme", () => {
	const { s, ids, start, act } = game(1);
	start();
	const imp = s.round!.imps[0];
	function checkHidden() {
		for (const id of ["", ...ids])
			expect(JSON.stringify(snapshot(s, id))).not.toMatch(/Original|Andere/);
	}
	for (const id of ids) act({ type: "answer", answer: "Text" }, id);
	for (const _ of ids) {
		act({ type: "reveal" });
		checkHidden();
	}
	act({ type: "discuss" });
	checkHidden();
	act({ type: "poll" });
	for (const id of ids) {
		checkHidden();
		act({ type: "vote", votes: [id === imp ? ids[1] : imp] }, id);
	}
	expect(snapshot(s).q).toBe("Original");
	expect(snapshot(s).result?.alt).toBe("Andere");
});
test("100 verschiedene Paare, alle 200 Fragen eindeutig und gültig", () => {
	expect(pairs).toHaveLength(100);
	expect(new Set(pairs.flat()).size).toBe(200);
	for (const q of pairs.flat()) expect(q).toMatch(/^.{1,299}\?$/);
});
test("Auslosung bleibt privat, mischt erst nach 100 Ziehungen neu und ist optional", () => {
	const { s, act, setup, ids } = game();
	const random = { ...setup, ask: "random" };
	const seen = new Set();
	expect(() => act(random, ids[2])).toThrow();
	expect(() => act({ ...random, alternative: false })).toThrow();
	for (let n = 0; n < 100; n++) {
		act(random);
		expect(s.phase).toBe("READY");
		const r = s.round!;
		const index = pairs.findIndex(
			(pair) => pair.includes(r.q) && pair.includes(r.alt) && r.q !== r.alt,
		);
		expect(index).toBeGreaterThanOrEqual(0);
		seen.add(index);
		const host = JSON.stringify(snapshot(s, s.host));
		expect(host).not.toContain(r.q);
		expect(host).not.toContain(r.alt);
		expect(host).not.toContain("deck");
		act({ type: "start" });
		expect(
			ids.filter((id) => snapshot(s, id).private?.q === r.alt),
		).toHaveLength(2);
		act({ type: "abort" });
	}
	expect(seen.size).toBe(100);
	act(random);
	expect(s.deck).toHaveLength(99);
	act({ type: "abort" });
	act(setup);
	expect(s.phase).toBe("QUESTION_SETUP");
});
test("Abstimmungsstatus ist öffentlich, die Stimmzettel bleiben privat", () => {
	const { s, poll, act } = game();
	poll();
	const [a, b] = s.round!.imps;
	const regular = s.round!.ask;
	act({ type: "vote", votes: [b] }, a);
	act({ type: "vote", votes: [a, b] }, regular);
	for (const viewer of ["", b]) {
		const view = snapshot(s, viewer);
		expect(view.voted).toBe(2);
		expect(
			view.players
				.filter((x) => x.voted)
				.map((x) => x.id)
				.sort(),
		).toEqual([a, regular].sort());
		expect(JSON.stringify(view)).not.toContain('"votes"');
	}
});
