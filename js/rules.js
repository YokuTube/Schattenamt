// Game rules. Runs only on the host ("host computes, guests ask"). No DOM, no network here.
// Modelled on YoKing (Streamer.bot): one player starts something, everyone else decides to join or not.
// Players send commands (plain JSON) through game.apply(playerId, cmd); the host sends each player game.viewFor(playerId).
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
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const list = (names) => names.length <= 1 ? names.join('') : names.slice(0, -1).join(', ') + ' und ' + names[names.length - 1];
  const minutes = (s) => String(Math.round(s / 6) / 10).replace('.', ',');

  class Game {
    constructor(cfg, seed) {
      this.cfg = cfg;
      this.rand = rng(seed || Date.now());
      this.players = {};
      this.order = [];
      this.started = false;
      this.t = 0; // game seconds
      this.presidentId = null;
      this.ruf = 0;
      this.reignStart = 0;
      this.schutzBis = 0;
      this.plot = null; // running conspiracy (YoKing: !fight, with a join phase)
      this.call = null; // running presidential call: mission (YoKing: !quest) or speech (YoKing: !aufladen/!jc)
      this.redeGeladen = false; // speech charged, president may give it (YoKing: !fire)
      this.missionBereit = 0;
      this.nextId = 1;
      this.log = [];
      this.chat = [];
      this.events = [];
      this.seq = 0;
    }

    // ---- players ----
    addPlayer(id, name) {
      if (this.players[id]) { this.players[id].online = true; return this.players[id]; }
      let n = clean(name, 16) || 'Agent';
      const taken = () => Object.values(this.players).some((p) => p.name.toLowerCase() === n.toLowerCase());
      for (let i = 2; taken(); i++) n = (clean(name, 13) || 'Agent') + ' ' + i;
      const p = { id, name: n, geld: 0, amt: 0, verhoerBis: 0, plotBereit: 0, online: true, lastChat: 0 };
      this.players[id] = p;
      this.order.push(id);
      this.say(`${n} ist dem Spiel beigetreten.`);
      return p;
    }
    setOnline(id, on) { if (this.players[id]) this.players[id].online = on; }
    name(id) { return this.players[id] ? this.players[id].name : 'Unbekannt'; }
    names(ids) { return list(ids.map((id) => this.name(id))); }

    // ---- helpers ----
    say(text) { this.log.push({ t: this.t, text }); if (this.log.length > 80) this.log.shift(); }
    emit(ev) { ev.seq = ++this.seq; this.events.push(ev); if (this.events.length > 40) this.events.shift(); }
    pay(p, cost) {
      if (p.geld + 1e-9 < cost) throw new Error(`Zu wenig Geld (du brauchst ${cost}).`);
      p.geld -= cost;
    }
    jailed(p) { return p.verhoerBis > this.t; }
    free(p) { if (this.jailed(p)) throw new Error(`Du sitzt noch ${p.verhoerBis - this.t} s im Verhör.`); }
    roll(chance) { return this.rand() * 100 < chance; }
    plotChance() {
      const c = this.cfg, pl = this.plot;
      return clamp(c.chanceBasis + c.chanceProMitmacher * (pl.mit.length - 1) - c.chanceProWarner * pl.warn.length, 5, 95);
    }
    missionChance() { return Math.min(90, this.cfg.missionChanceBasis + this.cfg.missionChanceProHelfer * this.call.mit.length); }
    redeZiel() {
      const others = this.order.filter((id) => id !== this.presidentId).length;
      return Math.max(1, Math.ceil(others * this.cfg.redeApplaus / 100));
    }

    crown(id, why) {
      const old = this.presidentId;
      this.presidentId = id;
      this.ruf = this.cfg.rufMax;
      this.reignStart = this.t;
      this.schutzBis = 0;
      this.redeGeladen = false;
      if (this.call) { this.say('Der Aufruf des alten Präsidenten verfällt.'); this.call = null; }
      if (why) this.say(why);
      this.emit({ kind: 'newPresident', id, old });
    }
    vacate(why) {
      this.presidentId = null;
      this.ruf = 0;
      this.redeGeladen = false;
      this.call = null;
      if (this.plot) { this.say('Die Verschwörung löst sich auf – es gibt niemanden mehr zu stürzen.'); this.plot = null; }
      this.say(why);
      this.emit({ kind: 'vacant' });
    }

    start() {
      if (this.started) return;
      if (!this.order.length) throw new Error('Niemand ist im Raum.');
      this.started = true;
      this.t = 0;
      this.order.forEach((id) => { Object.assign(this.players[id], { geld: 0, amt: 0, verhoerBis: 0, plotBereit: 0 }); });
      const first = this.order[Math.floor(this.rand() * this.order.length)];
      this.crown(first, `Die Runde beginnt. ${this.name(first)} ist Präsident.`);
    }

    // ---- one second passes ----
    tick() {
      if (!this.started) return;
      this.t += 1;
      const c = this.cfg;
      const P = this.players[this.presidentId];
      if (P) {
        P.amt += 1;
        P.geld += c.staatsgeld / 60;
        if (c.maxAmtszeit > 0 && this.t - this.reignStart >= c.maxAmtszeit * 60) {
          this.vacate(`Ein ausländischer Geheimdienst hat ${P.name} nach ${c.maxAmtszeit} Minuten im Amt beseitigt! Das Amt ist frei – wer greift zuerst zu?`);
        }
      }
      this.order.forEach((id) => {
        const p = this.players[id];
        if (p.verhoerBis === this.t) this.say(`${p.name} kommt aus dem Verhör frei.`);
      });
      if (this.plot && this.plot.endsAt <= this.t) this.resolvePlot();
      if (this.call && this.call.endsAt <= this.t) this.resolveCall();
    }

    resolvePlot() {
      const pl = this.plot, c = this.cfg;
      const chance = this.plotChance();
      this.plot = null;
      if (pl.target !== this.presidentId) { this.say('Die Verschwörung läuft ins Leere – ihr Ziel ist nicht mehr Präsident.'); return; }
      const who = this.name(pl.by) + (pl.mit.length > 1 ? ` (mit ${this.names(pl.mit.slice(1))})` : '');
      const warned = pl.warn.length ? ` Gewarnt hatte: ${this.names(pl.warn)}.` : '';
      if (this.roll(chance)) {
        let dmg = 0;
        const hi = Math.max(c.schadenMax, c.schadenMin);
        pl.mit.forEach(() => { dmg += c.schadenMin + Math.floor(this.rand() * (hi - c.schadenMin + 1)); });
        const schutz = this.schutzBis > this.t;
        if (schutz) dmg = Math.ceil(dmg / 2);
        const schutzTxt = schutz ? ' (der Personenschutz fing die Hälfte ab)' : '';
        this.ruf -= dmg;
        this.emit({ kind: 'ruf', amount: -dmg });
        const pres = this.name(this.presidentId);
        if (this.ruf <= 0) {
          this.crown(pl.by, `Die Verschwörung von ${who} gelingt (${chance} %): −${dmg} Ruf${schutzTxt}. ${pres} ist gestürzt! ${this.name(pl.by)} ist neuer Präsident.${warned}`);
        } else {
          this.say(`Die Verschwörung von ${who} gelingt (${chance} %): −${dmg} Ruf für ${pres}${schutzTxt}. Noch ${this.ruf} Ruf.${warned}`);
        }
      } else {
        pl.mit.forEach((id) => { this.players[id].verhoerBis = this.t + c.verhoerDauer; });
        pl.warn.forEach((id) => { this.players[id].geld += c.warnBelohnung; });
        this.say(`Die Verschwörung von ${who} fliegt auf (${chance} %)! ${pl.mit.length > 1 ? 'Alle Verschwörer landen' : `${this.name(pl.by)} landet`} ${minutes(c.verhoerDauer)} Min. im Verhör.`
          + (pl.warn.length ? ` ${this.names(pl.warn)} ${pl.warn.length > 1 ? 'bekommen' : 'bekommt'} je ${c.warnBelohnung} Geld fürs Warnen.` : ''));
        this.emit({ kind: 'plotFailed', ids: pl.mit.slice() });
      }
    }

    resolveCall() {
      const call = this.call, c = this.cfg;
      this.call = null;
      if (call.by !== this.presidentId) return;
      const pres = this.name(call.by);
      if (call.type === 'mission') {
        const chance = Math.min(90, c.missionChanceBasis + c.missionChanceProHelfer * call.mit.length);
        const team = call.mit.length ? `${pres} mit ${this.names(call.mit)}` : `${pres} allein`;
        if (this.roll(chance)) {
          this.players[call.by].geld += c.missionGeldPraesi;
          call.mit.forEach((id) => { this.players[id].geld += c.missionGeldHelfer; });
          this.say(`Mission erfüllt (${chance} %): ${team} – ${call.text}. Beute: Präsident +${c.missionGeldPraesi} Geld${call.mit.length ? `, Helfer je +${c.missionGeldHelfer}` : ''}.`);
          this.emit({ kind: 'missionWon' });
        } else {
          const loss = Math.max(0, Math.min(c.missionRufVerlust, this.ruf - 1));
          this.ruf -= loss;
          if (loss > 0) this.emit({ kind: 'ruf', amount: -loss });
          this.say(`Mission gescheitert (${chance} %): ${team} – ${call.text}. Blamage für den Präsidenten: −${loss} Ruf.`);
        }
      } else if (call.type === 'rede') {
        this.say(`Die Rede von ${pres} verpufft: nur ${call.mit.length} von ${call.ziel} nötigen Applaudierenden.`);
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

      // --- everyone ---
      if (type === 'seize') { // empty office: first come (YoKing: !fight on an empty throne)
        if (this.presidentId) throw new Error('Es gibt schon einen Präsidenten.');
        this.free(p);
        this.crown(pid, `${p.name} greift nach der Macht und ist neuer Präsident!`);
        return;
      }
      if (type === 'plot') {
        if (isP) throw new Error('Der Präsident verschwört sich nicht gegen sich selbst.');
        if (!this.presidentId) throw new Error('Es gibt gerade keinen Präsidenten.');
        if (this.plot) throw new Error('Es läuft schon eine Verschwörung – mach dort mit oder warne.');
        this.free(p);
        if (p.plotBereit > this.t) throw new Error(`Du musst noch ${p.plotBereit - this.t} s warten.`);
        p.plotBereit = this.t + c.verschwCooldown;
        this.plot = { id: this.nextId++, by: pid, target: this.presidentId, mit: [pid], warn: [], endsAt: this.t + c.aufrufDauer, dauer: c.aufrufDauer };
        this.say(`${p.name} ruft zur Verschwörung gegen ${this.name(this.presidentId)} auf! Wer macht mit, wer warnt den Präsidenten?`);
        this.emit({ kind: 'plot' });
        return;
      }
      if (type === 'join' || type === 'warn') {
        const pl = this.plot;
        if (!pl) throw new Error('Es läuft keine Verschwörung.');
        if (isP) throw new Error('Der Präsident weiß ja schon Bescheid.');
        this.free(p);
        if (pl.mit.includes(pid) || pl.warn.includes(pid)) throw new Error('Du hast dich schon entschieden.');
        if (type === 'join') {
          pl.mit.push(pid);
          this.say(`${p.name} schließt sich der Verschwörung an! (${pl.mit.length} Verschwörer, Chance ${this.plotChance()} %)`);
        } else {
          pl.warn.push(pid);
          this.say(`${p.name} warnt ${this.name(this.presidentId)}! (Chance der Verschwörung jetzt ${this.plotChance()} %)`);
        }
        return;
      }
      if (type === 'help' || type === 'clap') {
        const call = this.call;
        if (!call || (type === 'help') !== (call.type === 'mission')) throw new Error('Dieser Aufruf läuft nicht mehr.');
        if (isP) throw new Error('Das ist dein eigener Aufruf.');
        this.free(p);
        if (call.mit.includes(pid)) throw new Error('Du bist schon dabei.');
        call.mit.push(pid);
        if (call.type === 'mission') {
          this.say(`${p.name} schließt sich der Mission an! (${call.mit.length} Helfer, Chance ${this.missionChance()} %)`);
        } else if (call.mit.length >= call.ziel) {
          this.call = null;
          this.redeGeladen = true;
          this.say(`${p.name} applaudiert – die Rede von ${this.name(this.presidentId)} ist geladen! Applaus kam von ${this.names(call.mit)}. Der Präsident kann sie jederzeit halten.`);
          this.emit({ kind: 'redeGeladen' });
        } else {
          this.say(`${p.name} applaudiert dem Präsidenten! (${call.mit.length}/${call.ziel})`);
        }
        return;
      }
      if (type === 'anwalt') {
        if (!this.jailed(p)) throw new Error('Du sitzt nicht im Verhör.');
        this.pay(p, c.anwaltKosten);
        p.verhoerBis = 0;
        this.say(`${p.name} schickt einen teuren Anwalt und ist frei!`);
        return;
      }

      // --- president only ---
      if (!isP) throw new Error('Das darf nur der Präsident.');
      if (type === 'presse') {
        if (!c.presseAn) throw new Error('Ausgeschaltet.');
        if (this.ruf >= c.rufMax) throw new Error('Dein Ruf ist schon voll.');
        this.pay(p, c.presseKosten);
        const heal = Math.min(c.presseRuf, c.rufMax - this.ruf);
        this.ruf += heal;
        this.say(`Präsident ${p.name} gibt eine Pressekonferenz: +${heal} Ruf.`);
        this.emit({ kind: 'ruf', amount: heal });
        return;
      }
      if (type === 'schutz') {
        if (!c.schutzAn) throw new Error('Ausgeschaltet.');
        if (this.schutzBis > this.t) throw new Error('Der Personenschutz steht schon.');
        this.pay(p, c.schutzKosten);
        this.schutzBis = this.t + c.schutzDauer;
        this.say(`Präsident ${p.name} ruft den Personenschutz: ${minutes(c.schutzDauer)} Min. nur halber Schaden.`);
        return;
      }
      if (type === 'verhoer') {
        if (!c.verhoerAn) throw new Error('Ausgeschaltet.');
        const v = this.players[cmd.target];
        if (!v || v === p) throw new Error('Wähle einen anderen Agenten.');
        if (this.jailed(v)) throw new Error(`${v.name} sitzt schon im Verhör.`);
        this.pay(p, c.verhoerKosten);
        v.verhoerBis = this.t + c.verhoerDauer;
        let extra = '';
        if (this.plot) {
          this.plot.mit = this.plot.mit.filter((id) => id !== v.id);
          this.plot.warn = this.plot.warn.filter((id) => id !== v.id);
          if (!this.plot.mit.length) { this.plot = null; extra = ' Die Verschwörung bricht zusammen.'; }
        }
        if (this.call) this.call.mit = this.call.mit.filter((id) => id !== v.id);
        this.say(`Präsident ${p.name} lässt ${v.name} verhören! ${minutes(c.verhoerDauer)} Min. kann ${v.name} nichts tun.${extra}`);
        this.emit({ kind: 'verhoer', id: v.id });
        return;
      }
      if (type === 'mission') {
        if (!c.missionAn) throw new Error('Ausgeschaltet.');
        if (this.call) throw new Error('Es läuft schon ein Aufruf von dir.');
        if (this.missionBereit > this.t) throw new Error(`Die nächste Mission geht in ${this.missionBereit - this.t} s.`);
        this.missionBereit = this.t + c.missionCooldown;
        const text = SA.MISSIONS[Math.floor(this.rand() * SA.MISSIONS.length)];
        this.call = { type: 'mission', id: this.nextId++, by: pid, text, mit: [], endsAt: this.t + c.aufrufDauer, dauer: c.aufrufDauer };
        this.say(`Präsident ${p.name} ruft zur Staatsmission: ${text}! Wer hilft mit? Je mehr Helfer, desto besser die Chance.`);
        this.emit({ kind: 'call' });
        return;
      }
      if (type === 'rede') {
        if (!c.redeAn) throw new Error('Ausgeschaltet.');
        if (this.call) throw new Error('Es läuft schon ein Aufruf von dir.');
        if (this.redeGeladen) throw new Error('Deine Rede ist schon geladen – halte sie.');
        this.pay(p, c.redeKosten);
        this.call = { type: 'rede', id: this.nextId++, by: pid, mit: [], ziel: this.redeZiel(), endsAt: this.t + c.aufrufDauer, dauer: c.aufrufDauer };
        this.say(`Präsident ${p.name} kündigt eine Rede an die Nation an! Ab ${this.call.ziel} Applaudierenden ist sie geladen.`);
        this.emit({ kind: 'call' });
        return;
      }
      if (type === 'redeHalten') {
        if (!this.redeGeladen) throw new Error('Deine Rede ist nicht geladen.');
        this.redeGeladen = false;
        if (this.plot) {
          const pl = this.plot;
          this.plot = null;
          pl.mit.forEach((id) => { this.players[id].verhoerBis = this.t + c.verhoerDauer; });
          this.say(`Präsident ${p.name} hält die Rede an die Nation – die Verschwörung von ${this.names(pl.mit)} bricht zusammen, alle landen im Verhör!`);
          this.emit({ kind: 'plotFailed', ids: pl.mit.slice() });
        } else {
          const heal = Math.min(c.redeRuf, c.rufMax - this.ruf);
          this.ruf += heal;
          this.say(`Präsident ${p.name} hält eine mitreißende Rede an die Nation: +${heal} Ruf.`);
          if (heal > 0) this.emit({ kind: 'ruf', amount: heal });
        }
        return;
      }
      if (type === 'ruecktritt') {
        this.vacate(`Präsident ${p.name} tritt zurück! Das Amt ist frei – wer greift zuerst zu?`);
        return;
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

    // ---- what one player may see (public like YoKing, except private chat, own money and own cooldown) ----
    viewFor(pid) {
      const me = this.players[pid];
      const P = this.players[this.presidentId];
      return {
        you: pid,
        started: this.started,
        t: this.t,
        cfg: this.cfg,
        presidentId: this.presidentId,
        ruf: this.ruf,
        presiGeld: P ? Math.floor(P.geld) : 0,
        amtSeit: P ? this.t - this.reignStart : 0,
        schutzLeft: Math.max(0, this.schutzBis - this.t),
        redeGeladen: this.redeGeladen,
        missionIn: Math.max(0, this.missionBereit - this.t),
        players: this.order.map((id) => {
          const p = this.players[id];
          return { id, name: p.name, amt: p.amt, online: p.online, verhoer: Math.max(0, p.verhoerBis - this.t) };
        }),
        me: me ? { geld: Math.floor(me.geld), verhoer: Math.max(0, me.verhoerBis - this.t), plotIn: Math.max(0, me.plotBereit - this.t) } : null,
        plot: this.plot ? { id: this.plot.id, by: this.plot.by, mit: this.plot.mit.slice(), warn: this.plot.warn.slice(), left: this.plot.endsAt - this.t, dauer: this.plot.dauer, chance: this.plotChance() } : null,
        call: this.call ? { id: this.call.id, type: this.call.type, text: this.call.text || '', mit: this.call.mit.slice(), ziel: this.call.ziel || 0,
          left: this.call.endsAt - this.t, dauer: this.call.dauer, chance: this.call.type === 'mission' ? this.missionChance() : 0 } : null,
        log: this.log.slice(-30),
        chat: this.chat.filter((m) => !m.to || m.to === pid || m.from === pid).slice(-80),
        events: this.events.slice(-15),
      };
    }
  }

  SA.Game = Game;
  SA.clean = clean;
})(window.SA);
