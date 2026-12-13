# Konzept: Schattenamt (Arbeitstitel)

Stand: 2026-12-13 · Phase: Prototyp

Vorbild: das Twitch-Spiel „YoKing" aus Streamer.bot (Skripte: `G:\Meine Ablage\Stream\tools\StreamerBot\YoKing-Neu\cs`).
Schattenamt baut das YoKing-System mit Agenten-Wörtern nach: eigenständiges Browser-Spiel, ohne Twitch, ohne
Anmeldung, auch auf dem Handy. Ein **Nebenbei-Spiel** mit Wartezeiten, kein Klick-Rennen.

## 1. Der Kern in drei Saetzen
Einer ist Präsident, sein Lebensbalken ist sein Ruf. Ein Agent ruft zu etwas auf (Verschwörung, Mission, Rede),
und alle anderen entscheiden in einer Minute: mitmachen, dagegenhalten oder nichts tun.
Aus diesen offenen Entscheidungen entstehen Geschichten („Ben half bei Annas Mission und stürzte sie danach").

## 2. Gefuehl und Stimmung
Kalter Krieg, Akten, Misstrauen. Man sieht, wer mitmacht – und merkt es sich.

## 3. Was feststeht
- **Offen wie YoKing (13.12.2026):** Man sieht sofort, wer bei etwas mitmacht. Das Protokoll ist der „Twitch-Chat":
  alles, was öffentlich passiert, mit Namen.
- **Kein Gewinnen.** Endlos; Rangliste = wer insgesamt am längsten Präsident war.
- **Geld:** Nur der Präsident verdient von selbst (Staatsgeld, wie KingCoins). Andere bekommen Geld nur über
  Missionen und fürs Warnen.
- **Chat:** gemeinsam und privat.

### YoKing → Schattenamt
| YoKing | Schattenamt |
|---|---|
| `!fight` | **Verschwörung**: kostenlos, 3 Min. Wartezeit. 60 s lang: mitmachen (mehr Schaden, mehr Chance) oder den Präsidenten **warnen** (weniger Chance, Belohnung). Gelingt sie, Schaden je Verschwörer; fällt der Ruf auf 0, wird der Anstifter Präsident. Fliegt sie auf, landen alle Verschwörer im Verhör. |
| leerer Thron + `!fight` | **Nach der Macht greifen**, wenn das Amt frei ist |
| `!trank` | **Pressekonferenz**: Ruf zurück |
| `!garde` | **Personenschutz**: eine Zeit lang halber Schaden |
| `!verhaften` / Knast / Kaution | **Verhör anordnen** / im Verhör kann man nichts tun / **Anwalt** bezahlen |
| `!quest` + `beitreten` | **Staatsmission**: 60 s Helfer sammeln; Erfolg = Geld für Präsident und Helfer, Misserfolg = Ruf-Verlust |
| `!aufladen` / `!jc` / `!fire` | **Rede an die Nation**: Agenten applaudieren; geladen kann der Präsident sie halten – eine laufende Verschwörung bricht zusammen, sonst Ruf zurück |
| `!abdanken` | **Zurücktreten** |
| Bot stürzt nach 90 Min | **Ausländischer Geheimdienst** beseitigt den Präsidenten nach 20 Min am Stück |

## 4. Was noch offen ist
- Spielname.
- **Anreiz, Präsident zu sein** (bei YoKing: Jumpscares auslösen). Ideen siehe Gespräch vom 13.12.2026, noch nicht entschieden.
- **Das Hinterhältige / Intrigen** (Schuld unterschieben, negieren, erpressen) – kommt nach dem YoKing-Kern.
  Alte Karten-Fassung (Falsche Fährte, Gegenspionage, Erpressung) steht in Git (Commit d0f4786).

## 5. Bau-Reihenfolge in Schichten
1. YoKing-Kern mit Agenten-Wörtern (jetzt).
2. Anreiz für den Präsidenten.
3. Hinterhältiges (Karten o. ä.).

## 6. Welche Momente muss der Prototyp erzeugen?
- „Ich helfe bei der Mission des Präsidenten, weil ich Geld brauche – obwohl ich ihn stürzen will."
- „Er hat mich gewarnt verraten, das merke ich mir."
- „Ich applaudiere, damit seine Rede die Verschwörung meines Rivalen sprengt."
