# Konzept: Schattenamt (Arbeitstitel)

Stand: 2026-12-13 · Phase: Prototyp (der Nutzer nennt es „minimaler Vertical Slice")

Vorbild: das Twitch-Spiel „YoKing" aus Streamer.bot (ein König, alle greifen ihn an, wer ihn stürzt, wird König).
Hier: eigenständiges Browser-Spiel, ohne Twitch-Chat, ohne Anmeldung, auch auf dem Handy.

## 1. Der Kern in drei Saetzen
Geheimdienste spielen gegeneinander; jeder spielt für sich, Bündnisse sind erlaubt.
Einer ist Präsident: Sein Lebensbalken ist sein Ruf, und wer ihn auf 0 bringt, wird selbst Präsident.
Wer Präsident ist, bekommt mehr Punkte; Spaß entsteht durch Unvorhersagbarkeit, Täuschung und verschachtelte Intrigen.

## 2. Gefuehl und Stimmung
Kalter Krieg, Akten, Lecks, Misstrauen. „War er das wirklich?"

## 3. Was feststeht (aus den Notizen vom 13.12.2026)
- **Präsident:** hat Ruf (Lebensbalken), bekommt mehr Punkte, je länger er im Amt ist.
- **Alle Spieler** bekommen Punkte; der Präsident mehr.
- **Ruf sinkt** durch Enthüllungen, Intrigen, geleakte Dokumente.
- **Angriffe** auf den Präsidenten können **unterstützt** und **abgewehrt** werden.
- **Karten kaufen**, die Fähigkeiten geben, z. B.:
  - etwas Schlechtes tun, und es sieht aus, als wäre es ein anderer Spieler gewesen (Schuld unterschieben)
  - etwas umkehren oder aufheben (negieren)
  - Leute erpressen (Dokumente leaken)
- **Chat:** gemeinsamer Chat und privater Chat.
- **Eine Währung: Punkte.** Jeder bekommt Punkte pro Sekunde, der Präsident mehr; damit bezahlt man Intrigen und
  Karten. (13.12.2026: zwei Währungen „Punkte" und „Einfluss" waren unverständlich.)
- **Kein Gewinnen.** Das Spiel läuft endlos wie YoKing; die Rangliste zeigt, wer insgesamt am längsten Präsident war.
- **Protokoll = was öffentlich passiert** (wie der Twitch-Chat bei YoKing). Nichts Geheimes: Intrigen und
  Unterstützer sind anonym, Punkte und Karten der anderen sieht man nicht. Die Falsche Fährte legt eine Spur auf
  einen anderen Spieler.
- **Jeder für sich,** Verbünden ist möglich (über den privaten Chat).
- **Dokumente leaken:** Sofort-Angriff, kann nicht vertuscht werden; wer den letzten Ruf wegleakt, wird Präsident.
  (13.12.2026: zu zweit war der Präsident kaum zu stürzen; neue Grundwerte, Simulation: Amtszeit etwa 1 Minute.)

## 4. Was noch offen ist
- Spielname.
- Wer wird Präsident, wenn mehrere eine Intrige gemeinsam tragen? (Prototyp: wer sie gestartet hat.)
- Bekommen auch normale Spieler Ruf / können sie angegriffen werden? (Prototyp: nur Einfluss stehlen per Erpressung.)
- „Motivation Chef sein?" – reicht Punkte-Vorsprung als Anreiz, oder braucht der Präsident eigene Macht (z. B. Gesetze)?

## 5. Bau-Reihenfolge in Schichten
1. Raum per Link, Präsident mit Ruf, Intrige starten / unterstützen / vertuschen, Punkte, Chat. (jetzt)
2. Karten: Falsche Fährte, Gegenspionage, Erpressung. (jetzt)
3. Danach je nach Spieltest: mehr Karten, Rundenende, Animationen (PixiJS wie Unspoken Watch, falls nötig).

## 6. Welche Momente muss der Prototyp erzeugen?
- „Eine Intrige läuft gegen mich – vertusche ich oder lasse ich sie durch?"
- „Unterstütze ich die Intrige des anderen, obwohl dann ER Präsident wird?"
- „Im Protokoll steht, Max war's – aber war er es wirklich?"
