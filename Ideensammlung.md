# Ideensammlung Schattenamt (Arbeitstitel)

Hier wird **alles gesammelt**, was zum Spiel gedacht wurde – auch Verworfenes und Halbfertiges. Nichts wird gelöscht,
nur ergänzt oder als „verworfen, weil …" markiert. Was entschieden ist, steht zusätzlich in `docs/KONZEPT.md`.

Stand: 13.12.2026

Zum Weiterdenken mit einer anderen KI: `Prompt-Konzept-KI.md` komplett hineinkopieren.

---

## 1. Ursprüngliche Notizen (13.12.2026, wörtlich)

> Geheimdienste die gegeneinander spielen · motivation chef sein? · leute erpressen (Dokumente leaken) ·
> handlungen verschleiern dass andere es gemacht haben · verschleierungskarten · Präsident (bekommt mehr punkte) ·
> Präsident kann gestürzt werden, angriff kann gestützt und verteidigt werden · jeder spielt für sich (verbünden ist
> möglich) · man kann so tun als wäre man was gewesen oder leute etwas unterschieben · geteilter chat aber auch chat
> für privat · spaß entsteht vor allem durch Unvorhersagbarkeit, verschachtelungen · es gibt „karten" die man kaufen
> kann, die „fähigkeiten" geben, z. B. man macht etwas negatives und es sieht so aus als wäre das ein anderer spieler
> gewesen, oder man kehrt etwas um, negiert es · Präsident hat lebensbalken, das übergeordnete ziel der spieler ist
> Präsident zu sein, je länger man Präsident ist desto mehr punkte generiert man · jeder spieler generiert punkte ·
> Lebensbalken ist reputation und reputation sinkt durch Enthüllungen, Intrigen usw.

## 2. Wünsche und Rückmeldungen aus dem Testen (13.12.2026)

- Ohne Anmeldung, im Browser, auch auf dem Handy, minimalistisch mit Knöpfen.
- Am PC alles auf einem Bildschirm.
- Das Protokoll zeigt nur, was öffentlich passiert (wie der Twitch-Chat), nichts Geheimes.
- „Punkte" und „Einfluss" (zwei Währungen) waren unverständlich.
- „Gewinnen" passte zuerst nicht (YoKing hat kein Ende) – später: für Tests braucht es doch einen klareren Ablauf.
- Zu zweit war der Präsident kaum zu stürzen.
- Es soll sich mehr wie YoKing anfühlen: **einer löst etwas aus, die anderen entscheiden mitzumachen oder nicht**,
  Wartezeiten (Cooldowns), ein **Nebenbei-Spiel**, viel **Geschichten, die von selbst entstehen**.
- Man soll **sehen, wer mitmacht** (mit Namen).
- **Gefällt:** Man sieht manchmal, **WER** miteinander schreibt, aber nicht **WAS**.
- **Problem:** Die Ideen zum Präsidentsein motivieren noch nicht. Es fehlt ein **Spielablauf (Loop), der funktioniert**.
- **Richtung:** Es soll ein **Social-Deduction-Spiel** werden (herausfinden, wer lügt).

## 3. Vorbild YoKing (Twitch, Streamer.bot)

Skripte: `G:\Meine Ablage\Stream\tools\StreamerBot\YoKing-Neu\cs`

- Läuft **dauerhaft** ohne klares Ende. Jeder bekommt Coins, der König besondere Coins (1 pro 5 Min. auf dem Thron).
- `!fight`: König angreifen, zufälliger Schaden; wer ihn auf 0 bringt, wird König.
- Nur der König: `!trank` (heilen), `!garde` (halber Schaden), `!verhaften` (Knast 15 Min., Freikauf per Kaution),
  `!quest` (Chat tritt in 60 s bei, Beute für alle), `!aufladen`/`!jc`/`!fire` (Chat lädt einen Jumpscare auf,
  König löst aus), `!abdanken`.
- Nach 90 Min. stürzt der Bot den König.
- Der **Anreiz, König zu sein**, waren im Stream die Jumpscares. Ohne Stream fehlt der.
- Schwäche: Der König kann wochenlang „rumdümpeln".

