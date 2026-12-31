import { pairs } from "./pairs";
import { z } from "zod";
export const title = "Hochstapler Online";
export const minimum = 3;
export const phases = {
	LOBBY: "Lobby",
	ROUND_SETUP: "Vorbereitung",
	QUESTION_SETUP: "Fragen",
	READY: "Startklar",
	ANSWERING: "Antworten",
	ANSWER_REVEAL: "Aufdecken",
	DISCUSSION: "Diskussion",
	VOTING: "Abstimmung",
	ROUND_RESULTS: "Auflösung",
	LEADERBOARD: "Rangliste",
	GAME_OVER: "Spielende",
};
const name = z
	.string()
	.trim()
	.min(1)
	.max(22)
	.regex(/^[\p{L}\p{M}\p{N} _.-]+$/u);
const id = z.uuid();
const settings = z.object({
	k: z.number().int().positive().max(31),
	alternative: z.boolean(),
	shuffle: z.boolean(),
});
export const create = settings.extend({
	host: name.optional(),
	limit: z.number().int().min(0).max(999),
	late: z.boolean(),
});
export const join = z.object({ name });
const question = z.string().trim().min(1).max(300);
const action = z.discriminatedUnion("type", [
	settings.extend({
		type: z.literal("setup"),
		ask: z.union([id, z.literal("random")]),
	}),
	z.object({
		type: z.literal("questions"),
		q: question,
		alt: question.optional(),
	}),
	z.object({
		type: z.literal("answer"),
		answer: z.string().trim().min(1).max(160),
	}),
	z.object({ type: z.literal("vote"), votes: z.array(id).max(31) }),
	z.object({ type: z.literal("remove"), target: id }),
	z.object({
		type: z.enum([
			"start",
			"reveal",
			"discuss",
			"poll",
			"rank",
			"next",
			"end",
			"reset",
			"abort",
		]),
	}),
]);
export const message = z.object({ step: id, action });
export type Action = z.infer<typeof action>;
type Player = {
	id: string;
	name: string;
	avatar: number;
	total: number;
	bluffs: number;
	hits: number;
};
type Round = {
	id: string;
	ask: string;
	q: string;
	alt: string;
	order: string[];
	imps: string[];
	answers: Record<string, string>;
	votes: Record<string, string[]>;
	scores: Record<string, { hits: number; bluffs: number; points: number }>;
};
const uuid = (): string => crypto.randomUUID();
export function ensure(ok: unknown, msg = "Aktion nicht möglich."): asserts ok {
	if (!ok) throw new Error(msg);
}
export function lobby(config: z.infer<typeof create>) {
	const host = uuid();
	const s = {
		host,
		config,
		players: [] as Player[],
		tokens: { [uuid()]: host },
		phase: "LOBBY" as keyof typeof phases,
		step: uuid(),
		created: Date.now(),
		updated: Date.now(),
		count: 0,
		round: undefined as Round | undefined,
		shown: 0,
		deck: [] as number[],
	};
	if (config.host) add(s, config.host, host);
	return s;
}
export type State = ReturnType<typeof lobby>;
export function add(s: State, n: string, p = uuid() as string) {
	ensure(
		s.phase !== "GAME_OVER" && (s.config.late || s.phase === "LOBBY"),
		"Beitritt geschlossen.",
	);
	ensure(s.players.length < 64, "Lobby voll.");
	ensure(
		!s.players.some(
			(x) => x.name.normalize().toLowerCase() === n.normalize().toLowerCase(),
		),
		"Name bereits vergeben.",
	);
	s.players.push({
		id: p,
		name: n,
		avatar: crypto.getRandomValues(new Uint8Array(1))[0],
		total: 0,
		hits: 0,
		bluffs: 0,
	});
	if (p === s.host) return Object.keys(s.tokens)[0];
	const token = uuid();
	s.tokens[token] = p;
	return token;
}
function shuffle<T>(ids: readonly T[]) {
	const a = [...ids];
	for (let i = a.length - 1; i > 0; i--) {
		const j = Math.floor(
			(crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32) * (i + 1),
		);
		[a[i], a[j]] = [a[j], a[i]];
	}
	return a;
}
export function allowance(r: Round, p: string) {
	return Math.max(1, r.imps.length - Number(r.imps.includes(p)));
}
function score(s: State, r: Round) {
	for (const p of s.players) {
		if (!r.order.includes(p.id)) continue;
		const hits = r.votes[p.id].filter((i) => r.imps.includes(i)).length;
		const bluffs = r.imps.includes(p.id)
			? r.order.filter((i) => !r.imps.includes(i) && !r.votes[i].includes(p.id))
					.length
			: 0;
		r.scores[p.id] = { hits, bluffs, points: hits + bluffs };
		p.total += hits + bluffs;
		p.hits += hits;
		p.bluffs += bluffs;
	}
	s.count++;
}
export function play(s: State, p: string, step: string, a: Action) {
	ensure(step === s.step, "Diese Aktion ist nicht mehr aktuell.");
	const f = s.phase,
		r = s.round!,
		c = s.config;
	function go(phase: State["phase"]) {
		s.phase = phase;
		s.step = uuid();
	}
	if (a.type === "answer") {
		ensure(f === "ANSWERING" && r.order.includes(p) && !r.answers[p]);
		r.answers[p] = a.answer;
		return;
	}
	if (a.type === "vote") {
		ensure(f === "VOTING" && r.order.includes(p) && !r.votes[p]);
		ensure(
			a.votes.length === allowance(r, p) &&
				new Set(a.votes).size === a.votes.length &&
				a.votes.every((i) => i !== p && r.order.includes(i)),
		);
		r.votes[p] = a.votes;
		if (r.order.every((i) => r.votes[i])) {
			score(s, r);
			go("ROUND_RESULTS");
		}
		return;
	}
	if (a.type === "questions") {
		ensure(f === "QUESTION_SETUP" && p === r.ask);
		ensure(
			!c.alternative || (a.alt && a.q !== a.alt),
			"Zwei unterschiedliche Fragen erforderlich.",
		);
		r.q = a.q;
		r.alt = c.alternative ? a.alt! : "";
		go("READY");
		return;
	}
	ensure(p === s.host);
	const setup = f === "LOBBY" || f === "ROUND_SETUP";
	switch (a.type) {
		case "remove":
			ensure(
				setup && a.target !== p && s.players.some((x) => x.id === a.target),
			);
			s.players = s.players.filter((x) => x.id !== a.target);
			for (const [key, value] of Object.entries(s.tokens))
				if (value === a.target) delete s.tokens[key];
			break;
		case "setup": {
			ensure(setup);
			const order = s.players.map((x) => x.id);
			ensure(
				order.length >= minimum && order.length > 2 * a.k,
				"Mindestens drei Spieler und eine reguläre Mehrheit erforderlich.",
			);
			const automatic = a.ask === "random";
			ensure(automatic ? a.alternative : a.ask === p || order.includes(a.ask));
			Object.assign(c, {
				k: a.k,
				alternative: a.alternative,
				shuffle: a.shuffle,
			});
			s.round = {
				id: uuid(),
				ask: a.ask,
				q: "",
				alt: "",
				order,
				imps: [],
				answers: {},
				votes: {},
				scores: {},
			};
			s.shown = 0;
			if (automatic) {
				// Existing rooms created before the deck was introduced have no deck yet.
				if (!s.deck?.length) s.deck = shuffle(pairs.map((_, index) => index));
				const index = s.deck.pop();
				ensure(index !== undefined);
				const [q, alt] = shuffle(pairs[index]);
				s.round.q = q;
				s.round.alt = alt;
				go("READY");
			} else go("QUESTION_SETUP");
			break;
		}
		case "start":
			ensure(f === "READY");
			r.imps = shuffle(r.order.filter((i) => i !== r.ask)).slice(0, c.k);
			if (c.shuffle) r.order = shuffle(r.order);
			go("ANSWERING");
			break;
		case "reveal":
			ensure(
				(f === "ANSWERING" || f === "ANSWER_REVEAL") &&
					r.order.every((i) => r.answers[i]) &&
					s.shown < r.order.length,
			);
			s.shown++;
			go("ANSWER_REVEAL");
			break;
		case "discuss":
			ensure(f === "ANSWER_REVEAL" && s.shown === r.order.length);
			go("DISCUSSION");
			break;
		case "poll":
			ensure(f === "DISCUSSION");
			go("VOTING");
			break;
		case "rank":
			ensure(f === "ROUND_RESULTS");
			go(c.limit === s.count ? "GAME_OVER" : "LEADERBOARD");
			break;
		case "abort":
			ensure(
				[
					"QUESTION_SETUP",
					"READY",
					"ANSWERING",
					"ANSWER_REVEAL",
					"DISCUSSION",
					"VOTING",
				].includes(f),
			);
			s.round = undefined;
			go(s.count ? "ROUND_SETUP" : "LOBBY");
			break;
		case "next":
			ensure(f === "LEADERBOARD");
			s.round = undefined;
			go("ROUND_SETUP");
			break;
		case "end":
			ensure(f === "LEADERBOARD" || setup);
			go("GAME_OVER");
			break;
		case "reset":
			ensure(f === "GAME_OVER");
			s.round = undefined;
			s.count = 0;
			s.deck = [];
			for (const x of s.players)
				Object.assign(x, { total: 0, hits: 0, bluffs: 0 });
			go("LOBBY");
			break;
	}
}
export function snapshot(s: State, p = "", online: string[] = []) {
	const r = s.round,
		f = s.phase,
		done = ["ROUND_RESULTS", "LEADERBOARD", "GAME_OVER"].includes(f);
	const sorted = [...s.players].sort((a, b) => b.total - a.total);
	const imp = r?.imps.includes(p);
	const hidden = s.config.alternative && f === "ANSWERING";
	return {
		phase: f,
		step: s.step,
		admin: p === s.host,
		me: p,
		host: s.host,
		config: s.config,
		count: s.count,
		players: sorted.map((x) => ({
			...x,
			rank: sorted.findIndex((y) => y.total === x.total) + 1,
			online: online.includes(x.id),
			active: !r || r.order.includes(x.id),
			answered: !!r?.answers[x.id],
			voted: f === "VOTING" && !!r?.votes[x.id],
		})),
		ask: r?.ask,
		q: done ? r?.q : undefined,
		reveals:
			r?.order.slice(0, s.shown).map((i) => ({ id: i, text: r.answers[i] })) ??
			[],
		voted: Object.keys(r?.votes ?? {}).length,
		result: done ? r : undefined,
		private:
			r?.order.includes(p) && r.imps.length && !done
				? {
						imp: hidden ? undefined : imp,
						q: f === "ANSWERING" ? (imp ? r.alt : r.q) : undefined,
						answer: r.answers[p],
						votes: r.votes[p],
						needed: hidden ? undefined : allowance(r, p),
					}
				: undefined,
	};
}
export type View = ReturnType<typeof snapshot>;
