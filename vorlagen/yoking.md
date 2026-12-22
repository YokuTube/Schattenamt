# YoKing (eigenes Twitch-Spiel des Nutzers)

Gelesen am 13.12.2026 aus den Skripten in `G:\Meine Ablage\Stream\tools\StreamerBot\YoKing-Neu\cs`. Bei Zweifeln dort nachsehen.

## Grundidee
Einer ist König, der ganze Chat kann ihn angreifen, und wer ihn stürzt, wird König. Läuft endlos neben dem Stream.
**Was der Nutzer daran mag:** Einer löst etwas aus, und die anderen entscheiden, ob sie mitmachen.

## Angriff
- `!fight`: kostenlos, Schaden zufällig 20 bis 119. Der König hat 100 Leben. Wer ihn auf 0 bringt, ist sofort König.
- **Wagemut:** `!fight 30` macht 30 mehr Schaden, dafür startet man als König mit 30 Leben weniger.
- Leerer Thron: Der Erste, der zuschlägt, wird König.

## Geld
Nur auf dem Thron verdient man von selbst: 1 Münze je 5 Minuten. Helfer verdienen bei Quests.

## Befehle des Königs
| Befehl | Kosten | Wirkung |
|---|---|---|
| `!trank` | 5 | +50 Leben, höchstens 100 |
| `!garde` | 20 | 10 Minuten nur halber Schaden |
| `!verhaften Name` | 5 | 15 Minuten Knast, kein Angriff möglich; ohne Name trifft es einen zufälligen Aktiven |
| `!quest` | 0 | 60 Sekunden kann der Chat beitreten |
| `!aufladen` | 10 | Chat lädt mit `!jc` einen Schreckmoment auf, König löst mit `!fire` aus |
| `!horror` / `!kingscare` | 5 / 15 | Grusel-Effekt / Schreckmoment im Stream |
| `!abdanken` | 0 | Thron wird frei |

- **Quest:** Chance 35 % plus 10 % je Helfer, höchstens 90 %. Erfolg: König +3, Helfer je +2 Münzen. Misserfolg: König −25 Leben.
- **Aufladen:** braucht etwa 30 % der Zuschauer, mindestens 2.
- **Kaution:** Aus dem Knast kauft man sich mit Kanalpunkten frei.

## Gegen ewige Könige
Nach 90 Minuten Herrschaft stürzt der Bot den König und sitzt mit 1 Leben auf dem Thron.

## Bestenliste
Gesamte Zeit auf dem Thron, dazu die meisten verdienten Münzen.

## Schwächen laut Nutzer
- Der König kann wochenlang herumdümpeln.
- Der Anreiz waren die Schreckmomente im Stream. Ohne Stream fehlt er.
