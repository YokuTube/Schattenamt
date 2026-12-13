// Tuning values (Stellwerte) in one place. Every value has a German name, explanation and unit,
// so the in-game settings menu can show it. The host's changes are kept in localStorage.
window.SA = window.SA || {};
(function (SA) {
  SA.SETTINGS = [
    { group: 'Runde', key: 'zielPunkte', name: 'Ziel-Punkte', info: 'Wer zuerst so viele Punkte hat, gewinnt die Runde.', unit: 'Punkte', min: 50, max: 2000, step: 10, def: 300 },
    { group: 'Runde', key: 'punkteProSek', name: 'Punkte für alle', info: 'So viele Punkte bekommt jeder Spieler pro Sekunde.', unit: 'pro Sek.', min: 0, max: 5, step: 0.5, def: 1 },
    { group: 'Runde', key: 'praesiPunkte', name: 'Extra-Punkte Präsident', info: 'So viele Punkte bekommt der Präsident zusätzlich pro Sekunde.', unit: 'pro Sek.', min: 0, max: 10, step: 0.5, def: 3 },
    { group: 'Runde', key: 'einkommen', name: 'Einfluss für alle', info: 'Einfluss ist das Geld für Intrigen und Karten. So viel bekommt jeder pro Sekunde.', unit: 'pro Sek.', min: 0, max: 5, step: 0.5, def: 1 },
    { group: 'Runde', key: 'praesiEinkommen', name: 'Extra-Einfluss Präsident', info: 'So viel Einfluss bekommt der Präsident zusätzlich pro Sekunde.', unit: 'pro Sek.', min: 0, max: 5, step: 0.5, def: 0.5 },
    { group: 'Runde', key: 'startEinfluss', name: 'Start-Einfluss', info: 'So viel Einfluss hat jeder zu Beginn.', unit: 'Einfluss', min: 0, max: 100, step: 1, def: 10 },

    { group: 'Präsident', key: 'rufMax', name: 'Ruf (Lebensbalken)', info: 'So viel Ruf hat ein neuer Präsident.', unit: 'Ruf', min: 10, max: 300, step: 5, def: 100 },
    { group: 'Präsident', key: 'dementiKosten', name: 'Dementi: Kosten', info: 'Der Präsident bezahlt so viel Einfluss für ein Dementi.', unit: 'Einfluss', min: 0, max: 50, step: 1, def: 6 },
    { group: 'Präsident', key: 'dementiHeilung', name: 'Dementi: Ruf zurück', info: 'So viel Ruf bekommt der Präsident durch ein Dementi zurück.', unit: 'Ruf', min: 0, max: 50, step: 1, def: 8 },
    { group: 'Präsident', key: 'vertuschenKosten', name: 'Vertuschen: Grundkosten', info: 'So viel kostet es den Präsidenten, eine laufende Intrige zu vertuschen.', unit: 'Einfluss', min: 0, max: 50, step: 1, def: 6 },
    { group: 'Präsident', key: 'vertuschenProHelfer', name: 'Vertuschen: je Unterstützer', info: 'So viel teurer wird das Vertuschen für jeden, der die Intrige unterstützt.', unit: 'Einfluss', min: 0, max: 30, step: 1, def: 4 },

    { group: 'Intrige', key: 'intrigeKosten', name: 'Intrige: Kosten', info: 'So viel Einfluss kostet es, eine Intrige gegen den Präsidenten zu starten.', unit: 'Einfluss', min: 0, max: 50, step: 1, def: 8 },
    { group: 'Intrige', key: 'intrigeSchaden', name: 'Intrige: Schaden', info: 'So viel Ruf verliert der Präsident, wenn die Intrige durchkommt.', unit: 'Ruf', min: 1, max: 100, step: 1, def: 20 },
    { group: 'Intrige', key: 'intrigeDauer', name: 'Intrige: Dauer', info: 'So lange läuft eine Intrige, bevor sie zuschlägt. In dieser Zeit können andere sie unterstützen oder aufhalten.', unit: 'Sek.', min: 3, max: 60, step: 1, def: 12 },
    { group: 'Intrige', key: 'helfenKosten', name: 'Unterstützen: Kosten', info: 'So viel Einfluss kostet es, eine laufende Intrige zu unterstützen.', unit: 'Einfluss', min: 0, max: 50, step: 1, def: 4 },
    { group: 'Intrige', key: 'helfenSchaden', name: 'Unterstützen: Schaden', info: 'So viel Ruf-Schaden kommt pro Unterstützer dazu. Präsident wird aber nur, wer die Intrige gestartet hat.', unit: 'Ruf', min: 0, max: 100, step: 1, def: 12 },

    { group: 'Karten', key: 'kartenAn', name: 'Karten an', info: 'Schaltet den Karten-Laden und alle Karten ein oder aus.', unit: '', type: 'bool', def: true },
    { group: 'Karten', key: 'handMax', name: 'Karten auf der Hand', info: 'So viele Karten darf jeder höchstens haben.', unit: 'Karten', min: 1, max: 10, step: 1, def: 3 },
    { group: 'Karten', key: 'faehrteAn', name: 'Falsche Fährte an', info: 'Karte ein- oder ausschalten.', unit: '', type: 'bool', def: true },
    { group: 'Karten', key: 'faehrteKosten', name: 'Falsche Fährte: Preis', info: 'Preis der Karte im Laden.', unit: 'Einfluss', min: 0, max: 60, step: 1, def: 10 },
    { group: 'Karten', key: 'spionageAn', name: 'Gegenspionage an', info: 'Karte ein- oder ausschalten.', unit: '', type: 'bool', def: true },
    { group: 'Karten', key: 'spionageKosten', name: 'Gegenspionage: Preis', info: 'Preis der Karte im Laden.', unit: 'Einfluss', min: 0, max: 60, step: 1, def: 12 },
    { group: 'Karten', key: 'erpressungAn', name: 'Erpressung an', info: 'Karte ein- oder ausschalten.', unit: '', type: 'bool', def: true },
    { group: 'Karten', key: 'erpressungKosten', name: 'Erpressung: Preis', info: 'Preis der Karte im Laden.', unit: 'Einfluss', min: 0, max: 60, step: 1, def: 8 },
    { group: 'Karten', key: 'erpressungAnteil', name: 'Erpressung: Anteil', info: 'So viel Prozent seines Einflusses verliert das Opfer an dich.', unit: '%', min: 5, max: 100, step: 5, def: 40 },
    { group: 'Karten', key: 'erpressungRuf', name: 'Erpressung: Ruf-Schaden am Präsidenten', info: 'Erpresst du den Präsidenten, verliert er zusätzlich so viel Ruf (er kann dadurch nicht gestürzt werden).', unit: 'Ruf', min: 0, max: 50, step: 1, def: 8 },
  ];

  // Card texts. Behaviour lives in rules.js (SA.CARD_EFFECTS).
  SA.CARDS = {
    faehrte: { name: 'Falsche Fährte', on: 'faehrteAn', cost: 'faehrteKosten', target: 'none',
      text: 'Deine nächste Intrige sieht aus, als hätte ein anderer Spieler sie gestartet.' },
    spionage: { name: 'Gegenspionage', on: 'spionageAn', cost: 'spionageKosten', target: 'intrigue',
      text: 'Hebe eine laufende Intrige auf. Niemand erfährt, wer es war.' },
    erpressung: { name: 'Erpressung', on: 'erpressungAn', cost: 'erpressungKosten', target: 'player',
      text: 'Nimm einem Spieler einen Teil seines Einflusses ab. Er erfährt nicht, wer es war.' },
  };

  SA.defaults = function () {
    const c = {};
    SA.SETTINGS.forEach((s) => { c[s.key] = s.def; });
    return c;
  };
  SA.loadSettings = function () {
    const c = SA.defaults();
    try {
      const saved = JSON.parse(localStorage.getItem('sa-einstellungen') || '{}');
      SA.SETTINGS.forEach((s) => { if (typeof saved[s.key] === typeof s.def) c[s.key] = saved[s.key]; });
    } catch (e) { /* ignore broken storage */ }
    return c;
  };
  SA.saveSettings = function (c) { localStorage.setItem('sa-einstellungen', JSON.stringify(c)); };
})(window.SA);
