# Hochstapler Online

[Jetzt spielen](https://hochstapler-online.marvin-scholz95.workers.dev) · [Erster erfolgreicher Produktivtest](https://github.com/MarvWasTaken/hochstapler-online/actions/runs/52755114950)

Ein deutschsprachiges Bluffspiel für private Gruppen ab drei Personen. Ein Gerät pro Person, optional ein gemeinsamer Bildschirm. Kein Konto, keine Installation und keine externen Schrift- oder QR-Dienste.

## Spielen

1. **Spiel erstellen** wählen. Zum Mitspielen einen Namen angeben. Ohne Namen moderiert der Host ausschließlich. Null Runden bedeutet unbegrenzt.
2. Den Link teilen oder den QR-Code scannen. Alternativ über **Spiel beitreten** den sechsstelligen Code und einen eindeutigen Namen eingeben. Am Fernseher den Code eingeben und **Nur zuschauen · Broadcast** ohne Namen auswählen oder das separate Präsentationsfenster öffnen. Den QR-Code in jeder Phase antippen, um ihn zu vergrößern. Ein Tipp an beliebiger Stelle oder Escape schließt die Ansicht. Der Broadcast zeigt den QR-Code, die Gesamtwertung und die vom Host aufgedeckten Inhalte. Die Host-Steuerung kann private Fragen und Rollen anzeigen.
3. Pro Runde mindestens drei Personen und eine reguläre Mehrheit einplanen. Bei fünf Personen sind beispielsweise zwei Hochstapler möglich. Unter **Fragen für diese Runde** kann der Host jedes Mal zwischen eigenen Fragen und **Zufälliges Fragenpaar · 100 Paare** wählen. Mit **Fragenpaar auslosen** wählt der Server zwei zusammenpassende Fragen und ordnet sie zufällig den Rollen zu. Auch der Host kann Hochstapler sein. Niemand sieht vorab beide Fragen. Jedes Paar wird pro Spiel erst wieder verfügbar, wenn alle 100 gezogen wurden. Auch bei Abbruch zählt die Ziehung. Bei eigenen Fragen wählt der Host Modus, Reihenfolge und Fragesteller. Das ⓘ erklärt den gewählten Modus. Mit **Fragen vorbereiten** steht die Gruppe für diese Runde fest. Spätere Gäste warten bis zur nächsten Runde und beginnen bei null.
4. Bei manueller Eingabe schreibt der Fragesteller eine Frage und im alternativen Modus eine zweite, ähnliche Frage. Wer die Fragen schreibt, kann in dieser Runde kein Hochstapler sein. Bei Delegation kann auch der mitspielende Host bluffen.
5. Der Host startet. Im klassischen Modus sieht jeder sofort seine eigene Rolle. Im alternativen Modus sieht jede Person zunächst nur ihre Frage. Auch nach dem Absenden bleibt die Rolle geheim, bis der Host die erste Antwort aufdeckt. Dann erscheint sie privat auf dem eigenen Gerät. Reguläre Spieler beantworten die Originalfrage. Hochstapler bekommen entweder die Alternative oder müssen völlig frei bluffen. Antworten sind nach Bestätigung endgültig.
6. Nach der letzten Abgabe deckt der Host die Antworten einzeln auf. Die Fragen bleiben bis zur letzten Stimme geheim. Diskutiert laut miteinander. Der Host eröffnet die geheime Wahl.
7. Tippt direkt auf die Antwortkarten und bestätigt die Auswahl mit **Verbindlich abstimmen**. Ein Haken zeigt allen, wer schon abgestimmt hat. Die Auswahl bleibt bis zur Auflösung geheim. Bei K Hochstaplern wählen reguläre Spieler K andere Personen, Hochstapler K−1 andere. Ein einzelner Hochstapler wählt zum Schein eine Person. Diese Stimme zählt nicht. Selbstwahl, Mehrfachwahl und Änderungen sind ausgeschlossen.
8. Jede richtige Entlarvung zählt einen Punkt. Jeder Hochstapler erhält außerdem für jede reguläre Person, die ihn übersehen hat, einen Bluffpunkt. Beispiel mit sechs regulären Spielern und zwei Hochstaplern: Wer von zwei regulären Spielern gewählt wurde und den anderen Hochstapler trifft, erhält 4 + 1 = 5 Punkte.
9. Nach der letzten Wahl erscheinen Rollen, Fragen, Antworten, Stimmen und Punkte. Gleichstände teilen den Rang, etwa 1, 1, 3. Bei festem Limit erscheint das Podest nach 30 Sekunden oder per Host-Klick. Sonst kann der Host nach der Wertung weiterspielen oder beenden. **Neues Spiel** behält Teilnehmer und Einstellungen und setzt die Wertung zurück.

## Lokale Entwicklung

Node.js 24 mit npm, Git und ein aktueller Browser werden benötigt. Alle Befehle im Projektverzeichnis ausführen.

```sh
npm ci
npm run dev
```

Wrangler stellt den Vite-Build unter http://localhost:8787 bereit. Nach Änderungen am Frontend erneut `npm run build` ausführen. Für lokale Mehrspielertests getrennte Browserprofile verwenden. Ein QR-Code mit localhost funktioniert nur auf demselben Gerät. Für Smartphones im vertrauenswürdigen LAN `npm run dev -- --ip 0.0.0.0` verwenden und die Seite bereits am Host über dessen LAN-IP öffnen. Im öffentlichen Netz ausschließlich HTTPS verwenden.

```sh
npm run check
npm run lint
npm test
npm run build
npx playwright install --with-deps chromium
npm run e2e
```

Vitest prüft Spielregeln und Zustandsübergänge. Playwright startet Wrangler bei Bedarf, öffnet unabhängige Chromium-Kontexte und prüft die Integration mit SQLite, WebSockets und gefilterten Präsentationsnachrichten. Das erste Spiel prüft Alibi, Rundenlimit und Gleichstand. Das zweite spielt zwei Runden mit Delegation, erneut ausgelosten Rollen bis der Host blufft, wechselnder Gruppengröße, verändertem K und manuellem Ende. Beide prüfen Reload, Tab-Schließen mit Wiederaufnahme, Broadcast und Neustart. Mit `BASE_URL=https://… npm run e2e` läuft derselbe Test gegen eine bereitgestellte Instanz und erzeugt echte, temporäre Lobbys. Optional wählt `CHROME` eine lokale Chromium-Binärdatei.

## Architektur und Entscheidungen

- `src/main.tsx` enthält Startseite, Steuerung, Spielergerät und Präsentation. React rendert Eingaben als Text. Die SVG-Illustration und Avatare sind lokal. Reines CSS in `src/style.css` hält die Anzahl der Build-Werkzeuge klein. Animationen beachten reduzierte Bewegung. Der App-Name steht in `src/game.ts` als `title`.
- `src/game.ts` definiert Zod-Schemata, Zustände, Aktionen, Wertung und die Freigabe von Informationen. Änderungen an Regeln hier beginnen und mit `tests/game.test.ts` absichern. Eine neue Phase benötigt zusätzlich eine Anzeige in React und Testfälle für Rechte und ungültige Übergänge.
- `src/worker.ts` bedient /api/*, alle anderen Pfade laufen über Workers Static Assets. POST /api/create reserviert einen zufälligen Code mit Kollisionsprüfung, POST /api/CODE/join vergibt eine Identität. Der Code adressiert ein Durable Object. Origin-Prüfung und Cloudflare Rate Limiting begrenzen Anfragen pro IP und Vorgang auf 30 je Minute und Standort. Das ist kein globales hartes Kontingent.
- /api/CODE/live verwendet das WebSocket-Subprotokoll für ein zufälliges Sitzungstoken oder public. Kein Zugriffstoken steht im Link. Der Browser hält das aktive Token im sessionStorage. Zusätzlich speichert er bis zu 20 Zugänge in localStorage. Einträge werden nach 24 Stunden ohne Aktualisierung beim Lesen ignoriert und beim nächsten Speichern entfernt. Der Server prüft jeden Zugang. Ein Name allein reicht auch bei Offline-Status nicht aus. Ein separater Präsentationslink mit ?show=CODE nutzt grundsätzlich public und wird ohne opener geöffnet. Der Server verwirft Schreibversuche öffentlicher Verbindungen.
- Die Sitzung wird beim Reload und nach Netzverlust wiederverwendet. Der Server erstellt für jede Verbindung einen eigenen Snapshot. Weder Tokens noch verdeckte Antworten oder fremde geheime Fragen werden mitgeschickt. Erst bei Auflösung werden Rollen und Stimmzettel veröffentlicht.
- LOBBY oder ROUND_SETUP → QUESTION_SETUP → READY → ANSWERING → ANSWER_REVEAL → DISCUSSION → VOTING → ROUND_RESULTS → LEADERBOARD oder GAME_OVER. Auslosung und Start sind ein atomarer Übergang. Jeder Phasenwechsel und jedes Aufdecken erneuert eine Schritt-ID. Parallele Antworten und Stimmen im selben Schritt sind je Identität einmal möglich. Der letzte gültige Stimmzettel löst die Wertung aus.
- Synchrone SQLite-Operationen serialisieren Änderungen. Der aktuelle JSON-Zustand und die abgeschlossene Runde werden gemeinsam gespeichert. WebSocket-Anhänge überstehen Hibernation. Nach 24 Stunden ohne Spielaktion löscht ein Alarm die Lobby samt Historie. Anpassen über TTL_HOURS in wrangler.jsonc. Namen, Fragen und Antworten sind während dieser Zeit gespeichert, auch nach einem Neustart in derselben Lobby. Keine vertraulichen persönlichen Inhalte eingeben.

## Cloudflare und GitHub Actions

`wrangler.jsonc` konfiguriert Worker, Static Assets, Rate Limiting, ROOMS und die SQLite-Migration v1. Für spätere Klassenänderungen weitere Migrationen anhängen. Ein Cloudflare-Konto mit aktiviertem workers.dev und GitHub Actions sind erforderlich. Unter Settings → Secrets and variables → Actions zwei Repository-Secrets setzen:

- `CLOUDFLARE_ACCOUNT_ID` für das Zielkonto
- `CLOUDFLARE_API_TOKEN` mit Workers Scripts Edit für dieses Konto

Die Pipeline in .github/workflows/release.yml prüft Pushes und Pull Requests. Nur erfolgreiche Läufe auf main außerhalb von Pull Requests veröffentlichen über Wrangler. Danach folgen HTTP-Prüfung und zwei Produktivspiele. Ein fehlgeschlagener Nachtest markiert den Lauf rot, ein automatisches Rollback ist nicht eingerichtet. Bei Bedarf die letzte funktionierende Worker-Version im Dashboard wiederherstellen und die Kompatibilität der gespeicherten Zustände prüfen. Für manuelle Releases erst alle Prüfungen durchführen, dann `npx wrangler login` und `npx wrangler deploy`. Keine Zugangsdaten einchecken.

### Kostenrahmen

Laut [Workers-Limits](https://developers.cloudflare.com/workers/platform/limits/) umfasst Free 100.000 Worker-Anfragen täglich bei 10 ms CPU-Zeit pro Aufruf. [Durable Objects Free](https://developers.cloudflare.com/durable-objects/platform/pricing/) umfasst bei SQLite 100.000 Anfragen, 13.000 GB-s, 5 Millionen gelesene und 100.000 geschriebene Zeilen pro Tag sowie 5 GB insgesamt. Hibernation reduziert Leerlaufkosten. Grenzwerte gelten kontoweit. Bei Überschreitung können Anfragen scheitern. Vor größerem Einsatz aktuelle Tarife und Dashboard prüfen. Die Konfiguration bucht keine Zusatzdienste.

## Grenzen

- Maximal 64 Teilnehmer, 31 Hochstapler und 999 feste Runden. Große Gruppen und viele Verbindungen hinter einer IP können an Limits stoßen. Keine Lastgarantie.
- Nach dem Schließen des Tabs im selben Browser **Als … fortsetzen** wählen oder erneut Code und Namen eingeben. Bei Gerätewechsel, gelöschten Browserdaten oder nach Ende einer privaten Sitzung gibt es keine Kontowiederherstellung. Wer das gleiche Browserprofil nutzt, kann gespeicherte Plätze übernehmen. Auf geteilten Geräten ein eigenes Profil verwenden. Bei längerem Ausfall einer Person kann der Host die laufende Runde ohne Wertung abbrechen und die Person vor der nächsten Vorbereitung entfernen. Entfernte Spieler verschwinden samt Punkten aus der aktuellen Tabelle. Keine automatische Host-Übergabe.
- Jeder mit dem Code kann öffentliche Informationen sehen. Die App kann Schulterblicke, geteilte Geräte und absichtliche Weitergabe von Fragen nicht verhindern.
- Automatisierte Browserprüfungen laufen in Chromium. Reale Fernseher, Kameras und mobile Safari-Versionen erfordern ergänzende Gerätetests.

## Broadcast mit bis zu zehn Antworten

Von der ersten Aufdeckung bis zur Rundenauflösung misst die Präsentation den verfügbaren Platz und die tatsächlichen Textumbrüche. Sie wählt ein Spaltenraster und die größte darin passende Schrift innerhalb der vorgesehenen Größen. Änderungen am Fenster, Vollbild und nachgeladene Schriftarten lösen eine neue Messung aus. Kein Antworttext wird gekürzt. Bei langen Texten auf kleinen Displays kann die Schrift entsprechend klein ausfallen. Ab elf aufgedeckten Antworten bleibt die scrollbare Darstellung erhalten.

Der Layouttest in `tests/broadcast.spec.ts` spielt synthetische öffentliche WebSocket-Nachrichten ein. Er prüft bis zu zehn Antworten mit jeweils 160 Zeichen ohne Leerzeichen auf fünf Bildschirmgrößen sowie Diskussion, Wahl und Auflösung. Die separaten Multiplayer-Tests verwenden echte Lobbys.
