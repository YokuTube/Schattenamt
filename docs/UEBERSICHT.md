# Übersicht (Landkarte)

| Datei | Wofür |
|---|---|
| `index.html` | Alle Bildschirme: Start, Warteraum, Spiel (Reiter Spiel/Karten/Chat), Einstellungen |
| `css/style.css` | Aussehen und Animationen (Wackeln, Zahlen, Banner) |
| `js/config.js` | Stellwerte mit deutschen Namen (Einstell-Menü) und Kartentexte |
| `js/rules.js` | Spielregeln, läuft nur beim Gastgeber; Karten-Wirkungen `SA.CARD_EFFECTS` |
| `js/net.js` | Verbindung über PeerJS (Gastgeber/Gast), Sekundentakt |
| `js/ui.js` | Anzeige aus der Sicht eines Spielers, Einstell-Menü |
| `js/main.js` | Ablauf: Raum erstellen, beitreten, Befehle senden |
| `tools/bump_version.py` | Vor jedem Hochladen ausführen: erhöht die Spielversion, damit Browser keine alten Dateien mischen |
| `docs/KONZEPT.md` | Spielidee, sortierte Notizen, offene Fragen |

Online-Adresse: https://yokutube.github.io/Schattenamt/
