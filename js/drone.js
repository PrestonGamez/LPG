/* The small drone: flying it, what it hears of you, and being shot out of the air.
   The player's body stays where it is and is helpless while the camera is up. */
(function (root) {
  const SW = root.SW, { clamp, angDiff, turn } = SW;
  /* Sizes are the real ones. r is how big a target it is, hear is how far away people notice the motors. */
  SW.DRONES = {
    lemur: { ch: 'swat', year: 2023, name: 'BRINC LEMUR 2', r: 0.17, hits: 2, hear: 6, speed: 3.3, sees: 9, glass: true, speaker: true, lamp: 7, span: 0.42 },
    loki: { ch: 'swat', year: 2021, name: 'Sky-Hero Loki Mk2', r: 0.12, hits: 1, hear: 4.6, speed: 3.8, sees: 8, lamp: 5, span: 0.26 },
    hornet: { ch: 'afghan', year: 2013, name: 'Black Hornet PD-100', r: 0.06, hits: 1, hear: 2.2, speed: 3, sees: 8, lamp: 0, heli: true, span: 0.16 },
  };
  Object.assign(SW.Sim.prototype, {
    still(i) { return { mx: 0, my: 0, ax: this.player.x + Math.cos(this.player.a), ay: this.player.y + Math.sin(this.player.a), order: i.order, bandage: i.bandage }; },
    air(x, y) { // can it be here? It clears tables and beds, not walls, wardrobes, shut doors or glass.
      const c = this.world.cell(x, y), M = SW.MAT; if (c < 0) return 0; const m = this.world.g[c];
      if (m === M.GLASS) { const w = this.world.windows.find((o) => (o.dir === 'h' ? x >= o.x && x <= o.x + o.len && Math.abs(y - o.y - 0.125) < 0.3 : y >= o.y && y <= o.y + o.len && Math.abs(x - o.x - 0.125) < 0.3)); return w && w.broken ? 1 : -1 - c; }
      return m === M.EMPTY || m === M.LOW || (m === M.DOOR && !this.world.doorBlocks(c, false)) ? 1 : 0;
    },
    stepDrone(dt, i) {
      const p = this.player, T = p.droneT; let d = this.drone;
      if (i.drone && p.hp > 0) {
        if (!T) this.ev('hint', { text: 'You did not bring a drone. Pick one in the loadout.' });
        else if (!d) {
          d = this.drone = { up: true, x: p.x, y: p.y, a: p.a, vx: 0, vy: 0, hp: T.hits, t: T, speed: 0, seenT: 0, lamp: false, bat: 1, hearT: 0 }; this.flying = true; this.line(p, 'up');
          this.ev('fly', { on: true }); this.ev('hint', { text: `Drone up. B puts you back in your body and leaves it hovering.${T.speaker ? ' V shouts through its speaker.' : ''}` });
        } else if (!d.up) this.ev('hint', { text: d.packed ? 'The drone is packed.' : 'You lost the drone.' });
        else if (this.flying && Math.hypot(d.x - p.x, d.y - p.y) < 1) { this.drone = null; this.land(); this.ev('hint', { text: 'Drone packed away.' }); return; }
        else if (this.flying) this.land(); else { this.flying = true; this.ev('fly', { on: true }); }
      }
      if (!d || !d.up) return;
      d.bat = Math.max(0, d.bat - dt / 1200);
      const on = this.flying, mv = on ? Math.hypot(i.mx, i.my) : 0, sp = T.speed * (on && i.sprint ? 1.35 : on && i.quiet ? 0.4 : 0.8), k = 1 - Math.pow(0.06, dt);
      d.vx += ((mv ? (i.mx / Math.max(1, mv)) * sp : 0) - d.vx) * k; d.vy += ((mv ? (i.my / Math.max(1, mv)) * sp : 0) - d.vy) * k; // it drifts, like the real thing
      for (const ax of ['x', 'y']) {
        const v = 'v' + ax, s = Math.sign(d[v]), o = d[ax], n = o + d[v] * dt, hit = this.air(ax === 'x' ? n + s * 0.16 : d.x, ax === 'y' ? n + s * 0.16 : d.y);
        if (hit === 1) d[ax] = n;
        else { if (hit < 0 && T.glass && Math.abs(d[v]) > 0.8) this.breakGlass(-1 - hit); else if (Math.abs(d[v]) > 1.2) { this.ev('tink', { x: d.x, y: d.y }); this.noise(d.x, d.y, 3, 'door', null); } d[v] *= -0.25; }
      }
      d.speed = Math.hypot(d.vx, d.vy); if (on) { const w = Math.atan2(i.ay - d.y, i.ax - d.x); d.a += angDiff(d.a, w) * (1 - Math.pow(0.02, dt)); }
      if (on && i.light) { if (T.lamp) { d.lamp = !d.lamp; this.ev('click', { x: d.x, y: d.y }); } else this.ev('hint', { text: 'This one has no light. Its camera sees heat.' }); }
      if (on && i.shout) { if (T.speaker) { const q = { x: d.x, y: d.y, a: d.a, type: 'player', name: p.name, id: p.id, shoutT: d.shoutT }; this.shout(q, 0.14); d.shoutT = q.shoutT; } else this.ev('hint', { text: 'This one has no speaker.' }); }
      d.hearT -= dt; if (d.hearT <= 0) { d.hearT = 0.5; this.noise(d.x, d.y, T.hear * (0.8 + d.speed * 0.08), 'drone', null); }
      for (const e of this.ents) if ((e.type === 'suspect' || e.type === 'civ') && e.state !== 'dead' && Math.hypot(e.x - d.x, e.y - d.y) < T.sees && this.world.los(d.x, d.y, e.x, e.y)) e.spot = { x: e.x, y: e.y, t: this.t, arm: e.type === 'suspect' && e.armed };
      // Someone has found your body
      if (on) { const e = this.ents.find((q) => q.type === 'suspect' && this.alive(q) && q.armed && q.state !== 'surrender' && q.state !== 'cuffed' && SW.dist(q, p) < 11 && this.canSee(q, p, 1.5, 11)); if (e || p.hurtT > this.t - 0.5) { this.land(); this.ev('hint', { text: 'Someone is on you. Controls are back in your hands.' }); } }
    },
    land() { this.flying = false; this.player.graceT = this.t + 0.9; for (const e of this.ents) e.shownT = 0; this.ev('fly', { on: false }); },
    /* A suspect with nobody else to worry about will look at it, and then shoot at it. */
    watchDrone(e, dt, see) {
      const d = this.drone; if (see || !d || !d.up || e.gun === 'vest') { e.dT = 0; return false; }
      if (!this.canSee(e, d, e.state === 'idle' ? 1.15 : 2.4, d.lamp ? 11 : 8)) { e.dT = Math.max(0, (e.dT || 0) - dt); return false; }
      e.dT = (e.dT || 0) + dt; e.sus += dt * 1.1; const ta = Math.atan2(d.y - e.y, d.x - e.x);
      if (e.state === 'idle') { if (e.sus > 0.5) this.alert(e, d.x, d.y); else return false; }
      e.path = null; e.a = turn(e.a, ta, dt * 5.5);
      if (e.dT < 0.9 + e.react * this.diff.react || e.cool > 0 || Math.abs(angDiff(e.a, ta)) > 0.14) return true;
      if (e.ammo <= 0) { e.ammo = e.gunT.mag; e.cool = 2.6; this.ev('reload', { x: e.x, y: e.y, kind: 'out', gun: e.gun, src: e.id }); return true; }
      if (e.burst <= 0) e.burst = Math.round(this.rng.range(e.gunT.burst[0], e.gunT.burst[1]));
      e.burst--; e.ammo--; e.cool = e.burst > 0 ? 60 / e.gunT.rpm : this.rng.range(0.6, 1.3); this.shoot(e, e.gunT, e.a, (e.gunT.spread * 1.7 + 0.05 + this.drone.speed * 0.03) * this.diff.spread); return true;
    },
    /* Small, and it does not hold still: most rounds go past. */
    bulletAtDrone(src, a) {
      const d = this.drone; if (!d || !d.up) return; const dx = Math.cos(a), dy = Math.sin(a), t = (d.x - src.x) * dx + (d.y - src.y) * dy;
      if (t < 0.2 || Math.abs((d.x - src.x) * dy - (d.y - src.y) * dx) > d.t.r || !this.world.los(src.x, src.y, d.x, d.y) || this.rng.chance(clamp(0.35 + d.speed * 0.15, 0, 0.85))) return;
      d.hp--; this.ev('clip', { x: d.x, y: d.y }); if (d.hp > 0) { this.ev('hint', { text: 'The drone is hit.' }); return; }
      d.up = false; d.fallA = this.rng.range(0, SW.TAU); this.ev('crash', { x: d.x, y: d.y }); this.ev('lost', {}); this.noise(d.x, d.y, 6, 'door', null);
      if (this.flying) { this.lostT = this.t; this.after(1.1, () => { if (this.flying) this.land(); this.line(this.player, 'lost'); }); } else this.line(this.player, 'lost');
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