### Übersetzung ins Agenten-Setting (so gebaut, Stand Version 3)
| YoKing | Schattenamt |
|---|---|
| `!fight` | Verschwörung: 60 s mitmachen oder Präsidenten warnen |
| `!trank` | Pressekonferenz |
| `!garde` | Personenschutz |
| `!verhaften` / Kaution | Verhör anordnen / Anwalt |
| `!quest` | Staatsmission |
| `!aufladen`/`!jc`/`!fire` | Rede an die Nation (Applaus, dann halten) |
| `!abdanken` | Zurücktreten |
| Bot nach 90 Min. | Ausländischer Geheimdienst nach 20 Min. |

## 4. Was schon gebaut und wieder herausgenommen wurde (liegt in Git)

- **Intrigen** mit Countdown, unterstützen, vertuschen, Dementi (erste Fassung).
- **Karten** zum Kaufen: *Falsche Fährte* (Intrige zeigt auf einen anderen Spieler), *Gegenspionage* (laufende
  Intrige anonym aufheben), *Erpressung* (Geld abnehmen, beim Präsidenten auch Ruf).
- **Dokumente leaken:** sofort Schaden, nicht abwehrbar.
- **Punkte pro Sekunde** für alle, Sieg bei Ziel-Punktzahl.
- Wiederherstellbar: Git-Commit `d0f4786` (Stand vor dem YoKing-Umbau).

## 5. Ideen: Warum will man Präsident sein?

1. **Erlasse:** Der Präsident setzt für ein paar Minuten eine Regel (Ausnahmezustand: Verschwörungen brauchen
   2 Mitmacher; Steuer auf Missionsbeute; Amnestie für alle Verhörten).
2. **Geheimakten:** Nur der Präsident sieht z. B., wer wem privat schreibt (nicht was).
3. **Troll-Macht** (Ersatz für Jumpscares): Decknamen verordnen („Agent Wackelpudding"), Zensur (1 Min. kein
   öffentlicher Chat), Propaganda-Plakat auf allen Bildschirmen.
4. **Ruhm:** Titel, Ehrentafel („Überlebte 5 Verschwörungen").
5. Rückmeldung: „motiviert noch nicht" → eher über ein **Spielziel** lösen (siehe 6).

## 6. Richtungen für den Spielablauf (Loop)

**A) Amtszeit-Rennen:** Wer zuerst insgesamt X Minuten Präsident war, gewinnt. Einfach, aber kein Social Deduction.

**B) Gemeinsames Ziel + geheimer Maulwurf:** Die Nation muss in 15 Min. z. B. 5 Staatsmissionen schaffen
(Fortschrittsbalken). Einer ist heimlich Maulwurf und gewinnt, wenn es nicht klappt. Bei Missionen hat nur er einen
geheimen „Sabotieren"-Knopf; im Protokoll steht nur „1 Sabotage!", nicht von wem.
- Verschwörung = „Der Präsident ist der Maulwurf, weg mit ihm."
- Warnen = „Ich halte ihn für sauber" (man legt sich öffentlich fest).
- Verhör = der Präsident bekommt einen privaten Hinweis, der nicht immer stimmt.
- Zusätzlich persönliche Wertung (Amtszeit), damit auch Ehrliche an die Macht wollen.

**C) Jeder wählt seine Seite selbst:** Keine zugewiesene Rolle; ein fremder Dienst bietet jedem heimlich Geld an.
Wer annimmt, gewinnt persönlich, wenn die Nation scheitert. Spannend (vielleicht mehrere Verräter, vielleicht
keiner), aber schwer auszubalancieren.

**Offene Frage:** heimlich zuweisen (B) oder jedem selbst überlassen (C)? Wenn selbst überlassen: welcher Anreiz,
gegen das Ziel zu arbeiten?

**Hinweis Spielerzahl:** Versteckte Rollen funktionieren zu zweit nicht (wer nicht Maulwurf ist, weiß, wer es ist).
Gut ab etwa 4–5 Spielern. Für Tests zu zweit ginge ein Modus mit offenen Rollen.

## 7. Vergleichsspiele (nur als Anregung, nicht nachbauen)

