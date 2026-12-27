/* Game rules and AI. Runs on a fixed step with no drawing and no sound: it
   pushes events, and whoever is presenting the game reads them. */
(function (root) {
  const SW = root.SW, { clamp, angDiff, turn } = SW;
  const R = 0.24;
  const DIFF = {
    recruit: { react: 1.5, spread: 1.4, dmg: 0.7, morale: 0.8, name: 'Recruit' },
    standard: { react: 1, spread: 1, dmg: 1, morale: 1, name: 'Standard' },
    realistic: { react: 0.78, spread: 0.8, dmg: 1.35, morale: 1.15, name: 'Realistic' },
  };
  SW.DIFFICULTY = DIFF;

  SW.Sim = class {
    constructor(mission, o) {
      this.m = mission;
      this.o = o;
      this.rng = SW.rng(o.seed || 1); this.vrng = SW.rng((o.seed || 1) + 77); this.talkT = 1.5;
      this.world = new SW.World(mission);
      this.diff = DIFF[o.difficulty] || DIFF.standard;
      this.t = 0;
      this.events = [];
      this.ents = [];
      this.nades = [];
      this.items = [];
      this.charges = [];
      this.queue = [];
      this.lights = mission.lights.map((l) => Object.assign({ on: true }, l));
      this.power = true;
      this.evidence = mission.evidence.map((e) => Object.assign({ got: false }, e));
      this.stats = { shots: 0, hits: 0, unlawful: [], civDead: 0, mateDown: 0, reported: 0 };
      this.over = null;
      this.clearT = 0;
      this.nextId = 1;

      this.voice = mission.voice;
      this.traps = [];
      for (const g of mission.traps || []) { const q = this.rng.pick(g); if (q) this.traps.push(Object.assign({ off: false, known: false }, q)); }
      const lo = o.loadout, sp = mission.spawns[o.entry] || Object.values(mission.spawns)[0];
      const G = SW.GEAR;
      const mk = (id) => { const w = SW.buildWeapon(id, SW.modsFor(lo, id, mission)); w.ammoIn = w.mag; w.res = []; if (w.shell) w.shells = w.mag * w.spares; else for (let i = 0; i < w.spares; i++) w.res.push(w.mag); w.modeI = 0; return w; };
      const armor = G.armor.options[lo.armor], helmet = G.helmet.options[lo.helmet];
      const p = (this.player = this.add('player', sp.x, sp.y, sp.a, {
        name: this.voice.me, armor: { soak: armor.soak, hp: armor.plates }, headMul: helmet.head, nvgOk: !!helmet.nvg, moveMul: armor.speed,
        weapons: [mk(lo.primary), mk(lo.secondary)], wi: 0, nades: G.grenade.options[lo.grenade].count, sting: !!G.grenade.options[lo.grenade].sting,
        tool: lo.tool, toolN: G.tool.options[lo.tool].count, droneT: SW.DRONES[lo.drone] || null, bandages: 3, lightOn: false, nvg: false,
        cool: 0, reloadT: 0, swapT: 0, bloom: 0, kick: 0, useT: 0, useMax: 0, useKey: null, toolT: 0, uniform: lo.uniform,
      }));
      this.mates = [];
      const names = this.voice.team;
      const back = { x: -Math.cos(sp.a), y: -Math.sin(sp.a) }, side = { x: -back.y, y: back.x };
      for (let i = 0; i < (o.team || 0); i++) {
        const off = [0.8, -0.8, 0.2][i], b = [0.7, 0.9, 1.6][i];
        const w = SW.buildWeapon(this.voice.guns[i], { optic: 't2', muzzle: this.voice.muzzle || (i === 1 ? 'none' : 'a2'), light: 'm600', ammo: this.voice.muzzle ? 'fmj' : 'jhp', finish: 'black' });
        w.ammoIn = 30;
        this.mates.push(this.add('mate', sp.x + back.x * b + side.x * off, sp.y + back.y * b + side.y * off, sp.a, {
          name: names[i], call: ['Two', 'Three', 'Four'][i], idx: i, armor: { soak: 0.25, hp: 150 }, headMul: 0.7, moveMul: 1, weapon: w,
          order: { k: 'follow' }, react: 0, cool: 0, lightOn: false, uniform: lo.uniform, shoutT: 0,
        }));
      }
      for (const s of mission.suspects) {
        const at = this.rng.pick(s.at);
        this.add('suspect', at.x, at.y, at.a, Object.assign({}, s, {
          key: s.id, id: undefined, at: undefined, gunT: SW.THREAT_GUNS[s.gun], ammo: SW.THREAT_GUNS[s.gun].mag, morale: s.morale * this.diff.morale,
          armor: s.armor ? { soak: 0.4, hp: 70 } : null, headMul: 1.6, moveMul: 1, state: 'idle', sus: 0, armed: true, home: { x: at.x, y: at.y, a: at.a },
          aimT: 0, burst: 0, cool: 0, lastSeen: null, thinkT: this.rng.range(0, 1), fake: this.rng.chance(0.18), stunT: 0,
        }));
      }
      for (const c of mission.civilians) {
        const at = this.rng.pick(c.at);
        this.add('civ', at.x, at.y, at.a, Object.assign({}, c, { key: c.id, id: undefined, at: undefined, state: 'idle', headMul: 1.6, moveMul: 0.9, morale: 0.3, stunT: 0, thinkT: 0 }));
      }
    }
    add(type, x, y, a, o) {
      const e = Object.assign({ type, x, y, a, hp: 100, bleed: 0, vx: 0, vy: 0, walk: 0, speed: 0, legHurt: 0, stunT: 0, flinch: 0 }, o);
      e.id = this.nextId++;
      this.ents.push(e);
      return e;
    }
    ev(t, o) { this.events.push(Object.assign({ t }, o)); }
    after(t, fn) { this.queue.push({ at: this.t + t, fn }); } // delayed action that respects pause
    /* Someone says a line from lines.js. who is 'radio' or the person; clip names the recording. */
    line(who, key, kind, text) {
      const op = who.type === 'player' || who.type === 'mate', l = SW.lineFor(this.m, who === 'radio' ? who : op ? who.name : who.key, key); if (!l) return;
      this.ev('say', { who: who === 'radio' ? this.voice.radio : op ? who.name : null, text: text || l.t, kind: kind || (who === 'radio' ? 'radio' : op ? 'team' : 'heard'), clip: l.id, x: who.x, y: who.y, src: who.id });
    }
    /* People who think they are alone talk, mutter, cough and cry. It is how you place them through a wall. */
    chatter(dt) {
      this.talkT -= dt; if (this.talkT > 0) return;
      this.talkT = this.vrng.range(2.6, 5.4);
      const p = this.player, near = this.ents.filter((e) => this.alive(e) && e.stunT <= 0 && SW.dist(e, p) < 16 && ((e.type === 'suspect' && (e.state === 'idle' || (e.state === 'alert' && !e.hide))) || (e.type === 'civ' && ['idle', 'cower', 'comply'].includes(e.state))));
      if (!near.length) return;
      const e = this.vrng.pick(near), scared = e.type === 'civ' && e.state !== 'idle', set = scared ? ['cry0', 'cry1'] : e.state === 'alert' ? ['heard1'] : ['talk0', 'talk1'];
      e.said = e.said || {}; const k = set.find((q) => !e.said[q] && SW.lineFor(this.m, e.key, q)); // each thing is only said once
      if (k && this.vrng.chance(0.75) && SW.dist(e, p) < 10) { e.said[k] = 1; this.line(e, k); }
      this.ev('voice', { x: e.x, y: e.y, src: e.id, kind: k ? 'line' : scared ? 'sob' : this.vrng.chance(0.3) ? 'cough' : 'breath' });
    }
    alive(e) { return e.state !== 'dead' && e.state !== 'incap' && e.hp > 0; }
    controlled(e) { return !this.alive(e) || e.state === 'cuffed'; }
    weapon() { return this.player.weapons[this.player.wi]; }

    /* ---------- sound that characters can hear ---------- */
    noise(x, y, r, kind, src) {
      this.ev('noise', { x, y, r, kind, src: src ? src.id : 0 });
      for (const e of this.ents) {
        if (e === src || !this.alive(e) || (e.type !== 'suspect' && e.type !== 'civ')) continue;
        if (src && src.type === e.type) { if (kind !== 'shot') continue; }
        const d = Math.hypot(e.x - x, e.y - y), eff = this.world.los(e.x, e.y, x, y) ? r : r * 0.6;
        if (d > eff) continue;
        const loud = 1 - d / eff;
        if (e.type === 'civ') { if (kind === 'shot' || kind === 'bang') { if (e.state === 'idle') { e.state = 'cower'; } } continue; }
        if (e.state !== 'idle' && e.state !== 'alert') continue;
        if (kind === 'step') e.sus += loud * 0.16; else if (kind === 'drone') e.sus += loud * 0.22;
        else if (kind === 'door') e.sus += 0.4 * loud + 0.1;
        else e.sus = Math.max(e.sus, 1);
        if (e.sus > 0.55) this.alert(e, x, y);
      }
    }
    alert(e, x, y) {
      if (e.state === 'idle') {
        e.state = 'alert'; e.thinkT = this.rng.range(0.4, 1.1) * this.diff.react;
        e.plan = e.hide ? 'hold' : e.stay ? (this.rng.chance(0.7) ? 'hold' : 'investigate') : (this.rng.chance(0.55) ? 'investigate' : 'hold');
        if (this.rng.chance(0.4)) this.line(e, 'heard0');
        this.ev('ready', { x: e.x, y: e.y, src: e.id, gun: e.gun });
      }
      e.heard = { x: x + this.rng.range(-0.8, 0.8), y: y + this.rng.range(-0.8, 0.8) };
    }

    /* ---------- main step ---------- */
    step(dt, inp) {
      if (this.over) return;
      this.t += dt; this.view = inp.view || null;
      if (this.queue.length) { const due = this.queue.filter((q) => q.at <= this.t); this.queue = this.queue.filter((q) => q.at > this.t); due.forEach((q) => q.fn()); }
      this.stepDrone(dt, inp); this.stepPlayer(dt, this.flying ? this.still(inp) : inp);
      for (const d of this.world.doors) if (Math.abs(d.open - d.target) > 0.001) d.open += clamp(d.target - d.open, -dt * d.spd, dt * d.spd);
      for (const e of this.ents) {
        if (e.flinch > 0) e.flinch -= dt;
        if (e.stunT > 0) e.stunT -= dt;
        if (e.bleed > 0 && this.alive(e)) {
          e.hp -= e.bleed * dt;
          e.dripT = (e.dripT || 0) - dt;
          if (e.dripT <= 0) { e.dripT = 0.5; this.ev('drip', { x: e.x, y: e.y }); }
          if (e.type !== 'player') e.bleed = Math.max(0, e.bleed - dt * 0.08);
          if (e.hp <= 0) this.kill(e, null, e.a);
        }
        if (!this.alive(e)) continue;
        const ox = e.x, oy = e.y;
        if (e.type === 'mate') this.stepMate(e, dt);
        else if (e.type === 'suspect') this.stepSuspect(e, dt);
        else if (e.type === 'civ') this.stepCiv(e, dt);
        if (e !== this.player) { this.world.collide(e, R); const m = Math.hypot(e.x - ox, e.y - oy); e.speed = m / dt; this.feet(e, m); }
      }
      this.separate();
      this.stepNades(dt); this.chatter(dt);
      if (this.traps.length) this.stepTraps();
      // Is everyone accounted for?
      const open = this.ents.filter((e) => (e.type === 'suspect' || e.type === 'civ') && !this.controlled(e)).length;
      if (!open) { if (!this.secure) { this.secure = true; this.ev('secure'); this.line('radio', 'secure'); } } else this.secure = false;
      if (this.player.hp <= 0) { this.failT = (this.failT || 0) + dt; if (this.failT > 3) this.finish('down'); }
    }
    finish(how) { this.over = how; this.ev('over', { how }); }
    feet(e, m) {
      e.walk += m;
      if (Math.floor(e.walk / 0.72) !== Math.floor((e.walk - m) / 0.72)) {
        const r = e.speed > 2.4 ? 9 : e.speed > 1.2 ? 4.2 : 1.4;
        if (e.type === 'player' || (e.type === 'mate' && e.speed > 2.4)) this.noise(e.x, e.y, r, 'step', e);
        else this.ev('noise', { x: e.x, y: e.y, r, kind: 'step', src: e.id });
      }
    }
    separate() {
      const n = this.ents.length;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const a = this.ents[i], b = this.ents[j];
        if (this.controlled(a) || this.controlled(b)) continue;
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
        if (d >= 0.46 || d < 1e-4) continue;
        const p = (0.46 - d) / 2, ka = a.type === 'player' ? 0.2 : 1, kb = b.type === 'player' ? 0.2 : 1;
        a.x -= (dx / d) * p * ka; a.y -= (dy / d) * p * ka; b.x += (dx / d) * p * kb; b.y += (dy / d) * p * kb;
        this.world.collide(a, R); this.world.collide(b, R);
      }
    }

    /* ---------- player ---------- */
    stepPlayer(dt, i) {
      const p = this.player;
      p.cool -= dt; p.kick *= Math.pow(0.0008, dt); p.bloom = Math.max(0, p.bloom - dt * 1.7);
      if (p.hp <= 0) return;
      const w = this.weapon(), wd = this.world;
      const stun = p.stunT > 0;
      p.ads = i.ads && !i.sprint && p.reloadT <= 0 && p.swapT <= 0;
      const mv = Math.hypot(i.mx, i.my);
      let sp = i.quiet ? 0.95 : i.sprint ? 3.5 : 1.95;
      if (p.ads) sp = Math.min(sp, 1.15);
      if (p.useT > 0 || p.toolT > 0) sp = 0;
      sp *= p.moveMul * (p.legHurt ? 0.7 : 1) * (stun ? 0.5 : 1);
      p.sprinting = i.sprint && mv > 0.1 && sp > 2;
      const tx = mv > 0.01 ? (i.mx / Math.max(1, mv)) * sp : 0, ty = mv > 0.01 ? (i.my / Math.max(1, mv)) * sp : 0;
      const acc = 1 - Math.pow(0.0009, dt);
      p.vx += (tx - p.vx) * acc; p.vy += (ty - p.vy) * acc;
      const ox = p.x, oy = p.y;
      p.x += p.vx * dt; p.y += p.vy * dt; wd.collide(p, R);
      const m = Math.hypot(p.x - ox, p.y - oy); p.speed = m / dt; this.feet(p, m);
      // Heavier, longer guns take longer to bring round.
      const want = Math.atan2(i.ay - p.y, i.ax - p.x), diff = angDiff(p.a, want);
      p.a += diff * (1 - Math.pow(1 - clamp(0.1 + w.ergo / 420, 0.1, 0.4), dt * 60));
      // A long barrel fouls on walls: lower it.
      const cl = wd.cast(p.x, p.y, Math.cos(p.a), Math.sin(p.a), 1.4, 'sight');
      p.blocked = cl < w.len * 0.72 + 0.1;
      p.low = p.blocked || p.sprinting;

      if (p.swapT > 0) p.swapT -= dt;
      if (i.weapon !== undefined && i.weapon !== p.wi && p.weapons[i.weapon]) { p.wi = i.weapon; p.swapT = 0.45 + (100 - this.weapon().ergo) / 160; p.reloadT = 0; this.ev('swap'); return; }
      if (i.mode && w.modes.length > 1) { w.modeI = (w.modeI + 1) % w.modes.length; this.ev('click', { x: p.x, y: p.y }); }
      if (i.light && w.light) { p.lightOn = !p.lightOn; this.ev('click', { x: p.x, y: p.y }); }
      if (i.nvg) { if (p.nvgOk) { p.nvg = !p.nvg; this.ev('nvg', { on: p.nvg }); } else this.ev('hint', { text: 'This helmet has no night vision mount.' }); }
      if (i.shout) this.shout(p);
      if (i.flash) this.throwNade(p, i.ax, i.ay);

      // reload
      if (i.reload && p.reloadT <= 0 && w.ammoIn < w.mag + (w.shell ? 0 : 1) && (w.shell ? w.shells > 0 : w.res.length)) { p.reloadT = w.reload; this.ev('reload', { x: p.x, y: p.y, kind: 'out', gun: w.id, src: p.id }); }
      if (p.reloadT > 0) {
        p.reloadT -= dt * (p.sprinting ? 0.6 : 1);
        if (w.shell && i.firePressed && w.ammoIn > 0) p.reloadT = 0;
        else if (p.reloadT <= 0) {
          if (w.shell) { w.ammoIn++; w.shells--; this.ev('reload', { x: p.x, y: p.y, kind: 'shell', gun: w.id, src: p.id }); if (w.ammoIn < w.mag && w.shells > 0) p.reloadT = w.reload; }
          else {
            const keep = w.ammoIn > 0 ? 1 : 0, old = w.ammoIn - keep;
            w.res.sort((a, b) => b - a); w.ammoIn = w.res.shift() + keep; if (old > 0) w.res.push(old);
            this.ev('reload', { x: p.x, y: p.y, kind: 'in', gun: w.id, src: p.id });
          }
        }
      }
      // fire
      const auto = w.modes[w.modeI] === 'AUTO';
      if ((auto ? i.fire : i.firePressed) && p.cool <= 0 && p.reloadT <= 0 && p.swapT <= 0 && p.useT <= 0) {
        if (p.low) { if (i.firePressed && p.blocked) this.ev('hint', { text: 'Barrel blocked. Step back.' }); }
        else if (w.ammoIn <= 0) { if (i.firePressed) this.ev('dry', { x: p.x, y: p.y }); }
        else {
          w.ammoIn--; p.cool = 60 / w.rpm; this.stats.shots++;
          const spr = (p.ads ? w.ads : w.hip) * (1 + p.speed * 0.32 + p.bloom * 1.5 + (stun ? 2 : 0) + (p.armHurt ? 0.5 : 0));
          this.shoot(p, w, p.a + p.kick * 0.03, spr);
          p.bloom = Math.min(1.6, p.bloom + 0.2 * w.recoil); p.kick += (this.rng() - 0.45) * w.recoil * (p.ads ? 0.9 : 1.6);
          this.ev('recoil', { k: w.recoil });
        }
      }
      if (i.wheel) this.crackDoor(p, i.wheel);
      if (i.kick) this.kickDoor(p);
      this.useTool(p, i, dt);
      this.use(p, i, dt);
      if (i.bandage && p.bleed > 0 && p.bandages > 0) { p.bandT = (p.bandT || 0) + dt; if (p.bandT > 2.6) { p.bleed = 0; p.bandages--; p.bandT = 0; this.ev('hint', { text: 'Bleeding stopped.' }); } } else p.bandT = 0;
      if (i.order) this.order(i.order);
      if (i.finish && this.secure) { this.finT = (this.finT || 0) + dt; if (this.finT > 1) this.finish('done'); } else this.finT = 0;
    }

    /* What F would do right now. */
    target() {
      const p = this.player; let best = null, bs = 1.35;
      const fx = Math.cos(p.a), fy = Math.sin(p.a);
      const tryIt = (x, y, o, reach) => {
        const dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy);
        if (d > (reach || 1.35)) return;
        const s = d - 0.55 * ((dx * fx + dy * fy) / (d || 1));
        if (s < bs) { bs = s; best = Object.assign({ x, y }, o); }
      };
      for (const e of this.ents) {
        if (e === p || e.type === 'mate') continue;
        if (this.alive(e) && ['surrender', 'comply'].includes(e.state)) tryIt(e.x, e.y, { k: 'cuff', e, time: 1.5, label: 'Restrain ' + (e.type === 'civ' ? 'civilian' : this.voice.foe) }, 1.25);
        else if (this.alive(e) && e.type === 'civ' && e.state === 'cower') tryIt(e.x, e.y, { k: 'cuff', e, time: 1.5, label: 'Restrain civilian' }, 1.25);
        else if (!this.alive(e) && !e.reported) tryIt(e.x, e.y, { k: 'report', e, time: 0.9, label: 'Report to ' + this.voice.radio }, 1.25);
      }
      for (const g of this.items) if (!g.got) tryIt(g.x, g.y, { k: 'gun', g, time: 0.4, label: 'Secure ' + g.name }, 1.2);
      for (const v of this.evidence) if (!v.got) tryIt(v.x, v.y, { k: 'ev', v, time: 0.7, label: 'Bag evidence: ' + v.name.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase()) }, 1.45);
      for (const d of this.world.doors) if (!d.broken) {
        if (Math.hypot(d.cx - p.x, d.cy - p.y) < 1.5) {
          const locked = d.locked && d.known;
          tryIt(d.cx, d.cy, d.padlock && locked ? { k: 'pick', d, time: 2.2, label: 'Cut padlock' } : locked ? { k: 'pick', d, time: 4.2, label: 'Pick lock (quiet)' } : { k: 'door', d, time: 0, label: (d.open > 0.5 ? 'Close ' : 'Open ') + d.name }, 1.4);
        }
      }
      for (const s of this.m.switches) tryIt(s.x, s.y, { k: 'switch', s, time: 0, label: 'Toggle ' + s.name }, 1.05);
      const b = this.m.breaker; tryIt(b.x, b.y, { k: 'breaker', time: 0.5, label: this.power ? b.cut || 'Cut power at the breaker' : 'Restore power' }, b.reach || 1.15);
      for (const q of this.traps) if (!q.off) tryIt(q.x, q.y, { k: 'trap', q, time: 2.4, label: 'Cut the wire' }, 1.3);
      if (best && best.k !== 'door' && best.k !== 'pick' && !this.world.los(p.x, p.y, best.x, best.y) && Math.hypot(best.x - p.x, best.y - p.y) > 0.9) return null;
      return best;
    }
    use(p, i, dt) {
      const tg = (this.tg = this.target());
      const key = tg ? tg.k + ((tg.e && tg.e.id) || (tg.d && tg.d.i) || (tg.v && tg.v.id) || (tg.g && tg.g.id) || (tg.q && tg.q.x) || '') : null;
      if (!i.use || !tg) { p.useT = 0; p.useKey = null; return; }
      if (tg.time === 0) { if (i.usePressed) this.doUse(tg, p); return; }
      if (p.useKey !== key) { if (!i.usePressed && p.useKey !== null) return; if (!i.usePressed) return; p.useKey = key; p.useT = 0.0001; p.useMax = tg.time; return; }
      if (p.useT <= 0) return;
      p.useT += dt;
      if (p.useT >= tg.time) { p.useT = 0; p.useKey = 'done'; this.doUse(tg, p); }
    }
    doUse(tg, who) {
      if (tg.k === 'door') this.toggleDoor(tg.d, who);
      else if (tg.k === 'pick') { tg.d.locked = false; tg.d.padlock = false; this.ev('click', { x: tg.x, y: tg.y }); this.ev('hint', { text: 'Unlocked.' }); }
      else if (tg.k === 'cuff') this.cuff(tg.e, who);
      else if (tg.k === 'report') this.report(tg.e, who);
      else if (tg.k === 'gun') { tg.g.got = true; this.ev('pickup'); this.line(who, 'gun'); }
      else if (tg.k === 'ev') { tg.v.got = true; this.ev('pickup'); this.ev('evidence', { v: tg.v }); }
      else if (tg.k === 'switch') { const l = this.lights.find((q) => q.id === tg.s.light); if (l.broken || !this.power) this.ev('hint', { text: l.broken ? 'The bulb is gone.' : 'No power.' }); else { l.on = !l.on; this.ev('lights'); } this.ev('click', { x: tg.x, y: tg.y }); }
      else if (tg.k === 'trap') { tg.q.off = true; this.ev('click', { x: tg.x, y: tg.y }); this.line(who, 'ied'); }
      else if (tg.k === 'breaker') { this.power = !this.power; this.ev('lights'); this.ev('power', { on: this.power }); this.noise(tg.x, tg.y, 6, 'door', who); }
    }
    lit(l) { return l.on && !l.broken && (this.power || l.street || l.own); }
    cuff(e, who) {
      e.state = 'cuffed'; e.reported = true; e.fakeT = 0; this.ev('cuff', { x: e.x, y: e.y });
      this.line(who, e.type === 'suspect' ? 'heldS' : 'heldC');
    }
    report(e, who) {
      e.reported = true; this.stats.reported++;
      this.line(who, { mate: 'downM', suspect: 'downS', civ: 'downC' }[e.type]);
      this.after(1.5, () => this.line('radio', e.state === 'incap' ? 'wounded' : 'dead'));
    }
    clock() {
      const [h, m] = this.m.time.split(':').map(Number), s = h * 3600 + m * 60 + Math.floor(this.t);
      return [s / 3600, (s / 60) % 60, s % 60].map((v) => String(Math.floor(v)).padStart(2, '0')).join(':');
    }

    /* ---------- doors ---------- */
    swingFrom(d, e) { d.swing = (e.x - d.cx) * d.nx + (e.y - d.cy) * d.ny > 0 ? -1 : 1; }
    toggleDoor(d, e) {
      if (d.wedged) { this.ev('hint', { text: 'Wedged shut.' }); return; }
      if (d.locked) { d.known = true; this.ev('rattle', { x: d.cx, y: d.cy }); this.noise(d.cx, d.cy, 3.5, 'door', e); if (e === this.player) this.ev('hint', { text: d.padlock ? 'Padlocked from this side.' : 'Locked. Pick it, kick it, or use your entry tool.' }); return; }
      if (d.target < 0.5) this.swingFrom(d, e);
      d.target = d.target > 0.5 ? 0 : 1; d.spd = 2.6;
      this.noise(d.cx, d.cy, 4.5, 'door', e); this.ev('door', { x: d.cx, y: d.cy, open: d.target });
    }
    crackDoor(p, dir) {
      const d = this.world.doorNear(p.x, p.y, 1.5);
      if (!d || d.broken || d.wedged) return;
      if (d.locked) { this.toggleDoor(d, p); return; }
      if (d.target < 0.05) this.swingFrom(d, p);
      d.target = clamp(Math.round((d.target + dir * 0.25) * 4) / 4, 0, 1); d.spd = 0.9;
      this.noise(d.cx, d.cy, 1.8, 'door', p); this.ev('creak', { x: d.cx, y: d.cy });
    }
    breakDoor(d, e, how) {
      this.swingFrom(d, e); d.broken = true; d.locked = false; d.wedged = false; d.open = d.target = 1;
      this.ev('smash', { x: d.cx, y: d.cy, nx: d.nx * d.swing, ny: d.ny * d.swing, how, h: d.dir === 'h' });
    }
    kickDoor(e, sure) {
      const d = this.world.doorNear(e.x, e.y, 1.5);
      if (!d || d.broken || d.open > 0.6 || (e.kickT || 0) > this.t) return;
      e.kickT = this.t + 0.8;
      if (d.wedged) { d.hp -= 25; }
      else if (!d.locked) { this.swingFrom(d, e); d.target = 1; d.spd = 9; this.ev('kick', { x: d.cx, y: d.cy }); this.noise(d.cx, d.cy, 12, 'kick', e); this.staggerAt(d); return; }
      else d.hp -= sure ? 100 : d.heavy ? 34 : 50;
      this.ev('kick', { x: d.cx, y: d.cy }); this.noise(d.cx, d.cy, 14, 'kick', e);
      if (d.hp <= 0) { this.breakDoor(d, e, 'kick'); this.staggerAt(d); }
    }
    staggerAt(d) { for (const e of this.ents) if ((e.type === 'suspect' || e.type === 'civ') && Math.hypot(e.x - d.cx - d.nx * d.swing * 0.6, e.y - d.cy - d.ny * d.swing * 0.6) < 0.9) e.stunT = Math.max(e.stunT, 1.4); }
    useTool(p, i, dt) {
      p.mirror = null;
      const d = this.world.doorNear(p.x, p.y, 1.5);
      if (p.tool === 'optiwand') {
        if (i.tool && d && !d.broken && d.open < 0.2) {
          p.toolT = 0.1; const s = (p.x - d.cx) * d.nx + (p.y - d.cy) * d.ny > 0 ? -1 : 1;
          p.mirror = { x: d.cx + d.nx * s * 0.3, y: d.cy + d.ny * s * 0.3, a: Math.atan2(d.ny * s, d.nx * s) + clamp(angDiff(Math.atan2(d.ny * s, d.nx * s), p.a), -0.9, 0.9), d };
        } else p.toolT = 0;
        return;
      }
      if (p.toolT > 0) {
        p.toolT -= dt;
        if (p.toolT <= 0 && p.toolD) {
          const q = p.toolD; p.toolD = null;
          if (p.tool === 'ram') { this.ev('kick', { x: q.cx, y: q.cy }); this.noise(q.cx, q.cy, 18, 'kick', p); this.breakDoor(q, p, 'ram'); this.staggerAt(q); }
          if (p.tool === 'c2') { p.toolN--; this.charges.push({ d: q }); this.ev('hint', { text: 'Charge set. Step back, then press Q to blow it.' }); }
          if (p.tool === 'wedge') { p.toolN--; q.wedged = true; q.target = 0; this.ev('hint', { text: 'Door wedged.' }); }
        }
        return;
      }
      if (!i.toolPressed) return;
      if (p.tool === 'c2' && this.charges.length) { const c = this.charges.pop(); this.boom(c.d, p); return; }
      if (!d || d.broken) { this.ev('hint', { text: 'Stand at a door to use this.' }); return; }
      if (p.tool !== 'ram' && p.toolN <= 0) { this.ev('hint', { text: 'None left.' }); return; }
      if (d.open > 0.2 && p.tool !== 'ram') { this.ev('hint', { text: 'Close the door first.' }); return; }
      p.toolD = d; p.toolT = { ram: 0.75, c2: 1.6, wedge: 0.8 }[p.tool];
    }
    boom(d, who) {
      this.breakDoor(d, who, 'c2'); this.ev('boom', { x: d.cx, y: d.cy }); this.noise(d.cx, d.cy, 45, 'bang', who);
      for (const e of this.ents) {
        const dd = Math.hypot(e.x - d.cx, e.y - d.cy); if (dd > 6 || !this.alive(e)) continue;
        if (dd < 1.2) this.damage(e, 60, Math.atan2(e.y - d.cy, e.x - d.cx), who, 'torso', 0.7);
        if (this.alive(e) && this.world.los(e.x, e.y, d.cx, d.cy)) this.stun(e, 5 - dd * 0.4, who);
      }
    }

    /* ---------- grenades ---------- */
    throwNade(p, x, y) {
      if (p.nades <= 0) { this.ev('hint', { text: 'No grenades left.' }); return; }
      if ((p.throwT || 0) > this.t) return;
      p.nades--; p.throwT = this.t + 0.9; this.ev('pin', { x: p.x, y: p.y });
      this.launch(p, x, y, p.sting);
    }
    launch(p, x, y, sting) {
      const d = clamp(Math.hypot(x - p.x, y - p.y), 0.6, 9), a = Math.atan2(y - p.y, x - p.x);
      this.nades.push({ x: p.x + Math.cos(a) * 0.3, y: p.y + Math.sin(a) * 0.3, vx: Math.cos(a) * d * 2.1, vy: Math.sin(a) * d * 2.1, t: 1.55, sting, who: p, spin: 0 });
    }
    stepNades(dt) {
      for (const n of this.nades) {
        n.t -= dt; n.spin += dt * 14 * Math.hypot(n.vx, n.vy);
        for (const ax of ['x', 'y']) {
          const v = 'v' + ax, o = n[ax]; n[ax] += n[v] * dt;
          const c = this.world.cell(n.x, n.y), m = c < 0 ? 1 : this.world.g[c];
          if (c < 0 || (m !== SW.MAT.LOW && this.world.blocksMove(c) && !(m === SW.MAT.DOOR && !this.world.doorBlocks(c, false)))) { n[ax] = o; n[v] *= -0.4; this.ev('tink', { x: n.x, y: n.y }); }
        }
        const f = Math.pow(0.12, dt); n.vx *= f; n.vy *= f;
        if (n.t <= 0) {
          this.ev('flash', { x: n.x, y: n.y, sting: n.sting }); this.noise(n.x, n.y, 40, 'bang', n.who);
          for (const e of this.ents) {
            const d = Math.hypot(e.x - n.x, e.y - n.y); if (!this.alive(e) || d > 7 || !this.world.los(e.x, e.y, n.x, n.y)) continue;
            const facing = Math.abs(angDiff(e.a, Math.atan2(n.y - e.y, n.x - e.x))) < 1.4;
            const k = (1 - d / 9) * (facing ? 1 : 0.55);
            if (n.sting) { if (d < 4) { this.stun(e, 3.6 * k, n.who); if (e.type !== 'mate') e.hp = Math.max(8, e.hp - 10 * k); e.morale = (e.morale || 0) * 0.6; } }
            else this.stun(e, 5.4 * k * (e.type === 'player' && n.who !== e && d > 2.5 ? 0.4 : 1), n.who); // you know your team's bang is coming
          }
        }
      }
      this.nades = this.nades.filter((n) => n.t > 0);
    }
    stun(e, t, who) {
      if (e.type === 'mate') t *= 0.3;
      if (e.type === 'player') { this.ev('stunned', { k: clamp(t / 4, 0, 1) }); t *= 0.8; }
      e.stunT = Math.max(e.stunT, t); e.stunned = this.t + t + 3;
      if (e.type === 'suspect' && ['idle', 'alert', 'combat'].includes(e.state)) { e.state = 'combat'; e.lastSeen = { x: who.x, y: who.y, t: this.t }; e.aimT = 0.6; }
      if (e.type === 'civ' && e.state === 'idle') e.state = 'cower';
    }

    /* ---------- bullets ---------- */
    shoot(e, w, a, spread) {
      const n = w.pellets || 1, mx = e.x + Math.cos(a) * 0.42, my = e.y + Math.sin(a) * 0.42;
      this.ev('shot', { x: mx, y: my, a, src: e.id, by: e.type, gun: w.id || e.gun, flash: w.flash === undefined ? 1 : w.flash, suppressed: !!w.suppressed, big: !!w.pellets || w.dmg > 45, long: w.long || w.family === 'ar' || w.family === 'shotgun' });
      this.noise(e.x, e.y, w.loud, 'shot', e);
      const struck = new Set();
      for (let k = 0; k < n; k++) { const g = (this.rng() + this.rng() + this.rng()) / 1.5 - 1; this.bullet(e, w, a + g * spread, struck); }
      if (e.type === 'player' && struck.size) this.stats.hits++;
    }
    bullet(src, w, a, struck) {
      const dx = Math.cos(a), dy = Math.sin(a), wd = this.world;
      let x = src.x, y = src.y, pow = 1, left = 40, passed = [];
      const own = src.type === 'player' || src.type === 'mate', safe = !own && !this.fair(src) ? this.player : null; if (!own) this.bulletAtDrone(src, a);
      for (let hop = 0; hop < 6 && left > 0 && pow > 0.12; hop++) {
        const d = wd.cast(x, y, dx, dy, left, 'bullet'), h = { cell: wd.hit.cell, mat: wd.hit.mat, nx: wd.hit.nx, ny: wd.hit.ny };
        // anyone in this stretch?
        let best = null, bt = d;
        for (const e of this.ents) {
          if (e === src || e === safe || e.state === 'dead' || passed.includes(e)) continue;
          if (own && e.type === 'mate' && src.type === 'mate') continue;
          if (!own && e.type === 'suspect') continue;
          const down = e.state === 'incap' || e.state === 'cuffed';
          const t = (e.x - x) * dx + (e.y - y) * dy; if (t < 0 || t > bt) continue;
          const off = Math.abs((e.x - x) * dy - (e.y - y) * dx);
          if (off < (down ? 0.12 : 0.23)) { best = e; bt = t; best.off = off; }
        }
        if (!own && !hop) { const p = this.player, t = (p.x - x) * dx + (p.y - y) * dy, off = (p.x - x) * dy - (p.y - y) * dx; if (best !== p && t > 1 && t < d && Math.abs(off) < 1.3) this.ev('whiz', { x: p.x - dy * off, y: p.y + dx * off }); }
        if (best) {
          const hx = x + dx * bt, hy = y + dy * bt;
          this.ev('tracer', { x1: x, y1: y, x2: hx, y2: hy });
          const r = this.rng(), aimed = src.ads ? 0.1 : 0;
          const zone = best.off < 0.1 && r < 0.17 + aimed ? 'head' : best.off > 0.17 || r > 0.84 ? (this.rng.chance(0.5) ? 'arm' : 'leg') : 'torso';
          const falloff = w.pellets ? clamp(1.25 - bt * 0.07, 0.35, 1.1) : 1;
          this.damage(best, w.dmg * pow * falloff * (own ? 1 : this.diff.dmg), a, src, zone, w.armor || 0.5);
          struck.add(best.id); passed.push(best);
          pow *= 0.45; x = hx; y = hy; left -= bt; if (w.pellets) return; continue;
        }
        const hx = x + dx * d, hy = y + dy * d;
        this.ev('tracer', { x1: x, y1: y, x2: hx, y2: hy });
        // lamps can be shot out
        for (const l of this.lights) if (!l.broken && l.prop && Math.abs((l.x - x) * dy - (l.y - y) * dx) < 0.3 && (l.x - x) * dx + (l.y - y) * dy > 0 && (l.x - x) * dx + (l.y - y) * dy < d + 0.5) { l.broken = true; this.ev('lights'); this.ev('glass', { x: l.x, y: l.y }); }
        if (h.cell < 0 || h.mat === SW.MAT.VOID) return;
        this.ev('impact', { x: hx, y: hy, nx: h.nx, ny: h.ny, mat: h.mat });
        left -= d;
        let loss = { 1: 1, 2: 1 - w.pen, 3: 0.35, 4: 0.75, 5: 0.06, 6: 0.3 }[h.mat];
        if (w.pellets && h.mat !== 5) loss = Math.max(loss, 0.65);
        if (h.mat === SW.MAT.GLASS) this.breakGlass(h.cell);
        pow *= 1 - loss; if (pow < 0.12) return;
        // step through the material
        let go = d + 0.02, guard = 0;
        for (; guard < 60; guard++) { const c = wd.cell(x + dx * go, y + dy * go); if (c < 0) return; const m2 = wd.g[c]; if (m2 === 0 || (m2 === 6 && !wd.doorBlocks(c, false)) || m2 === 5) break; if (m2 === SW.MAT.BRICK || m2 === SW.MAT.VOID) return; go += 0.05; }
        x += dx * go; y += dy * go; left -= go - d;
        if (h.mat === SW.MAT.DRYWALL || h.mat === SW.MAT.DOOR) this.ev('impact', { x, y, nx: dx, ny: dy, mat: h.mat, exit: true });
      }
    }
    breakGlass(c) {
      for (const o of this.world.windows) {
        if (o.broken) continue;
        const x = ((c % this.world.w) + 0.5) * SW.CELL, y = (Math.floor(c / this.world.w) + 0.5) * SW.CELL;
        const dx = o.dir === 'h' ? x - o.x : Math.abs(x - o.x) < 0.3 ? y - o.y : -1, near = o.dir === 'h' ? Math.abs(y - o.y) < 0.3 : true;
        if (near && dx >= 0 && dx <= o.len) { o.broken = true; this.ev('glass', { x: o.x + (o.dir === 'h' ? o.len / 2 : 0), y: o.y + (o.dir === 'v' ? o.len / 2 : 0), win: o }); this.noise(x, y, 14, 'kick', null); }
      }
    }
    damage(e, dmg, a, src, zone, armorPen) {
      const threat = e.type === 'suspect' && (e.state === 'combat' || (e.state === 'alert' && e.armed) || (e.fakeT > 0 && e.reach));
      if (zone === 'head') dmg *= e.headMul * 2.2;
      else if (zone !== 'torso') { dmg *= 0.55; if (zone === 'leg') e.legHurt = 1; else e.armHurt = 1; }
      else if (e.armor && e.armor.hp > 0) { e.armor.hp -= dmg; dmg *= Math.min(1, e.armor.soak + (armorPen || 0) * 0.35); this.ev('plate', { x: e.x, y: e.y }); }
      e.hp -= dmg; e.flinch = 0.25;
      if (dmg > 12) e.bleed = Math.min(3.2, e.bleed + (zone === 'torso' ? 0.9 : 0.6));
      e.hurtT = this.t; this.ev('hit', { x: e.x, y: e.y, a, dmg, zone, id: e.id, player: e.type === 'player' });
      const own = src && (src.type === 'player' || src.type === 'mate');
      if (own && (e.type === 'civ' || (e.type === 'suspect' && !threat)) && !e.wronged && this.controlledOrPeaceful(e, src)) {
        e.wronged = true; this.stats.unlawful.push({ name: e.name, by: src.name, type: e.type, state: e.state });
        this.after(0.8, () => this.line('radio', 'warn'));
      }
      if (e.hp <= 0) this.kill(e, src, a, zone);
      else if (e.type === 'suspect') {
        if (['idle', 'alert'].includes(e.state)) { e.state = 'combat'; e.aimT = 0.4; }
        if (src) e.lastSeen = { x: src.x, y: src.y, t: this.t };
        e.morale *= 0.75; if (this.rng.chance(0.7)) this.line(e, 'hurt0');
        if (e.state === 'combat' && this.rng() > e.morale + 0.35) this.surrender(e);
      } else if (e.type === 'civ' && e.state !== 'cuffed') e.state = 'cower';
    }
    /* A stray round into an armed man nobody could see is not an execution; one he was in plain view for is. */
    controlledOrPeaceful(e, src) { return e.type === 'civ' || ['surrender', 'comply', 'cuffed'].includes(e.state) || (e.state === 'idle' && this.world.los(src.x, src.y, e.x, e.y)); }
    kill(e, src, a, zone) {
      const incap = e.type !== 'player' && zone !== 'head' && e.hp > -45 && this.rng.chance(0.35);
      e.hp = Math.min(e.hp, 0); e.bleed = 0; e.fallA = a; e.fallS = this.rng();
      e.state = incap ? 'incap' : 'dead'; e.lightOn = false;
      this.ev('fall', { x: e.x, y: e.y, a, id: e.id, type: e.type });
      if (e.gun === 'vest' && !e.blown && zone !== 'head' && this.rng.chance(0.4)) { this.ev('hint', { text: 'His thumb came off the switch. Move!' }); this.after(0.7, () => this.detonate(e)); }
      if (e.type === 'suspect' && e.armed) this.dropGun(e);
      if (incap && e.type === 'suspect') this.after(1.4, () => e.state === 'incap' && this.line(e, 'hurt0'));
      if (e.type === 'civ') { this.stats.civDead += incap ? 0 : 1; }
      if (e.type === 'mate') { this.stats.mateDown++; const o = this.mates.find((m) => this.alive(m)); this.line(o || 'radio', o ? 'hit' : 'lost', null, o ? `${e.name} is hit! ${e.name} is down!` : undefined); }
      if (e.type === 'player') this.ev('playerdown');
    }
    dropGun(e) {
      if (!e.armed) return; e.armed = false;
      if (e.gun === 'vest') return; // he is still wearing it
      const a = this.rng.range(0, SW.TAU), it = { id: this.nextId++, x: e.x + Math.cos(a) * 0.45, y: e.y + Math.sin(a) * 0.45, a: this.rng.range(0, SW.TAU), gun: e.gun, name: e.gunT.name, got: false };
      this.world.collide(it, 0.1); this.items.push(it); this.ev('clatter', { x: it.x, y: it.y });
    }

    /* ---------- commands and surrender ---------- */
    shout(who, less = 0) {
      if ((who.shoutT || 0) > this.t) return;
      who.shoutT = this.t + 1.3;
      this.line(who.voice || who, 'shout' + Math.floor(this.rng() * 4), 'shout');
      this.noise(who.x, who.y, 13, 'shout', who);
      for (const e of this.ents) {
        if (!this.alive(e) || (e.type !== 'suspect' && e.type !== 'civ')) continue;
        const d = SW.dist(e, who); if (d > 9 || !this.world.los(e.x, e.y, who.x, who.y)) continue;
        if (e.type === 'civ') { if (['idle', 'cower', 'run'].includes(e.state)) e.state = this.rng.chance(e.bolts && e.state !== 'run' ? 0.5 : 0.92) ? 'comply' : 'cower'; continue; }
        if (!['idle', 'alert', 'combat'].includes(e.state)) continue;
        const aimed = Math.abs(angDiff(who.a, Math.atan2(e.y - who.y, e.x - who.x))) < 0.25;
        const guns = [this.player, ...this.mates].filter((m) => this.alive(m) && SW.dist(m, e) < 9 && this.world.los(m.x, m.y, e.x, e.y)).length;
        let p = 0.82 - e.morale * 0.8 + (aimed ? 0.14 : 0) + (guns - 1) * 0.1 + (e.stunT > 0 || (e.stunned || 0) > this.t ? 0.35 : 0) + (e.hp < 60 ? 0.2 : 0);
        if (e.state === 'combat') p -= 0.18; p -= less; // a speaker is easier to ignore than a rifle
        if (this.rng() < p) this.surrender(e);
        else { e.morale *= 0.88; if (e.state !== 'combat') { e.state = 'combat'; e.lastSeen = { x: who.x, y: who.y, t: this.t }; e.aimT = e.react * this.diff.react * this.rng.range(0.9, 1.6); } }
      }
    }
    surrender(e) {
      e.state = 'surrender'; e.path = null; e.compT = 0;
      if (e.fake) { e.fakeT = this.rng.range(3, 6); }
      else this.dropGun(e);
      this.line(e, this.rng.chance(0.5) ? 'give0' : 'give1');
    }

    /* ---------- movement helpers ---------- */
    goTo(e, x, y, o) { e.path = this.world.path(e.x, e.y, x, y, o); e.pi = 0; e.stuckT = 0; return !!e.path; }
    follow(e, dt, sp, face) {
      if (!e.path || e.pi >= e.path.length) { e.path = null; return true; }
      const q = e.path[e.pi], dx = q.x - e.x, dy = q.y - e.y, d = Math.hypot(dx, dy);
      if (d < 0.16) { e.pi++; return false; }
      const dr = this.world.doorNear(q.x, q.y, 0.9);
      if (dr && !dr.broken && dr.open < 0.7 && Math.hypot(dr.cx - e.x, dr.cy - e.y) < 1.1 && this.world.g[this.world.cell(q.x, q.y)] === SW.MAT.DOOR) {
        if (dr.locked || dr.wedged) { e.path = null; return true; }
        if (dr.target < 0.7) this.toggleDoor(dr, e);
        return false;
      }
      sp *= e.moveMul * (e.legHurt ? 0.6 : 1) * (e.stunT > 0 ? 0.3 : 1);
      const st = Math.min(sp * dt, d); e.x += (dx / d) * st; e.y += (dy / d) * st;
      if (face !== undefined) e.a = turn(e.a, face, dt * 7); else e.a = turn(e.a, Math.atan2(dy, dx), dt * 7);
      e.stuckT = (e.stuckT || 0) + (e.speed < 0.15 ? dt : -e.stuckT || 0);
      if (e.stuckT > 0.8) { e.pi++; e.stuckT = 0; }
      return false;
    }
    canSee(e, o, half, range) {
      const dx = o.x - e.x, dy = o.y - e.y, d = Math.hypot(dx, dy);
      if (d > range) return false;
      if (d > 0.9 && Math.abs(angDiff(e.a, Math.atan2(dy, dx))) > half) return false;
      return this.world.los(e.x, e.y, o.x, o.y);
    }
    /* 0..1: how lit a spot is, for suspects trying to see you. */
    lightAt(x, y) {
      let v = 0.12;
      for (const l of this.lights) { if (!this.lit(l)) continue; const d = Math.hypot(l.x - x, l.y - y); if (d >= l.r) continue; this.world.voidOpen = !!l.out; const reach = this.world.los(l.x, l.y, x, y); this.world.voidOpen = false; if (reach) v += l.a * Math.pow(1 - d / l.r, 1.3); }
      return Math.min(1, v);
    }

    /* ---------- fair fights ----------
       Nobody may hurt the player unless the player could be looking at them: on the screen, in plain view,
       close enough to make out, and there for long enough to register. */
    onScreen(e, pad = 0.35) { const p = this.player, v = this.view || { x0: p.x - 10, x1: p.x + 10, y0: p.y - 5.6, y1: p.y + 5.6 }; return e.x > v.x0 + pad && e.x < v.x1 - pad && e.y > v.y0 + pad && e.y < v.y1 - pad; }
    inTheOpen(e) { const p = this.player; return !this.flying && this.onScreen(e) && SW.dist(e, p) < 12.5 && this.world.los(e.x, e.y, p.x, p.y); }
    fair(e) { return (e.shownT || 0) > 0.35 && this.t > (this.player.graceT || 0) && this.inTheOpen(e); }

    /* ---------- suspects ---------- */
    stepSuspect(e, dt) {
      e.cool -= dt; e.thinkT -= dt;
      if (e.state === 'cuffed') return;
      if (this.inTheOpen(e)) { if (!e.shownT) { e.shownT = 0; e.aimT = Math.max(e.aimT, e.react * this.diff.react * 0.8); } e.shownT += dt; } else e.shownT = 0;
      if (e.state === 'surrender') {
        e.compT += dt;
        if (e.fakeT > 0) {
          const watched = [this.player, ...this.mates].some((m) => this.alive(m) && Math.abs(angDiff(m.a, Math.atan2(e.y - m.y, e.x - m.x))) < 0.35 && SW.dist(m, e) < 8 && this.world.los(m.x, m.y, e.x, e.y));
          if (!watched) e.fakeT -= dt; else e.fakeT -= dt * 0.15;
          if (e.fakeT <= 0) { e.fake = false; if (this.rng.chance(0.65)) { e.state = 'combat'; e.reach = true; e.aimT = 0.75; e.morale = 0.8; this.ev('reach', { x: e.x, y: e.y }); const t = this.nearestOp(e); if (t) e.lastSeen = { x: t.x, y: t.y, t: this.t }; } else this.dropGun(e); }
        }
        return;
      }
      if (e.stunT > 0) { e.a += Math.sin(this.t * 9 + e.id) * dt * 1.5; return; }
      // look for operators
      let see = null, sd = 1e9;
      for (const o of this.ents) {
        if ((o.type !== 'player' && o.type !== 'mate') || !this.alive(o)) continue;
        const half = e.state === 'combat' ? 1.9 : 1.05;
        if (!this.canSee(e, o, half, 17)) continue;
        const d = SW.dist(e, o); if (d < sd) { sd = d; see = o; }
      }
      if (see) {
        const vis = Math.max(this.lightAt(see.x, see.y), see.lightOn ? 0.95 : 0, sd < 2.2 ? 0.9 : 0);
        e.sus += dt * vis * (sd < 5 ? 5.5 : 2.8) / this.diff.react;
        if (e.sus > 1 && e.state !== 'combat') { e.state = 'combat'; e.aimT = e.react * this.diff.react * this.rng.range(0.8, 1.35); e.path = null; if (this.rng.chance(0.6)) this.line(e, 'fight' + (this.rng.chance(0.5) ? 0 : 1)); if (e.hide) e.aimT *= 0.6; if (this.rng.chance(0.18) && e.morale < 0.5) this.surrender(e); }
        if (e.state === 'combat') e.lastSeen = { x: see.x, y: see.y, t: this.t };
      } else if (e.state === 'idle') e.sus = Math.max(0, e.sus - dt * 0.08);
      if (e.state === 'surrender' || this.watchDrone(e, dt, see)) return;

      if (e.state === 'idle') {
        if (e.patrol && !e.path && e.thinkT <= 0) {
          e.thinkT = this.rng.range(5, 13);
          const spots = this.m.suspects.find((s) => s.id === e.key).at, s = this.rng.pick(spots);
          this.goTo(e, s.x, s.y); e.arrive = s.a;
        }
        if (e.path) { if (this.follow(e, dt, 0.95)) e.lookA = e.arrive; } else { if (e.lookA === undefined) e.lookA = e.a; e.a = turn(e.a, e.lookA + Math.sin(this.t * 0.5 + e.id) * 0.5, dt * 1.6); }
        return;
      }
      if (e.state === 'alert') {
        if (e.thinkT > 0 && !e.path) { if (e.heard) e.a = turn(e.a, Math.atan2(e.heard.y - e.y, e.heard.x - e.x), dt * 4); return; }
        if (e.plan === 'investigate' && e.heard) { if (!e.path) { this.goTo(e, e.heard.x, e.heard.y); e.plan = 'hold'; } }
        if (e.path) { this.follow(e, dt, 1.3); return; }
        // hold: watch the nearest way in
        if (!e.watch || e.thinkT <= 0) {
          e.thinkT = this.rng.range(3, 7); let b = null, bd = 99;
          for (const d of this.world.doors) { const k = Math.hypot(d.cx - e.x, d.cy - e.y); if (k < bd && k < 8 && this.world.los(e.x, e.y, d.cx + (e.x > d.cx ? d.nx : -d.nx) * 0.4, d.cy + (e.y > d.cy ? d.ny : -d.ny) * 0.4)) { bd = k; b = d; } }
          e.watch = b ? Math.atan2(b.cy - e.y, b.cx - e.x) : e.heard ? Math.atan2(e.heard.y - e.y, e.heard.x - e.x) : e.a;
        }
        e.a = turn(e.a, e.watch + Math.sin(this.t * 1.1) * 0.12, dt * 3);
        return;
      }
      if (e.state === 'combat') {
        const ls = e.lastSeen; if (!ls) { e.state = 'alert'; e.heard = null; return; }
        if (e.gun === 'vest' && !e.blown) { this.stepBomber(e, dt, see, sd, ls); return; }
        const ta = Math.atan2(ls.y - e.y, ls.x - e.x);
        if (e.path) { this.follow(e, dt, 2.5, see ? ta : undefined); } else e.a = turn(e.a, ta, dt * 8);
        e.aimT -= dt;
        const on = Math.abs(angDiff(e.a, ta)) < 0.16, may = see && (see !== this.player || this.fair(e));
        // He can see you but you cannot see him: he has to come and find you, or wait.
        if (see && !may) { if (!this.inTheOpen(e) && !e.path && e.thinkT <= 0) { e.thinkT = this.rng.range(0.9, 2); if (e.morale > 0.45 && this.goTo(e, see.x, see.y)) e.closing = true; } } else if (may && e.closing) { e.closing = false; e.path = null; }
        if (may && on && e.aimT <= 0) {
          if (e.ammo <= 0) { e.ammo = e.gunT.mag; e.aimT = e.gunT.long ? 3 : 2.2; this.ev('reload', { x: e.x, y: e.y, kind: 'out', gun: e.gun, src: e.id }); this.retreat(e, ls); return; }
          if (e.burst <= 0 && e.cool <= 0) { e.burst = Math.round(this.rng.range(e.gunT.burst[0], e.gunT.burst[1])); }
          if (e.burst > 0 && e.cool <= 0) {
            e.burst--; e.ammo--; e.cool = 60 / e.gunT.rpm;
            this.shoot(e, e.gunT, e.a, e.gunT.spread * this.diff.spread * (e.armHurt ? 1.7 : 1) * (e.path ? 1.6 : 1) * (see.speed > 2.5 ? 1.35 : 1));
            if (e.burst <= 0) { e.aimT = this.rng.range(0.35, 0.95) * this.diff.react; if (this.rng.chance(0.35)) this.retreat(e, ls); }
          }
        } else if (!see) {
          const gone = this.t - ls.t;
          if (gone > 0.7 && gone < 3 && e.cool <= 0 && e.ammo > 2 && this.onScreen(e) && this.rng.chance(dt * 0.5) && on) { e.ammo--; e.cool = 0.2; this.shoot(e, e.gunT, e.a, e.gunT.spread * 1.8); }
          if (gone > 4 && !e.path && e.thinkT <= 0) {
            e.thinkT = this.rng.range(3, 6);
            if (e.morale > 0.6 && this.rng.chance(0.45)) this.goTo(e, ls.x, ls.y);
            else if (gone > 14) { e.state = 'alert'; e.sus = 0.6; e.plan = 'hold'; e.heard = { x: ls.x, y: ls.y }; }
          }
        }
      }
    }
    /* A man in a vest does not need to aim. He needs to get close. */
    stepBomber(e, dt, see, sd, ls) {
      if (!e.called) { e.called = true; e.aimT = 0.55; this.line(e, 'bomber'); this.ev('bomber', { x: e.x, y: e.y, src: e.id }); }
      e.aimT -= dt; if (e.aimT > 0) { e.a = turn(e.a, Math.atan2(ls.y - e.y, ls.x - e.x), dt * 8); return; }
      if (see && sd < 1.7) { this.detonate(e); return; }
      e.reT = (e.reT || 0) - dt; if (!e.path || e.reT <= 0) { e.reT = 0.35; if (!this.goTo(e, ls.x, ls.y)) e.reT = 1.5; }
      if (e.path) this.follow(e, dt, 3.25);
      if (!see && this.t - ls.t > 2.5) { const o = this.nearestOp(e); if (o && SW.dist(o, e) < 9) e.lastSeen = { x: o.x, y: o.y, t: this.t }; else { e.state = 'alert'; e.sus = 0.7; e.path = null; e.plan = 'hold'; e.called = false; } }
    }
    detonate(e) {
      if (e.blown) return; e.blown = true;
      this.blast(e.x, e.y, e);
      if (e.state !== 'dead') { e.hp = 0; e.armed = false; if (e.state !== 'incap') this.kill(e, null, e.a, 'head'); e.state = 'dead'; }
    }
    blast(x, y, who) {
      this.ev('boom', { x, y }); this.noise(x, y, 50, 'bang', who);
      for (const d of this.world.doors) if (!d.broken && Math.hypot(d.cx - x, d.cy - y) < 1.8) this.breakDoor(d, { x, y }, 'c2');
      for (const e of this.ents) {
        const d = Math.hypot(e.x - x, e.y - y); if (e === who || d > 5.5 || !this.alive(e) || !this.world.los(e.x, e.y, x, y)) continue;
        this.damage(e, 150 * Math.pow(1 - d / 5.5, 1.35), Math.atan2(e.y - y, e.x - x), who, 'torso', 1.5);
        if (this.alive(e)) this.stun(e, 4.5 - d * 0.5, who || e);
      }
      for (const q of this.traps) if (!q.off && Math.hypot(q.x - x, q.y - y) < 2) { q.off = true; this.after(0.12, () => this.blast(q.x, q.y, null)); }
    }
    stepTraps() {
      const p = this.player;
      for (const q of this.traps) {
        if (q.off) continue;
        if (!q.known) { const m = this.mates.find((k) => this.alive(k) && SW.dist(k, q) < 3 && this.world.los(k.x, k.y, q.x, q.y)); if (m) { q.known = true; this.line(m, 'trap'); } }
        if (p.hp > 0 && SW.dist(p, q) < 0.34) { q.off = true; this.ev('hint', { text: 'Pressure plate.' }); this.blast(q.x, q.y, null); }
      }
    }
    nearestOp(e) { let b = null, bd = 1e9; for (const m of [this.player, ...this.mates]) if (this.alive(m)) { const d = SW.dist(m, e); if (d < bd) { bd = d; b = m; } } return b; }
    retreat(e, from) {
      if (e.path) return;
      let best = null, bs = -1e9;
      for (let k = 0; k < 10; k++) {
        const x = e.x + this.rng.range(-5, 5), y = e.y + this.rng.range(-5, 5), c = this.world.cell(x, y);
        if (c < 0 || !this.world.nav[c] || !this.world.roomAt(x, y)) continue;
        const s = (this.world.los(x, y, from.x, from.y) ? 0 : 5) - Math.hypot(x - e.x, y - e.y) * 0.6;
        if (s > bs) { bs = s; best = { x, y }; }
      }
      if (best) this.goTo(e, best.x, best.y);
    }

    /* ---------- civilians ---------- */
    stepCiv(e, dt) {
      if (e.stunT > 0) return;
      if (e.state === 'idle') {
        const p = this.nearestOp(e);
        if (p && this.canSee(e, p, 1.6, 9)) { e.state = e.bolts ? 'run' : 'cower'; if (e.bolts) { this.goTo(e, p.x, p.y); this.ev('gasp', { x: e.x, y: e.y }); } }
        e.a += Math.sin(this.t * 0.7 + e.id) * dt * 0.3;
      } else if (e.state === 'run') { if (this.follow(e, dt, e.frail ? 0.7 : 2.6)) e.state = 'cower'; const p = this.nearestOp(e); if (p && SW.dist(p, e) < 1.3) { e.state = 'cower'; e.path = null; } }
    }

    /* ---------- teammates ---------- */
    order(o) {
      const ms = this.mates.filter((m) => this.alive(m)); if (!ms.length) return;
      const lead = ms[0], d = o.door;
      const set = (f) => ms.forEach((m, i) => { m.path = null; m.order = f(m, i); });
      if (o.k === 'follow') { set(() => ({ k: 'follow' })); this.line(lead, 'onyou'); }
      else if (o.k === 'hold') { set(() => ({ k: 'hold' })); this.line(lead, 'holding'); }
      else if (o.k === 'move') { set((m, i) => { const a = i * 2.1, r = i ? 0.8 : 0; return { k: 'move', x: o.x + Math.cos(a) * r, y: o.y + Math.sin(a) * r }; }); this.line(lead, 'moving'); }
      else if (o.k === 'search') { set((m) => ({ k: 'search' })); this.line(lead, 'search'); }
      else if (d) {
        const s = (this.player.x - d.cx) * d.nx + (this.player.y - d.cy) * d.ny > 0 ? 1 : -1;
        set((m, i) => {
          const sd = i % 2 ? -1 : 1, row = i >> 1, al = (d.len / 2 + 0.4 + row * 0.6) * sd;
          return { k: 'stack', door: d, side: s, then: o.k === 'stack' ? null : o.k, i, n: ms.length, x: d.cx + d.nx * s * 0.62 + d.ny * al, y: d.cy + d.ny * s * 0.62 + d.nx * al, t: 0 };
        });
        this.line(lead, o.k);
      }
    }
    stepMate(m, dt) {
      m.cool -= dt;
      const o = m.order, p = this.player;
      m.lightOn = this.lightAt(m.x, m.y) < 0.35 && !p.nvg && !(m.order.k === 'stack');
      if (m.stunT > 0) return;
      // threats first
      let foe = null, fd = 1e9, comply = null, cd = 1e9;
      for (const e of this.ents) {
        if ((e.type !== 'suspect' && e.type !== 'civ') || !this.alive(e) || e.state === 'cuffed') continue;
        const d = SW.dist(m, e); if (d > 13 || !this.world.los(m.x, m.y, e.x, e.y)) continue;
        if (e.type === 'suspect' && e.state !== 'surrender') { if ((d < 1.5 || Math.abs(angDiff(m.a, Math.atan2(e.y - m.y, e.x - m.x))) < 1.15) && d < fd) { fd = d; foe = e; } }
        else if (['surrender', 'comply', 'cower'].includes(e.state) && d < cd) { cd = d; comply = e; }
      }
      if (foe) {
        const a = Math.atan2(foe.y - m.y, foe.x - m.x); m.a = turn(m.a, a, dt * 9);
        m.react += dt; if (foe.state === 'combat' && this.t > (this.contactT || 0)) { this.contactT = this.t + 9; this.line(m, 'contact'); }
        if (m.react > 0.25 && foe.state !== 'combat' && m.shoutT < this.t) this.shout(m);
        else if (foe.state === 'combat' && m.react > 0.42 && m.cool <= 0 && Math.abs(angDiff(m.a, a)) < 0.1 && !this.friendlyInLine(m, foe)) {
          m.shotN = ((m.shotN || 0) + 1) % 3; m.cool = m.shotN ? 0.13 : 0.55;
          this.shoot(m, m.weapon, m.a, 0.045);
        }
        if (o.k !== 'enter') return;
      } else m.react = Math.max(0, m.react - dt * 2);
      const face = foe ? m.a : undefined;

      // anyone nearby who has given up gets cuffed
      if (!foe && comply && cd < (o.k === 'search' ? 9 : 5) && ['follow', 'hold', 'search', 'move'].includes(o.k) && !m.path && !this.mates.some((q) => q !== m && q.cuffing === comply)) m.cuffing = comply;
      if (m.cuffing) {
        const e = m.cuffing;
        if (foe || !this.alive(e) || e.state === 'cuffed' || !['surrender', 'comply', 'cower'].includes(e.state)) { m.cuffing = null; m.path = null; m.cuffT = 0; }
        else if (SW.dist(m, e) < 0.75) { m.path = null; m.a = turn(m.a, Math.atan2(e.y - m.y, e.x - m.x), dt * 6); m.cuffT = (m.cuffT || 0) + dt; if (m.cuffT > 1.7) { this.cuff(e, m); m.cuffing = null; m.cuffT = 0; } return; }
        else { if (!m.path && !this.goTo(m, e.x, e.y)) { m.cuffing = null; return; } if (this.follow(m, dt, 2)) m.path = null; return; }
      }
      if (o.k === 'follow') {
        const d = SW.dist(m, p), want = 1.0 + m.idx * 0.75;
        m.reT = (m.reT || 0) - dt;
        if (d > want + 0.5 || (d > want && !this.world.los(m.x, m.y, p.x, p.y))) {
          if (m.reT <= 0) { m.reT = 0.45; const c = this.trail(m.idx); this.goTo(m, c.x, c.y); }
          if (m.path) this.follow(m, dt, p.speed > 2.4 ? 3.5 : d > 4 ? 2.9 : 2.0);
        } else { m.path = null; const g = [0.9, -0.9, Math.PI][m.idx]; m.a = turn(m.a, p.a + g + Math.sin(this.t * 0.6 + m.idx * 2) * 0.25, dt * 3); this.yieldTo(m, dt); }
      } else if (o.k === 'hold' || o.k === 'search') { m.a += Math.sin(this.t * 0.7 + m.idx * 2) * dt * 0.35; if (o.k === 'search') this.yieldTo(m, dt); }
      else if (o.k === 'move') { if (!o.go) { o.go = true; this.goTo(m, o.x, o.y); } if (!m.path || this.follow(m, dt, 2.0)) m.order = { k: 'hold' }; }
      else if (o.k === 'stack') {
        if (!o.go) { o.go = true; this.goTo(m, o.x, o.y, { noDoors: false }); }
        const to = Math.atan2(-o.door.ny * o.side, -o.door.nx * o.side);
        if (m.path && !this.follow(m, dt, 2.1)) { o.t += dt; } else { o.ready = true; o.t += dt; m.a = turn(m.a, to + (o.i % 2 ? 0.5 : -0.5) * (o.door.nx ? 1 : -1), dt * 5); }
        if (o.then && !o.fired) {
          const grp = this.mates.filter((q) => this.alive(q) && q.order.k === 'stack' && q.order.door === o.door);
          if (m === grp[0] && (grp.every((q) => q.order.ready) || o.t > 7)) this.breach(m, o, grp);
        }
      } else if (o.k === 'enter') {
        o.t += dt; if (o.t < o.delay) return;
        if (!o.go) { o.go = true; if (!this.goTo(m, o.x, o.y)) { m.order = { k: 'follow' }; return; } }
        const cx = o.room.x + o.room.w / 2, cy = o.room.y + o.room.h / 2;
        const f = foe ? face : m.path && m.pi === 0 ? undefined : Math.atan2(cy - m.y, cx - m.x);
        if (!m.path || this.follow(m, dt, 2.7, f)) { m.a = turn(m.a, Math.atan2(cy - m.y, cx - m.x), dt * 6); o.done = (o.done || 0) + dt; if (o.done > 0.7) { m.order = { k: 'search' }; if (!this.mates.some((q) => this.alive(q) && q.order.k === 'enter') && !foe) this.line(m, 'clr' + Math.floor(this.rng() * 3)); } }
      }
    }
    friendlyInLine(m, foe) {
      const d = SW.dist(m, foe), dx = (foe.x - m.x) / d, dy = (foe.y - m.y) / d;
      return this.ents.some((q) => q !== m && q !== foe && this.alive(q) && q.type !== 'suspect' && (() => { const t = (q.x - m.x) * dx + (q.y - m.y) * dy; return t > 0 && t < d + (q.type === 'civ' ? 7 : 0) && Math.abs((q.x - m.x) * dy - (q.y - m.y) * dx) < 0.4; })());
    }
    trail(i) { const p = this.player, a = p.a + Math.PI + [0.5, -0.5, 0][i], r = [0.95, 1.1, 1.8][i]; const c = this.world.cast(p.x, p.y, Math.cos(a), Math.sin(a), r, 'move'); return { x: p.x + Math.cos(a) * Math.max(0, c - 0.3), y: p.y + Math.sin(a) * Math.max(0, c - 0.3) }; }
    yieldTo(m, dt) { // step aside when the player walks into you
      const p = this.player, d = SW.dist(m, p); if (d > 0.7 || p.speed < 0.3) return;
      const s = (m.x - p.x) * -p.vy + (m.y - p.y) * p.vx > 0 ? 1 : -1, v = Math.hypot(p.vx, p.vy) || 1;
      m.x += ((-p.vy / v) * s + (p.vx / v) * 0.6) * dt * 2.2; m.y += ((p.vx / v) * s + (p.vy / v) * 0.6) * dt * 2.2;
    }
    breach(lead, o, grp) {
      const d = o.door; grp.forEach((q) => (q.order.fired = true));
      const inx = d.cx - d.nx * o.side, iny = d.cy - d.ny * o.side;
      const room = this.world.roomAt(inx, iny) || { x: inx - 2, y: iny - 2, w: 4, h: 4 };
      if (o.then === 'kick' || d.locked) { const sx = lead.x, sy = lead.y; lead.x = d.cx + d.nx * o.side * 0.6; lead.y = d.cy + d.ny * o.side * 0.6; if (d.locked || d.wedged) { this.noise(d.cx, d.cy, 16, 'kick', lead); this.ev('kick', { x: d.cx, y: d.cy }); this.breakDoor(d, lead, 'kick'); this.staggerAt(d); } else { lead.kickT = 0; this.kickDoor(lead, true); } lead.x = sx; lead.y = sy; }
      else if (d.open < 0.7 && !d.broken) { d.target = 0; this.toggleDoor(d, lead); }
      let delay = 0.35;
      if (o.then === 'flash') { delay = 1.95; const px = d.cx + d.nx * o.side * 0.5, py = d.cy + d.ny * o.side * 0.5; this.line(lead, 'bang'); this.ev('pin', { x: px, y: py }); this.after(0.35, () => this.launch({ x: px, y: py, a: 0, type: 'mate', name: lead.name, id: lead.id }, d.cx - d.nx * o.side * 2.1, d.cy - d.ny * o.side * 2.1, false)); }
      const cs = [[0.7, 0.7], [room.w - 0.7, 0.7], [0.7, room.h - 0.7], [room.w - 0.7, room.h - 0.7]].map(([a, b]) => ({ x: room.x + a, y: room.y + b }))
        .sort((a, b) => Math.hypot(a.x - inx, a.y - iny) - Math.hypot(b.x - inx, b.y - iny));
      grp.forEach((q, i) => { const c = cs[Math.min(i, cs.length - 1)]; q.path = null; q.order = { k: 'enter', room, x: clamp(c.x, inx - 4, inx + 4), y: clamp(c.y, iny - 4, iny + 4), t: 0, delay: delay + i * 0.42 }; });
    }

    /* ---------- result ---------- */
    result() {
      const S = this.stats, st = {};
      const sus = this.ents.filter((e) => e.type === 'suspect'), civ = this.ents.filter((e) => e.type === 'civ');
      for (const e of [...sus, ...civ]) st[e.key] = e.state === 'dead' ? 'dead' : e.state === 'incap' ? 'wounded' : e.state === 'cuffed' ? 'secured' : 'loose';
      const arrested = sus.filter((e) => e.state === 'cuffed').length, wounded = sus.filter((e) => e.state === 'incap').length;
      const saved = civ.filter((e) => this.alive(e)).length, unlawful = S.unlawful;
      const lines = [
        [this.voice.arrestLine || 'Suspects arrested', `${arrested} of ${sus.length}`, arrested * 8 + wounded * 4],
        ['Civilians alive', `${saved} of ${civ.length}`, (saved / civ.length) * 30],
        ['Evidence bagged', `${this.evidence.filter((v) => v.got).length} of ${this.evidence.length}`, (this.evidence.filter((v) => v.got).length / this.evidence.length) * 15],
        ['Weapons secured', `${this.items.filter((v) => v.got).length} of ${this.items.length}`, this.items.length ? (this.items.filter((v) => v.got).length / this.items.length) * 5 : 5],
        [this.voice.own + 's down', String(S.mateDown + (this.player.hp <= 0 ? 1 : 0)), S.mateDown || this.player.hp <= 0 ? -8 * (S.mateDown + (this.player.hp <= 0 ? 1 : 0)) : 10],
        ['Unlawful force', String(unlawful.length), unlawful.length ? -20 * unlawful.length : 0],
      ];
      const score = Math.round(clamp(lines.reduce((a, l) => a + l[2], 0), 0, 100));
      const done = this.over === 'done';
      return {
        how: this.over, score, lines, status: st, time: this.t, unlawful: unlawful.length, unlawfulNames: unlawful.map((u) => u.name),
        saved: this.m.rescue.filter((k) => st[k] && st[k] !== 'dead' && st[k] !== 'loose').length,
        grade: !done ? 'F' : score >= 92 ? 'S' : score >= 80 ? 'A' : score >= 66 ? 'B' : score >= 50 ? 'C' : score >= 35 ? 'D' : 'F',
        people: [...sus, ...civ].map((e) => ({ name: e.name, age: e.age, type: e.type, status: st[e.key], wronged: !!e.wronged })),
        accuracy: S.shots ? Math.round((S.hits / S.shots) * 100) : null,
      };
    }
  };

  SW.idleInput = () => ({ mx: 0, my: 0, ax: 0, ay: 0 });
})(typeof window !== 'undefined' ? window : globalThis);
