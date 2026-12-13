// Drawing the game from a view (what one player may see). Player text is only set via textContent.
window.SA = window.SA || {};
(function (SA) {
  const $ = (id) => document.getElementById(id);
  function el(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      if (k === 'class') e.className = attrs[k];
      else if (k === 'onclick') e.addEventListener('click', attrs[k]);
      else if (k === 'disabled') e.disabled = !!attrs[k];
      else e.setAttribute(k, attrs[k]);
    }
    kids.flat().forEach((k) => { if (k != null && k !== false) e.append(k instanceof Node ? k : document.createTextNode(String(k))); });
    return e;
  }
  SA.el = el;
  SA.mmss = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');

  const wide = () => window.matchMedia('(min-width: 900px)').matches; // PC: all columns visible
  const chatVisible = () => wide() || ui.tab === 'chat';
  function chatToEnd() { const c = $('chat'); if (wide()) c.scrollTop = c.scrollHeight; else window.scrollTo(0, document.body.scrollHeight); }
  const ui = SA.ui = { view: null, send: null, sigs: {}, lastEvent: 0, chatSeen: 0, tab: 'spiel', choose: null };

  ui.toast = function (text, err) {
    const t = $('toast');
    t.textContent = text;
    t.className = 'toast' + (err ? ' err' : '');
    clearTimeout(ui.toastT);
    ui.toastT = setTimeout(() => t.classList.add('hidden'), 3200);
  };
  ui.banner = function (text) {
    const b = $('banner');
    b.textContent = text;
    b.classList.remove('hidden');
    b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
    clearTimeout(ui.bannerT);
    ui.bannerT = setTimeout(() => b.classList.add('hidden'), 2800);
  };
  function floatText(anchor, text, cls) {
    const r = anchor.getBoundingClientRect();
    const f = el('div', { class: 'float ' + cls }, text);
    f.style.left = (r.left + r.width / 2) + 'px';
    f.style.top = (r.top + 4) + 'px';
    document.body.append(f);
    setTimeout(() => f.remove(), 1300);
  }
  function restartAnim(node, cls) { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); }
  const buzz = (ms) => { if (navigator.vibrate) try { navigator.vibrate(ms); } catch (e) { /* ignore */ } };

  async function act(cmd) {
    try {
      const r = await ui.send(cmd);
      if (r && r.private) ui.toast(r.private);
    } catch (e) { ui.toast(e.message || String(e), true); }
  }
  ui.act = act;

  const nameOf = (v, id) => { const p = v.players.find((x) => x.id === id); return p ? p.name : 'Unbekannt'; };
  const namesOf = (v, ids) => ids.length ? ids.map((id) => nameOf(v, id)).join(', ') : '–';

  // rebuild a part only when its data changed, so buttons are not replaced under the finger
  function once(key, data, build) {
    const sig = JSON.stringify(data);
    if (ui.sigs[key] === sig) return;
    ui.sigs[key] = sig;
    build();
  }
  // button with an optional live countdown (span[data-timer] is patched every second)
  function btn(label, cls, disabled, onclick, timerKey) {
    return el('button', { class: 'btn ' + (cls || ''), disabled, onclick }, label, timerKey ? el('span', { class: 'cd', 'data-timer': timerKey }) : null);
  }

  ui.render = function (v) {
    const first = !ui.view;
    ui.view = v;
    const c = v.cfg, me = v.me;
    const isP = v.presidentId === v.you;
    const jailed = me.verhoer > 0;

    // president box
    $('pres-name').textContent = v.presidentId ? nameOf(v, v.presidentId) : 'Das Amt ist frei!';
    $('pres-you').classList.toggle('hidden', !isP);
    $('pres').classList.toggle('mine', isP);
    $('ruf-fill').style.width = Math.max(0, Math.min(100, (v.ruf / c.rufMax) * 100)) + '%';
    $('ruf-text').textContent = v.presidentId ? `Ruf ${Math.max(0, v.ruf)} / ${c.rufMax}` : 'niemand regiert';
    const info = [];
    if (v.presidentId) info.push(`im Amt seit ${SA.mmss(v.amtSeit)}`, `Staatsgeld ${v.presiGeld}`);
    if (v.schutzLeft) info.push(`🛡 Personenschutz ${SA.mmss(v.schutzLeft)}`);
    if (v.redeGeladen) info.push('🎤 Rede geladen');
    $('pres-info').textContent = info.join(' · ');

    // own numbers
    const meP = v.players.find((p) => p.id === v.you) || { amt: 0 };
    $('st-geld').textContent = me.geld;
    $('st-amt').textContent = SA.mmss(meP.amt);
    $('st-status').textContent = isP ? '👑 Präsident' : jailed ? `Verhör ${SA.mmss(me.verhoer)}` : 'frei';

    renderCalls(v, isP, jailed);
    renderActions(v, isP, jailed);
    renderLog(v);
    renderRanking(v);
    renderChat(v);

    const timers = { plot: me.plotIn, mission: v.missionIn };
    document.querySelectorAll('[data-timer]').forEach((s) => { const n = timers[s.dataset.timer]; s.textContent = n > 0 ? ` (noch ${SA.mmss(n)})` : ''; });
    if (!first) playEvents(v); else ui.lastEvent = v.events.length ? v.events[v.events.length - 1].seq : 0;
  };

  function renderCalls(v, isP, jailed) {
    const pl = v.plot, call = v.call;
    once('calls', [pl && [pl.id, pl.mit, pl.warn, pl.chance], call && [call.id, call.mit, call.chance, call.ziel], isP, jailed, v.presidentId], () => {
      const cards = [];
      if (pl) {
        const decided = pl.mit.includes(v.you) ? 'Du bist Teil der Verschwörung.' : pl.warn.includes(v.you) ? 'Du hast den Präsidenten gewarnt.' : null;
        const buttons = !isP && !decided && !jailed ? [el('div', { class: 'row' },
          btn('🗡 Mitmachen', 'small primary', false, () => act({ t: 'join' })),
          btn('📣 Präsidenten warnen', 'small gold', false, () => act({ t: 'warn' })))] : [];
        cards.push(el('div', { class: 'call plot', 'data-call': 'plot' },
          el('div', { class: 'call-head' }, el('span', null, `🗡 Verschwörung von ${nameOf(v, pl.by)}`), el('span', { class: 'chance' }, `${pl.chance} %`)),
          el('div', { class: 'timer' }, el('div')),
          el('div', { class: 'who' }, el('b', null, 'Verschwörer: '), namesOf(v, pl.mit)),
          el('div', { class: 'who' }, el('b', null, 'Warner: '), namesOf(v, pl.warn)),
          el('div', { class: 'left hint' }),
          decided ? el('p', { class: 'hint' }, decided) : null,
          isP ? el('p', { class: 'hint' }, 'Gegen dich! Personenschutz, Verhör oder eine geladene Rede können helfen.') : null,
          ...buttons));
      }
      if (call) {
        const mission = call.type === 'mission';
        const mine = isP;
        const joined = call.mit.includes(v.you);
        const can = !mine && !joined && !jailed;
        cards.push(el('div', { class: 'call ' + call.type, 'data-call': 'call' },
          el('div', { class: 'call-head' },
            el('span', null, mission ? `🕵 Staatsmission von ${nameOf(v, v.presidentId)}` : `🎤 Rede an die Nation`),
            el('span', { class: 'chance' }, mission ? `${call.chance} %` : `${call.mit.length}/${call.ziel}`)),
          mission ? el('p', { class: 'mission-text' }, `Auftrag: ${call.text}`) : el('p', { class: 'mission-text' }, `Applaudiert, damit der Präsident sie halten kann. Ab ${call.ziel} ist sie geladen.`),
          el('div', { class: 'timer' }, el('div')),
          el('div', { class: 'who' }, el('b', null, mission ? 'Helfer: ' : 'Applaus: '), namesOf(v, call.mit)),
          el('div', { class: 'left hint' }),
          joined ? el('p', { class: 'hint' }, mission ? 'Du hilfst mit.' : 'Du hast applaudiert.') : null,
          can ? btn(mission ? `🕵 Mithelfen (Beute ${v.cfg.missionGeldHelfer} Geld)` : '👏 Applaudieren', 'small', false, () => act({ t: mission ? 'help' : 'clap' })) : null));
      }
      $('calls').replaceChildren(...cards);
      $('no-calls').classList.toggle('hidden', cards.length > 0);
    });
    // live timers
    [['plot', pl], ['call', call]].forEach(([k, x]) => {
      const node = $('calls').querySelector(`[data-call="${k}"]`);
      if (!node || !x) return;
      node.querySelector('.timer > div').style.width = Math.max(0, ((x.left - 1) / x.dauer) * 100) + '%';
      node.querySelector('.left').textContent = `Entscheidung in ${x.left} s`;
    });
  }

  function renderActions(v, isP, jailed) {
    const c = v.cfg, me = v.me;
    const g = isP ? v.presiGeld : me.geld;
    const afford = (n) => g >= n;
    once('actions', [isP, jailed, !!v.presidentId, !!v.plot, !!v.call, v.redeGeladen, me.plotIn > 0, v.missionIn > 0, v.schutzLeft > 0, v.ruf >= c.rufMax,
      [c.presseKosten, c.schutzKosten, c.verhoerKosten, c.redeKosten, c.anwaltKosten].map(afford), c.presseAn, c.schutzAn, c.verhoerAn, c.missionAn, c.redeAn, c.presseRuf], () => {
      const a = [];
      $('actions-title').textContent = isP ? 'Deine Befehle als Präsident' : 'Deine Möglichkeiten';
      if (!v.presidentId) a.push(btn('👑 Nach der Macht greifen', 'primary big', jailed, () => act({ t: 'seize' })));
      if (jailed) {
        a.push(el('p', { class: 'hint' }, 'Du sitzt im Verhör und kannst nichts tun, außer einen Anwalt zu bezahlen.'));
        a.push(btn(`⚖ Anwalt bezahlen · ${c.anwaltKosten} Geld`, '', !afford(c.anwaltKosten), () => act({ t: 'anwalt' })));
      } else if (!isP && v.presidentId) {
        a.push(btn('🗡 Verschwörung starten', 'primary big', !!v.plot || me.plotIn > 0, () => act({ t: 'plot' }), 'plot'));
        a.push(el('p', { class: 'hint' }, v.plot ? 'Es läuft schon eine Verschwörung – entscheide dich oben.' :
          'Alle anderen haben dann Zeit, mitzumachen oder den Präsidenten zu warnen. Wer die Verschwörung startet, wird Präsident, wenn sie ihn stürzt.'));
      } else if (isP) {
        if (c.presseAn) a.push(btn(`🎙 Pressekonferenz: +${c.presseRuf} Ruf · ${c.presseKosten} Geld`, '', !afford(c.presseKosten) || v.ruf >= c.rufMax, () => act({ t: 'presse' })));
        if (c.schutzAn) a.push(btn(v.schutzLeft ? '🛡 Personenschutz steht' : `🛡 Personenschutz (halber Schaden) · ${c.schutzKosten} Geld`, '', !!v.schutzLeft || !afford(c.schutzKosten), () => act({ t: 'schutz' })));
        if (c.verhoerAn) a.push(btn(`🔦 Verhör anordnen … · ${c.verhoerKosten} Geld`, '', !afford(c.verhoerKosten), () => { ui.choose = 'verhoer'; drawChoose(); }));
        if (c.missionAn) a.push(btn('🕵 Staatsmission ausrufen', '', !!v.call || v.missionIn > 0, () => act({ t: 'mission' }), 'mission'));
        if (c.redeAn) a.push(v.redeGeladen ? btn('🎤 Rede halten!', 'gold big', false, () => act({ t: 'redeHalten' }))
          : btn(`🎤 Rede an die Nation ankündigen · ${c.redeKosten} Geld`, '', !!v.call || !afford(c.redeKosten), () => act({ t: 'rede' })));
        a.push(btn('Zurücktreten', 'small', false, () => { if (confirm('Wirklich zurücktreten? Das Amt ist dann frei.')) act({ t: 'ruecktritt' }); }));
      }
      $('actions').replaceChildren(...a);
    });
  }

  function drawChoose() {
    const box = $('choose'), v = ui.view;
    if (!ui.choose || !v || v.presidentId !== v.you) { box.classList.add('hidden'); ui.choose = null; return; }
    const done = (cmd) => { ui.choose = null; drawChoose(); act(cmd); };
    const opts = v.players.filter((p) => p.id !== v.you).map((p) => btn(p.name + (p.verhoer ? ' (sitzt schon)' : ''), 'small', p.verhoer > 0, () => done({ t: 'verhoer', target: p.id })));
    box.replaceChildren(el('b', null, 'Wen sollen deine Leute verhören?'), ...opts, btn('Abbrechen', 'small', false, () => { ui.choose = null; drawChoose(); }));
    box.classList.remove('hidden');
  }

  function renderRanking(v) {
    const list = v.players.slice().sort((a, b) => b.amt - a.amt);
    once('rank', list.map((p) => [p.id, p.name, p.amt, p.online, p.verhoer > 0, p.id === v.presidentId]), () => {
      $('ranking').replaceChildren(...list.map((p) => el('li', { class: (p.id === v.you ? 'me ' : '') + (p.online ? '' : 'off') },
        el('span', { class: 'who' }, (p.id === v.presidentId ? '👑 ' : '') + p.name + (p.verhoer ? ' 🔦' : '') + (p.online ? '' : ' (weg)')),
        el('span', null, SA.mmss(p.amt)))));
    });
  }

  function renderLog(v) {
    once('log', v.log.length ? [v.log.length, v.log[v.log.length - 1]] : [], () => {
      $('log').replaceChildren(...v.log.slice().reverse().slice(0, 25).map((l) => el('li', null, el('span', { class: 'time' }, SA.mmss(l.t)), l.text)));
    });
  }

  function renderChat(v) {
    const last = v.chat.length ? v.chat[v.chat.length - 1].n : 0;
    once('chat', [last, v.players.map((p) => p.name)], () => {
      $('chat').replaceChildren(...v.chat.map((m) => {
        const priv = !!m.to;
        return el('li', { class: priv ? 'priv' : '' },
          priv ? el('span', { class: 'pv' }, m.from === v.you ? `privat an ${nameOf(v, m.to)}` : 'privat an dich') : null,
          el('span', { class: 'from' }, nameOf(v, m.from) + ':'), m.text);
      }));
      if (chatVisible()) chatToEnd();
    });
    once('chatTo', v.players.map((p) => [p.id, p.name]), () => {
      const sel = $('chat-to'), cur = sel.value;
      sel.replaceChildren(el('option', { value: '' }, 'An alle'),
        ...v.players.filter((p) => p.id !== v.you).map((p) => el('option', { value: p.id }, 'Privat an ' + p.name)));
      sel.value = cur && [...sel.options].some((o) => o.value === cur) ? cur : '';
    });
    if (chatVisible()) ui.chatSeen = last;
    const unread = v.chat.filter((m) => m.n > ui.chatSeen && m.from !== v.you).length;
    const badge = $('chat-badge');
    badge.textContent = unread;
    badge.classList.toggle('hidden', !unread);
  }

  function playEvents(v) {
    const isP = v.presidentId === v.you;
    v.events.filter((e) => e.seq > ui.lastEvent).forEach((e) => {
      if (e.kind === 'ruf') {
        floatText($('ruf-fill').parentNode, (e.amount > 0 ? '+' : '') + e.amount, e.amount < 0 ? 'neg' : 'pos');
        if (e.amount < 0) { restartAnim($('pres'), 'shake'); if (isP) buzz(200); }
      } else if (e.kind === 'newPresident') {
        restartAnim($('pres'), 'crown-pop');
        ui.banner(e.id === v.you ? '👑 Du bist jetzt Präsident!' : `👑 ${nameOf(v, e.id)} ist neuer Präsident!`);
        if (e.id === v.you || e.old === v.you) buzz([100, 80, 300]);
      } else if (e.kind === 'vacant') {
        ui.banner('Das Amt ist frei! Wer greift zuerst zu?');
        buzz([60, 40, 60]);
      } else if (e.kind === 'plot') {
        if (!isP && v.plot && v.plot.by !== v.you) ui.toast('🗡 Eine Verschwörung! Mitmachen oder warnen?');
        if (isP) ui.toast('🗡 Eine Verschwörung gegen dich!', true);
        buzz([80, 60, 80]);
      } else if (e.kind === 'call') {
        if (!isP) { ui.toast(v.call && v.call.type === 'mission' ? '🕵 Der Präsident ruft zur Mission!' : '🎤 Der Präsident will eine Rede halten!'); buzz(80); }
      } else if (e.kind === 'plotFailed' && e.ids.includes(v.you)) {
        ui.toast('🔦 Aufgeflogen! Du sitzt im Verhör.', true);
        buzz(200);
      } else if (e.kind === 'verhoer' && e.id === v.you) {
        ui.toast('🔦 Der Präsident lässt dich verhören!', true);
        buzz(200);
      } else if (e.kind === 'redeGeladen' && isP) {
        ui.banner('🎤 Deine Rede ist geladen!');
      }
    });
    if (v.events.length) ui.lastEvent = Math.max(ui.lastEvent, v.events[v.events.length - 1].seq);
  }

  ui.showTab = function (tab) {
    ui.tab = tab;
    ['spiel', 'lage', 'chat'].forEach((t) => $('tab-' + t).classList.toggle('hidden', t !== tab));
    document.querySelectorAll('.tabs button[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
    if (wide()) return;
    if (tab === 'chat' && ui.view) { renderChat(ui.view); chatToEnd(); } else window.scrollTo(0, 0);
  };

  // Settings menu (host only): sliders with German name, explanation, unit, instant effect
  ui.drawSettings = function (cfg, onChange) {
    const list = $('settings-list');
    let group = null;
    const kids = [];
    SA.SETTINGS.forEach((s) => {
      if (s.group !== group) { group = s.group; kids.push(el('h3', null, group)); }
      const val = el('span', { class: 'val' });
      const show = () => { val.textContent = s.type === 'bool' ? (cfg[s.key] ? 'an' : 'aus') : `${cfg[s.key]} ${s.unit}`; };
      let input;
      if (s.type === 'bool') {
        input = el('input', { type: 'checkbox' });
        input.checked = !!cfg[s.key];
        input.addEventListener('change', () => { cfg[s.key] = input.checked; show(); onChange(); });
      } else {
        input = el('input', { type: 'range', min: s.min, max: s.max, step: s.step });
        input.value = cfg[s.key];
        input.addEventListener('input', () => { cfg[s.key] = Number(input.value); show(); onChange(); });
      }
      show();
      kids.push(el('div', { class: 'set' }, el('div', { class: 'set-top' }, el('span', null, s.name), val), el('p', null, s.info), input));
    });
    list.replaceChildren(...kids);
  };
})(window.SA);
