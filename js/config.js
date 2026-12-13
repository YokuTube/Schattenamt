// Tuning values (Stellwerte) in one place. Every value has a German name, explanation and unit,
// so the in-game settings menu can show it. The host's changes are kept in localStorage.
// Modelled on the YoKing Twitch game (Streamer.bot): see docs/KONZEPT.md for the mapping.
window.SA = window.SA || {};
(function (SA) {
  SA.VERSION = 3; // raised by tools/bump_version.py
  SA.SETTINGS = [
    { group: 'Präsident', key: 'rufMax', name: 'Ruf (Lebensbalken)', info: 'So viel Ruf hat ein neuer Präsident.', unit: 'Ruf', min: 10, max: 300, step: 5, def: 100 },
    { group: 'Präsident', key: 'staatsgeld', name: 'Staatsgeld', info: 'Nur der Präsident verdient von selbst Geld (wie KingCoins). So viel pro Minute im Amt.', unit: 'Geld/Min.', min: 0, max: 30, step: 1, def: 6 },
    { group: 'Präsident', key: 'maxAmtszeit', name: 'Längste Amtszeit', info: 'Nach so vielen Minuten am Stück übernimmt ein ausländischer Geheimdienst, und das Amt ist frei. 0 = nie.', unit: 'Min.', min: 0, max: 120, step: 1, def: 20 },

    { group: 'Verschwörung', key: 'aufrufDauer', name: 'Zeit zum Mitmachen', info: 'So lange können alle bei einer Verschwörung, Mission oder Rede mitmachen.', unit: 'Sek.', min: 10, max: 180, step: 5, def: 60 },
    { group: 'Verschwörung', key: 'verschwCooldown', name: 'Verschwörung: Wartezeit', info: 'So lange muss ein Agent warten, bis er wieder eine Verschwörung starten darf.', unit: 'Sek.', min: 0, max: 900, step: 15, def: 180 },
    { group: 'Verschwörung', key: 'schadenMin', name: 'Schaden je Verschwörer: mindestens', info: 'Gelingt die Verschwörung, macht jeder Verschwörer zufälligen Schaden zwischen mindestens …', unit: 'Ruf', min: 1, max: 100, step: 1, def: 15 },
    { group: 'Verschwörung', key: 'schadenMax', name: 'Schaden je Verschwörer: höchstens', info: '… und höchstens so viel.', unit: 'Ruf', min: 1, max: 150, step: 1, def: 40 },
    { group: 'Verschwörung', key: 'chanceBasis', name: 'Erfolg: Grundchance', info: 'So wahrscheinlich gelingt eine Verschwörung, wenn nur der Anstifter dabei ist und niemand warnt.', unit: '%', min: 5, max: 100, step: 5, def: 60 },
    { group: 'Verschwörung', key: 'chanceProMitmacher', name: 'Erfolg: je Mitverschwörer', info: 'So viel wahrscheinlicher wird der Erfolg pro weiterem Verschwörer.', unit: '%', min: 0, max: 50, step: 5, def: 15 },
    { group: 'Verschwörung', key: 'chanceProWarner', name: 'Erfolg: je Warner', info: 'So viel unwahrscheinlicher wird der Erfolg pro Agent, der den Präsidenten warnt.', unit: '%', min: 0, max: 60, step: 5, def: 25 },
    { group: 'Verschwörung', key: 'warnBelohnung', name: 'Belohnung fürs Warnen', info: 'So viel Geld bekommt jeder Warner, wenn die Verschwörung auffliegt.', unit: 'Geld', min: 0, max: 30, step: 1, def: 3 },
    { group: 'Verschwörung', key: 'verhoerDauer', name: 'Verhör: Dauer', info: 'So lange sitzen aufgeflogene Verschwörer (oder vom Präsidenten Verhörte) fest und können nichts tun.', unit: 'Sek.', min: 10, max: 900, step: 10, def: 180 },
    { group: 'Verschwörung', key: 'anwaltKosten', name: 'Anwalt: Kosten', info: 'So viel Geld kostet es, sich aus dem Verhör zu holen.', unit: 'Geld', min: 0, max: 50, step: 1, def: 5 },

    { group: 'Befehle des Präsidenten', key: 'presseAn', name: 'Pressekonferenz an', info: 'Befehl ein- oder ausschalten (YoKing: !trank).', unit: '', type: 'bool', def: true },
    { group: 'Befehle des Präsidenten', key: 'presseKosten', name: 'Pressekonferenz: Kosten', info: 'So viel Geld kostet eine Pressekonferenz.', unit: 'Geld', min: 0, max: 50, step: 1, def: 5 },
    { group: 'Befehle des Präsidenten', key: 'presseRuf', name: 'Pressekonferenz: Ruf zurück', info: 'So viel Ruf bekommt der Präsident zurück.', unit: 'Ruf', min: 1, max: 100, step: 1, def: 30 },
    { group: 'Befehle des Präsidenten', key: 'schutzAn', name: 'Personenschutz an', info: 'Befehl ein- oder ausschalten (YoKing: !garde).', unit: '', type: 'bool', def: true },
    { group: 'Befehle des Präsidenten', key: 'schutzKosten', name: 'Personenschutz: Kosten', info: 'So viel Geld kostet der Personenschutz.', unit: 'Geld', min: 0, max: 60, step: 1, def: 15 },
    { group: 'Befehle des Präsidenten', key: 'schutzDauer', name: 'Personenschutz: Dauer', info: 'So lange bekommt der Präsident nur halben Schaden.', unit: 'Sek.', min: 10, max: 900, step: 10, def: 180 },
    { group: 'Befehle des Präsidenten', key: 'verhoerAn', name: 'Verhör anordnen an', info: 'Befehl ein- oder ausschalten (YoKing: !verhaften).', unit: '', type: 'bool', def: true },
    { group: 'Befehle des Präsidenten', key: 'verhoerKosten', name: 'Verhör anordnen: Kosten', info: 'So viel Geld kostet es, einen Agenten verhören zu lassen.', unit: 'Geld', min: 0, max: 50, step: 1, def: 5 },
    { group: 'Befehle des Präsidenten', key: 'missionAn', name: 'Staatsmission an', info: 'Befehl ein- oder ausschalten (YoKing: !quest).', unit: '', type: 'bool', def: true },
    { group: 'Befehle des Präsidenten', key: 'missionCooldown', name: 'Staatsmission: Wartezeit', info: 'So lange muss der Präsident warten, bis er die nächste Mission ausrufen darf.', unit: 'Sek.', min: 0, max: 900, step: 15, def: 180 },
    { group: 'Befehle des Präsidenten', key: 'missionChanceBasis', name: 'Mission: Grundchance', info: 'So wahrscheinlich gelingt eine Mission ohne Helfer.', unit: '%', min: 0, max: 100, step: 5, def: 35 },
    { group: 'Befehle des Präsidenten', key: 'missionChanceProHelfer', name: 'Mission: je Helfer', info: 'So viel wahrscheinlicher wird der Erfolg pro Helfer (höchstens 90 %).', unit: '%', min: 0, max: 50, step: 5, def: 15 },
    { group: 'Befehle des Präsidenten', key: 'missionGeldPraesi', name: 'Mission: Beute Präsident', info: 'So viel Geld bekommt der Präsident bei Erfolg.', unit: 'Geld', min: 0, max: 50, step: 1, def: 6 },
    { group: 'Befehle des Präsidenten', key: 'missionGeldHelfer', name: 'Mission: Beute je Helfer', info: 'So viel Geld bekommt jeder Helfer bei Erfolg.', unit: 'Geld', min: 0, max: 50, step: 1, def: 4 },
    { group: 'Befehle des Präsidenten', key: 'missionRufVerlust', name: 'Mission: Ruf-Verlust bei Misserfolg', info: 'So viel Ruf verliert der Präsident, wenn die Mission scheitert (er fällt dadurch nicht).', unit: 'Ruf', min: 0, max: 100, step: 1, def: 25 },
    { group: 'Befehle des Präsidenten', key: 'redeAn', name: 'Rede an die Nation an', info: 'Befehl ein- oder ausschalten (YoKing: !aufladen, !jc, !fire).', unit: '', type: 'bool', def: true },
    { group: 'Befehle des Präsidenten', key: 'redeKosten', name: 'Rede: Kosten', info: 'So viel Geld kostet es, eine Rede anzukündigen.', unit: 'Geld', min: 0, max: 50, step: 1, def: 10 },
    { group: 'Befehle des Präsidenten', key: 'redeApplaus', name: 'Rede: nötiger Applaus', info: 'So viel Prozent der anderen Agenten müssen applaudieren (mindestens 1), damit die Rede geladen ist.', unit: '%', min: 10, max: 100, step: 10, def: 50 },
    { group: 'Befehle des Präsidenten', key: 'redeRuf', name: 'Rede: Ruf zurück', info: 'So viel Ruf bekommt der Präsident, wenn er eine geladene Rede hält und keine Verschwörung läuft.', unit: 'Ruf', min: 0, max: 100, step: 1, def: 20 },
  ];

  // Mission flavour (content as data; YoKing: monsters of the quest)
  SA.MISSIONS = [
    'einen Maulwurf in der Botschaft enttarnen', 'ein gestohlenes Dossier zurückholen', 'einen Überläufer über die Grenze bringen',
    'die Abhörwanzen im Ministerium finden', 'einen Geldkurier in Zürich abfangen', 'ein Treffen im Nebel am Hafen überwachen',
    'den Code der Gegenseite knacken', 'eine Doppelagentin zur Rede stellen', 'die Spur des verschwundenen Satelliten verfolgen',
    'einen Erpresserbrief zum Absender zurückverfolgen',
  ];

  SA.defaults = function () {
    const c = {};
    SA.SETTINGS.forEach((s) => { c[s.key] = s.def; });
    return c;
  };
  SA.loadSettings = function () {
    const c = SA.defaults();
    try {
      const saved = JSON.parse(localStorage.getItem('sa-einstellungen-v3') || '{}');
      SA.SETTINGS.forEach((s) => { if (typeof saved[s.key] === typeof s.def) c[s.key] = saved[s.key]; });
    } catch (e) { /* ignore broken storage */ }
    return c;
  };
  SA.saveSettings = function (c) { // keep only what the host changed
    const changed = {};
    SA.SETTINGS.forEach((s) => { if (c[s.key] !== s.def) changed[s.key] = c[s.key]; });
    localStorage.setItem('sa-einstellungen-v3', JSON.stringify(changed));
  };
})(window.SA);
