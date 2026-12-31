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
			await click(host, "Modus erklären");
			await expect(host.locator("#hint")).toContainText("ohne Hinweis");
			await host.locator("#mode").selectOption("yes");
			await expect(host.locator("#hint")).toContainText("alternative Frage");
			await host.locator("#mode").selectOption("no");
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
			await screen.goto("/?code=" + code);
			await click(screen, "Nur zuschauen · Broadcast");
			await phase(screen, "Lobby");
			await screen.setViewportSize({ width: 375, height: 720 });
			await click(screen, "QR-Code vergrößern");
			const popup = screen.getByRole("dialog");
			await expect(popup).toBeVisible();
			await expect(popup).toContainText(String(code));
			expect((await popup.locator("svg").boundingBox())?.width).toBeGreaterThan(
				310,
			);
			await screen.mouse.click(4, 4);
			await expect(popup).toBeHidden();
			await screen.setViewportSize({ width: 1280, height: 720 });
			async function join() {
				const context = await browser.newContext({
					viewport: { width: 375, height: 760 },
				});
				const p = await context.newPage();
				await p.goto("/?code=" + code?.toLowerCase());
				await p
					.locator("[name=name]")
					.fill(pages.length === 1 ? "Marvin" : "P" + pages.length);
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
						await host.locator("[name=ask]").selectOption({ label: "Marvin" });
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
						(await host
							.locator(".secret")
							.filter({ hasText: "Ersatzfrage" })
							.count())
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
					await expect(p.locator(".secret")).not.toContainText(
						/NUR FÜR DICH|Du spielst regulär/,
					);
					if (!limited)
						await expect(p.locator(".secret h3")).toHaveText(
							/^(Originalfrage|Ersatzfrage)$/,
						);
					if (
						await p
							.locator(".secret")
							.filter({
								hasText: limited ? "Du bist Hochstapler" : "Ersatzfrage",
							})
							.count()
					)
						imps.push(i);
					await p.locator("[name=answer]").fill("Geheim" + i);
					await click(p, "Antwort festlegen");
					await expect(p.getByText("✓ Geheim" + i)).toBeVisible();
					if (!limited)
						await expect(p.locator(".secret h3")).toHaveText(
							/^(Originalfrage|Ersatzfrage)$/,
						);
				}
				expect(imps.length).toBe(round);
				const marvin = pages[1].context();
				const role = await pages[1].locator(".secret h3").innerText();
				await pages[1].close();
				pages[1] = await marvin.newPage();
				await pages[1].goto(limited ? "/" : "/?code=" + code);
				if (round === 2) {
					await pages[1].locator("[name=name]").fill("marvin");
					await click(pages[1], "Beitreten →");
				} else await click(pages[1], "Als Marvin fortsetzen · " + code);
				await expect(pages[1].locator(".secret h3")).toHaveText(role);
				await expect(pages[1].locator(".person")).toHaveCount(pages.length);
				await pages[1].reload();
				await expect(pages[1].getByText("✓ Geheim1")).toBeVisible();
				expect(frame).not.toContain("Geheim");
				await click(host, "Erste Antwort aufdecken");
				for (const [i, p] of pages.entries())
					await expect(p.locator(".secret h3")).toHaveText(
						imps.includes(i) ? "Du bist Hochstapler" : "Du spielst regulär",
					);
				await expect(screen.locator(".secret")).toHaveCount(0);
				for (let i = 1; i < pages.length; i++) {
					await expect(host.locator("section.card article")).toHaveCount(i);
					await click(host, "Nächste Antwort");
				}
				await click(host, "Diskussion starten");
				await click(host, "Abstimmung starten");
				await phase(screen, "Abstimmung");
				await expect(screen.locator(".qr-open svg")).toBeInViewport();
				await expect(screen.locator("aside h3")).toBeInViewport();
				await expect(screen.getByRole("button")).toHaveCount(2);
				await click(screen, "QR-Code vergrößern");
				await expect(popup).toBeVisible();
				await popup.locator("svg").click();
				await expect(popup).toBeHidden();
				await phase(screen, "Abstimmung");
				expect(frame).not.toMatch(/Originalfrage|Ersatzfrage|imps|votes/);
				for (const [i, p] of pages.entries()) {
					await expect(p.locator(".answers .pick")).toHaveCount(
						pages.length - 1,
					);
					await expect(
						p.getByRole("button", { name: "Verbindlich abstimmen" }),
					).toBeDisabled();
					const targets = imps.filter((j) => i !== j);
					if (!targets.length) targets.push(i === 0 ? 1 : 0);
					for (const j of targets)
						await p
							.getByLabel(j === 1 ? "Marvin" : "P" + j, { exact: true })
							.check();
					await expect(p.locator(".answers .picked")).toHaveCount(
						targets.length,
					);
					await click(p, "Verbindlich abstimmen");
					if (i < pages.length - 1) {
						await expect(screen.locator(".answers .voted")).toHaveCount(i + 1);
						await expect(screen.locator(".answers .picked")).toHaveCount(0);
						await expect(p.locator(".pick")).toHaveCount(0);
						expect(frame).not.toMatch(/"votes"|"needed"/);
					}
				}
				await phase(screen, "Auflösung");
				await expect(screen.locator(".question")).toHaveText("Originalfrage");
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
			await click(screen, "QR-Code vergrößern");
			await screen.keyboard.press("Escape");
			await expect(popup).toBeHidden();
			if (limited) {
				await host.locator("[name=source]").selectOption("random");
				await click(host, "Fragenpaar auslosen");
				await phase(host, "Startklar");
				await click(host, "Runde starten");
				await phase(screen, "Antworten");
				const prompts = new Set<string>();
				for (const [i, p] of pages.entries()) {
					await phase(p, "Antworten");
					prompts.add(await p.locator(".secret h3").innerText());
					await p.locator("[name=answer]").fill("Test" + i);
					await click(p, "Antwort festlegen");
				}
				expect(prompts.size).toBe(2);
				await click(host, "Erste Antwort aufdecken");
				for (let i = 1; i < pages.length; i++) {
					await expect(host.locator(".answers article")).toHaveCount(i);
					await click(host, "Nächste Antwort");
				}
				await click(host, "Diskussion starten");
				await click(host, "Abstimmung starten");
				await phase(screen, "Abstimmung");
				for (const q of prompts) expect(frame).not.toContain(q);
				for (const p of pages) {
					const card = p.locator(".answers article:has(.pick)").first();
					await card.click();
					await expect(card).toHaveClass(/picked/);
					await card.click();
					await expect(card).not.toHaveClass(/picked/);
					await card.click();
					await click(p, "Verbindlich abstimmen");
				}
				await phase(screen, "Auflösung");
				for (const q of prompts)
					await expect(screen.locator("section.card")).toContainText(q);
				await click(host, "Zum Siegerpodest");
				await phase(screen, "Spielende");
			}
			await Promise.all([...pages, screen].map((p) => p.close()));
		},
	);
