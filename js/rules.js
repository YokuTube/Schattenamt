// Game rules. Runs only on the host ("host computes, guests ask"). No DOM, no network here.
// Players send commands (plain JSON) through game.apply(playerId, cmd); the host sends each player
// game.viewFor(playerId), which hides secrets (true intrigue authors, other hands, private chat).
window.SA = window.SA || {};
(function (SA) {
  function rng(seed) { // small seeded random (mulberry32)
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const clean = (s, max) => String(s == null ? '' : s).replace(/[\u0000-\u001F\u007F-\u009F​-‏‪-‮⁠-⁯﻿]/g, '').trim().slice(0, max);

  class Game {
    constructor(cfg, seed) {
      this.cfg = cfg;
      this.rand = rng(seed || Date.now());
      this.players = {}; // id -> player
      this.order = [];
      this.started = false;
      this.t = 0; // game seconds
      this.presidentId = null;
      this.ruf = 0;
      this.intrigues = [];
      this.nextId = 1;
      this.log = []; // public log
      this.chat = [];
      this.events = []; // for animations: {seq, kind, ...}
      this.seq = 0;
      this.winner = null;
    }

    // ---- players ----
    addPlayer(id, name) {
      if (this.players[id]) { this.players[id].online = true; return this.players[id]; }
      let n = clean(name, 16) || 'Agent';
      const taken = () => Object.values(this.players).some((p) => p.name.toLowerCase() === n.toLowerCase());
      for (let i = 2; taken(); i++) n = (clean(name, 13) || 'Agent') + ' ' + i;
      const p = { id, name: n, einfluss: this.cfg.startEinfluss, amt: 0, hand: [], faehrte: false, online: true, lastChat: 0 };
      this.players[id] = p;
      this.order.push(id);
      this.say(`${n} ist dem Spiel beigetreten.`);
      return p;
    }
    setOnline(id, on) { if (this.players[id]) this.players[id].online = on; }
    name(id) { return this.players[id] ? this.players[id].name : 'Unbekannt'; }

    // ---- helpers ----
    say(text) { this.log.push({ t: this.t, text }); if (this.log.length > 60) this.log.shift(); }
    emit(ev) { ev.seq = ++this.seq; this.events.push(ev); if (this.events.length > 40) this.events.shift(); }
    pay(p, cost) {
      if (p.einfluss + 1e-9 < cost) throw new Error(`Zu wenig Punkte (du brauchst ${cost}).`);
      p.einfluss -= cost;
    }
    coverCost(intr) { return this.cfg.vertuschenKosten + this.cfg.vertuschenProHelfer * intr.helpers.length; }
    damage(intr) { return this.cfg.intrigeSchaden + this.cfg.helfenSchaden * intr.helpers.length; }
    findIntrigue(id) {
      const i = this.intrigues.find((x) => x.id === id);
      if (!i) throw new Error('Diese Intrige gibt es nicht mehr.');
      return i;
    }

    start() {
      if (this.started) return;
      if (!this.order.length) throw new Error('Niemand ist im Raum.');
      this.started = true;
      this.t = 0;
      this.winner = null;
      this.intrigues = [];
      this.order.forEach((id) => { const p = this.players[id]; p.einfluss = this.cfg.startEinfluss; p.amt = 0; p.hand = []; p.faehrte = false; });
      this.presidentId = this.order[Math.floor(this.rand() * this.order.length)];
      this.ruf = this.cfg.rufMax;
      this.say(`Die Runde beginnt. ${this.name(this.presidentId)} ist Präsident.`);
      this.emit({ kind: 'newPresident', id: this.presidentId });
    }

    // ---- one second passes ----
    tick() {
      if (!this.started || this.winner) return;
      this.t += 1;
      const c = this.cfg;
      this.order.forEach((id) => {
        const p = this.players[id];
        const isP = id === this.presidentId;
        p.einfluss += c.einkommen + (isP ? c.praesiEinkommen : 0);
        if (isP) p.amt += 1; // seconds in office (ranking)
      });
      // intrigues that strike now, oldest first
      const due = this.intrigues.filter((i) => i.endsAt <= this.t);
      this.intrigues = this.intrigues.filter((i) => i.endsAt > this.t);
      due.forEach((i) => this.strike(i));
    }

    strike(intr) {
      if (intr.target !== this.presidentId) { // president changed meanwhile: intrigue fizzles
        this.say('Eine Intrige läuft ins Leere – ihr Ziel ist nicht mehr Präsident.');
        return;
      }
      const dmg = this.damage(intr);
      this.ruf -= dmg;
      this.emit({ kind: 'ruf', amount: -dmg });
      this.say(`Eine Intrige schlägt zu: −${dmg} Ruf für ${this.name(this.presidentId)}.`);
      this.checkFall(intr.by);
    }

    // Ruf at 0: whoever dealt the last blow becomes president
    checkFall(by) {
      if (this.ruf > 0) return;
      const old = this.presidentId;
      const real = this.players[by] ? by : null;
      this.presidentId = real || old;
      this.ruf = this.cfg.rufMax;
      if (real && real !== old) {
        this.say(`${this.name(old)} ist gestürzt! ${this.name(real)} ist neuer Präsident.`);
        this.emit({ kind: 'newPresident', id: real, old });
      }
    }

    // ---- commands from players ----
    apply(pid, cmd) {
      const p = this.players[pid];
      if (!p) throw new Error('Unbekannter Spieler.');
      const c = this.cfg;
      const isP = pid === this.presidentId;
      const type = cmd && cmd.t;
      if (type === 'chat') return this.chatMsg(p, cmd);
      if (!this.started) throw new Error('Die Runde hat noch nicht begonnen.');
      if (this.winner) throw new Error('Die Runde ist vorbei.');

      if (type === 'leak') {
        if (!c.leakAn) throw new Error('Leaks sind ausgeschaltet.');
        if (isP) throw new Error('Der Präsident leakt nicht gegen sich selbst.');
        this.pay(p, c.leakKosten);
        const dmg = c.leakSchaden;
        this.ruf -= dmg;
        this.emit({ kind: 'ruf', amount: -dmg });
        this.say(`Dokumente geleakt! −${dmg} Ruf für ${this.name(this.presidentId)}.`);
        this.checkFall(pid);
        return;
      }
      if (type === 'intrigue') {
        if (isP) throw new Error('Der Präsident intrigiert nicht gegen sich selbst.');
        this.pay(p, c.intrigeKosten);
        let shown = null; // intrigues are anonymous; a false trail points at someone else
        if (p.faehrte) {
          const others = this.order.filter((id) => id !== pid && id !== this.presidentId);
          shown = others.length ? others[Math.floor(this.rand() * others.length)] : null; // nobody to frame: anonymous
          p.faehrte = false;
        }
        const intr = { id: this.nextId++, by: pid, shownBy: shown, target: this.presidentId, helpers: [], endsAt: this.t + c.intrigeDauer, dauer: c.intrigeDauer };
        this.intrigues.push(intr);
        this.say(shown ? `Spuren deuten auf ${this.name(shown)}: Eine Intrige gegen ${this.name(this.presidentId)} läuft!` : `Eine anonyme Intrige gegen ${this.name(this.presidentId)} läuft!`);
        this.emit({ kind: 'intrigue', id: intr.id });
        return;
      }
      if (type === 'help') {
        if (isP) throw new Error('Der Präsident kann keine Intrige gegen sich unterstützen.');
        const intr = this.findIntrigue(cmd.id);
        if (intr.by === pid) throw new Error('Das ist deine eigene Intrige.');
        if (intr.helpers.includes(pid)) throw new Error('Du unterstützt diese Intrige schon.');
        this.pay(p, c.helfenKosten);
        intr.helpers.push(pid);
        this.say(`Jemand unterstützt eine Intrige gegen ${this.name(this.presidentId)} (jetzt −${this.damage(intr)} Ruf).`);
        this.emit({ kind: 'help', id: intr.id });
        return;
      }
      if (type === 'cover') {
        if (!isP) throw new Error('Nur der Präsident kann vertuschen.');
        const intr = this.findIntrigue(cmd.id);
        this.pay(p, this.coverCost(intr));
        this.intrigues = this.intrigues.filter((x) => x !== intr);
        this.say(`${p.name} vertuscht eine Intrige.`);
        this.emit({ kind: 'cover', id: intr.id });
        return;
      }
      if (type === 'dementi') {
        if (!isP) throw new Error('Nur der Präsident kann dementieren.');
        if (this.ruf >= c.rufMax) throw new Error('Dein Ruf ist schon voll.');
        this.pay(p, c.dementiKosten);
        const heal = Math.min(c.dementiHeilung, c.rufMax - this.ruf);
        this.ruf += heal;
        this.say(`${p.name} gibt ein Dementi ab: +${heal} Ruf.`);
        this.emit({ kind: 'ruf', amount: heal });
        return;
      }
      if (type === 'buy') {
        const card = SA.CARDS[cmd.card];
        if (!c.kartenAn || !card || !c[card.on]) throw new Error('Diese Karte gibt es gerade nicht.');
        if (p.hand.length >= c.handMax) throw new Error(`Du hast schon ${c.handMax} Karten.`);
        this.pay(p, c[card.cost]);
        p.hand.push({ uid: this.nextId++, card: cmd.card });
        return { private: `Du kaufst „${card.name}".` };
      }
      if (type === 'play') {
        if (!c.kartenAn) throw new Error('Karten sind ausgeschaltet.');
        const idx = p.hand.findIndex((h) => h.uid === cmd.uid);
        if (idx < 0) throw new Error('Diese Karte hast du nicht.');
        const res = SA.CARD_EFFECTS[p.hand[idx].card](this, p, cmd);
        p.hand.splice(idx, 1);
        return res;
      }
      throw new Error('Unbekannter Befehl.');
    }

    chatMsg(p, cmd) {
      const text = clean(cmd.text, 200);
      if (!text) return;
      const now = Date.now();
      if (now - p.lastChat < 700) throw new Error('Nicht so schnell.');
      p.lastChat = now;
      const to = cmd.to && this.players[cmd.to] && cmd.to !== p.id ? cmd.to : null;
      this.chat.push({ n: this.nextId++, from: p.id, to, text });
      if (this.chat.length > 200) this.chat.shift();
    }

    // ---- what one player may see ----
    viewFor(pid) {
      const me = this.players[pid];
      return {
        you: pid,
        started: this.started,
        t: this.t,
        cfg: this.cfg,
        presidentId: this.presidentId,
        ruf: this.ruf,
        winner: this.winner,
        players: this.order.map((id) => {
          const p = this.players[id];
          return { id, name: p.name, amt: p.amt, online: p.online }; // influence and cards stay secret
        }),
        me: me ? { einfluss: me.einfluss, hand: me.hand, faehrte: me.faehrte } : null,
        intrigues: this.intrigues.map((i) => ({
          id: i.id, shownBy: i.shownBy, mine: i.by === pid, helpers: i.helpers.length, helped: i.helpers.includes(pid), left: i.endsAt - this.t, dauer: i.dauer,
          damage: this.damage(i), coverCost: this.coverCost(i),
        })),
        log: this.log.slice(-25),
        chat: this.chat.filter((m) => !m.to || m.to === pid || m.from === pid).slice(-80),
        events: this.events.slice(-15),
      };
    }
  }

  // Card behaviour. Each returns an optional {private: text} shown only to the player.
  SA.CARD_EFFECTS = {
    faehrte(g, p) {
      if (p.faehrte) throw new Error('Die Falsche Fährte ist schon gelegt.');
      p.faehrte = true;
      return { private: 'Fährte gelegt: Deine nächste Intrige zeigt auf einen anderen Spieler.' };
    },
    spionage(g, p, cmd) {
      const intr = g.findIntrigue(cmd.id);
      g.intrigues = g.intrigues.filter((x) => x !== intr);
      g.say('Gegenspionage! Eine Intrige ist aufgeflogen.');
      g.emit({ kind: 'cover', id: intr.id });
      return { private: 'Du hast die Intrige auffliegen lassen.' };
    },
    erpressung(g, p, cmd) {
      const v = g.players[cmd.target];
      if (!v || v === p) throw new Error('Wähle einen anderen Spieler.');
      const amount = Math.floor(v.einfluss * g.cfg.erpressungAnteil / 100);
      v.einfluss -= amount;
      p.einfluss += amount;
      let extra = '';
      if (v.id === g.presidentId && g.cfg.erpressungRuf > 0) {
        const dmg = Math.min(g.cfg.erpressungRuf, g.ruf - 1);
        if (dmg > 0) { g.ruf -= dmg; g.emit({ kind: 'ruf', amount: -dmg }); extra = ` Dokumente geleakt: −${dmg} Ruf.`; }
      }
      g.say(`Jemand erpresst ${v.name} und kassiert ${amount} Punkte.${extra}`);
      g.emit({ kind: 'blackmail', target: v.id, amount });
      return { private: `Du erpresst ${v.name}: +${amount} Punkte.` };
    },
  };

  SA.Game = Game;
  SA.clean = clean;
})(window.SA);
