import { test, expect, type Page } from "@playwright/test";
const click = (p: Page, label: string) =>
	p.getByRole("button", { name: label, exact: true }).click();
const phase = (p: Page, text: string) =>
	expect(p.getByRole("heading", { name: text, exact: true })).toBeVisible();
for (const limited of [true, false])
	test(
		limited
			? "Rundenlimit und Gleichstand"
			: "Delegation, Host blufft, zwei Runden",
		async ({ browser }) => {
			const host = await browser.newPage();
			const pages = [host];
			await host.goto("/");
			await click(host, "＋ Spiel erstellen");
			await host.locator("[name=name]").fill("P0");
			if (limited) await host.locator("[name=limit]").fill("1");
			await click(host, "Lobby erstellen →");
			await phase(host, "Lobby");
			const code = new URL(host.url()).searchParams.get("code");
			const screen = await browser.newPage();
			let frame = "";
			screen.on("websocket", (ws) =>
				ws.on("framereceived", (e) => {
					frame = String(e.payload);
				}),
			);
			await screen.goto("/?show=" + code);
			await phase(screen, "Lobby");
			async function join() {
				const p = await browser.newPage({
					viewport: { width: 375, height: 760 },
				});
				await p.goto("/?code=" + code?.toLowerCase());
				await p.locator("[name=name]").fill("P" + pages.length);
				pages.push(p);
				await click(p, "Beitreten →");
				await expect(p.locator(".person")).toHaveCount(pages.length);
			}
			await join();
			await join();
			for (let round = 1; round <= (limited ? 1 : 2); round++) {
				if (round === 2) {
					await click(host, "Nächste Runde");
					await join();
					await join();
				}
				const ask = limited ? host : pages[1];
				for (let attempt = 0; ; attempt++) {
					await host.locator("[name=k]").fill(String(round));
					if (!limited) {
						await host.locator("[name=ask]").selectOption({ label: "P1" });
						await host.locator("[name=alternative]").selectOption("yes");
					}
					await click(host, "Fragen vorbereiten");
					await ask.locator("[name=q]").fill("Originalfrage");
					if (!limited) await ask.locator("[name=alt]").fill("Ersatzfrage");
					await click(ask, "Fragen bestätigen");
					await click(host, "Runde starten");
					await phase(host, "Antworten");
					if (
						limited ||
						round === 2 ||
						(await host.getByText("Du bist Hochstapler").count())
					)
						break;
					expect(attempt).toBeLessThan(30);
					host.once("dialog", (d) => d.accept());
					await click(host, "Runde abbrechen");
					await phase(host, "Lobby");
				}
				await phase(screen, "Antworten");
				expect(frame).not.toMatch(/Originalfrage|Ersatzfrage|imps|private/);
				const imps: number[] = [];
				for (const [i, p] of pages.entries()) {
					await phase(p, "Antworten");
					if (await p.getByText("Du bist Hochstapler").count()) imps.push(i);
					await p.locator("[name=answer]").fill("Geheim" + i);
					await click(p, "Antwort festlegen");
					await expect(p.getByText("✓ Geheim" + i)).toBeVisible();
				}
				expect(imps.length).toBe(round);
				await pages[1].reload();
				await expect(pages[1].getByText("✓ Geheim1")).toBeVisible();
				expect(frame).not.toContain("Geheim");
				await click(host, "Erste Antwort aufdecken");
				for (let i = 1; i < pages.length; i++) {
					await expect(host.locator("section.card article")).toHaveCount(i);
					await click(host, "Nächste Antwort");
				}
				await click(host, "Diskussion starten");
				await click(host, "Abstimmung starten");
				await phase(screen, "Abstimmung");
				expect(frame).not.toMatch(/Ersatzfrage|imps|votes/);
				for (const [i, p] of pages.entries()) {
					const targets = imps.filter((j) => i !== j);
					if (!targets.length) targets.push(i === 0 ? 1 : 0);
					for (const j of targets)
						await p.getByLabel("P" + j, { exact: true }).check();
					await click(p, "Verbindlich abstimmen");
				}
				await phase(screen, "Auflösung");
				if (!limited)
					await expect(screen.getByText(/Alternative Frage/)).toBeVisible();
				await click(host, limited ? "Zum Siegerpodest" : "Zur Rangliste");
				await phase(screen, limited ? "Spielende" : "Rangliste");
				if (limited)
					await expect(
						screen
							.locator(".podium article")
							.filter({ hasText: "1." })
							.locator("div"),
					).toHaveCount(2);
			}
			if (!limited) {
				host.once("dialog", (d) => d.accept());
				await click(host, "Spiel beenden");
				await phase(screen, "Spielende");
			}
			await click(host, "Neues Spiel");
			await phase(screen, "Lobby");
			await Promise.all([...pages, screen].map((p) => p.close()));
		},
	);
