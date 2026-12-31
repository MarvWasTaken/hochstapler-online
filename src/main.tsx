import { useBroadcastLayout } from "./broadcast";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { createRoot } from "react-dom/client";
import { QRCodeSVG } from "qrcode.react";
import { phases, title, type View, type Action } from "./game";
import "@fontsource-variable/outfit";
import "./style.css";
document.title = title;
const params = new URLSearchParams(location.search),
	screenMode = params.has("show"),
	code = (params.get("show") || params.get("code") || "").toUpperCase();
const link = location.origin + "/?code=" + code;
const key = "room:" + code;
const token = screenMode ? "public" : code && sessionStorage.getItem(key);
type Seat = { room: string; name: string; secret: string; seen: number };
const storageKey = "hochstapler:seats";
function seats(): Seat[] {
	try {
		const list: Seat[] = JSON.parse(localStorage.getItem(storageKey) || "[]");
		return list.filter(
			(x) => x.seen > Date.now() - 86400000 && /^[A-Z2-9]{6}$/.test(x.room),
		);
	} catch {
		return [];
	}
}
function saveSeats(list: Seat[]) {
	try {
		localStorage.setItem(storageKey, JSON.stringify(list.slice(0, 20)));
	} catch {
		/* Tab bleibt auch ohne dauerhaften Speicher nutzbar. */
	}
}
function resume(x: Seat) {
	sessionStorage.setItem("room:" + x.room, x.secret);
	location.assign("/?code=" + x.room);
}
function Resume({ seat }: { seat: Seat }) {
	return (
		<button
			className="secondary resume"
			type="button"
			onClick={() => resume(seat)}
		>
			Als {seat.name || "Host"} fortsetzen · {seat.room}
		</button>
	);
}
function Brand() {
	return (
		<header>
			<a href="/">
				<i>••</i>
				{title}
			</a>
			<details>
				<summary>ⓘ　Spielregeln</summary>
				<article>
					<h2>So geht’s</h2>Ab drei Personen. Ihr könnt ein Fragenpaar auslosen
					lassen oder eigene Fragen stellen. Wer die Fragen schreibt, kann dabei
					selbst regulär mitspielen. Hochstapler bekommen eine andere Frage oder
					gar keine. Bei zwei Fragen erfahrt ihr eure Rolle erst beim Aufdecken.
					Alle antworten geheim und versuchen, unauffällig zu bleiben.
					<p>
						Deckt die Antworten einzeln auf und diskutiert. Die Fragen
						erscheinen erst nach der Abstimmung. Tippt auf die Antwortkarten und
						bestätigt eure Auswahl. Ein Haken zeigt, wer schon abgestimmt hat.
						Wählt so viele Verdächtige, wie es Hochstapler gibt. Hochstapler
						wählen einen weniger. Ein einzelner Hochstapler gibt eine
						Alibi-Stimme ab.
					</p>
					Jeder Treffer zählt einen Punkt. Hochstapler bekommen zusätzlich einen
					Punkt für jede reguläre Person, die sie nicht gewählt hat. Bei
					Gleichstand teilt ihr euch den Platz.
				</article>
			</details>
		</header>
	);
}
function Options({ v }: { v?: View }) {
	const [random, draw] = useState(false);
	const [alternate, choose] = useState(!!v?.config.alternative);
	const [open, toggle] = useState(false);
	return (
		<>
			<label>
				Hochstapler
				<input
					type="number"
					name="k"
					min="1"
					max="31"
					required
					defaultValue={v?.config.k || 1}
				/>
			</label>
			{!v && (
				<label>
					Rundenlimit · 0 = unbegrenzt
					<input
						name="limit"
						type="number"
						min="0"
						max="999"
						defaultValue="0"
						required
					/>
				</label>
			)}
			<div>
				{v && (
					<label className="source">
						Fragen für diese Runde
						<select
							name="source"
							value={random ? "random" : "manual"}
							onChange={(e) => draw(e.target.value === "random")}
						>
							<option value="manual">Selbst schreiben oder delegieren</option>
							<option value="random">Zufälliges Fragenpaar · 100 Paare</option>
						</select>
					</label>
				)}
				{random ? (
					<div className="hint">
						Zwei passende Fragen werden geheim ausgelost. Alle können
						Hochstapler sein, auch der mitspielende Host.
					</div>
				) : (
					<>
						<label htmlFor="mode">Modus</label>
						<button
							type="button"
							className="help"
							aria-expanded={open}
							aria-controls="hint"
							aria-label="Modus erklären"
							onClick={() => toggle(!open)}
						>
							ⓘ
						</button>
						<div id="hint" hidden={!open} className="hint">
							{alternate
								? "Alle Hochstapler bekommen dieselbe alternative Frage. Die anderen sehen die Originalfrage. Erst beim Aufdecken der ersten Antwort erfährt jeder seine Rolle."
								: "Nur reguläre Spieler sehen die Frage. Hochstapler müssen ohne Hinweis eine glaubwürdige Antwort erfinden."}
						</div>
						<select
							id="mode"
							onChange={(e) => choose(e.target.value === "yes")}
							name="alternative"
							defaultValue={v?.config.alternative ? "yes" : "no"}
						>
							<option value="no">Ohne Frage</option>
							<option value="yes">Alternative Frage</option>
						</select>
					</>
				)}
			</div>
			<label>
				Aufdecken
				<select
					name="shuffle"
					defaultValue={v?.config.shuffle === false ? "no" : "yes"}
				>
					<option value="yes">Zufällig</option>
					<option value="no">Nach Beitritt</option>
				</select>
			</label>
			{v &&
				(random ? (
					<>
						<input type="hidden" name="ask" value="random" />
						<button type="submit">Fragenpaar auslosen</button>
					</>
				) : (
					<>
						<label>
							Fragesteller
							<select name="ask">
								<option value={v.host}>Ich selbst</option>
								{v.players
									.filter((x) => x.id !== v.me)
									.map((x) => (
										<option key={x.id} value={x.id}>
											{x.name}
										</option>
									))}
							</select>
						</label>
						<button type="submit">Fragen vorbereiten</button>
					</>
				))}
		</>
	);
}
const options = (d: FormData) => ({
	k: Number(d.get("k")),
	alternative: d.get("source") === "random" || d.get("alternative") === "yes",
	shuffle: d.get("shuffle") === "yes",
});
function Landing() {
	const [roomCode, inputCode] = useState(code);
	const saved = seats();
	const matches = saved.filter((x) => x.room === roomCode.toUpperCase());
	const [mode, set] = useState(code ? "join" : ""),
		[error, err] = useState(""),
		[busy, wait] = useState(false);
	async function submit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		const d = new FormData(e.currentTarget),
			n = String(d.get("name")).trim(),
			join = mode === "join";
		const c = String(d.get("code")).trim().toUpperCase();
		const existing =
			join &&
			matches.find(
				(x) => x.name.normalize().toLowerCase() === n.normalize().toLowerCase(),
			);
		if (existing) return resume(existing);
		wait(true);
		try {
			const result = (await fetch("/api/" + (join ? c + "/join" : "create"), {
				method: "POST",
				body: JSON.stringify(
					join
						? { name: n }
						: {
								...options(d),
								host: n || undefined,
								late: d.has("late"),
								limit: Number(d.get("limit")),
							},
				),
			}).then((r) => r.json())) as {
				error?: string;
				code?: string;
				token: string;
			};
			if (result.error) {
				err(result.error);
				wait(false);
				return;
			}
			const room = result.code || c;
			saveSeats([
				{ room, name: n, secret: result.token, seen: Date.now() },
				...seats(),
			]);
			sessionStorage.setItem("room:" + room, result.token);
			location.assign("/?code=" + room);
		} catch {
			err("Verbindung fehlgeschlagen.");
			wait(false);
		}
	}
	return mode ? (
		<form className="card narrow" onSubmit={submit}>
			<a href="/">← Zurück</a>
			<h2>Spiel {mode === "join" ? "beitreten" : "erstellen"}</h2>
			{mode === "join" ? (
				<label>
					Lobby-Code
					<input
						required
						name="code"
						maxLength={6}
						minLength={6}
						defaultValue={code}
						onChange={(e) => inputCode(e.target.value)}
						pattern="[a-zA-Z0-9]{6}"
					/>
				</label>
			) : (
				<Options />
			)}
			<label>
				{mode === "join"
					? "Dein Name"
					: "Mitspielen? Dann gib deinen Namen ein."}
				<input
					name="name"
					required={mode === "join"}
					maxLength={22}
					placeholder={
						mode === "join" ? "Spitzname" : "Leer lassen, um nur zu moderieren"
					}
				/>
			</label>
			{mode !== "join" && (
				<label>
					<input type="checkbox" name="late" defaultChecked /> Späteren Beitritt
					erlauben
				</label>
			)}
			{mode === "join" &&
				matches.map((x) => <Resume key={x.secret} seat={x} />)}
			<strong>{error}</strong>
			<button type="submit" disabled={busy}>
				{mode === "join" ? "Beitreten" : "Lobby erstellen"}　→
			</button>
			{mode === "join" && (
				<button
					type="button"
					className="secondary"
					disabled={!/^[A-HJ-NP-Z2-9]{6}$/i.test(roomCode)}
					onClick={() => location.assign("/?show=" + roomCode.toUpperCase())}
				>
					Nur zuschauen · Broadcast
				</button>
			)}
		</form>
	) : (
		<main className="hero">
			<div className="copy">
				<small>✦　DAS BLUFFSPIEL FÜR GRUPPEN</small>
				<h1>
					Wer ist der
					<br />
					<em>Hochstapler?</em>
				</h1>
				<p>
					Eine Frage. Viele Antworten. Jemand blufft.
					<br />
					Findet heraus, wer euch an der Nase herumführt.
				</p>
				<div className="actions">
					<button type="button" onClick={() => set("create")}>
						＋　Spiel erstellen
					</button>
					<button
						type="button"
						className="secondary"
						onClick={() => set("join")}
					>
						Spiel beitreten　→
					</button>
				</div>
				{saved[0] && <Resume seat={saved[0]} />}
				<footer>♟　Ab 3 Spielern　　 ◷　5 Min. pro Runde</footer>
			</div>
			<Art />
		</main>
	);
}
function Art() {
	return (
		<svg className="art" viewBox="0 0 540 510" aria-hidden="true">
			<defs>
				<radialGradient id="halo">
					<stop stopColor="#8542ff" stopOpacity=".6" />
					<stop offset="1" stopColor="#8542ff" stopOpacity="0" />
				</radialGradient>
			</defs>
			<circle fill="url(#halo)" cx="270" cy="260" r="268" />
			{[192, 227].map((r) => (
				<circle
					key={r}
					r={r}
					cx="270"
					cy="260"
					fill="none"
					stroke="#9966ff"
					opacity=".29"
					strokeDasharray={r === 192 ? "5 10" : ""}
				/>
			))}
			{["#ae86ff", "#ff779e", "#d1ff57"].map((color, j) => (
				<g
					key={color}
					transform={
						[
							"translate(123 271) rotate(-17) scale(.83)",
							"translate(408 258) rotate(19) scale(.84)",
							"translate(275 295) rotate(-6)",
						][j]
					}
				>
					<defs>
						<linearGradient id={"g" + j} x2=".28" y2="1">
							<stop stopColor={color} />
							<stop
								offset="1"
								stopColor={["#6031da", "#db3268", "#77bd24"][j]}
							/>
						</linearGradient>
					</defs>
					<path
						d="M-112 115V-30a112 112 0 0 1 224 0V115Q110 159 73 136L39 113Q30 106 21 117L4 135Q-11 149 -29 131L-50 112Q-58 105 -72 120Q-112 160 -112 115Z"
						fill={"url(#g" + j + ")"}
						stroke="#120e25"
						strokeWidth="9"
					/>
					<path
						d="M-94 -34Q-90 -105 -22 -121"
						fill="none"
						stroke="#fff"
						opacity=".34"
						strokeLinecap="round"
						strokeWidth="9"
					/>
					<rect
						x="-91"
						y="-58"
						width="182"
						height="90"
						rx="45"
						fill="#17112b"
					/>
					{[-1, 1].map((side) => (
						<g key={side} transform={"translate(" + side * 39 + " -12)"}>
							<ellipse rx="23" ry="28" fill="white" />
							<ellipse cx={j === 0 ? 9 : -9} rx="10" ry="16" fill="#17112b" />
						</g>
					))}
					{j === 2 && (
						<path
							d="M-21 56Q2 75 28 46"
							stroke="#151123"
							fill="none"
							strokeWidth="8"
							strokeLinecap="round"
						/>
					)}
				</g>
			))}
			<g fill="#d2ff59">
				{[
					[85, 104],
					[456, 404],
					[506, 177],
					[124, 441],
					[325, 78],
				].map(([x, y]) => (
					<path
						key={x}
						transform={"translate(" + x + " " + y + ")"}
						d="M0 -19Q2 -2 16 0Q2 2 0 19Q-2 2 -16 0Q-2 -2 0 -19"
					/>
				))}
			</g>
			<text
				fill="#fff"
				fontSize="100"
				fontWeight="900"
				transform="translate(212 135) rotate(-14)"
			>
				?
			</text>
		</svg>
	);
}
function Points({ n }: { n: number }) {
	const [points, set] = useState(0);
	useEffect(() => {
		const t = performance.now();
		const timer = setInterval(() => {
			const f = Math.min(1, (performance.now() - t) / 600);
			set(Math.round(n * f));
			if (f === 1) clearInterval(timer);
		}, 25);
		return () => clearInterval(timer);
	}, [n]);
	return (
		<b>
			{matchMedia("(prefers-reduced-motion: reduce)").matches ? n : points} P.
		</b>
	);
}
function BroadcastCode() {
	const dialog = useRef<HTMLDialogElement>(null);
	return (
		<>
			<button
				type="button"
				className="qr-open"
				aria-label="QR-Code vergrößern"
				aria-haspopup="dialog"
				onClick={() => dialog.current?.showModal()}
			>
				<QRCodeSVG value={link} size={112} marginSize={4} />
				<span>⤢</span>
			</button>
			<dialog ref={dialog} className="qr-zoom" aria-label="Einladung zur Lobby">
				<button
					type="button"
					aria-label="QR-Code verkleinern"
					onClick={() => dialog.current?.close()}
				>
					<QRCodeSVG value={link} size={900} marginSize={4} />
					<b>{code}</b>
					<span>Zum Schließen irgendwo tippen</span>
				</button>
			</dialog>
		</>
	);
}
function Live() {
	const [ballot, setBallot] = useState<{ step: string; ids: string[] }>({
		step: "",
		ids: [],
	});
	const previous = useRef(new Map<string, number>());

	const socket = useRef<WebSocket | null>(null);
	const [view, update] = useState<View>(),
		[status, info] = useState("Verbinde …"),
		[error, err] = useState(""),
		[copied, copy] = useState(false);
	useEffect(() => {
		let timer: number;
		function connect() {
			const w = new WebSocket(
				location.origin.replace(/^http/, "ws") + "/api/" + code + "/live",
				String(token),
			);
			socket.current = w;
			w.onmessage = (e) => {
				const value = JSON.parse(e.data);
				if (value.error) return err(value.error);
				if (!screenMode && token) {
					const name =
						value.players.find(
							(x: View["players"][number]) => x.id === value.me,
						)?.name || "";
					saveSeats([
						{ room: code, name, secret: token, seen: Date.now() },
						...seats().filter((x) => x.secret !== token),
					]);
				}
				info("");
				update(value);
			};
			w.onclose = (e) => {
				if (e.code === 4001) {
					if (!screenMode) {
						sessionStorage.removeItem(key);
						saveSeats(seats().filter((x) => x.secret !== token));
					}
					info("Sitzung beendet.");
					update(undefined);
					return;
				}
				info("Verbindung wird wiederhergestellt …");
				timer = window.setTimeout(connect, 3000);
			};
		}
		let hidden = 0;
		function wake() {
			if (document.visibilityState !== "visible") {
				hidden = Date.now();
				return;
			}
			if (
				socket.current?.readyState === WebSocket.OPEN &&
				Date.now() - hidden < 10000
			)
				return;
			clearTimeout(timer);
			const old = socket.current;
			if (old) {
				old.onclose = null;
				old.onmessage = null;
				old.close();
			}
			connect();
		}
		document.addEventListener("visibilitychange", wake);
		connect();
		return () => {
			document.removeEventListener("visibilitychange", wake);
			if (socket.current) socket.current.onclose = null;
			clearTimeout(timer);
			socket.current?.close();
		};
	}, []);
	useEffect(() => {
		if (!view) return;
		const positions = new Map<string, number>();
		document.querySelectorAll<HTMLElement>("[data-player]").forEach((el, i) => {
			const id = el.dataset.player || "";
			const from = previous.current.get(id);
			positions.set(id, i);
			if (
				from !== undefined &&
				from !== i &&
				!matchMedia("(prefers-reduced-motion: reduce)").matches
			) {
				el.animate(
					[
						{ transform: "translateY(" + (from - i) * el.offsetHeight + "px)" },
						{ transform: "translateY(0)" },
					],
					{ duration: 420, easing: "ease-out" },
				);
			}
		});
		previous.current = positions;
	}, [view]);
	const compact = useBroadcastLayout(screenMode ? view : undefined);
	if (!view)
		return (
			<article>
				{status} <a href="/">Startseite</a>
			</article>
		);
	const v = view,
		{ phase: f, admin, players, me, private: self, result: r } = v;
	const voting = f === "VOTING";
	const choosing = voting && self && !self.votes;
	const selected = self?.votes ?? (ballot.step === v.step ? ballot.ids : []);
	const needed = self?.needed ?? 0;
	const voted = new Set(players.filter((x) => x.voted).map((x) => x.id));
	function selectVote(id: string) {
		const ids = selected.includes(id)
			? selected.filter((x) => x !== id)
			: needed === 1
				? [id]
				: [...selected, id];
		if (ids.length <= needed) setBallot({ step: v.step, ids });
	}
	const setup = ["LOBBY", "ROUND_SETUP"].includes(f),
		rank = ["LEADERBOARD", "GAME_OVER"].includes(f);
	const active = players.filter((x) => x.active),
		answered = active.filter((x) => x.answered).length;
	const name = (id: string) => players.find((x) => x.id === id)?.name || "Host";
	function send(action: Action) {
		err("");
		if (socket.current?.readyState === 1)
			socket.current.send(JSON.stringify({ step: v.step, action }));
	}
	function btn(action: Action, label: string, disabled = false) {
		return (
			<button type="button" disabled={disabled} onClick={() => send(action)}>
				{label}
			</button>
		);
	}
	function form(fn: (d: FormData) => Action) {
		return (e: FormEvent<HTMLFormElement>) => {
			e.preventDefault();
			send(fn(new FormData(e.currentTarget)));
		};
	}
	return (
		<main className={compact ? "screen compact" : screenMode ? "screen" : ""}>
			{(status || error) && <strong role="alert">{status || error}</strong>}
			<section className="bar">
				<div>
					<small>LOBBY-CODE</small>
					<h2>{code}</h2>
				</div>
				{screenMode ? (
					<BroadcastCode />
				) : (
					admin && <QRCodeSVG value={link} size={112} marginSize={3} />
				)}
				{admin && (
					<>
						<button
							type="button"
							className="secondary"
							onClick={async () => {
								try {
									await navigator.clipboard.writeText(link);
									copy(true);
								} catch {
									prompt("Link kopieren", link);
								}
							}}
						>
							{copied ? "Kopiert ✓" : "Link kopieren"}
						</button>
						<a
							target="_blank"
							rel="noopener noreferrer"
							href={"/?show=" + code}
						>
							Präsentation öffnen ↗
						</a>
					</>
				)}
				{screenMode && (
					<button
						type="button"
						className="secondary"
						onClick={() =>
							document.fullscreenElement
								? document.exitFullscreen()
								: document.documentElement.requestFullscreen()
						}
					>
						Vollbild
					</button>
				)}
			</section>
			<small>
				{rank || r
					? v.count + (v.count === 1 ? " Runde gespielt" : " Runden gespielt")
					: "Runde " + (v.count + 1)}
				{v.config.limit ? " / " + v.config.limit : ""}　·　{v.config.k}{" "}
				Hochstapler
			</small>
			<h2>{phases[f]}</h2>
			<div className="layout">
				<section className="card">
					{players.some((x) => x.id === me && !x.active) && (
						<p>Du spielst ab der nächsten Runde mit.</p>
					)}
					{setup &&
						(admin ? (
							<form
								onSubmit={form((d) => ({
									type: "setup",
									...options(d),
									ask: String(d.get("ask")),
								}))}
							>
								<Options v={v} />
							</form>
						) : (
							<h3>Wartet auf den Host. Ab drei Spielern geht’s los!</h3>
						))}
					{f === "QUESTION_SETUP" &&
						(me === v.ask ? (
							<form
								onSubmit={form((d) => ({
									type: "questions",
									q: String(d.get("q")),
									alt: v.config.alternative ? String(d.get("alt")) : undefined,
								}))}
							>
								<label>
									Reguläre Frage
									<textarea required name="q" maxLength={300} />
								</label>
								{v.config.alternative && (
									<label>
										Alternative Frage
										<textarea required name="alt" maxLength={300} />
									</label>
								)}
								<button type="submit">Fragen bestätigen</button>
							</form>
						) : (
							<h3>{name(v.ask!)} bereitet die Fragen vor …</h3>
						))}
					{f === "READY" &&
						(admin ? (
							btn({ type: "start" }, "Runde starten")
						) : (
							<h3>Die Fragen sind bereit.</h3>
						))}
					{self && (
						<div className="secret">
							{f === "ANSWERING" ? (
								<>
									<h3>{self.q || "Du bist Hochstapler"}</h3>
									{!self.q && <p>Bluffe ohne Frage!</p>}
								</>
							) : (
								<>
									<small>NUR FÜR DICH</small>
									<h3>
										{self.imp ? "Du bist Hochstapler" : "Du spielst regulär"}
									</h3>
								</>
							)}
							{f === "ANSWERING" &&
								(self.answer ? (
									<p>✓ {self.answer}</p>
								) : (
									<form
										onSubmit={form((d) => ({
											type: "answer",
											answer: String(d.get("answer")),
										}))}
									>
										<input
											aria-label="Antwort"
											placeholder="Deine Antwort"
											name="answer"
											required
											maxLength={160}
										/>
										<button type="submit">Antwort festlegen</button>
									</form>
								))}
						</div>
					)}
					{f === "ANSWERING" && (
						<>
							<h3>
								{answered} / {active.length} Antworten
							</h3>
							<progress value={answered} max={active.length} />
							{admin &&
								btn(
									{ type: "reveal" },
									"Erste Antwort aufdecken",
									answered !== active.length,
								)}
						</>
					)}
					{!rank && v.q && <h3 className="question">{v.q}</h3>}
					{!rank && r?.alt && <p>Alternative Frage · {r.alt}</p>}
					{choosing && (
						<p>
							Tippe auf{" "}
							{needed === 1 ? "eine Antwortkarte" : needed + " Antwortkarten"},
							um abzustimmen.
							{self.imp && v.config.k === 1
								? " Deine Stimme ist eine Alibi-Stimme."
								: ""}
						</p>
					)}
					<div className="answers">
						{!rank &&
							v.reveals.map((x) => (
								<article
									key={x.id}
									className={
										voting && selected.includes(x.id) ? "picked" : undefined
									}
								>
									{choosing && x.id !== me && (
										<input
											type="checkbox"
											className="pick"
											name="votes"
											value={x.id}
											aria-label={name(x.id)}
											checked={selected.includes(x.id)}
											disabled={
												needed > 1 &&
												selected.length === needed &&
												!selected.includes(x.id)
											}
											onChange={() => selectVote(x.id)}
										/>
									)}
									<small>
										{name(x.id)}
										{voting && x.id === me ? " (du)" : ""}{" "}
										{r?.imps.includes(x.id) && " · HOCHSTAPLER"}
										{voting && voted.has(x.id) && (
											<span className="voted">✓ abgestimmt</span>
										)}
									</small>
									<h3>{x.text}</h3>
									{r && (
										<div className="pop">
											{
												Object.entries(r.votes).filter(
													([id, a]) =>
														a.includes(x.id) &&
														!(r.imps.length === 1 && r.imps.includes(id)),
												).length
											}{" "}
											Stimmen · {r.scores[x.id].hits} Treffer ·{" "}
											{r.scores[x.id].bluffs} getäuscht ·{" "}
											<b>+{r.scores[x.id].points} P.</b>
											<br />
											{r.imps.length === 1 && r.imps.includes(x.id)
												? "Alibi-Stimme"
												: "Gewählt: " + r.votes[x.id].map(name).join(", ")}
										</div>
									)}
								</article>
							))}
					</div>
					{admin &&
						f === "ANSWER_REVEAL" &&
						(v.reveals.length < active.length
							? btn({ type: "reveal" }, "Nächste Antwort")
							: btn({ type: "discuss" }, "Diskussion starten"))}
					{f === "DISCUSSION" && (
						<>
							<h3>Wer blufft? Diskutiert gemeinsam.</h3>
							{admin && btn({ type: "poll" }, "Abstimmung starten")}
						</>
					)}
					{f === "VOTING" && (
						<>
							<h3>
								{v.voted} / {active.length} abgestimmt
							</h3>
							<progress value={v.voted} max={active.length} />
							{self?.votes ? (
								<p>Abstimmung abgegeben. Deine Auswahl ist markiert.</p>
							) : (
								choosing && (
									<div className="ballot">
										<span aria-live="polite">
											{selected.length} / {needed} ausgewählt
										</span>
										{btn(
											{ type: "vote", votes: selected },
											"Verbindlich abstimmen",
											selected.length !== needed,
										)}
									</div>
								)
							)}
						</>
					)}
					{admin &&
						f === "ROUND_RESULTS" &&
						btn(
							{ type: "rank" },
							v.count === v.config.limit ? "Zum Siegerpodest" : "Zur Rangliste",
						)}
					{rank && (
						<>
							<h3>{f === "GAME_OVER" ? "Siegerpodest" : "Spitzengruppe"}</h3>
							<div className="podium">
								{[2, 1, 3]
									.filter((i) => players.some((x) => x.rank === i))
									.map((i) => (
										<article
											key={i}
											style={{ paddingBottom: 30 + (3 - i) * 36 }}
										>
											<h2>{i}.</h2>
											{players
												.filter((x) => x.rank === i)
												.map((x) => (
													<div key={x.id}>{x.name}</div>
												))}
										</article>
									))}
							</div>
							{admin &&
								(f === "GAME_OVER"
									? btn({ type: "reset" }, "Neues Spiel")
									: btn({ type: "next" }, "Nächste Runde"))}
						</>
					)}
					{admin && (setup || f === "LEADERBOARD") && (
						<button
							type="button"
							className="quiet"
							onClick={() => confirm("Spiel beenden?") && send({ type: "end" })}
						>
							Spiel beenden
						</button>
					)}
					{admin && !setup && !rank && !r && (
						<button
							type="button"
							className="quiet"
							onClick={() =>
								confirm("Ohne Wertung abbrechen?") && send({ type: "abort" })
							}
						>
							Runde abbrechen
						</button>
					)}
				</section>
				<aside className="card">
					<h3>
						{rank || screenMode ? "Gesamtwertung" : "Spieler"} ·{" "}
						{players.length}
					</h3>
					{players.map((x, i) => (
						<div
							className="person"
							data-player={x.id}
							key={x.id + String(rank)}
							style={{ animationDelay: i * 35 + "ms" }}
						>
							{(rank || screenMode) && x.rank + "."}
							<i
								style={{
									filter: "hue-rotate(" + x.avatar + "deg)",
									opacity: x.online ? 1 : 0.4,
								}}
							>
								••
							</i>
							<span>
								{x.name}
								{me === x.id ? " (du)" : ""}
								{!x.online ? " · offline" : ""}
								{!x.active ? " · wartet" : ""}
								{f === "ANSWERING" && x.answered ? " ✓" : ""}
								{voting && x.voted && <b title="Abgestimmt"> ✓</b>}
							</span>
							<Points n={x.total} />
							{admin && setup && x.id !== me && (
								<button
									type="button"
									aria-label="Entfernen"
									className="quiet"
									onClick={() =>
										confirm(x.name + " entfernen?") &&
										send({ type: "remove", target: x.id })
									}
								>
									×
								</button>
							)}
						</div>
					))}
				</aside>
			</div>
		</main>
	);
}
createRoot(document.getElementById("root")!).render(
	<>
		{!screenMode && <Brand />}
		{token ? <Live /> : <Landing />}
	</>,
);
