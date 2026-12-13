// Network via PeerJS (WebRTC, free public broker 0.peerjs.com, no login, no own server).
// The host's browser runs the game; guests connect to the host's peer id and only send commands.
window.SA = window.SA || {};
(function (SA) {
  const PREFIX = 'schattenamt-v1-';
  const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  SA.newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => ALPHA[b % ALPHA.length]).join('');
  SA.normCode = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  const peerOpts = { debug: 1 };

  // Host: open a room; calls handlers.onMessage(connId, msg), onClose(connId)
  SA.hostRoom = function (handlers) {
    return new Promise((resolve, reject) => {
      let tries = 0;
      const attempt = () => {
        const code = SA.newCode();
        const peer = new Peer(PREFIX + code, peerOpts);
        const conns = {};
        peer.on('open', () => resolve({
          code,
          send(connId, msg) { const c = conns[connId]; if (c && c.open) c.send(msg); },
          connIds: () => Object.keys(conns),
        }));
        peer.on('connection', (conn) => {
          conn.on('open', () => { conns[conn.connectionId] = conn; });
          conn.on('data', (msg) => handlers.onMessage(conn.connectionId, msg));
          const gone = () => { if (conns[conn.connectionId]) { delete conns[conn.connectionId]; handlers.onClose(conn.connectionId); } };
          conn.on('close', gone);
          conn.on('error', gone);
        });
        peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) { /* ignore */ } });
        peer.on('error', (err) => {
          if (err.type === 'unavailable-id' && tries++ < 5) { peer.destroy(); attempt(); return; }
          if (!peer.open) reject(err); else console.warn('Peer-Fehler', err);
        });
      };
      attempt();
    });
  };

  // Guest: connect to a room; reconnects by itself. handlers: onOpen(), onMessage(msg), onState(text)
  SA.joinRoom = function (code, handlers) {
    let peer = null, conn = null, stopped = false, everOpen = false;
    const connect = () => {
      if (stopped) return;
      if (!peer || peer.destroyed) {
        peer = new Peer(peerOpts);
        peer.on('open', () => openConn());
        peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) { /* ignore */ } });
        peer.on('error', (err) => {
          if (err.type === 'peer-unavailable') handlers.onState(everOpen ? 'Gastgeber nicht erreichbar – versuche es weiter …' : 'Diesen Raum gibt es nicht (oder der Gastgeber ist weg).', !everOpen);
          else handlers.onState('Verbindungsproblem – versuche es weiter …');
          setTimeout(retry, 3000);
        });
      } else if (peer.open) openConn();
    };
    const openConn = () => {
      conn = peer.connect(PREFIX + code, { reliable: true });
      conn.on('open', () => { everOpen = true; handlers.onState(''); handlers.onOpen(); });
      conn.on('data', (msg) => handlers.onMessage(msg));
      conn.on('close', () => { handlers.onState('Verbindung verloren – verbinde neu …'); setTimeout(retry, 2000); });
    };
    let retrying = false;
    const retry = () => {
      if (stopped || retrying || (conn && conn.open)) return;
      retrying = true;
      setTimeout(() => { retrying = false; connect(); }, 100);
    };
    connect();
    // phones drop connections when the screen locks: check again when the page is visible
    document.addEventListener('visibilitychange', () => { if (!document.hidden) retry(); });
    return {
      send(msg) { if (conn && conn.open) { conn.send(msg); return true; } return false; },
      stop() { stopped = true; if (peer) peer.destroy(); },
    };
  };

  // Timer that keeps running in a background tab (workers are throttled less than the page)
  SA.everySecond = function (fn) {
    try {
      const src = 'setInterval(function(){postMessage(0)},1000)';
      const w = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
      w.onmessage = fn;
      return;
    } catch (e) { /* fall back below */ }
    setInterval(fn, 1000);
  };
})(window.SA);