- **Among Us:** gemeinsame Aufgaben, heimliche Saboteure, Abstimmungen.
- **„Bürospiel mit Slackern"** (vom Nutzer genannt, Name noch klären): übergeordnetes Ziel, einige arbeiten dagegen.
- **Untrusted** (playuntrusted.com): Social Deduction mit Hacker-Thema, 10–16 Spieler.
  - Zwei Teams mit geheimen Rollen: Hacker-Mehrheit will gemeinsam einen Zielrechner hacken; kleine
    Agenten-Minderheit kennt sich gegenseitig und sabotiert heimlich.
  - Tag/Nacht: je Phase eine Aktion (tags hacken, nachts andere ausspionieren), jede Phase Abstimmung zum Rauswerfen.
  - Nach jeder Phase Zusammenfassung, teils öffentlich, teils privat. **Wer wen getroffen hat, weiß man.**
    Rechner haben Protokolle, wer eingeloggt war; Agenten können sie fälschen.
  - **Anführer der Hacker** ist die Schlüsselrolle; vertraut er dem Falschen, gewinnen die Agenten.
  - Agenten-Anführer kann bis zu zwei Spieler **umdrehen** (Deal).
  - 27 Rollen, über 100 Fähigkeiten – für uns viel zu groß.
  - **Was zu uns passt:** gemeinsames Ziel mit Zeitdruck; Präsident als Schlüsselfigur (ehrlich = wichtigster Mann,
    Maulwurf = Katastrophe → echter Grund für Verschwörungen); „wer mit wem, aber nicht was"; Umdrehen (= Richtung C).
  - **Was bei uns anders sein müsste:** 4–8 statt 10–16 Spieler, eine einfache Verräter-Rolle; leichter und nebenbei
    (z. B. Phasen von ~2 Min. mit je einer Entscheidung, Protokoll zeigt automatisch, wer wo dabei war).

## 8. Offene Fragen

- Wie viele Spieler realistisch? (4–6 oder 10+?)
- Heimliche Rollen zuweisen oder Seite selbst wählen?
- Gibt es ein Rundenende / Gewinnen? Wie lang ist eine Runde?
- Echtzeit-Nebenbei (wie YoKing) oder kurze Phasen (wie Untrusted)?
- Wie kommt das Hinterhältige rein (Schuld unterschieben, negieren, erpressen)?
- Spielname.

## 9. Neue Ideen (hier weiter sammeln)

### Gedankenspiel: doch als Twitch-Spiel (13.12.2026) – verworfen, weil: „Twitch brauchen wir net“ (Nutzer)
Problem: Zuschauer hassen externe Webseiten und Flüstern. Wie gehen Absprachen und Verrat nur im Twitch-Chat?
Grundproblem: Im Chat ist alles öffentlich; nichts Geheimes erreicht einen einzelnen Zuschauer.

1. **Verrat öffentlich machen (Pakte):** `!pakt @Name` – beide bestätigen, der Bot führt die Pakte. Wer seinen
   Paktpartner angreift oder verrät, bekommt einen großen Vorteil, aber ein öffentliches Verräter-Zeichen.
   Spannung kommt vom Zeitpunkt, nicht vom Geheimnis. Auch: Treueschwur auf den Präsidenten (`!schwur`).
2. **Halb-geheim per Löschen:** Der Bot (als Mod) liest den Befehl und löscht ihn sofort. Im Chat steht dann nur
   „Nachricht gelöscht" beim Namen → man sieht **WER** gehandelt hat, aber nicht **WAS** (passt zur Lieblingsidee).
   Beispiel Mission: alle schreiben `!m helfen` oder `!m sabotage`, alles wird gelöscht, der Bot meldet nur
   „4 dabei, 1 Sabotage". Haken: Streamer, Mods und manche Chat-Programme (z. B. Chatterino) sehen gelöschte
   Nachrichten – im Test prüfen. Der Streamer als Mitwisser könnte Teil der Show sein.
3. **Twitch-Erweiterung (Extension):** Ein Fenster direkt im Stream, jeder Zuschauer sieht dort seine eigene,
   geheime Ansicht – ohne externe Seite, ohne Flüstern. Aufwendig: eigener Server, Prüfung durch Twitch, auf dem
   Handy eingeschränkt.

