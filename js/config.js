// Tuning values (Stellwerte) in one place. Every value has a German name, explanation and unit,
// so the in-game settings menu can show it. The host's changes are kept in localStorage.
window.SA = window.SA || {};
(function (SA) {
  SA.VERSION = 1; // raised by tools/bump_version.py
  SA.SETTINGS = [
    { group: 'Punkte', key: 'einkommen', name: 'Punkte für alle', info: 'Mit Punkten bezahlst du Intrigen und Karten. So viele bekommt jeder pro Sekunde.', unit: 'pro Sek.', min: 0, max: 5, step: 0.5, def: 1 },
    { group: 'Punkte', key: 'praesiEinkommen', name: 'Extra-Punkte Präsident', info: 'So viele Punkte bekommt der Präsident zusätzlich pro Sekunde.', unit: 'pro Sek.', min: 0, max: 10, step: 0.5, def: 0.5 },
    { group: 'Punkte', key: 'startEinfluss', name: 'Start-Punkte', info: 'So viele Punkte hat jeder zu Beginn.', unit: 'Punkte', min: 0, max: 100, step: 1, def: 10 },

    { group: 'Präsident', key: 'rufMax', name: 'Ruf (Lebensbalken)', info: 'So viel Ruf hat ein neuer Präsident.', unit: 'Ruf', min: 10, max: 300, step: 5, def: 100 },
    { group: 'Präsident', key: 'dementiKosten', name: 'Dementi: Kosten', info: 'Der Präsident bezahlt so viele Punkte für ein Dementi.', unit: 'Punkte', min: 0, max: 50, step: 1, def: 10 },
    { group: 'Präsident', key: 'dementiHeilung', name: 'Dementi: Ruf zurück', info: 'So viel Ruf bekommt der Präsident durch ein Dementi zurück.', unit: 'Ruf', min: 0, max: 50, step: 1, def: 6 },
    { group: 'Präsident', key: 'vertuschenKosten', name: 'Vertuschen: Grundkosten', info: 'So viel kostet es den Präsidenten, eine laufende Intrige zu vertuschen.', unit: 'Punkte', min: 0, max: 50, step: 1, def: 14 },
    { group: 'Präsident', key: 'vertuschenProHelfer', name: 'Vertuschen: je Unterstützer', info: 'So viel teurer wird das Vertuschen für jeden, der die Intrige unterstützt.', unit: 'Punkte', min: 0, max: 30, step: 1, def: 6 },

    { group: 'Intrige', key: 'intrigeKosten', name: 'Intrige: Kosten', info: 'So viele Punkte kostet es, eine Intrige gegen den Präsidenten zu starten.', unit: 'Punkte', min: 0, max: 50, step: 1, def: 6 },
    { group: 'Intrige', key: 'intrigeSchaden', name: 'Intrige: Schaden', info: 'So viel Ruf verliert der Präsident, wenn die Intrige durchkommt.', unit: 'Ruf', min: 1, max: 100, step: 1, def: 25 },
    { group: 'Intrige', key: 'intrigeDauer', name: 'Intrige: Dauer', info: 'So lange läuft eine Intrige, bevor sie zuschlägt. In dieser Zeit können andere sie unterstützen oder aufhalten.', unit: 'Sek.', min: 3, max: 60, step: 1, def: 10 },
    { group: 'Intrige', key: 'helfenKosten', name: 'Unterstützen: Kosten', info: 'So viele Punkte kostet es, eine laufende Intrige zu unterstützen.', unit: 'Punkte', min: 0, max: 50, step: 1, def: 4 },
    { group: 'Intrige', key: 'helfenSchaden', name: 'Unterstützen: Schaden', info: 'So viel Ruf-Schaden kommt pro Unterstützer dazu. Präsident wird aber nur, wer die Intrige gestartet hat.', unit: 'Ruf', min: 0, max: 100, step: 1, def: 12 },

    { group: 'Leak', key: 'leakAn', name: 'Dokumente leaken an', info: 'Schaltet die Sofort-Aktion „Dokumente leaken" ein oder aus.', unit: '', type: 'bool', def: true },
    { group: 'Leak', key: 'leakKosten', name: 'Leak: Kosten', info: 'So viele Punkte kostet ein Leak.', unit: 'Punkte', min: 0, max: 60, step: 1, def: 10 },
    { group: 'Leak', key: 'leakSchaden', name: 'Leak: Schaden', info: 'So viel Ruf verliert der Präsident sofort. Kann nicht vertuscht werden. Wer den letzten Ruf wegleakt, wird Präsident.', unit: 'Ruf', min: 1, max: 100, step: 1, def: 10 },

    { group: 'Karten', key: 'kartenAn', name: 'Karten an', info: 'Schaltet den Karten-Laden und alle Karten ein oder aus.', unit: '', type: 'bool', def: true },
    { group: 'Karten', key: 'handMax', name: 'Karten auf der Hand', info: 'So viele Karten darf jeder höchstens haben.', unit: 'Karten', min: 1, max: 10, step: 1, def: 3 },
    { group: 'Karten', key: 'faehrteAn', name: 'Falsche Fährte an', info: 'Karte ein- oder ausschalten.', unit: '', type: 'bool', def: true },
    { group: 'Karten', key: 'faehrteKosten', name: 'Falsche Fährte: Preis', info: 'Preis der Karte im Laden.', unit: 'Punkte', min: 0, max: 60, step: 1, def: 10 },
    { group: 'Karten', key: 'spionageAn', name: 'Gegenspionage an', info: 'Karte ein- oder ausschalten.', unit: '', type: 'bool', def: true },
    { group: 'Karten', key: 'spionageKosten', name: 'Gegenspionage: Preis', info: 'Preis der Karte im Laden.', unit: 'Punkte', min: 0, max: 60, step: 1, def: 12 },
    { group: 'Karten', key: 'erpressungAn', name: 'Erpressung an', info: 'Karte ein- oder ausschalten.', unit: '', type: 'bool', def: true },
    { group: 'Karten', key: 'erpressungKosten', name: 'Erpressung: Preis', info: 'Preis der Karte im Laden.', unit: 'Punkte', min: 0, max: 60, step: 1, def: 8 },
    { group: 'Karten', key: 'erpressungAnteil', name: 'Erpressung: Anteil', info: 'So viel Prozent seiner Punkte verliert das Opfer an dich.', unit: '%', min: 5, max: 100, step: 5, def: 40 },
    { group: 'Karten', key: 'erpressungRuf', name: 'Erpressung: Ruf-Schaden am Präsidenten', info: 'Erpresst du den Präsidenten, verliert er zusätzlich so viel Ruf (er kann dadurch nicht gestürzt werden).', unit: 'Ruf', min: 0, max: 50, step: 1, def: 8 },
  ];

  // Card texts. Behaviour lives in rules.js (SA.CARD_EFFECTS).
  SA.CARDS = {
    faehrte: { name: 'Falsche Fährte', on: 'faehrteAn', cost: 'faehrteKosten', target: 'none',
      text: 'Intrigen sind anonym. Deine nächste Intrige hinterlässt aber Spuren, die auf einen anderen Spieler zeigen.' },
    spionage: { name: 'Gegenspionage', on: 'spionageAn', cost: 'spionageKosten', target: 'intrigue',
      text: 'Hebe eine laufende Intrige auf. Niemand erfährt, wer es war.' },
    erpressung: { name: 'Erpressung', on: 'erpressungAn', cost: 'erpressungKosten', target: 'player',
      text: 'Nimm einem Spieler einen Teil seiner Punkte ab. Er erfährt nicht, wer es war.' },
  };

  SA.defaults = function () {
    const c = {};
    SA.SETTINGS.forEach((s) => { c[s.key] = s.def; });
    return c;
  };
  SA.loadSettings = function () {
    const c = SA.defaults();
    try {
      const saved = JSON.parse(localStorage.getItem('sa-einstellungen-v2') || '{}');
      SA.SETTINGS.forEach((s) => { if (typeof saved[s.key] === typeof s.def) c[s.key] = saved[s.key]; });
    } catch (e) { /* ignore broken storage */ }
    return c;
  };
  SA.saveSettings = function (c) { // keep only what the host changed
    const changed = {};
    SA.SETTINGS.forEach((s) => { if (c[s.key] !== s.def) changed[s.key] = c[s.key]; });
    localStorage.setItem('sa-einstellungen-v2', JSON.stringify(changed));
  };
})(window.SA);
