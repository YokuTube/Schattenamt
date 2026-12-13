// Wiring: start screen, lobby, host loop, guest connection.
(function (SA) {
  const $ = (id) => document.getElementById(id);
  const ui = SA.ui;
  const params = new URLSearchParams(location.search);
  const app = { host: false, code: null };

  // Browsers keep old files for up to 10 minutes. If the server has a newer version, reload under a new address
  // (new address = no old cache), keeping the room code.
  (async function checkUpdate() {
    try {
      const txt = await (await fetch('js/config.js?check=' + Date.now(), { cache: 'no-store' })).text();
      const m = txt.match(/SA\.VERSION = (\d+);/);
      const latest = m ? Number(m[1]) : SA.VERSION;
      if (latest > SA.VERSION && Number(params.get('u') || 0) < latest) {
        params.set('u', latest);
        location.replace(location.pathname + '?' + params.toString());
      }
    } catch (e) { /* offline: just play */ }
  })();

  function show(screen) {
    ['start', 'lobby', 'game'].forEach((s) => $('screen-' + s).classList.toggle('hidden', s !== screen));
  }
  function token() {
    let t = sessionStorage.getItem('sa-token');
    if (!t) { t = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join(''); sessionStorage.setItem('sa-token', t); }
    return t;
  }
  function myName() {
    const n = SA.clean($('in-name').value, 16);
    if (!n) { $('start-msg').textContent = 'Bitte gib zuerst einen Namen ein.'; $('in-name').focus(); return null; }
    localStorage.setItem('sa-name', n);
    return n;
  }
  const roomLink = () => location.origin + location.pathname + '?r=' + app.code;

  // ---- one view arrives (host: computed locally; guest: from the host) ----
  function onView(v, lobby) {
    if (!v.started) {
      show('lobby');
      $('lobby-code').textContent = app.code;
      $('lobby-link').textContent = roomLink();
      $('lobby-host').classList.toggle('hidden', !app.host);
      $('lobby-guest').classList.toggle('hidden', app.host);
      $('lobby-players').replaceChildren(...v.players.map((p) => SA.el('li', { class: (p.id === v.you ? 'me ' : '') + (p.online ? '' : 'off') },
        SA.el('span', { class: 'who' }, p.name + (p.id === v.you ? ' (du)' : '')), SA.el('span', null, p.online ? '' : 'weg'))));
      return;
    }
    if ($('screen-game').classList.contains('hidden')) { show('game'); ui.showTab(ui.tab); }
    ui.render(v);
    if (v.winner && app.host) {
      const mb = $('btn-main');
      mb.disabled = false;
      mb.textContent = `🏆 ${v.players.find((p) => p.id === v.winner).name} gewinnt · Neue Runde`;
      mb.onclick = () => ui.act({ t: 'restart' });
    }
  }

  // ---- host ----
  async function startHost() {
    const name = myName();
    if (!name) return;
    $('btn-host').disabled = true;
    $('start-msg').textContent = 'Raum wird erstellt …';
    const cfg = SA.loadSettings();
    const game = new SA.Game(cfg);
    const seats = {}; // connId -> playerId
    let net;
    const broadcast = () => {
      net.connIds().forEach((cid) => { if (seats[cid]) net.send(cid, { t: 'state', ver: SA.VERSION, view: game.viewFor(seats[cid]) }); });
      onView(game.viewFor('host'));
    };
    try {
      net = await SA.hostRoom({
        onMessage(cid, msg) {
          if (!msg || typeof msg !== 'object') return;
          if (msg.t === 'join') {
            const pid = 'p-' + SA.clean(msg.token, 32).replace(/[^a-z0-9]/gi, '');
            seats[cid] = pid;
            game.addPlayer(pid, msg.name);
            broadcast();
            return;
          }
          if (msg.t === 'cmd' && seats[cid]) {
            let reply;
            try { reply = { t: 'reply', rid: msg.rid, ok: game.apply(seats[cid], msg.cmd) || null }; } catch (e) { reply = { t: 'reply', rid: msg.rid, error: e.message }; }
            net.send(cid, reply);
            broadcast();
          }
        },
        onClose(cid) {
          const pid = seats[cid];
          delete seats[cid];
          if (pid && !Object.values(seats).includes(pid)) { game.setOnline(pid, false); broadcast(); }
        },
      });
    } catch (e) {
      $('btn-host').disabled = false;
      $('start-msg').textContent = 'Raum konnte nicht erstellt werden (' + (e.type || e.message) + '). Internet prüfen und nochmal versuchen.';
      return;
    }
    app.host = true;
    app.code = net.code;
    game.addPlayer('host', name);
    ui.send = async (cmd) => {
      let r;
      if (cmd.t === 'restart') { game.started = false; game.start(); } else r = game.apply('host', cmd);
      broadcast();
      return r;
    };
    $('btn-start').onclick = () => { try { game.start(); broadcast(); } catch (e) { ui.toast(e.message, true); } };
    const openSettings = () => {
      ui.drawSettings(cfg, () => {
        SA.saveSettings(cfg);
        if (game.ruf > cfg.rufMax) game.ruf = cfg.rufMax;
        ui.sigs = {};
        broadcast();
      });
      $('settings').classList.remove('hidden');
    };
    $('btn-settings-lobby').onclick = openSettings;
    $('btn-settings-game').onclick = openSettings;
    $('btn-settings-game').classList.remove('hidden');
    $('btn-settings-reset').onclick = () => { Object.assign(cfg, SA.defaults()); openSettings(); SA.saveSettings(cfg); broadcast(); };
    history.replaceState(null, '', '?r=' + app.code + '&host=1');
    SA.everySecond(() => { game.tick(); broadcast(); });
    broadcast();
  }

  // ---- guest ----
  function startGuest() {
    const name = myName();
    const code = SA.normCode($('in-code').value);
    if (!name) return;
    if (code.length < 4) { $('start-msg').textContent = 'Bitte gib den Raum-Code ein.'; return; }
    app.code = code;
    $('btn-join').disabled = true;
    $('start-msg').textContent = 'Verbinde …';
    const pending = {};
    let rid = 0;
    const net = SA.joinRoom(code, {
      onOpen() { net.send({ t: 'join', name, token: token() }); },
      onMessage(msg) {
        if (!msg || typeof msg !== 'object') return;
        if (msg.t === 'state') {
          if (msg.ver !== SA.VERSION && !app.warned) {
            app.warned = true;
            alert('Du und der Gastgeber habt verschiedene Spielversionen. Bitte beide die Seite neu laden (Strg+F5) und einen neuen Raum erstellen.');
          }
          $('start-msg').textContent = '';
          onView(msg.view);
        }
        if (msg.t === 'reply' && pending[msg.rid]) {
          const p = pending[msg.rid];
          delete pending[msg.rid];
          if (msg.error) p.reject(new Error(msg.error)); else p.resolve(msg.ok);
        }
      },
      onState(text, fatal) {
        if (!$('screen-start').classList.contains('hidden')) {
          $('start-msg').textContent = text;
          if (fatal) { $('btn-join').disabled = false; net.stop(); }
        } else if (text) ui.toast(text, true);
      },
    });
    ui.send = (cmd) => new Promise((resolve, reject) => {
      const id = ++rid;
      if (!net.send({ t: 'cmd', rid: id, cmd })) { reject(new Error('Keine Verbindung zum Gastgeber.')); return; }
      pending[id] = { resolve, reject };
      setTimeout(() => { if (pending[id]) { delete pending[id]; reject(new Error('Keine Antwort vom Gastgeber.')); } }, 6000);
    });
    history.replaceState(null, '', '?r=' + code);
  }

  // ---- buttons ----
  $('in-name').value = localStorage.getItem('sa-name') || '';
  const preCode = SA.normCode(params.get('r'));
  if (preCode) {
    $('in-code').value = preCode;
    if (params.get('host')) $('start-msg').textContent = 'Du warst Gastgeber – nach dem Neuladen ist der alte Raum weg. Erstelle einen neuen.';
  }
  $('btn-host').onclick = startHost;
  $('btn-join').onclick = startGuest;
  $('in-code').addEventListener('keydown', (e) => { if (e.key === 'Enter') startGuest(); });
  $('btn-copy').onclick = async () => {
    try { await navigator.clipboard.writeText(roomLink()); ui.toast('Link kopiert.'); } catch (e) { ui.toast('Kopieren ging nicht – bitte Link markieren.', true); }
  };
  $('btn-share').onclick = async () => {
    if (navigator.share) { try { await navigator.share({ title: 'Schattenamt', text: 'Spiel mit mir Schattenamt:', url: roomLink() }); } catch (e) { /* cancelled */ } } else $('btn-copy').onclick();
  };
  $('btn-settings-close').onclick = () => $('settings').classList.add('hidden');
  document.querySelectorAll('.tabs button[data-tab]').forEach((b) => { b.onclick = () => ui.showTab(b.dataset.tab); });
  const sendChat = () => {
    const input = $('chat-text');
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    ui.act({ t: 'chat', text, to: $('chat-to').value || null });
  };
  $('btn-send').onclick = sendChat;
  $('chat-text').addEventListener('keydown', (e) => { if (e.key === 'Enter') sendChat(); });
})(window.SA);