### Umdenken: Ränkespiel im Mittelalter (22.12.2026)
Wunsch des Nutzers: Kern ist gut, aber mehr Richtung „Ränkespiel" wie bei Crusader Kings. Darf ein ganz neues Spiel
sein, Mittelalter ist ihm lieber. Noch nichts entschieden, noch nichts gebaut. Vorschläge von Claude:

**Motor:** Geheimnis finden → jemanden damit in der Hand haben → er muss bei einer Intrige helfen → die Tat ist selbst
ein neues Geheimnis, das andere finden können.
**Hofstaat aus Computer-Figuren** (ca. 8, mit Eigenschaft, Wunsch, Geheimnis, Meinung über jeden Spieler): dadurch
auch zu zweit spielbar, anders als ein Spiel mit verstecktem Maulwurf.
**Ablauf:** Runde ca. 30 Min., 8–10 Jahreszeiten; jeder wählt je 2 Taten heimlich und gleichzeitig, danach liest die
Chronik vor, was öffentlich wurde.

- **A) Der sterbende König:** König ist eine Computer-Figur und stirbt irgendwann gegen Ende. Gekrönt wird, wer dann
  die meisten Stimmen am Hof hat. (Empfehlung)
- **B) Der König ist ein Spieler:** näher an YoKing/Schattenamt; die anderen sind Vasallen und stürzen ihn.
- **C) Dynastie:** Figur stirbt, Erbe übernimmt samt Schulden, Feinden und Geheimnissen; läuft über Tage nebenbei.
- **Weglassen:** Landkarte, Kriege, Armeen, Wirtschaft.

