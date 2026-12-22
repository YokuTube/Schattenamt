# Schattenamt (Arbeitstitel) – Regeln für KI-Sitzungen

Agenten-Mehrspielerspiel im Browser (auch Handy): ein Präsident mit Ruf als Lebensbalken, alle intrigieren, wer ihn stürzt, wird Präsident.
Reines HTML/CSS/JS ohne Build, PeerJS (WebRTC) für das Netz, läuft auf GitHub Pages ohne Anmeldung. Code-Sprache: Englisch.

Die globalen Regeln (`C:\Users\User\.claude\CLAUDE.md`) gelten auch hier: Sprache, Verknüpfungen statt Befehle,
stumme Läufe, Helfer, Phasen, Arbeitsweise. Diese Datei enthält nur, was für dieses Projekt dazukommt oder abweicht.
Wo sie abweicht, gilt diese Datei.

Der Nutzer ist kein Programmierer und zahlt das Kontingent selbst. Er entscheidet, was Spaß macht. Technik
entscheidest du, und du warnst ihn, wenn etwas teuer oder verfrüht ist.

## Aktuelle Phase: PROTOTYP

Nur der Nutzer ändert diese Zeile. Phasen: Konzept → Prototyp → Machbarkeits-Tests → Vertical Slice → Produktion →
Feinschliff. Schlag einen Wechsel vor, wenn er sinnvoll ist; wechsle nicht selbst.

## Wo steht was (Doku-System)

- Zu Beginn jeder Sitzung liest du `docs/STAND.md`.
- Bevor du etwas suchst, siehst du in `docs/UEBERSICHT.md` nach (Landkarte) und öffnest dann gezielt. Grund: Das
  ganze Projekt zu durchsuchen kostet unnötig Kontingent.
- Vor jedem Code liest du `docs/ARCHITEKTUR.md`.
- Die Idee steht in `docs/KONZEPT.md`, Entscheidungen stehen in `docs/ENTSCHEIDUNGEN.md`.
- **Neues Konzept (Mittelalter-Ränkespiel):** Lies zuerst nur `Grundidee.md`. Vorlagen-Spiele stehen in `vorlagen/`: Lies nur
  `vorlagen/INDEX.md` und öffne eine einzelne Datei erst, wenn die Frage sie braucht. Lies nie alle auf Vorrat. Wunsch des Nutzers.
  Neue Vorlage = neue Datei mit Quellen plus Zeile im INDEX. `Ideensammlung.md` ist lang: gezielt darin suchen, nicht ganz lesen.
- Alle Ideen, auch halbe und verworfene, sammelst du in `Ideensammlung.md` (nur ergänzen, nichts löschen). Wunsch des Nutzers.
- Die Doku pflegst du im selben Commit wie die Änderung:
  - Datei oder Ordner neu, umbenannt oder gelöscht → `UEBERSICHT.md`
  - neuer zentraler Rechner → `ARCHITEKTUR.md`
  - grundsätzliche Entscheidung → `ENTSCHEIDUNGEN.md`
  - Sitzungsende → `STAND.md`
- Jede Doku-Datei hat einen Zweck. Was schon woanders steht, wird verwiesen, nicht wiederholt.
- Helfern nennst du, welche Doku sie lesen und welche Dateien sie anfassen dürfen.

## A. Zentral-Regel (in jeder Phase)

Grund: Ob etwas zentral gerechnet wird, lässt sich später kaum noch ändern. Deshalb wird es von Anfang an
entschieden, auch im Prototyp.

1. **Prüfliste.** Etwas kommt in einen zentralen Rechner, wenn eine der drei Antworten Ja ist. Nur bei dreimal Nein
   steht es im Objekt.
   - Masse: Sind mehr als 20 gleichzeitig möglich?
   - Wirkung: Wirkt es auf andere Dinge?
   - Schiedsrichter: Muss der Gastgeber es entscheiden?
