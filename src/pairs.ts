// Each line pairs prompts with the same answer format. Neither side has a fixed role.
export const pairs: readonly (readonly [string, string])[] = [
	// Reisen
	[
		"Was packst du für einen Tag am See ein?",
		"Was packst du für einen Tag im Freibad ein?",
	],
	[
		"Welche Stadt würdest du gern bei Nacht erleben?",
		"In welcher Stadt würdest du gern Silvester feiern?",
	],
	[
		"Was vergisst man oft im Hotelzimmer?",
		"Was lässt man leicht im Zug liegen?",
	],
	[
		"Was kaufst du kurz vor dem Abflug am Flughafen?",
		"Was kaufst du vor einer langen Fahrt am Bahnhof?",
	],
	[
		"Welches Land würdest du für seine Küche besuchen?",
		"Welches Land würdest du für seine Landschaft besuchen?",
	],
	[
		"Was würdest du aus einem Urlaub am Meer mitbringen?",
		"Was würdest du in einem Souvenirladen am Hafen kaufen?",
	],
	[
		"Was macht eine lange Autofahrt erträglicher?",
		"Was hilft gegen Langeweile auf einem langen Flug?",
	],
	[
		"Was sollte ein gutes Ferienhaus haben?",
		"Was sollte ein gutes Hotel bieten?",
	],
	[
		"Was fotografierst du in einer fremden Stadt zuerst?",
		"Was würdest du in einer fremden Stadt auf eine Postkarte drucken?",
	],
	[
		"Was brauchst du für eine Nacht im Zelt?",
		"Was brauchst du für eine Nacht im Wohnmobil?",
	],
	// Essen
	[
		"Was gehört für dich auf eine Pizza?",
		"Was gehört für dich in ein heißes Sandwich?",
	],
	[
		"Was isst du gern direkt aus der Packung?",
		"Was naschst du heimlich vor dem Abendessen?",
	],
	[
		"Welche Zutat macht einen Salat interessanter?",
		"Welche Zutat macht einen Wrap interessanter?",
	],
	[
		"Was bestellst du beim Bäcker zum Frühstück?",
		"Was nimmst du dir zuerst vom Frühstücksbuffet?",
	],
	[
		"Welches Gericht gelingt auch Anfängern?",
		"Welches Gericht kochst du, wenn du wenig Zeit hast?",
	],
	[
		"Was schmeckt am besten mit Ketchup?",
		"Was schmeckt am besten mit Mayonnaise?",
	],
	[
		"Was würdest du auf einem Jahrmarkt essen?",
		"Was würdest du auf einem Weihnachtsmarkt essen?",
	],
	[
		"Welche Eissorte würdest du immer wieder bestellen?",
		"Welche Geschmacksrichtung magst du bei Milchshakes?",
	],
	[
		"Was legst du beim Grillen zuerst auf den Rost?",
		"Was darf bei einem sommerlichen Gartenfest auf dem Teller nicht fehlen?",
	],
	[
		"Was trinkst du an einem heißen Nachmittag?",
		"Was trinkst du nach einer langen Fahrradtour?",
	],
	// Zuhause
	["Was findet man unter einem Sofa?", "Was findet man unter einem Autositz?"],
	[
		"Was würdest du in einer neuen Wohnung zuerst kaufen?",
		"Welches Möbelstück würdest du beim Umzug unbedingt mitnehmen?",
	],
	[
		"Was steht auf deinem Nachttisch?",
		"Was liegt bei dir in Griffweite vom Sofa?",
	],
	[
		"Welche Hausarbeit schiebst du am längsten auf?",
		"Welche Hausarbeit würdest du gerne einem Roboter überlassen?",
	],
	[
		"Was macht ein Wohnzimmer gemütlicher?",
		"Was macht ein Schlafzimmer gemütlicher?",
	],
	[
		"Was bewahrst du in einer Küchenschublade auf?",
		"Was würdest du in einer Ferienwohnung zum Kochen suchen?",
	],
	[
		"Was würdest du bei einem Stromausfall zuerst suchen?",
		"Was brauchst du für einen Abend in einer Hütte ohne Strom?",
	],
	[
		"Was verschwindet zu Hause immer wieder?",
		"Was suchst du oft kurz vor dem Losgehen?",
	],
	[
		"Was sammelt sich im Keller an?",
		"Was findet man beim Ausräumen eines Dachbodens?",
	],
	[
		"Welches Gerät in der Küche benutzt du täglich?",
		"Welches Küchengerät würdest du sofort ersetzen, wenn es kaputtgeht?",
	],
	// Feiern
	[
		"Was darf auf einer Geburtstagsparty nicht fehlen?",
		"Was darf auf einer Silvesterparty nicht fehlen?",
	],
	[
		"Was bringt man zu einer Einweihungsparty mit?",
		"Was schenkt man Gastgebern als kleines Dankeschön?",
	],
	[
		"Welches Lied bringt dich auf die Tanzfläche?",
		"Welches Lied würdest du beim Karaoke singen?",
	],
	[
		"Welches Spiel bringt eine Party in Schwung?",
		"Welches Spiel würdest du auf eine Klassenfahrt mitnehmen?",
	],
	[
		"Was findet man am Morgen nach einer Party auf dem Boden?",
		"Was liegt nach einem Konzert auf der Straße?",
	],
	[
		"Als was würdest du dich an Halloween verkleiden?",
		"Als was würdest du dich an Karneval verkleiden?",
	],
	[
		"Was kann auf einer Hochzeit schiefgehen?",
		"Was kann auf einer großen Geburtstagsfeier schiefgehen?",
	],
	[
		"Was gibt es auf einem Kindergeburtstag zu essen?",
		"Was würdest du für ein Schulfest backen oder kochen?",
	],
	[
		"Womit dekorierst du einen Festsaal?",
		"Womit schmückst du einen Garten für eine Feier?",
	],
	[
		"Was ist ein guter Grund, eine Party früh zu verlassen?",
		"Was ist eine typische Ausrede, um eine Einladung abzusagen?",
	],
	// Freizeit
	[
		"Was machst du an einem verregneten Sonntag?",
		"Was machst du an einem freien Abend allein zu Hause?",
	],
	[
		"Welche Sportart würdest du gern ausprobieren?",
		"Welche Sportart würdest du gern richtig gut beherrschen?",
	],
	[
		"Was gehört für dich zu einem perfekten Kinoabend?",
		"Was brauchst du für einen Serienmarathon?",
	],
	[
		"Welches Instrument würdest du gern spielen können?",
		"Welches Instrument sollte in einer Band nicht fehlen?",
	],
	[
		"Was kann man gut zu zweit im Park machen?",
		"Was kann man gut zu zweit an einem See machen?",
	],
	[
		"Was kaufst du im Bastelladen?",
		"Was kaufst du für ein selbst gemachtes Geschenk?",
	],
	[
		"Welches Hobby braucht viel Geduld?",
		"Welches Hobby braucht viel Fingerspitzengefühl?",
	],
	[
		"Wofür würdest du freiwillig früh aufstehen?",
		"Wofür würdest du extra lange wach bleiben?",
	],
	[
		"Womit verbringst du zu viel Zeit am Handy?",
		"Was öffnest du auf dem Handy, wenn dir langweilig ist?",
	],
	["Was machst du gern im Schnee?", "Was machst du gern im Winterurlaub?"],
	// Tiere und Natur
	[
		"Welches Tier würdest du gern in freier Wildbahn sehen?",
		"Welches Tier möchtest du bei einer Safari fotografieren?",
	],
	[
		"Welches Tier wäre ein schlechter Mitbewohner?",
		"Welches Tier würdest du ungern im Aufzug treffen?",
	],
	[
		"Was entdeckt man bei einem Spaziergang im Wald?",
		"Was entdeckt man bei einer Wanderung in den Bergen?",
	],
	[
		"Welche Pflanze würdest du auf dem Balkon anbauen?",
		"Welche Pflanze würdest du auf der Fensterbank ziehen?",
	],
	["Was hörst du nachts beim Zelten?", "Was hörst du abends am Waldrand?"],
	[
		"Welches Tier bewegt sich besonders elegant?",
		"Welches Tier lässt sich besonders schön in Zeitlupe filmen?",
	],
	["Was stört bei einem Picknick?", "Was stört beim Sonnenbaden?"],
	[
		"Welches Tier kann richtig laut sein?",
		"Welches Tier kann einen morgens aufwecken?",
	],
	[
		"Welche Blume verschenkst du gern?",
		"Welche Blume hättest du gern im Garten?",
	],
	[
		"Was kannst du im Meer beim Schnorcheln sehen?",
		"Was kannst du in einem großen Aquarium sehen?",
	],
	// Alltag
	[
		"Warum kommt man zu spät zur Arbeit?",
		"Warum verpasst man manchmal den Bus?",
	],
	[
		"Was hast du fast immer in der Jackentasche?",
		"Was hast du fast immer im Rucksack?",
	],
	[
		"Was machst du morgens gleich nach dem Aufstehen?",
		"Was machst du abends kurz vor dem Schlafengehen?",
	],
	[
		"Was nervt dich beim Einkaufen?",
		"Was nervt dich beim Warten an der Kasse?",
	],
	[
		"Was kaufst du häufig spontan?",
		"Was landet oft im Einkaufswagen, obwohl es nicht auf der Liste steht?",
	],
	[
		"Was würdest du dir von Nachbarn ausleihen?",
		"Was würdest du Freunden für einen Tag leihen?",
	],
	[
		"Was steht oft auf einem Schreibtisch?",
		"Was gehört auf einen Tisch im Besprechungsraum?",
	],
	[
		"Was würdest du in einer Pause essen?",
		"Was würdest du für unterwegs in eine Brotdose packen?",
	],
	[
		"Was repariert man mit Klebeband?",
		"Was versucht man mit Sekundenkleber zu retten?",
	],
	[
		"Welches Geräusch nervt dich im Büro?",
		"Welches Geräusch nervt dich im Zug?",
	],
	// Schätzfragen
	[
		"Wie viele Minuten dauert für dich ein kurzes Nickerchen?",
		"Wie viele Minuten dauert für dich eine kurze Mittagspause?",
	],
	[
		"Wie viele Euro gibst du für einen Kinobesuch aus?",
		"Wie viele Euro gibst du für einen Besuch in der Eisdiele aus?",
	],
	[
		"Wie viele Leute lädst du zu einem Spieleabend ein?",
		"Wie viele Leute lädst du zum gemeinsamen Kochen ein?",
	],
	[
		"Wie viele Minuten brauchst du morgens im Bad?",
		"Wie viele Minuten brauchst du für ein gemütliches Frühstück?",
	],
	[
		"Bei wie viel Grad gehst du draußen schwimmen?",
		"Bei wie viel Grad ist es dir zum Joggen zu warm?",
	],
	[
		"Wie viele Tage dauert dein idealer Strandurlaub?",
		"Wie viele Tage dauert dein idealer Roadtrip?",
	],
	[
		"Wie viele Euro darf eine richtig gute Pizza kosten?",
		"Wie viele Euro darf ein richtig guter Burger kosten?",
	],
	[
		"Wie viele Minuten würdest du für gutes Essen anstehen?",
		"Wie viele Minuten würdest du für eine Achterbahn anstehen?",
	],
	[
		"Um wie viel Uhr stehst du sonntags auf?",
		"Um wie viel Uhr frühstückst du im Urlaub?",
	],
	[
		"Wie viele Stunden dauert ein guter Spieleabend?",
		"Wie viele Stunden dauert eine gute Wanderung?",
	],
	// Fantasie
	[
		"Welche Superkraft wäre im Alltag praktisch?",
		"Welche Superkraft hättest du gern bei der Arbeit?",
	],
	[
		"Was würdest du auf eine einsame Insel mitnehmen?",
		"Was würdest du für eine Woche in der Wildnis einpacken?",
	],
	[
		"Was würdest du mit einem Lottogewinn als Erstes kaufen?",
		"Was würdest du kaufen, wenn Geld keine Rolle spielen würde?",
	],
	[
		"Welchen Beruf würdest du gern für einen Tag ausprobieren?",
		"Was wolltest du als Kind einmal werden?",
	],
	[
		"Wo würdest du gern einen geheimen Raum entdecken?",
		"Wo würdest du einen wertvollen Schatz verstecken?",
	],
	[
		"Was würdest du machen, wenn du fliegen könntest?",
		"Was würdest du machen, wenn du dich teleportieren könntest?",
	],
	[
		"Was könnte ein Zauberer aus seinem Hut ziehen?",
		"Was könnte ein Clown aus seiner Tasche holen?",
	],
	[
		"Was würdest du in eine Zeitkapsel legen?",
		"Was würdest du einem Außerirdischen als Erinnerung an die Erde mitgeben?",
	],
	[
		"Welches Tier würdest du gern für einen Tag sein?",
		"Mit welchem Tier würdest du gern sprechen können?",
	],
	[
		"Was sollte ein Roboter für dich erledigen?",
		"Wofür würdest du einen persönlichen Assistenten einstellen?",
	],
	// Sinne und Vorlieben
	[
		"Welcher Duft erinnert dich an Weihnachten?",
		"Welcher Duft erinnert dich ans Backen?",
	],
	[
		"Welche Farbe würdest du für ein neues Auto wählen?",
		"Welche Farbe würdest du für ein neues Fahrrad wählen?",
	],
	[
		"Was fühlt sich besonders weich an?",
		"Worin würdest du dich gerne einkuscheln?",
	],
	[
		"Welches Geräusch hilft dir beim Einschlafen?",
		"Welches Geräusch verbindest du mit Entspannung?",
	],
	[
		"Was riecht besser, als es schmeckt?",
		"Was hat einen besonders intensiven Geruch?",
	],
	[
		"Was schmeckt frisch aus dem Ofen am besten?",
		"Was duftet in einer Bäckerei besonders gut?",
	],
	[
		"Welcher Gegenstand fühlt sich im Winter besonders kalt an?",
		"Welcher Gegenstand wird in der Sonne besonders heiß?",
	],
	[
		"Was bringt dich zuverlässig zum Lachen?",
		"Was muntert dich nach einem schlechten Tag auf?",
	],
	[
		"Welcher Geruch erinnert dich an Sommerferien?",
		"Welcher Geruch erinnert dich an einen Tag am Strand?",
	],
	[
		"Was knuspert beim Reinbeißen besonders laut?",
		"Was würdest du während eines stillen Films lieber nicht essen?",
	],
];