**Rückmeldung (22.12.2026):** Nutzer findet A gut, sieht aber noch nicht, wie das emergente Storytelling entsteht.
Vorschlag von Claude (noch nicht entschieden):
- Keine vorgeschriebenen Ereignisse. Jede Tat wird gemerkt: Täter, Opfer, Grund, wer davon weiß.
- Hofleute handeln selbst nach Eigenschaft + Wunsch + Erinnerung (rachsüchtig, feige, fromm, gierig …).
- Gerüchte wandern und können falsch sein; Schuld lässt sich unterschieben.
- Chronik nennt immer den Grund („weil …"), aber nur die öffentliche Fassung. Am Rundenende: „Die wahre Chronik".
- Billiger erster Test: Hof ohne Spieler simulieren und die Chronik lesen. Liest sie sich nicht spannend, Regeln ändern.

#### Durchgang „Der sterbende König" (22.12.2026, Entwurf von Claude, noch nicht entschieden)
- **Ziel:** Beim Tod des Königs die meisten der 8 Stimmen am Hof haben. Er stirbt nach Jahreszeit 8, 9 oder 10.
- **Spieler:** 2–5, jeder Oberhaupt eines Adelshauses mit eigenem Geheimnis. Besitz: Gold und Geheimnisse.
- **Je Jahreszeit 2 von 6 Taten, heimlich und gleichzeitig:** umwerben, ausspionieren, erpressen, Gerücht streuen,
  Intrige anzetteln, Spuren verwischen.
- **Zwischen Spielern:** private Gespräche (andere sehen wer, nicht was), Geheimnisse tauschen (Spiel zeigt, ob
  geprüft oder nur behauptet), gemeinsame Intrigen, Pakt mit Pfand (eigenes Geheimnis als Sicherheit), bloßstellen.
- **Hof (Amt fest, Eigenschaft/Wunsch/Geheimnis je Runde neu gemischt):** Königin (Verbannung), Marschall
  (Verhaftung), Bischof (freisprechen/ächten), Schatzmeister (Gold), Kanzler (Briefe fälschen), Kammerfrau (weiß, wer
  sich traf), Leibarzt (Gift, kennt Zustand des Königs), Hofnarr (Gerüchte).
- **Zeit:** 2 Min. Start, 8–10 Jahreszeiten zu je ca. 2,5 Min. (90 s reden und wählen, 60 s Chronik), 3 Min. Krönung
  und wahre Chronik.
- **Offen:** Können Spieler ausscheiden? Vorschlag: nein, höchstens eine Jahreszeit Kerker mit nur einer Tat.

#### Nachfragen geklärt (22.12.2026, Entwurf von Claude)
- **Haus:** jeder Spieler hat ein eigenes. **Geheimnisse:** Startgeheimnisse werden ausgelost (wer, was, mit wem,
  Beweis); alle weiteren entstehen aus echten Taten im Spiel.
- **Warum zusammentun:** große Intrigen brauchen mehr Einfluss, als einer hat; jeder weiß etwas anderes; gegen den
  Führenden. Es gewinnt nur einer, aber der neue König ernennt einen Verbündeten zur „Rechten Hand" (2. Platz).
  Zu zweit nur kurze Zweckbündnisse; Verbündete sind dann vor allem Hofleute.
- **„Klappt nicht, weil Y vor Wochen …" (Wunsch des Nutzers):** Vorkehrungen liegen verdeckt und warten
  (bestochener Diener, Leibwache, Gegengift, gefälschter Brief, alte Gefallen). Intrigen reifen 2–3 Jahreszeiten; beim
  Zuschlagen prüft das Spiel alles, was dagegen bereitliegt, und die Chronik nennt die Ursache.
- **Nächster Schritt (Vorschlag):** Proberunde im Chat, Claude als Spielleiter, ohne etwas zu bauen.

#### Endloses Gesellschaftsspiel um die Krone (22.12.2026)
**Wunsch des Nutzers:** quasi endlos wie YoKing, aber als Gesellschaftsspiel (wie Brett-/Kartenspiel), nicht im Stream.
König hat Besonderes (eigenes Geld, eigene Befehle). Es braucht Anreize, König zu werden, andere zu unterstützen, und
etwas, das in die nächste Runde hinüberwirkt (Geldversprechen, Rechte Hand). Gut durchdacht, kleiner Vertical Slice,
der das Kernprinzip schon gut zeigt.

**Entwurf von Claude (nicht entschieden, Zahlen ungetestet), für 4 Häuser:**
- **Grundregel:** Die Krone verdient mehr als jedes einzelne Haus, aber weniger als alle anderen zusammen
  (König 6 Gold, andere je 3). Der König muss also teilen, sonst fällt er.
- **Jahr (ca. 3 Min.):** 1. Einnahmen 2. Hoftag: König verteilt Gold, ernennt Rechte Hand 3. reden, versprechen
  4. jeder setzt verdeckt Gold: für die Krone oder für den Putsch 5. Aufdecken: nur Summen, keine Namen.
  Putsch größer → wer dort am meisten gesetzt hat, wird König. Gesetztes Gold ist weg.
- **Ruhm (ewige Wertung):** König +2 je überstandenem Jahr, Rechte Hand +1.
- **Siegelbriefe:** „Wenn ich König bin, bekommst du X." Nur einlösbar, solange der Aussteller König ist. Wer
  Briefe von Ben hat, will Ben auf dem Thron. König kann den Brief brechen → der Betrogene bekommt Groll.
- **Groll:** Karte, die einmalig +3 gegen genau dieses Haus zählt; bleibt über Jahre.
- **Anklage:** König darf jährlich einen beschuldigen. Richtig → Kerker, falsch → Groll gegen den König.
- **Last der Krone:** jedes Jahr am Stück kostet den König 1 Gold mehr (gegen „Rumdümpeln").
- **Slice:** nur das oben, 2–5 Menschen, leere Plätze füllen Computer-Häuser. Hofleute, Geheimnisse, Gift und
  Vorkehrungen erst danach.

#### Korrektur: Ränkespiel steht vorn (22.12.2026)
**Vom Nutzer festgelegt:**
- Der reine Gold-/Putsch-Entwurf ist ihm **zu eng**.
- Die **Hofleute** bleiben: Man überzeugt, besticht usw. sie, am Ende entscheiden sie die **Königswahl**.
- **König und andere Spieler** können vergiftet werden.
- Direkter Angriff auf den König wie bei YoKing ist möglich.
- **Primärziel ist das Ränkespiel** wie bei Crusader Kings.

**Entwurf von Claude dazu (nicht entschieden):**
- Endlos in Herrschaften: König (ein Spieler) regiert → stirbt/stürzt → Hofleute wählen → nächste Herrschaft.
  Erinnerungen, Geheimnisse, Versprechen und Feindschaften bleiben. Erster König ist eine Computer-Figur.
- Jede Hofperson braucht einen anderen Weg (Geschenk, Gefallen, Amt, Erpressung), je nach Eigenschaft.
- Ämterversprechen an Hofleute: dasselbe Amt mehreren versprechen geht; nach der Krönung hassen dich die Betrogenen.
- Gift: langsam und heimlich, braucht Zugang + Mittel + Schweigen. Aufstand: schnell, offen, alle bekennen Farbe.
- Vergifteter Spieler: Erbe übernimmt (Gold und Feindschaften bleiben, Freundschaften halb, Intrigen weg, Blutrache).
- Slice: 5 Hofleute, 2–4 Spieler, 5 Taten, Gift, Aufstand, Königswahl, Erbe.
- Aus dem engen Entwurf behalten: König verdient mehr, Versprechen und Groll wirken über Jahre.

#### Recherche: Ränke in Crusader Kings 3 (22.12.2026, nur Anregung, nicht nachbauen)
- **Intrige (Stand Umbau 2024):** läuft in Phasen; Erfolgschance startet niedrig und wächst je Phase bis zu einer
  Obergrenze. Bis ca. 5 Helfer mit Rollen heben die Obergrenze oder machen schneller. Jede Phase gibt einen Vorteil:
  für Helfer ausgeben oder zuschlagen. Man wählt den Zeitpunkt selbst.
- **Helfer** wollen Gold, Druckmittel, Gefallen oder Land, außer sie sind sehr motiviert.
- **Entdeckung:** Schonfrist, dann Risiko. Jede Panne warnt das Opfer (Gerücht, Helfer enttarnt); nach 5 ist es aus.
- **Gegenwehr** hat einen Preis (willkürliche Verhaftungen → unbeliebt).
- **Druckmittel (Hooks):** Geheimnis zwingt zu etwas. Schwach = einmal, stark = immer wieder mit Pause; stark hält das
  Opfer auch von Aufständen gegen dich ab. Wird das Geheimnis öffentlich, ist das Druckmittel weg.
- **Warum die Entwickler umbauten:** alt zu zufällig, Ziel war entweder sicher oder todgeweiht, Helfer gesichtslos.
- **Mehrspieler:** kaum belastbare Berichte gefunden. Ein Ratgeber (eine Person): ungebremste Mordketten werden zur
  besten Strategie und Leute hören auf; Absprachen laufen über Discord; Gruppen geben sich Hausregeln. Ungeklärt:
  ob ein Druckmittel einen menschlichen Spieler zwingen kann.
- **Quellen:** devtrackers.gg (Dev Diary 157), thegamer.com (Schemes-Guide 30.09.2024), acoup.blog (Rascally Vassals,
  Teil III), guildorder.com (mp-rule-frameworks, mp-campaign-host-playbook, schemes-and-intrigue).

#### Recherche: Crusader Kings – Das Brettspiel (Free League 2019; 22.12.2026, nur Anregung, nicht nachbauen)
- **Aufbau:** 3–5 Spieler (1–2 mit KI-Regeln), 3 Zeitalter zu je 3 Runden. Je Runde legt jeder 2 Karten verdeckt; beim Aufdecken
  führt man die Aktion aus, danach passiert zwingend ein Ereignis, oft schlecht für einen selbst.
- **Eigenschaften-Beutel:** Plättchen von König und Ehepartner. Probe = blind ziehen, grün gelingt, rot scheitert.
  Zusatzzüge kosten Gold. Manche Eigenschaften drehen sich je nach Tat (bei Intrigen: Ehrlich/Hinterlistig).
- **Intrigen:** Kriegsgrund fälschen, Unruhe stiften, Mord, Berater abwerben, Scheidung, Umsturz. Mord am König braucht
  3 Erfolge, an anderen 1. Scheitert fast jede Intrige gegen einen Spieler, bekommt der einen Kriegsgrund.
- **Tod:** Erbe übernimmt; ohne Erben Krise: nur halbes Gold und halbe Gebiete, neuer Zufallsherrscher.
- **Zwischen Spielern:** fast alles handelbar; Heirat schafft einen Pakt; Paktbruch gibt dem anderen einen Kriegsgrund.
- **Fehlt dort:** Hofleute zum Überzeugen, Geheimnisse/Erpressung, Königswahl, Regel zum unbekannten Täter.
- **Kritik:** Stärke = man scheitert aus einem benannten Grund (Charakter); Schwäche = viel Glück, lang, viele
  Ausnahmen, Eigenschaften ändern sich zu selten.
- **Quellen:** rulespal.com (Regeln, Abschrift), meeplemountain.com, playerelimination.com, islaythedragon.com

**Daraus wurde ein Konzept-Entwurf:** `Konzept-Hofraenke.md` (22.12.2026).

#### Recherche: The King's Dilemma (Horrible Guild 2019; 22.12.2026, nur Anregung, nicht nachbauen)
- **Kern:** 3–5 Häuser im Rat des Königs. Je Runde eine Streitfrage mit Ja/Nein; ein Teil der Folgen ist sichtbar, der Rest
  zeigt sich erst danach oder viel später. Reden, feilschen, dann mit Macht abstimmen.
- **Abstimmen:** Gewinner geben ihre Macht aus, Verlierer bekommen sie zurück. Wer passt, bekommt Geld und oft Macht.
- **Abmachungen:** nur bindend, wenn sofort Geld fließt. Alles andere darf gelogen sein.
- **Verantwortung:** Wer am meisten einsetzt, unterschreibt die Entscheidung; gute und schlechte Folgen kleben an ihm.
- **Geheime Ziele** je Partie: darum will jeder etwas anderes, Bündnisse wechseln je Frage.
- **Dauer:** ca. 15 Partien zu je ca. 1 Stunde; Folgen und Häuser bleiben. Fragen sind einmalig (Inhalt verbraucht sich).
- **Lehre für Hofränke (Vorschlag von Claude, nicht entschieden):** Im Konzept fehlt ein gemeinsamer Anlass zum Streiten.
  Idee: pro Jahr eine **Ratsfrage**, Hofleute und Spieler stimmen offen ab, König unterschreibt, Folge kommt später. Dafür nur
  noch eine geheime Karte pro Jahr und Verleumdung streichen. Regel „nur bezahlte Abmachungen binden" übernehmen.
  Geheimes Ziel je Herrschaft.
- **Quellen:** horribleguild.com, rulespal.com (Abschrift Regeln + FAQ), justinkuiper.substack.com, parallelpublishing.co.uk

**Rückmeldung (22.12.2026):** Hofränke-Entwurf und Ratsfrage gefallen dem Nutzer noch nicht, er denkt weiter nach. Kurzfassung:
`Grundidee.md`. Vorlagen ausführlich: `vorlagen/INDEX.md`.

#### Spielmechanik: worauf baut es auf? (Nutzerfrage, nach dem Hofränke-Entwurf)
**Vom Nutzer:** Sein größtes Problem ist, was es spielmechanisch sein soll. Primär ein soziales Spiel, aber auf bekannten
Mechaniken, das Rad nicht neu erfinden. Fragen: Runden? Aktionspunkte? Aktionen direkt am „Rat"?

**Vorschlag von Claude (nicht entschieden): Der Rat ist das Spielbrett, Boten sind die Aktionspunkte.**
- Bausteine: Arbeiter einsetzen (Boten zu Personen schicken), Mehrheiten (meiste Einflusssteine = Stimme der Person),
  Handkarten (Geheimnisse, Intrigen), freies Verhandeln.
- Runde: reden → reihum 3 Boten einsetzen, **Ort offen, Auftrag verdeckt** (man sieht WER bei WEM, nicht WAS) → Aufträge
  ausführen → Folgen.
- Aufträge: Umwerben, Bestechen, Ausspionieren, Bedrohen. Jede Person gibt dem Besucher zusätzlich ihren Amtsvorteil.
- Intrige = Sammelaufgabe (Gift: Mittel bei der Ärztin, Zugang bei einem Vertrauten, dann zuschlagen).
- Verworfen als Kern: reine Aktionspunkte (jeder rechnet still), nur verdeckte Karten (man sieht nicht, wer mit wem).