2. Objekte melden, Rechner wirken.
3. **Vorrang:** Die Zentral-Regel steht über „Nichts auf Vorrat". „Nichts auf Vorrat" gilt nur für Inhalte.
4. Einen neuen Rechner trägst du erst in `ARCHITEKTUR.md` ein, dann baust du ihn.
5. Zeigen und Melden lesen nur einen gemeinsamen Zustand (eine Brücke), nicht die Rechner direkt. Datenformen stehen
   als Code in einer Verträge-Datei. Zufall läuft nur mit festem Startwert.
6. (Im Prototyp noch nicht gebaut.) Ein Wächter-Programm prüft diese Regeln vor jedem Commit. Schlägt es an, wird nicht committet. Grund: Regeln, die
   man vergessen kann, werden vergessen.
7. Nach jedem Schritt schreibst du einen Satz: „Neu: X – zentral, weil … / im Objekt, weil …".

## B. Mehrspieler <streichen, wenn kein Mehrspieler>

- Der Gastgeber rechnet, Gäste fragen an. Allein spielen ist Gastgeber ohne Gäste; dafür gibt es keinen Sonder-Code.
- Was entscheidet, rechnet der Gastgeber. Was nur gut aussieht, rechnet jeder PC selbst.
- Netz-Tests machst du selbst mit zwei Fenstern (Server: `.claude/launch.json`, Port 8731). Der Nutzer testet mit Freunden über die GitHub-Pages-Adresse.
- Der Gastgeber-Browser rechnet alles (`js/rules.js`); Gäste schicken nur Befehle und bekommen ihre eigene Sicht (`viewFor`), die Geheimnisse versteckt.
- Spielertext (Namen, Chat) nur per textContent anzeigen, Länge begrenzt (`SA.clean`).

## C. Leistung

- Im Prototyp keine Messlatte (wenige Spieler, eine Sekunde pro Spieltakt).

## D. Inhalte und Einstell-Menü

- Inhalte sind Daten (Text-Dateien), kein Code.
- Einstell-Menü: Reiter nach Dingen im Spiel, wenige Regler vorne, der Rest hinter „Mehr", dazu Suche, „Zuletzt
  geändert" und Varianten A/B. Jeder Regler hat einen deutschen Namen, einen Satz Erklärung, eine Einheit und
  Zurücksetzen.
- Vor dem Bau zeigst du eine klickbare Vorschau des Menüs; der Nutzer gibt sie frei.
- Die Einstellungen des Nutzers liegen in einer eigenen Datei. Du liest sie und überschreibst sie nicht.

## E. Prüfen ist schnell und sparsam

Grund: Langsame Prüfläufe kosten bei jedem Schritt Zeit und Kontingent. Diese Regel hat Vorrang vor „lieber einmal
mehr testen".

- Wächter: nur geänderte Dateien, alle Kerne, unter 2 Sekunden. Ist er langsamer, wird zuerst er verbessert.
- Tests: ohne Fenster, stumm, jeder unter 1 Sekunde, parallel. Je Schritt laufen nur die betroffenen Tests.
- Einen vollen Testlauf startest du nur nach Rückfrage beim Nutzer. Tests auf Vorrat schreibst du nicht.
- Jeder Prüflauf nennt seine Dauer. Dauert etwas über 30 Sekunden, hältst du an, meldest es und beschleunigst es.

## F. Was hier über die globale Arbeitsweise hinaus gilt

1. Nach jedem Schritt Git-Commit und Push. Vor jedem Push `python -I tools/bump_version.py` (sonst mischen Browser alte und neue Dateien, GitHub Pages speichert 10 Minuten zwischen).
2. „Nichts auf Vorrat" (Rule of Three) gilt für Inhalte, nicht für Wirkungen (siehe A.3).
3. In Orchestrator-Sitzungen: Haiku nur für Suchen, Lesen und Doku. Code geht an Sonnet. Kern-Rechner, Netz und
   Shader gehen nicht an Haiku.
4. Spieltest-Notizen kommen nach `spieltest/`. Abgearbeitete Punkte kommen nach `spieltest/erledigt.txt`.
