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
    kids.flat().forEach((k) => { if (k != null) e.append(k instanceof Node ? k : document.createTextNode(String(k))); });
    return e;
  }
  SA.el = el;
  SA.mmss = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');

  const wide = () => window.matchMedia('(min-width: 900px)').matches; // PC: all columns visible
  const chatVisible = () => wide() || ui.tab === 'chat';
  function chatToEnd() { const c = $('chat'); if (wide()) c.scrollTop = c.scrollHeight; else window.scrollTo(0, document.body.scrollHeight); }
  const ui = SA.ui = {
    view: null, send: null, sigs: {}, intrEls: {}, lastEvent: 0, chatSeen: 0, tab: 'spiel', choose: null, prevNums: {},
  };

  ui.toast = function (text, err) {
    const t = $('toast');
    t.textContent = text;
    t.className = 'toast' + (err ? ' err' : '');
    clearTimeout(ui.toastT);
    ui.toastT = setTimeout(() => t.classList.add('hidden'), 2600);
  };
  ui.banner = function (text) {
    const b = $('banner');
    b.textContent = text;
    b.classList.remove('hidden');
    b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
    clearTimeout(ui.bannerT);
    ui.bannerT = setTimeout(() => b.classList.add('hidden'), 2600);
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

  // run a command and show errors / private replies
  async function act(cmd) {
    try {
      const r = await ui.send(cmd);
      if (r && r.private) ui.toast(r.private);
    } catch (e) { ui.toast(e.message || String(e), true); }
  }
  ui.act = act;

  const nameOf = (v, id) => { const p = v.players.find((x) => x.id === id); return p ? p.name : 'Unbekannt'; };

  // only rebuild a part when its data really changed (so buttons are not replaced under the finger)
  function once(key, data, build) {
    const sig = JSON.stringify(data);
    if (ui.sigs[key] === sig) return;
    ui.sigs[key] = sig;
    build();
  }

  ui.render = function (v) {
    const first = !ui.view;
    ui.view = v;
    const me = v.me, c = v.cfg;
    const isP = v.presidentId === v.you;

    // president
    $('pres-name').textContent = v.presidentId ? nameOf(v, v.presidentId) : '–';
    $('pres-you').classList.toggle('hidden', !isP);
    $('pres').classList.toggle('mine', isP);
    $('ruf-fill').style.width = Math.max(0, Math.min(100, (v.ruf / c.rufMax) * 100)) + '%';
    $('ruf-text').textContent = `Ruf ${Math.max(0, Math.round(v.ruf))} / ${c.rufMax}`;

    // numbers
    const meP = v.players.find((p) => p.id === v.you) || { amt: 0 };
    const nums = { einfluss: Math.floor(me.einfluss), punkte: SA.mmss(meP.amt), karten: me.hand.length };
    for (const k in nums) {
      const node = $('st-' + k);
      if (node.textContent !== String(nums[k])) {
        if (k === 'einfluss' && ui.prevNums[k] != null && nums[k] > ui.prevNums[k] + 2) restartAnim(node, 'bump');
        node.textContent = nums[k];
      }
      ui.prevNums[k] = nums[k];
    }

    // main button
    const mb = $('btn-main');
    if (v.winner) {
      mb.textContent = `🏆 ${nameOf(v, v.winner)} hat gewonnen`;
      mb.disabled = true;
    } else if (isP) {
      mb.textContent = `Dementi: +${c.dementiHeilung} Ruf · ${c.dementiKosten} Punkte`;
      mb.disabled = me.einfluss < c.dementiKosten || v.ruf >= c.rufMax;
      mb.onclick = () => act({ t: 'dementi' });
    } else {
      mb.textContent = `Intrige starten · ${c.intrigeKosten} Punkte`;
      mb.disabled = me.einfluss < c.intrigeKosten;
      mb.onclick = () => act({ t: 'intrigue' });
    }
    const lb = $('btn-leak');
    lb.classList.toggle('hidden', isP || !c.leakAn || !!v.winner);
    lb.textContent = `Dokumente leaken: sofort −${c.leakSchaden} Ruf · ${c.leakKosten} Punkte`;
    lb.disabled = me.einfluss < c.leakKosten;
    lb.onclick = () => act({ t: 'leak' });
    $('faehrte-hint').classList.toggle('hidden', !me.faehrte || isP);

    renderIntrigues(v, isP);
    renderRanking(v);
    renderLog(v);
    renderCards(v, isP);
    renderChat(v);
    if (!first) playEvents(v); else ui.lastEvent = v.events.length ? v.events[v.events.length - 1].seq : 0;
  };

  function renderIntrigues(v, isP) {
    const box = $('intrigues');
    const ids = new Set(v.intrigues.map((i) => i.id));
    for (const id in ui.intrEls) {
      if (!ids.has(Number(id))) {
        const node = ui.intrEls[id];
        delete ui.intrEls[id];
        node.classList.add('leave');
        setTimeout(() => node.remove(), 400);
      }
    }
    const spy = v.me.hand.find((h) => h.card === 'spionage');
    v.intrigues.forEach((i) => {
      let node = ui.intrEls[i.id];
      if (!node) {
        node = ui.intrEls[i.id] = el('div', { class: 'intr enter' });
        box.prepend(node);
        if (isP) buzz([80, 60, 80]);
      }
      const canHelp = !isP && !i.mine && !i.helped;
      const data = [i.shownBy, i.mine, i.helpers, i.helped, i.damage, i.coverCost, isP, canHelp, !!spy,
        v.me.einfluss >= v.cfg.helfenKosten, v.me.einfluss >= i.coverCost];
      const sig = JSON.stringify(data);
      if (node.dataset.sig !== sig) {
        node.dataset.sig = sig;
        node.classList.toggle('mine', i.mine);
        const buttons = [];
        if (canHelp) buttons.push(el('button', { class: 'btn small', disabled: v.me.einfluss < v.cfg.helfenKosten, onclick: () => act({ t: 'help', id: i.id }) }, `Unterstützen (+${v.cfg.helfenSchaden}) · ${v.cfg.helfenKosten}`));
        if (isP) buttons.push(el('button', { class: 'btn small gold', disabled: v.me.einfluss < i.coverCost, onclick: () => act({ t: 'cover', id: i.id }) }, `Vertuschen · ${i.coverCost}`));
        if (spy && v.cfg.kartenAn) buttons.push(el('button', { class: 'btn small', onclick: () => act({ t: 'play', uid: spy.uid, id: i.id }) }, 'Gegenspionage'));
        node.replaceChildren(
          el('div', { class: 'intr-head' },
            el('span', null, i.mine ? 'Deine Intrige' + (i.shownBy ? ` (Spur zu ${nameOf(v, i.shownBy)})` : '') : i.shownBy ? `Intrige – Spur zu ${nameOf(v, i.shownBy)}` : 'Anonyme Intrige'),
            el('span', { class: 'intr-dmg' }, `−${i.damage} Ruf`)),
          el('div', { class: 'timer' }, el('div')),
          el('div', { class: 'intr-helpers' }, el('span', { class: 'left' }), i.helpers ? ` · ${i.helpers} Unterstützer` + (i.helped ? ' (auch du)' : '') : ''),
          ...(buttons.length ? [el('div', { class: 'row' }, buttons)] : []),
        );
      }
      node.querySelector('.timer > div').style.width = Math.max(0, ((i.left - 1) / i.dauer) * 100) + '%';
      node.querySelector('.left').textContent = `schlägt zu in ${i.left} s`;
    });
    $('no-intrigues').classList.toggle('hidden', v.intrigues.length > 0);
  }

  function renderRanking(v) {
    const list = v.players.slice().sort((a, b) => b.amt - a.amt);
    $('ranking').replaceChildren(...list.map((p) => el('li', { class: (p.id === v.you ? 'me ' : '') + (p.online ? '' : 'off') },
      el('span', { class: 'who' }, (p.id === v.presidentId ? '👑 ' : '') + p.name + (p.online ? '' : ' (weg)')),
      el('span', null, `${SA.mmss(p.amt)} Amtszeit`))));
  }

  function renderLog(v) {
    once('log', v.log.length ? [v.log.length, v.log[v.log.length - 1]] : [], () => {
      $('log').replaceChildren(...v.log.slice().reverse().slice(0, 12).map((l) => el('li', null, l.text)));
    });
  }

  function renderCards(v, isP) {
    const c = v.cfg, me = v.me;
    const ein = Math.floor(me.einfluss);
    once('hand', [me.hand, c.kartenAn, isP, v.intrigues.length], () => {
      $('hand').replaceChildren(...me.hand.map((h) => {
        const card = SA.CARDS[h.card];
        let btn;
        if (card.target === 'intrigue') btn = el('button', { class: 'btn small', disabled: !v.intrigues.length || !c.kartenAn, onclick: () => { ui.choose = { uid: h.uid, kind: 'intrigue' }; drawChoose(); } }, v.intrigues.length ? 'Einsetzen …' : 'Keine Intrige läuft');
        else if (card.target === 'player') btn = el('button', { class: 'btn small', disabled: !c.kartenAn, onclick: () => { ui.choose = { uid: h.uid, kind: 'player' }; drawChoose(); } }, 'Opfer wählen …');
        else btn = el('button', { class: 'btn small', disabled: !c.kartenAn || isP || me.faehrte, onclick: () => act({ t: 'play', uid: h.uid }) }, me.faehrte ? 'Schon gelegt' : 'Einsetzen');
        return el('div', { class: 'kcard' }, el('b', null, card.name), el('p', null, card.text), btn);
      }));
      $('hand-empty').classList.toggle('hidden', me.hand.length > 0);
      if (ui.choose && !me.hand.some((h) => h.uid === ui.choose.uid)) ui.choose = null;
      drawChoose();
    });
    once('shop', [c, ein >= 0 ? Object.keys(SA.CARDS).map((k) => ein >= c[SA.CARDS[k].cost]) : 0, me.hand.length], () => {
      const shop = Object.keys(SA.CARDS).filter((k) => c.kartenAn && c[SA.CARDS[k].on]);
      $('shop').replaceChildren(...(shop.length ? shop.map((k) => {
        const card = SA.CARDS[k], price = c[card.cost];
        return el('div', { class: 'kcard' }, el('b', null, card.name), el('p', null, card.text),
          el('button', { class: 'btn small gold', disabled: ein < price || me.hand.length >= c.handMax, onclick: () => act({ t: 'buy', card: k }) }, `Kaufen · ${price} Punkte`));
      }) : [el('p', { class: 'hint' }, 'Der Laden ist geschlossen (Karten ausgeschaltet).')]));
    });
  }

  function drawChoose() {
    const box = $('choose'), v = ui.view;
    if (!ui.choose || !v) { box.classList.add('hidden'); return; }
    const ch = ui.choose;
    const done = (cmd) => { ui.choose = null; drawChoose(); act(cmd); };
    let opts;
    if (ch.kind === 'player') {
      opts = v.players.filter((p) => p.id !== v.you).map((p) => el('button', { class: 'btn small', onclick: () => done({ t: 'play', uid: ch.uid, target: p.id }) }, `${p.id === v.presidentId ? '👑 ' : ''}${p.name}`));
    } else {
      opts = v.intrigues.map((i) => el('button', { class: 'btn small', onclick: () => done({ t: 'play', uid: ch.uid, id: i.id }) }, `${i.mine ? 'Deine Intrige' : i.shownBy ? 'Intrige mit Spur zu ' + nameOf(v, i.shownBy) : 'Anonyme Intrige'} (−${i.damage} Ruf, noch ${i.left} s)`));
    }
    box.replaceChildren(el('b', null, ch.kind === 'player' ? 'Wen willst du erpressen?' : 'Welche Intrige soll auffliegen?'), ...opts,
      el('button', { class: 'btn small', onclick: () => { ui.choose = null; drawChoose(); } }, 'Abbrechen'));
    box.classList.remove('hidden');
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
    v.events.filter((e) => e.seq > ui.lastEvent).forEach((e) => {
      if (e.kind === 'ruf') {
        floatText($('ruf-fill').parentNode, (e.amount > 0 ? '+' : '') + e.amount, e.amount < 0 ? 'neg' : 'pos');
        if (e.amount < 0) { restartAnim($('pres'), 'shake'); if (v.presidentId === v.you) buzz(200); }
      } else if (e.kind === 'newPresident') {
        restartAnim($('pres'), 'crown-pop');
        ui.banner(e.id === v.you ? '👑 Du bist jetzt Präsident!' : `👑 ${nameOf(v, e.id)} ist neuer Präsident!`);
        if (e.id === v.you || e.old === v.you) buzz([100, 80, 300]);
      } else if (e.kind === 'blackmail' && e.target === v.you) {
        ui.toast(`Jemand hat dich erpresst: −${e.amount} Punkte!`, true);
        buzz(150);
      } else if (e.kind === 'winner') {
        ui.banner(e.id === v.you ? '🏆 Du hast gewonnen!' : `🏆 ${nameOf(v, e.id)} gewinnt!`);
      }
    });
    if (v.events.length) ui.lastEvent = Math.max(ui.lastEvent, v.events[v.events.length - 1].seq);
  }

  ui.showTab = function (tab) {
    ui.tab = tab;
    ['spiel', 'karten', 'chat'].forEach((t) => $('tab-' + t).classList.toggle('hidden', t !== tab));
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
