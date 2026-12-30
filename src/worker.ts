import { DurableObject } from "cloudflare:workers";
import {
	add,
	create,
	join,
	lobby,
	message,
	play,
	snapshot,
	type State,
} from "./game";
interface Env {
	ROOMS: DurableObjectNamespace<Room>;
	LIMIT: RateLimit;
	TTL_HOURS: string;
}
const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function code() {
	return Array.from(
		crypto.getRandomValues(new Uint8Array(6)),
		(n) => alphabet[n % 32],
	).join("");
}
const fail = (error: string, status = 400) =>
	Response.json({ error }, { status });
export default {
	async fetch(req: Request, env: Env) {
		const url = new URL(req.url);
		if (req.headers.get("Origin") !== url.origin)
			return fail("Zugriff verweigert.", 403);
		const [, , room, op] = url.pathname.split("/");
		if (
			!(await env.LIMIT.limit({
				key:
					(req.headers.get("CF-Connecting-IP") || "local") +
					":" +
					(op || "create"),
			}).then((x) => x.success))
		)
			return fail("Bitte eine Minute warten.", 429);
		if (room === "create" && req.method === "POST" && !op) {
			for (let i = 0; i < 4; i++) {
				const key = code();
				const response = await env.ROOMS.getByName(key).fetch(
					req.clone() as Request,
				);
				if (response.status !== 409)
					return response.ok
						? Response.json({ code: key, token: await response.text() })
						: response;
			}
		}
		if (
			/^[A-HJ-NP-Z2-9]{6}$/.test(room) &&
			((op === "join" && req.method === "POST") ||
				(op === "live" && req.headers.get("Upgrade") === "websocket"))
		)
			return env.ROOMS.getByName(room).fetch(req);
		return fail("Ungültiger Code.");
	},
};
export class Room extends DurableObject<Env> {
	get sql() {
		return this.ctx.storage.sql;
	}
	constructor(ctx: DurableObjectState, env: Env) {
		super(ctx, env);
		this.sql.exec(
			"CREATE TABLE IF NOT EXISTS data (key TEXT PRIMARY KEY, value TEXT)",
		);
	}
	read() {
		const row = this.sql
			.exec("SELECT value FROM data WHERE key=?", "state")
			.toArray()[0];
		return row ? (JSON.parse(String(row.value)) as State) : undefined;
	}
	deadline(s: State) {
		return (
			s.updated +
			(s.phase === "ROUND_RESULTS" && s.config.limit === s.count
				? 30000
				: Number(this.env.TTL_HOURS) * 3600000)
		);
	}
	save(s: State, archive = false) {
		s.updated = Date.now();
		this.ctx.storage.transactionSync(() => {
			this.sql.exec(
				"INSERT OR REPLACE INTO data VALUES (?,?)",
				"state",
				JSON.stringify(s),
			);
			if (archive)
				this.sql.exec(
					"INSERT INTO data VALUES (?,?)",
					s.round!.id,
					JSON.stringify({ ...s.round, number: s.count, config: s.config }),
				);
		});
		this.ctx.storage.setAlarm(this.deadline(s));
		this.broadcast(s);
	}
	async alarm() {
		const s = this.read();
		if (s && this.deadline(s) > Date.now())
			return this.ctx.storage.setAlarm(this.deadline(s));
		if (s && s.phase === "ROUND_RESULTS" && s.config.limit === s.count) {
			play(s, s.host, s.step, { type: "rank" });
			this.save(s);
			return;
		}
		for (const w of this.ctx.getWebSockets()) w.close(4001, "Abgelaufen");
		await this.ctx.storage.deleteAll();
	}
	async fetch(req: Request) {
		if (req.headers.get("Upgrade") === "websocket") {
			const s = this.read();
			const token = req.headers.get("Sec-WebSocket-Protocol") || "";
			const p = s && Object.hasOwn(s.tokens, token) ? s.tokens[token] : "";
			const [client, w] = Object.values(new WebSocketPair());
			this.ctx.acceptWebSocket(w);
			w.serializeAttachment(p);
			if (!s || (!p && token !== "public")) w.close(4001, "Ungültige Sitzung");
			else this.broadcast(s);
			return new Response(null, {
				status: 101,
				webSocket: client,
				headers: { "Sec-WebSocket-Protocol": token },
			});
		}
		if (Number(req.headers.get("content-length") ?? Infinity) > 2048)
			return fail("Eingabe zu lang.");
		const body = await req.json().catch(() => null);
		const s = this.read();
		if (new URL(req.url).pathname === "/api/create") {
			if (s) return fail("Belegt", 409);
			const parsed = create.safeParse(body);
			if (!parsed.success) return fail("Einstellungen oder Name ungültig.");
			const state = lobby(parsed.data);
			this.save(state);
			return new Response(Object.keys(state.tokens)[0]);
		}
		if (!s) return fail("Lobby nicht gefunden.");
		const parsed = join.safeParse(body);
		if (!parsed.success) return fail("Bitte einen gültigen Namen eingeben.");
		let token: string;
		try {
			token = add(s, parsed.data.name);
		} catch (e) {
			return fail((e as Error).message);
		}
		this.save(s);
		return Response.json({ token });
	}
	broadcast(s: State, except?: WebSocket) {
		const sockets = this.ctx
			.getWebSockets()
			.filter((w) => w !== except && w.readyState === 1);
		const ids = sockets.map((w) => w.deserializeAttachment());
		for (const w of sockets) {
			const p = w.deserializeAttachment();
			if (p && !Object.values(s.tokens).includes(p)) w.close(4001, "Entfernt");
			else w.send(JSON.stringify(snapshot(s, p, ids)));
		}
	}
	webSocketMessage(w: WebSocket, data: string | ArrayBuffer) {
		const p = w.deserializeAttachment();
		if (!p || typeof data !== "string" || data.length > 5000)
			return w.close(1008);
		const s = this.read();
		if (!s || !Object.values(s.tokens).includes(p)) return w.close(4001);
		let value: unknown;
		try {
			value = JSON.parse(data);
		} catch {
			return w.close(1008);
		}
		const parsed = message.safeParse(value);
		if (!parsed.success)
			return w.send(JSON.stringify({ error: "Eingabe ungültig." }));
		try {
			play(s, p, parsed.data.step, parsed.data.action);
		} catch (e) {
			return w.send(JSON.stringify({ error: (e as Error).message }));
		}
		this.save(
			s,
			parsed.data.action.type === "vote" && s.phase === "ROUND_RESULTS",
		);
	}
	webSocketClose(w: WebSocket) {
		w.close();
		const s = this.read();
		if (s) this.broadcast(s, w);
	}
	webSocketError(w: WebSocket) {
		this.webSocketClose(w);
	}
}
