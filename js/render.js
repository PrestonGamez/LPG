/* Draws a running Sim. Order per frame:
   world (baked map, people) x light -> cut to what you can see -> laid over radio static. */
(function (root) {
  const SW = root.SW, PX = SW.PX, LP = SW.LP, S = SW.SPR, TAU = SW.TAU, { clamp, lerp } = SW;
  const Q = 4; // light and sight masks run at quarter size

  let statics;
  const staticTiles = () => statics || (statics = [0, 1, 2, 3].map(() => {
    const c = SW.canvas(256, 256), g = c.getContext('2d'), im = g.createImageData(256, 256), d = im.data;
    for (let y = 0; y < 256; y++) { const row = 0.72 + Math.random() * 0.45; for (let x = 0; x < 256; x++) { const r = Math.random(), v = (r < 0.7 ? 6 + r * 20 : r < 0.97 ? 20 + (r - 0.7) * 95 : 52 + (r - 0.97) * 2100) * row, i = (y * 256 + x) * 4; d[i] = v * 0.95; d[i + 1] = v; d[i + 2] = v * 1.04; d[i + 3] = 255; } }
    g.putImageData(im, 0, 0); return c;
  }));

  /* A weapon light: hot centre, soft spill, falling off with distance. */
  let beamC;
  const beam = () => {
    if (beamC) return beamC;
    const n = 192, c = SW.canvas(n, n), g = c.getContext('2d'), im = g.createImageData(n, n), d = im.data;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const dx = (x + 0.5) / n, dy = (y + 0.5) / n - 0.5, r = Math.hypot(dx, dy), a = Math.abs(Math.atan2(dy, dx)), i = (y * n + x) * 4;
      const v = (0.95 * Math.exp(-Math.pow(a / 0.13, 2)) + 0.5 * Math.pow(Math.max(0, 1 - a / 0.42), 1.2)) * Math.pow(Math.max(0, 1 - r), 0.8) * Math.min(1, 0.45 + r * 3);
      d[i] = 236; d[i + 1] = 241; d[i + 2] = 246; d[i + 3] = Math.min(255, v * 255);
    }
    g.putImageData(im, 0, 0); return (beamC = c);
  };

  SW.Renderer = class {
    constructor(canvas, sim, opts) {
      this.cv = canvas; this.g = canvas.getContext('2d', { alpha: false }); this.sim = sim; this.o = opts || {};
      this.map = SW.bakeMap(sim.world, 5); this.mg = this.map.getContext('2d');
      this.view = SW.canvas(2, 2); this.vg = this.view.getContext('2d');
      this.mask = SW.canvas(2, 2); this.kg = this.mask.getContext('2d');
      this.light = SW.canvas(2, 2); this.lg = this.light.getContext('2d');
      this.def = sim.m; const W = this.def.w * LP, H = this.def.h * LP;
      this.base = SW.canvas(W, H); this.seen = SW.canvas(W, H); this.mem = SW.canvas(W, H); this.walls = this.outline();
      this.cam = { x: sim.player.x, y: sim.player.y }; this.shake = 0; this.kick = { x: 0, y: 0 };
      this.fx = []; this.parts = []; this.pools = []; this.pings = []; this.white = 0; this.hurt = 0; this.t = 0; this.stT = 0; this.memT = 0; this.stI = 0; this.stO = [0, 0];
      this.lightSprites = {}; this.relight(); this.resize();
    }
    resize() {
      const s = SW.save.settings.scale, dpr = Math.min(root.devicePixelRatio || 1, 1.5);
      const cw = this.o.w || root.innerWidth, ch = this.o.h || root.innerHeight, k = Math.min(1, 1600 / (cw * dpr)) * dpr * s;
      this.cssW = cw; this.cssH = ch; this.W = Math.round(cw * k); this.H = Math.round(ch * k); this.k = k;
      this.cv.width = this.view.width = this.W; this.cv.height = this.view.height = this.H;
      this.mask.width = this.light.width = Math.ceil(this.W / Q); this.mask.height = this.light.height = Math.ceil(this.H / Q);
      this.z = Math.max(this.H / 13, this.W / 23) * (this.o.zoom || 1); // pixels per metre
      this.vig = this.g.createRadialGradient(this.W / 2, this.H / 2, this.H * 0.42, this.W / 2, this.H / 2, this.W * 0.66);
      this.vig.addColorStop(0, 'rgba(0,0,0,0)'); this.vig.addColorStop(1, 'rgba(0,0,0,.78)');
    }
    /* What is on the screen right now, in metres. The sim uses it to keep fights fair. */
    frame() { const w = this.W / 2 / this.z, h = this.H / 2 / this.z; return { x0: this.cam.x - w, x1: this.cam.x + w, y0: this.cam.y - h, y1: this.cam.y + h }; }
    get flying() { return !!(this.sim.flying && this.sim.drone); }
    toWorld(sx, sy) { const k = this.k; return { x: this.cam.x + (sx * k - this.W / 2) / this.z, y: this.cam.y + (sy * k - this.H / 2) / this.z }; }
    toScreen(x, y) { return { x: ((x - this.cam.x) * this.z + this.W / 2) / this.k, y: ((y - this.cam.y) * this.z + this.H / 2) / this.k }; }
    outline() {
      const w = this.sim.world, c = SW.canvas(this.def.w * LP, this.def.h * LP), g = c.getContext('2d');
      for (let y = 0; y < w.h; y++) for (let x = 0; x < w.w; x++) { const m = w.g[y * w.w + x]; if (!m || m === 7) continue; g.fillStyle = m === 1 || m === 2 ? '#a9aca4' : m === 5 ? '#6f828c' : m === 6 ? 'transparent' : 'rgba(150,150,140,.26)'; g.fillRect(x * 4, y * 4, 4, 4); }
      return c;
    }
    relight() {
      const g = this.base.getContext('2d'), w = this.sim.world;
      g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgb(${this.def.sky || [33, 37, 48]})`; g.fillRect(0, 0, this.base.width, this.base.height);
      for (const r of this.def.rooms) { if (r.open) continue; g.fillStyle = 'rgb(17,18,22)'; g.fillRect((r.x - 0.25) * LP, (r.y - 0.25) * LP, (r.w + 0.5) * LP, (r.h + 0.5) * LP); }
      g.globalCompositeOperation = 'lighter'; this.live = [];
      for (const l of this.sim.lights) {
        if (!this.sim.lit(l)) continue;
        const key = l.id; let s = this.lightSprites[key];
        if (!s || s.ver !== this.doorVer) { s = this.lightSprites[key] = { a: SW.lightSprite(w, l, l.c), b: l.c2 ? SW.lightSprite(w, l, l.c2) : null, ver: this.doorVer }; }
        if (l.flicker) this.live.push({ l, s }); else g.drawImage(s.a, (l.x - l.r) * LP, (l.y - l.r) * LP);
      }
    }

    /* ---------- things that happen ---------- */
    on(e) {
      const p = this.flying ? this.sim.drone : this.sim.player, near = (x, y) => clamp(1 - Math.hypot(x - p.x, y - p.y) / 14, 0, 1), R = (a, b) => a + Math.random() * (b - a);
      switch (e.t) {
        case 'shot': {
          const fx = e.x + Math.cos(e.a) * 0.36 - Math.sin(e.a) * 0.09, fy = e.y + Math.sin(e.a) * 0.36 + Math.cos(e.a) * 0.09;
          this.fx.push({ k: 'muzzle', x: fx, y: fy, a: e.a, t: 0.055, f: e.flash, big: e.big });
          if (e.flash > 0.05) this.fx.push({ k: 'glow', x: fx, y: fy, r: 5.5, t: 0.07, T: 0.07, a: 0.95 * Math.min(1, e.flash + 0.1), c: '255,190,110' });
          for (let i = 0; i < 3; i++) this.puff(fx, fy, R(0.08, 0.16), '150,148,140', 0.12, Math.cos(e.a) * R(0.4, 1.5), Math.sin(e.a) * R(0.4, 1.5), 0.9);
          const ca = e.a + Math.PI / 2 + R(-0.4, 0.4); this.parts.push({ k: 'case', x: e.x - Math.cos(e.a) * 0.2, y: e.y - Math.sin(e.a) * 0.2, vx: Math.cos(ca) * R(1.5, 3), vy: Math.sin(ca) * R(1.5, 3), t: 0.5, a: R(0, 6), shell: e.big && e.by === 'player' && this.sim.weapon().shell });
          if (e.by !== 'player') this.shake = Math.max(this.shake, near(e.x, e.y) * 0.25); break;
        }
        case 'recoil': this.shake = Math.min(1.2, this.shake + 0.13 * e.k); this.kick.x -= Math.cos(p.a) * 0.035 * e.k; this.kick.y -= Math.sin(p.a) * 0.035 * e.k; break;
        case 'tracer': this.fx.push({ k: 'tracer', x1: e.x1, y1: e.y1, x2: e.x2, y2: e.y2, t: 0.045 }); break;
        case 'impact': this.impact(e); break;
        case 'hit': this.spatter(e.x, e.y, e.a, clamp(e.dmg / 40, 0.4, 2) * (e.zone === 'head' ? 1.8 : 1)); if (e.player) { this.hurt = Math.min(1, this.hurt + 0.6); this.shake = 1.1; } break;
        case 'drip': this.drop(e.x + R(-0.12, 0.12), e.y + R(-0.12, 0.12), R(0.012, 0.03)); break;
        case 'fall': this.pools.push({ x: e.x + Math.cos(e.a) * 0.15, y: e.y + Math.sin(e.a) * 0.15, r: 0.05, max: R(0.42, 0.72), seed: R(0, 9), t: 0 }); break;
        case 'smash': { const g = this.mg; for (let i = 0; i < 26; i++) { g.save(); g.translate((e.x + R(-0.5, 0.5) + e.nx * R(0, 1.2)) * PX, (e.y + R(-0.5, 0.5) + e.ny * R(0, 1.2)) * PX); g.rotate(R(0, 6)); g.fillStyle = SW.shade('#8a6a48', R(0.6, 1.2)); g.fillRect(-R(3, 12), -1, R(5, 20), R(1.5, 3)); g.restore(); } for (let i = 0; i < 9; i++) this.puff(e.x, e.y, R(0.2, 0.5), '150,140,125', 0.28, e.nx * R(0, 2) + R(-0.6, 0.6), e.ny * R(0, 2) + R(-0.6, 0.6), 1.6); this.doorVer = (this.doorVer || 0) + 1; this.relight(); break; }
        case 'kick': this.shake = Math.max(this.shake, near(e.x, e.y) * 0.55); break;
        case 'boom': this.fx.push({ k: 'glow', x: e.x, y: e.y, r: 13, t: 0.16, T: 0.16, a: 1.6, c: '255,215,160' }); this.shake = 1.6; for (let i = 0; i < 26; i++) this.puff(e.x, e.y, R(0.3, 0.9), '120,115,108', 0.5, R(-2.5, 2.5), R(-2.5, 2.5), 3.4); this.scorch(e.x, e.y, 1, 1.9); break;
        case 'flash': this.fx.push({ k: 'glow', x: e.x, y: e.y, r: 15, t: 0.13, T: 0.13, a: e.sting ? 0.8 : 2, c: '255,250,240' }); this.shake = Math.max(this.shake, near(e.x, e.y)); for (let i = 0; i < 14; i++) this.puff(e.x, e.y, R(0.3, 0.7), '175,175,175', 0.35, R(-1.6, 1.6), R(-1.6, 1.6), 3); this.scorch(e.x, e.y, 0.4); break;
        case 'stunned': this.white = Math.max(this.white, e.k * 1.2); break;
        case 'glass': { const g = this.mg; for (let i = 0; i < 34; i++) { g.fillStyle = `rgba(205,225,230,${R(0.25, 0.8)})`; const a = R(0, 6), r = R(0, 0.9); g.fillRect((e.x + Math.cos(a) * r) * PX, (e.y + 0.12 + Math.sin(a) * r * 0.6) * PX, R(1, 4), R(1, 4)); } break; }
        case 'lights': this.relight(); break;
        case 'fly': this.cut = Math.max(this.cut || 0, 0.4); this.jump = true; break;
        case 'lost': this.cut = 1.35; break;
        case 'clip': this.cut = Math.max(this.cut || 0, 0.25); this.shake = 1; for (let i = 0; i < 3; i++) this.fx.push({ k: 'spark', x: e.x, y: e.y, nx: R(-1, 1), ny: R(-1, 1), t: 0.08 }); break;
        case 'crash': { const g = this.mg; for (let i = 0; i < 16; i++) { g.save(); g.translate((e.x + R(-0.35, 0.35)) * PX, (e.y + R(-0.35, 0.35)) * PX); g.rotate(R(0, 6)); g.fillStyle = SW.shade('#2a2d30', R(0.6, 1.6)); g.fillRect(-R(1, 6), -1, R(2, 11), R(1, 3)); g.restore(); } for (let i = 0; i < 5; i++) this.puff(e.x, e.y, R(0.08, 0.2), '90,90,90', 0.4, R(-0.6, 0.6), R(-0.6, 0.6), 1.2); break; }
        case 'voice': this.pings.push({ x: e.x, y: e.y, r: 1.1, t: 1.1, T: 1.1 }); break;
        case 'noise': { // sound you cannot see shows up as a disturbance in the static
          if (!SW.save.settings.ripples || e.src === this.sim.player.id || e.kind === 'drone') break; const src = this.sim.ents.find((q) => q.id === e.src); if (src && src.type === 'mate') break;
          const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < e.r * 1.5 && d < 18 && e.kind !== 'shout') this.pings.push({ x: e.x + R(-0.35, 0.35), y: e.y + R(-0.35, 0.35), r: e.kind === 'step' ? 0.75 : e.kind === 'shot' || e.kind === 'bang' ? 2.6 : 1.3, t: e.kind === 'step' ? 0.5 : 0.9, T: e.kind === 'step' ? 0.5 : 0.9 }); break; }
      }
    }
    puff(x, y, r, c, a, vx, vy, t) { if (this.parts.length < 140) this.parts.push({ k: 'puff', x, y, r, c, a, vx, vy, t, T: t }); }
    scorch(x, y, a, m) { const g = this.mg, r = (m || 0.78) * PX, q = g.createRadialGradient(x * PX, y * PX, 0, x * PX, y * PX, r); q.addColorStop(0, `rgba(10,9,8,${a * 0.8})`); q.addColorStop(1, 'rgba(10,9,8,0)'); g.fillStyle = q; g.fillRect(x * PX - r, y * PX - r, r * 2, r * 2); }
    drop(x, y, r) { if (!SW.save.settings.blood) return; const g = this.mg; g.fillStyle = `rgba(${72 + Math.random() * 30},6,6,.85)`; g.beginPath(); g.ellipse(x * PX, y * PX, r * PX, r * PX * (0.6 + Math.random() * 0.4), Math.random() * 3, 0, TAU); g.fill(); }
    spatter(x, y, a, k) {
      if (!SW.save.settings.blood) return;
      const g = this.mg, w = this.sim.world, n = Math.round(26 * k);
      const lim = w.cast(x, y, Math.cos(a), Math.sin(a), 2.6, 'sight') + 0.1;
      for (let i = 0; i < n; i++) { const s = (Math.random() + Math.random() - 1) * 0.55, d = Math.min(lim, Math.pow(Math.random(), 1.7) * 1.9 * Math.sqrt(k) + 0.1), r = (0.035 - d * 0.01) * (0.4 + Math.random()); g.fillStyle = `rgba(${78 + Math.random() * 40},${5 + Math.random() * 6},6,${0.6 + Math.random() * 0.35})`; g.beginPath(); g.ellipse((x + Math.cos(a + s) * d) * PX, (y + Math.sin(a + s) * d) * PX, Math.max(0.6, r * PX * (1 + d * 1.6)), Math.max(0.5, r * PX * 0.6), a + s, 0, TAU); g.fill(); }
      for (let i = 0; i < 7 * k; i++) this.parts.push({ k: 'mist', x, y, vx: Math.cos(a) * (1 + Math.random() * 3) + (Math.random() - 0.5), vy: Math.sin(a) * (1 + Math.random() * 3) + (Math.random() - 0.5), t: 0.22, T: 0.22, r: 0.02 + Math.random() * 0.05 });
    }
    impact(e) {
      const g = this.mg, X = e.x * PX, Y = e.y * PX, dust = { 1: this.def.wall === 'mud' ? '176,148,110' : '165,130,115', 2: '205,200,190', 6: '150,115,80' }[e.mat] || '140,125,105';
      if (e.mat === 5 || e.mat === 7) return;
      g.fillStyle = 'rgba(0,0,0,.85)'; g.beginPath(); g.arc(X - e.nx * 3, Y - e.ny * 3, 2.1, 0, TAU); g.fill(); g.strokeStyle = `rgba(${dust},.6)`; g.lineWidth = 1.2; g.beginPath(); g.arc(X - e.nx * 3, Y - e.ny * 3, 3.6, 0, TAU); g.stroke();
      for (let i = 0; i < 7; i++) { g.fillStyle = `rgba(${dust},.7)`; g.fillRect(X + (e.nx * Math.random() * 20 + (Math.random() - 0.5) * 18), Y + (e.ny * Math.random() * 20 + (Math.random() - 0.5) * 18), 1.6, 1.6); }
      for (let i = 0; i < 4; i++) this.puff(e.x, e.y, 0.06 + Math.random() * 0.1, dust, 0.42, e.nx * (0.5 + Math.random() * 1.6) + (Math.random() - 0.5), e.ny * (0.5 + Math.random() * 1.6) + (Math.random() - 0.5), 0.7);
      if (e.mat === 1 || e.mat === 4) this.fx.push({ k: 'spark', x: e.x, y: e.y, nx: e.nx, ny: e.ny, t: 0.06 });
    }

    /* ---------- one frame ---------- */
    draw(dt) {
      const sim = this.sim, p = sim.player, fly = this.flying ? sim.drone : null, W = this.W, H = this.H, z = this.z, set = SW.save.settings; this.t += dt;
      const aim = this.aim || { x: p.x + Math.cos(p.a), y: p.y + Math.sin(p.a) }, lead = p.ads ? 0.42 : 0.2;
      const me = fly || p, tx = me.x + clamp(aim.x - me.x, -9, 9) * lead, ty = me.y + clamp(aim.y - me.y, -6, 6) * lead, f = this.jump ? 1 : 1 - Math.pow(0.002, dt); this.jump = false;
      if (this.o.fixedCam) Object.assign(this.cam, this.o.fixedCam); else { this.cam.x += (tx - this.cam.x) * f; this.cam.y += (ty - this.cam.y) * f; }
      this.shake *= Math.pow(0.004, dt); this.kick.x *= Math.pow(0.0004, dt); this.kick.y *= Math.pow(0.0004, dt);
      const sh = this.shake * 0.07 * set.shake, bob = fly ? 0 : Math.min(1, p.speed / 3) * 0.018 * set.shake;
      const cx = this.cam.x + this.kick.x * set.shake + (Math.random() - 0.5) * sh + Math.sin(p.walk * 4.4) * bob, cy = this.cam.y + this.kick.y * set.shake + (Math.random() - 0.5) * sh + Math.cos(p.walk * 8.8) * bob;
      const ox = cx - W / 2 / z, oy = cy - H / 2 / z; // world position of the top-left corner

      const polys = this.sight();
      this.memT -= dt; if (this.memT <= 0) { this.memT = 0.15; this.remember(polys); }

      /* world */
      const g = this.vg; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      g.fillStyle = '#05070a'; g.fillRect(0, 0, W, H);
      g.setTransform(z, 0, 0, z, -ox * z, -oy * z);
      this.growPools(dt);
      const sx = clamp(ox, 0, this.def.w), sy = clamp(oy, 0, this.def.h), ex = clamp(ox + W / z, 0, this.def.w), ey = clamp(oy + H / z, 0, this.def.h);
      if (ex > sx && ey > sy) g.drawImage(this.map, sx * PX, sy * PX, (ex - sx) * PX, (ey - sy) * PX, sx, sy, ex - sx, ey - sy);
      this.things(g); this.wreck(g);
      for (const e of sim.ents) if (!sim.alive(e)) this.body(g, e);
      this.doors(g);
      for (const e of sim.ents) if (sim.alive(e)) this.person(g, e, dt);
      if (sim.drone && sim.drone.up) this.quad(g, sim.drone);
      this.particles(g, dt);

      /* light */
      const l = this.lg, lz = z / Q; l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = 'source-over'; l.globalAlpha = 1; l.fillStyle = '#0c0f16'; l.fillRect(0, 0, this.light.width, this.light.height);
      l.setTransform(lz, 0, 0, lz, -ox * lz, -oy * lz); l.drawImage(this.base, 0, 0, this.def.w, this.def.h);
      l.globalCompositeOperation = 'lighter';
      for (const q of this.live) {
        const L = q.l; let a = 1, s = q.s.a;
        if (L.flicker === 'tv') a = 0.62 + 0.25 * Math.sin(this.t * 3.1) * Math.sin(this.t * 1.7) + ((Math.floor(this.t * 2.3) * 7919) % 5) * 0.06;
        else if (L.flicker === 'bad') { const n = Math.sin(this.t * 1.3) + Math.sin(this.t * 3.7); a = n > 1.55 ? 0.2 + Math.random() * 0.6 : 0.95; }
        else if (L.flicker === 'fire') a = 0.78 + 0.12 * Math.sin(this.t * 9.1 + L.x) * Math.sin(this.t * 5.3) + 0.06 * Math.sin(this.t * 17);
        else { const c = (this.t * 1.7) % 1, on = c < 0.5; s = on ? q.s.a : q.s.b; const u = (c % 0.5) * 2; a = Math.max(0, Math.sin(u * Math.PI)) * 0.95; }
        l.globalAlpha = a; l.drawImage(s, L.x - L.r, L.y - L.r, L.r * 2, L.r * 2);
      }
      l.globalAlpha = 1;
      for (const e of sim.ents) if (e.lightOn && sim.alive(e)) this.torch(l, e);
      if (sim.drone && sim.drone.up && sim.drone.lamp) this.torch(l, sim.drone, sim.drone.t.lamp);
      for (const e of this.fx) if (e.k === 'glow') { const q = l.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r), a = Math.min(1, e.a * (e.t / e.T)); q.addColorStop(0, `rgba(${e.c},${a})`); q.addColorStop(0.3, `rgba(${e.c},${a * 0.45})`); q.addColorStop(1, `rgba(${e.c},0)`); l.fillStyle = q; l.fillRect(e.x - e.r, e.y - e.r, e.r * 2, e.r * 2); }
      // a little fill on yourself, so you never lose your own silhouette
      { const q = l.createRadialGradient(p.x, p.y, 0, p.x, p.y, 0.9); q.addColorStop(0, 'rgba(120,128,138,.55)'); q.addColorStop(1, 'rgba(120,128,138,0)'); l.fillStyle = q; l.fillRect(p.x - 0.9, p.y - 0.9, 1.8, 1.8); }
      // and enough on anyone in plain view that a dark room never hides a person you are looking straight at
      const eye = fly || p, fill = (e, r, c) => { const q = l.createRadialGradient(e.x, e.y, 0, e.x, e.y, r); q.addColorStop(0, `rgba(${c})`); q.addColorStop(1, 'rgba(0,0,0,0)'); l.fillStyle = q; l.fillRect(e.x - r, e.y - r, r * 2, r * 2); };
      for (const e of sim.ents) if (e !== p && sim.world.los(eye.x, eye.y, e.x, e.y)) fill(e, 0.75, fly ? '235,235,235,.95' : sim.alive(e) ? '116,124,134,.5' : '116,124,134,.22');
      if (fly) { l.fillStyle = 'rgb(70,74,76)'; l.fillRect(ox, oy, W / z, H / z); }
      if (p.nvg && !fly) { l.fillStyle = 'rgb(120,130,126)'; l.fillRect(ox, oy, W / z, H / z); }
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.drawImage(this.light, 0, 0, W, H);
      g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.1; g.drawImage(this.light, 0, 0, W, H); g.globalAlpha = 1; // haze in the beams
      g.globalCompositeOperation = 'lighter'; g.setTransform(z, 0, 0, z, -ox * z, -oy * z); this.hot(g, dt);
      g.setTransform(1, 0, 0, 1, 0, 0);
      if (p.nvg || fly) { g.globalCompositeOperation = 'color'; g.fillStyle = fly ? '#93a0a2' : '#9fc4b6'; g.fillRect(0, 0, W, H); }

      /* what you can see */
      const m = this.kg; m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, this.mask.width, this.mask.height); m.setTransform(lz, 0, 0, lz, -ox * lz, -oy * lz);
      for (const q of polys) { const G = m.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.r); G.addColorStop(0, '#000'); G.addColorStop(q.soft, '#000'); G.addColorStop(1, 'rgba(0,0,0,0)'); m.fillStyle = G; SW.tracePoly(m, q.pts, 1, 0, 0); m.fill(); }
      g.globalCompositeOperation = 'destination-in'; g.drawImage(this.mask, 0, 0, W, H);

      /* static, then everything on top of it. Ground you can never reach stays plain black. */
      const o = this.g; o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1;
      o.fillStyle = '#000'; o.fillRect(0, 0, W, H); o.save();
      if (this.def.area) { o.beginPath(); for (const r of this.def.area) o.rect((r[0] - ox) * z, (r[1] - oy) * z, r[2] * z, r[3] * z); o.clip(); }
      this.stT -= dt; if (this.stT <= 0) { this.stT = 1 / 14; this.stI = (this.stI + 1 + Math.floor(Math.random() * 3)) % 4; this.stO = [Math.floor(Math.random() * 256), Math.floor(Math.random() * 256)]; }
      const gs = Math.max(1.5, 1.9 * this.k); this.noise(o, gs, 0, 0, W, H);
      const by = ((this.t * 0.16) % 1.3) * H - H * 0.15, band = o.createLinearGradient(0, by - H * 0.1, 0, by + H * 0.1); band.addColorStop(0, 'rgba(150,165,170,0)'); band.addColorStop(0.5, 'rgba(150,165,170,.07)'); band.addColorStop(1, 'rgba(150,165,170,0)'); o.fillStyle = band; o.fillRect(0, by - H * 0.1, W, H * 0.2);
      o.setTransform(z, 0, 0, z, -ox * z, -oy * z); o.globalAlpha = 0.34; o.drawImage(this.mem, 0, 0, this.def.w, this.def.h); o.globalAlpha = 1;
      o.globalCompositeOperation = 'color-dodge';
      this.pings = this.pings.filter((q) => (q.t -= dt) > 0);
      for (const q of this.pings) { const u = 1 - q.t / q.T, r = q.r * (0.4 + u * 0.9), a = (1 - u) * 0.72, G = o.createRadialGradient(q.x, q.y, r * 0.25, q.x, q.y, r); G.addColorStop(0, `rgba(170,175,170,${a * 0.6})`); G.addColorStop(0.75, `rgba(200,205,200,${a})`); G.addColorStop(1, 'rgba(0,0,0,0)'); o.fillStyle = G; o.fillRect(q.x - r, q.y - r, r * 2, r * 2); }
      o.globalCompositeOperation = 'source-over'; o.setTransform(1, 0, 0, 1, 0, 0); o.drawImage(this.view, 0, 0); o.restore();
      if (!this.o.bare) { this.marks(o, ox, oy); this.spots(o, ox, oy, eye); }
      o.setTransform(1, 0, 0, 1, 0, 0); o.fillStyle = this.vig; o.fillRect(0, 0, W, H);
      this.hurt = Math.max(0, this.hurt - dt * 0.8); const low = p.hp < 100 ? (1 - Math.max(0, p.hp) / 100) * 0.35 : 0, red = this.hurt * 0.5 + low * (0.75 + 0.25 * Math.sin(this.t * 5));
      if (red > 0.01) { const q = o.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, W * 0.62); q.addColorStop(0, 'rgba(90,0,0,0)'); q.addColorStop(1, `rgba(90,4,4,${red})`); o.fillStyle = q; o.fillRect(0, 0, W, H); }
      if (this.white > 0) { this.white -= dt * 0.38; o.fillStyle = `rgba(245,247,244,${clamp(this.white, 0, 1)})`; o.fillRect(0, 0, W, H); }
      if (this.cut > 0) { this.cut -= dt; o.globalAlpha = clamp(this.cut * 3.4, 0, 1); this.noise(o, gs * 1.4, 0, 0, W, H); o.globalAlpha = 1; } // the feed cutting over
      if (p.hp <= 0) { const a = clamp((sim.failT || 0) / 2.4, 0, 1); o.globalAlpha = a; this.noise(o, gs, 0, 0, W, H); o.globalAlpha = 1; }
    }
    noise(o, gs, x, y, w, h) { o.save(); o.translate(-this.stO[0] * gs, -this.stO[1] * gs); o.scale(gs, gs); o.imageSmoothingEnabled = false; o.fillStyle = o.createPattern(staticTiles()[this.stI], 'repeat'); o.fillRect(this.stO[0] + x / gs, this.stO[1] + y / gs, w / gs, h / gs); o.restore(); }

    sight() {
      const p = this.sim.player, w = this.sim.world, out = [];
      if (this.o.eye) { const e = this.o.eye; out.push({ x: e.x, y: e.y, r: e.r, soft: 0.6, pts: this.cone(e.x, e.y, e.a, e.half, e.r) }); return out; }
      if (this.o.front) { out.push({ x: p.x, y: p.y, r: 13.5, soft: 0.72, pts: this.cone(p.x, p.y, p.a, 0.91, 13.5) }, { x: p.x, y: p.y, r: 1.25, soft: 0.45, pts: SW.castPoly(w, p.x, p.y, 0, TAU, 1.25, 0.12, 0.16) }); return out; }
      if (this.flying) { const d = this.sim.drone; out.push({ x: d.x, y: d.y, r: d.t.sees + 1.5, soft: 0.68, pts: SW.castPoly(w, d.x, d.y, 0, TAU, d.t.sees + 1.5, 0.0085, 0.23) }); return out; }
      // You see in every direction. Only walls, closed doors and distance hide things. Aiming through an optic reaches further.
      const wp = this.sim.weapon(), all = 13.5;
      out.push({ x: p.x, y: p.y, r: all, soft: 0.72, pts: SW.castPoly(w, p.x, p.y, 0, TAU, all, 0.0085, 0.23) });
      if (p.ads && wp.range > all) out.push({ x: p.x, y: p.y, r: wp.range, soft: 0.72, pts: this.cone(p.x, p.y, p.a, (wp.fov / 2) * (Math.PI / 180), wp.range) });
      if (p.mirror) out.push({ x: p.mirror.x, y: p.mirror.y, r: 8, soft: 0.6, pts: this.cone(p.mirror.x, p.mirror.y, p.mirror.a, 0.72, 8) });
      return out;
    }
    cone(x, y, a, half, r) { const c = SW.castPoly(this.sim.world, x, y, a - half, a + half, r, 0.0075, 0.23), q = new Float32Array(c.length + 2); q[0] = x; q[1] = y; q.set(c, 2); return q; }
    remember(polys) {
      const s = this.seen.getContext('2d'); s.fillStyle = '#000'; for (const q of polys) { SW.tracePoly(s, q.pts, LP, 0, 0); s.fill(); }
      const m = this.mem.getContext('2d'); m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, this.mem.width, this.mem.height); m.drawImage(this.walls, 0, 0); m.globalCompositeOperation = 'destination-in'; m.drawImage(this.seen, 0, 0);
    }
    torch(l, e, reach) {
      const r = reach || (e.type === 'player' ? this.sim.weapon().light : 10); if (!r) return;
      const x = e.x + Math.cos(e.a) * 0.3, y = e.y + Math.sin(e.a) * 0.3;
      const pts = SW.castPoly(this.sim.world, x, y, e.a - 0.44, e.a + 0.44, r, 0.014, 0.24);
      l.save(); l.beginPath(); l.moveTo(x, y); for (let i = 0; i < pts.length; i += 2) l.lineTo(pts[i], pts[i + 1]); l.clip(); l.translate(x, y); l.rotate(e.a); l.drawImage(beam(), 0, -r / 2, r, r); l.restore();
      const b = l.createRadialGradient(x, y, 0, x, y, 2.2); b.addColorStop(0, 'rgba(200,205,210,.2)'); b.addColorStop(1, 'rgba(200,205,210,0)'); l.fillStyle = b; l.fillRect(x - 2.2, y - 2.2, 4.4, 4.4);
    }
    growPools(dt) {
      if (!SW.save.settings.blood) return;
      for (const q of this.pools) { q.t += dt; const want = q.max * (1 - Math.exp(-q.t / 7)); if (want - q.r < 0.018) continue; q.r = want; const g = this.mg; g.fillStyle = 'rgba(62,5,5,.42)'; g.beginPath(); for (let i = 0; i <= 26; i++) { const a = (i / 26) * TAU, r = q.r * (0.78 + 0.16 * Math.sin(a * 3 + q.seed) + 0.09 * Math.sin(a * 7 + q.seed * 2)); g.lineTo((q.x + Math.cos(a) * r) * PX, (q.y + Math.sin(a) * r) * PX); } g.fill(); g.fillStyle = 'rgba(170,70,60,.05)'; g.beginPath(); g.ellipse((q.x - q.r * 0.2) * PX, (q.y - q.r * 0.2) * PX, q.r * 24, q.r * 14, 0.6, 0, TAU); g.fill(); }
      this.pools = this.pools.filter((q) => q.t < 30);
    }
    things(g) {
      const sim = this.sim;
      for (const it of sim.items) if (!it.got) { const s = SW.gunSprite(it.gun); g.save(); g.translate(it.x, it.y); g.rotate(it.a); g.drawImage(s, -s.mw / 2, -s.mh / 2, s.mw, s.mh); g.restore(); }
      for (const v of sim.evidence) if (!v.got) {
        g.save(); g.translate(v.x, v.y); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 4;
        if (v.t === 'phone') { g.rotate(0.5); g.fillStyle = '#16181a'; g.fillRect(-0.05, -0.09, 0.1, 0.18); g.fillStyle = '#a8cbe8'; g.fillRect(-0.04, -0.07, 0.08, 0.12); }
        else if (v.t === 'ledger') { g.rotate(-0.25); g.fillStyle = '#d6d0bd'; g.fillRect(-0.16, -0.12, 0.32, 0.24); g.shadowBlur = 0; g.fillStyle = '#555'; g.fillRect(-0.005, -0.12, 0.01, 0.24); for (let i = 0; i < 6; i++) { g.fillRect(-0.14, -0.09 + i * 0.032, 0.11, 0.006); g.fillRect(0.03, -0.09 + i * 0.032, 0.09, 0.006); } }
        else if (v.t === 'letters') { for (let i = 0; i < 3; i++) { g.rotate(0.22); g.fillStyle = '#d8d0b8'; g.fillRect(-0.09, -0.12, 0.18, 0.24); g.shadowBlur = 0; g.fillStyle = 'rgba(30,30,50,.6)'; for (let l = 0; l < 6; l++) g.fillRect(-0.06, -0.09 + l * 0.03, 0.1 + ((l * 7) % 4) / 100, 0.007); } g.fillStyle = '#3b3f8a'; g.beginPath(); g.arc(0.03, 0.08, 0.02, 0, TAU); g.fill(); }
        else if (v.t === 'radio') { g.rotate(-0.4); g.fillStyle = '#1c1e20'; g.fillRect(-0.045, -0.08, 0.09, 0.19); g.fillRect(-0.035, -0.23, 0.02, 0.16); g.fillStyle = '#d98c3a'; g.fillRect(-0.03, -0.05, 0.06, 0.035); }
        else if (v.t === 'vestparts') { for (let i = 0; i < 4; i++) { g.fillStyle = '#b3a27c'; g.fillRect(-0.2 + i * 0.1, -0.06, 0.08, 0.14); g.fillStyle = '#8f2f25'; g.fillRect(-0.2 + i * 0.1, 0, 0.08, 0.016); } g.strokeStyle = '#b8322a'; g.lineWidth = 0.01; g.beginPath(); g.moveTo(-0.2, -0.08); g.bezierCurveTo(-0.05, -0.2, 0.1, 0.05, 0.22, -0.12); g.stroke(); }
        else if (v.t === 'ids') { for (let i = 0; i < 4; i++) { g.rotate(0.12); g.fillStyle = ['#5b1f24', '#23402f', '#1f2f52', '#5b1f24'][i]; g.fillRect(-0.06, -0.085, 0.12, 0.17); } g.fillStyle = '#b98d5a'; g.fillRect(-0.07, -0.01, 0.14, 0.014); }
        else { g.fillStyle = 'rgba(215,225,230,.5)'; g.fillRect(-0.13, -0.09, 0.26, 0.18); g.fillStyle = '#6f9bd0'; for (let i = 0; i < 40; i++) g.fillRect(-0.11 + ((i * 37) % 22) / 100, -0.07 + ((i * 53) % 14) / 100, 0.016, 0.016); }
        g.restore();
      }
      for (const q of sim.traps) if (!q.off) { // disturbed dirt, a jug, and a wire
        g.save(); g.translate(q.x, q.y); g.rotate(q.a || 0); const d = g.createRadialGradient(0, 0, 0.05, 0, 0, 0.36); d.addColorStop(0, 'rgba(48,34,20,.75)'); d.addColorStop(1, 'rgba(48,34,20,0)'); g.fillStyle = d; g.fillRect(-0.4, -0.4, 0.8, 0.8);
        g.fillStyle = '#c9a53a'; g.beginPath(); g.roundRect(-0.13, 0.05, 0.2, 0.15, 0.03); g.fill(); g.fillStyle = 'rgba(70,50,20,.6)'; g.fillRect(-0.13, 0.12, 0.2, 0.08); g.fillStyle = '#6d5a3c'; g.fillRect(-0.24, -0.1, 0.48, 0.05); g.strokeStyle = '#b9b2a0'; g.lineWidth = 0.011; g.beginPath(); g.moveTo(-0.2, -0.07); g.quadraticCurveTo(-0.22, 0.06, -0.1, 0.1); g.stroke();
        if (q.known) { g.strokeStyle = 'rgba(226,70,50,.9)'; g.lineWidth = 0.02; g.beginPath(); g.arc(0, 0, 0.38 + Math.sin(this.t * 5) * 0.02, 0, TAU); g.stroke(); } g.restore();
      }
      for (const n of sim.nades) { g.save(); g.translate(n.x, n.y); g.rotate(n.spin); g.fillStyle = n.sting ? '#1c1d1f' : '#8d9396'; g.beginPath(); g.roundRect(-0.07, -0.03, 0.14, 0.06, 0.015); g.fill(); g.fillStyle = '#c9b54a'; g.fillRect(-0.02, -0.03, 0.02, 0.06); g.restore(); }
      for (const c of sim.charges) { g.save(); g.translate(c.d.cx - c.d.nx * 0.16, c.d.cy - c.d.ny * 0.16); g.fillStyle = '#4d5a3c'; g.fillRect(-0.09, -0.09, 0.18, 0.18); g.fillStyle = Math.sin(this.t * 12) > 0 ? '#e33' : '#511'; g.fillRect(-0.02, -0.02, 0.04, 0.04); g.restore(); }
    }
    doors(g) {
      for (const d of this.sim.world.doors) {
        const h = d.dir === 'h', hx = h ? d.x : d.x + 0.125, hy = h ? d.y + 0.125 : d.y;
        g.save();
        if (d.broken) { g.translate(d.cx + d.nx * d.swing * 0.85, d.cy + d.ny * d.swing * 0.85); g.rotate(0.35 + (h ? 0 : 1.2)); this.leaf(g, -0.5, -0.4, 1, 0.8, d, true); }
        else {
          g.translate(hx, hy); const a0 = h ? 0 : Math.PI / 2, sw = h ? d.swing : -d.swing; g.rotate(a0 + sw * d.open * 1.62); this.leaf(g, 0, -0.035, d.len, 0.07, d, false);
          if (d.wedged) { g.fillStyle = '#c98a2b'; g.fillRect(d.len * 0.7, 0.03, 0.12, 0.06); }
        }
        g.restore();
      }
    }
    leaf(g, x, y, w, h, d, flat) {
      g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 10 * this.k; g.fillStyle = d.heavy ? '#5a2f28' : '#8b7355'; g.fillRect(x, y, w, h); g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x, y, w, 0.012);
      if (flat) { g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 0.015; g.strokeRect(x + 0.1, y + 0.1, w * 0.36, h - 0.2); g.strokeRect(x + w * 0.54, y + 0.1, w * 0.36, h - 0.2); }
      else { g.fillStyle = '#c9b27a'; g.fillRect(x + w - 0.12, y - 0.025, 0.05, h + 0.05); if (d.padlock) { g.fillStyle = '#a5a8aa'; g.fillRect(x + w - 0.24, y - 0.05, 0.09, h + 0.1); } }
    }
    look(e) { const p = this.sim.player; if (e.type === 'player' || e.type === 'mate') return SW.opLook(e.uniform, e.type === 'mate' || e.nvgOk, !!p.nvg, e.type === 'mate' ? '#6f8f9a' : '', this.def.chapter === 'afghan'); return SW.civLook(e); }
    body(g, e) {
      const s = SW.person(this.look(e), 'dead'); g.save(); g.translate(e.x, e.y); g.rotate((e.fallA || 0) + (e.fallS > 0.5 ? 0.35 : Math.PI - 0.3)); if (e.fallS * 4 % 1 > 0.5) g.scale(1, -1); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 8 * this.k; g.drawImage(s, -s.mw / 2, -s.mh / 2, s.mw, s.mh); g.restore();
    }
    person(g, e) {
      const k = this.look(e); let pose = 'aim', gun = 'pistol', go = {};
      if (e.type === 'player') { const w = this.sim.weapon(); gun = w.family; go = { len: w.barrel > 12 ? 0.6 : 0.5, optic: w.mods.optic, supp: w.suppressed, light: !!w.light, c: SW.ATTACH.finish.options[w.mods.finish || 'black'].c[0] }; if (e.low || e.swapT > 0 || e.reloadT > 0 || (e.useT > 0) || e.toolT > 0 || e.bandT > 0) pose = 'low'; if (this.sim.flying) { pose = 'stand'; gun = 'phone'; } }
      else if (e.type === 'mate') { gun = e.weapon.family; go = { len: 0.5, optic: 't2', light: true, supp: e.weapon.suppressed }; if (e.cuffing || (e.speed > 2.6 && e.react <= 0)) pose = 'low'; }
      else if (e.state === 'surrender' || e.state === 'comply') pose = 'hands';
      else if (e.state === 'cuffed') pose = 'cuffed';
      else if (e.stunT > 0 || e.state === 'cower') pose = 'cower';
      else if (e.type === 'civ') { pose = 'stand'; gun = e.holds || e.bolts ? 'phone' : ''; }
      else if (e.gun === 'vest') { [gun, go] = SW.THREAT_ART.vest; pose = 'low'; }
      else { [gun, go] = SW.THREAT_ART[e.gun]; pose = e.state === 'idle' ? 'low' : 'aim'; }
      g.save(); g.translate(e.x, e.y);
      const q = g.createRadialGradient(0.05, 0.08, 0.05, 0.05, 0.08, 0.42); q.addColorStop(0, 'rgba(0,0,0,.72)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(-0.5, -0.5, 1, 1);
      if (pose === 'aim' || pose === 'low' || pose === 'stand') { const b = SW.boot(k.legs, k.boot), sw = Math.sin(e.walk * 4.36) * Math.min(1, e.speed / 1.3) * 0.17; g.save(); g.rotate(e.a); for (const s of [-1, 1]) g.drawImage(b, -0.2 + sw * s, s * 0.1 - b.mh / 2, b.mw, b.mh); g.restore(); }
      g.rotate(e.a + (e.flinch > 0 ? Math.sin(e.flinch * 40) * 0.12 : 0));
      const s = SW.person(k, pose, gun, go), br = Math.sin(this.t * 2 + e.id) * 0.004; g.drawImage(s, -s.mw / 2 + br, -s.mh / 2, s.mw, s.mh); g.restore();
    }
    particles(g, dt) {
      this.parts = this.parts.filter((q) => {
        q.t -= dt; q.x += q.vx * dt; q.y += q.vy * dt;
        if (q.k === 'puff') { const f = Math.pow(0.12, dt); q.vx *= f; q.vy *= f; const u = q.t / q.T, r = q.r * (1.9 - u); if (u > 0) { g.fillStyle = `rgba(${q.c},${q.a * u * 0.55})`; g.beginPath(); g.arc(q.x, q.y, r, 0, TAU); g.fill(); g.beginPath(); g.arc(q.x, q.y, r * 0.55, 0, TAU); g.fill(); } }
        else if (q.k === 'mist') { g.fillStyle = `rgba(120,8,8,${(q.t / q.T) * 0.6})`; g.beginPath(); g.arc(q.x, q.y, Math.max(0.005, q.r), 0, TAU); g.fill(); }
        else { q.a += dt * 20; const f = Math.pow(0.02, dt); q.vx *= f; q.vy *= f; const T = q.t <= 0 ? this.mg : g; T.save(); if (T === this.mg) T.scale(PX, PX); T.translate(q.x, q.y); T.rotate(q.a); T.fillStyle = q.shell ? '#a8322a' : '#c39a45'; T.fillRect(-0.022, -0.008, q.shell ? 0.06 : 0.044, q.shell ? 0.022 : 0.015); T.restore(); }
        return q.t > 0;
      });
    }
    hot(g, dt) { // light sources and tracers: never darkened
      const p = this.sim.player, w = this.sim.weapon();
      for (const e of this.fx) {
        if (e.k === 'tracer') { g.strokeStyle = 'rgba(255,214,150,.5)'; g.lineWidth = 0.022; g.beginPath(); g.moveTo(e.x1, e.y1); g.lineTo(e.x2, e.y2); g.stroke(); }
        else if (e.k === 'muzzle' && e.f > 0.05) { g.save(); g.translate(e.x, e.y); g.rotate(e.a); const L = (e.big ? 0.62 : 0.42) * Math.min(1.2, e.f + 0.15) * (0.7 + Math.random() * 0.5), q = g.createRadialGradient(0.05, 0, 0, 0.05, 0, L); q.addColorStop(0, 'rgba(255,250,225,1)'); q.addColorStop(0.3, 'rgba(255,200,110,.8)'); q.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(-0.02, -0.02); g.quadraticCurveTo(L * 0.4, -L * 0.3, L, 0); g.quadraticCurveTo(L * 0.4, L * 0.3, -0.02, 0.02); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, 0); g.lineTo(L * 0.42, s * L * 0.42); g.lineTo(L * 0.22, 0); g.fill(); } g.restore(); }
        else if (e.k === 'spark') { g.strokeStyle = 'rgba(255,210,130,.9)'; g.lineWidth = 0.012; for (let i = 0; i < 5; i++) { const a = Math.atan2(e.ny, e.nx) + (Math.random() - 0.5) * 2, r = 0.1 + Math.random() * 0.25; g.beginPath(); g.moveTo(e.x, e.y); g.lineTo(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r); g.stroke(); } }
      }
      this.fx = this.fx.filter((e) => (e.t -= dt) > 0);
      if (w.laser && p.lightOn && !p.low && p.hp > 0) { const x = p.x + Math.cos(p.a) * 0.6 - Math.sin(p.a) * 0.1, y = p.y + Math.sin(p.a) * 0.6 + Math.cos(p.a) * 0.1, d = this.sim.world.cast(x, y, Math.cos(p.a), Math.sin(p.a), 20, 'sight'), X = x + Math.cos(p.a) * d, Y = y + Math.sin(p.a) * d; g.strokeStyle = 'rgba(70,255,110,.2)'; g.lineWidth = 0.014; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); g.fillStyle = 'rgba(120,255,150,.9)'; g.beginPath(); g.arc(X, Y, 0.035, 0, TAU); g.fill(); }
    }
    /* The drone from above: body, arms and four blurred rotors, or the Black Hornet's single one. */
    quad(g, d) {
      const s = d.t.span / 2, spin = this.t * 47; g.save(); g.translate(d.x + 0.05, d.y + 0.09); g.fillStyle = 'rgba(0,0,0,.34)'; g.beginPath(); g.arc(0, 0, s * 1.15, 0, TAU); g.fill(); g.restore();
      g.save(); g.translate(d.x, d.y); g.rotate(d.a); const tilt = Math.min(0.12, d.speed * 0.03); g.scale(1.45 - tilt, 1.45); // drawn a little over size so it can be followed
      const rotor = (x, y, r) => { g.fillStyle = 'rgba(190,200,205,.13)'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = 'rgba(215,222,226,.34)'; g.lineWidth = r * 0.12; for (let i = 0; i < 2; i++) { const a = spin + x * 9 + i * Math.PI / 2; g.beginPath(); g.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke(); } };
      if (d.t.heli) { g.fillStyle = '#6c705f'; g.beginPath(); g.ellipse(s * 0.2, 0, s * 0.62, s * 0.2, 0, 0, TAU); g.fill(); g.fillRect(-s * 1.05, -s * 0.045, s * 0.9, s * 0.09); g.fillStyle = '#181a1b'; g.beginPath(); g.arc(s * 0.72, 0, s * 0.13, 0, TAU); g.fill(); rotor(s * 0.1, 0, s * 0.8); rotor(-s * 1.02, 0, s * 0.18); }
      else {
        g.strokeStyle = '#3c4145'; g.lineWidth = s * 0.17; for (const [x, y] of [[0.7, 0.66], [0.7, -0.66], [-0.7, 0.66], [-0.7, -0.66]]) { g.beginPath(); g.moveTo(0, 0); g.lineTo(x * s, y * s); g.stroke(); }
        g.fillStyle = '#53595e'; g.beginPath(); g.roundRect(-s * 0.56, -s * 0.27, s * 1.16, s * 0.54, s * 0.12); g.fill(); g.fillStyle = '#747b80'; g.fillRect(-s * 0.4, -s * 0.15, s * 0.62, s * 0.3); g.fillStyle = d.lamp ? '#f4f8ff' : '#9aa4aa'; g.fillRect(s * 0.54, -s * 0.18, s * 0.09, s * 0.36);
        for (const [x, y] of [[0.7, 0.66], [0.7, -0.66], [-0.7, 0.66], [-0.7, -0.66]]) { g.strokeStyle = 'rgba(120,128,132,.8)'; g.lineWidth = s * 0.06; g.beginPath(); g.arc(x * s, y * s, s * 0.44, 0, TAU); g.stroke(); rotor(x * s, y * s, s * 0.4); }
      }
      g.restore(); if (Math.sin(this.t * 6) > 0.6) { g.fillStyle = 'rgba(230,80,60,.9)'; g.beginPath(); g.arc(d.x - Math.cos(d.a) * s * 0.5, d.y - Math.sin(d.a) * s * 0.5, 0.014, 0, TAU); g.fill(); }
    }
    wreck(g) { const d = this.sim.drone; if (!d || d.up) return; g.save(); g.translate(d.x, d.y); g.rotate(d.fallA); g.scale(1, 0.72); const s = d.t.span / 2; g.fillStyle = '#25282b'; g.fillRect(-s * 0.5, -s * 0.24, s, s * 0.48); g.strokeStyle = '#2d3134'; g.lineWidth = s * 0.14; for (const [x, y] of [[0.7, 0.5], [0.62, -0.7], [-0.7, 0.66]]) { g.beginPath(); g.moveTo(0, 0); g.lineTo(x * s, y * s); g.stroke(); g.beginPath(); g.arc(x * s, y * s, s * 0.34, 0.4, 4.6); g.stroke(); } g.restore(); }
    /* People the drone has seen stay marked for a few seconds after the walls hide them again. */
    spots(o, ox, oy, eye) {
      const z = this.z, t = this.sim.t; o.setTransform(1, 0, 0, 1, 0, 0);
      for (const e of this.sim.ents) {
        if (!e.spot || t - e.spot.t > 6 || !this.sim.alive(e) || e.state === 'cuffed' || (this.sim.world.los(eye.x, eye.y, e.x, e.y) && SW.dist(eye, e) < 12)) continue;
        const x = (e.spot.x - ox) * z, y = (e.spot.y - oy) * z, r = 0.26 * z, a = clamp(1.25 - (t - e.spot.t) / 6, 0, 1); o.strokeStyle = e.spot.arm ? `rgba(226,92,70,${a})` : `rgba(217,214,203,${a * 0.8})`; o.lineWidth = 1.7 * this.k;
        for (let i = 0; i < 4; i++) { o.save(); o.translate(x, y); o.rotate((i * Math.PI) / 2); o.beginPath(); o.moveTo(r, r * 0.45); o.lineTo(r, r); o.lineTo(r * 0.45, r); o.stroke(); o.restore(); }
      }
    }
    marks(o, ox, oy) { // teammates stay on your headset map even inside the static
      const z = this.z; o.setTransform(1, 0, 0, 1, 0, 0);
      for (const m of this.sim.mates) {
        if (!this.sim.alive(m)) continue; const x = (m.x - ox) * z, y = (m.y - oy) * z, r = 0.3 * z; o.save(); o.translate(x, y);
        o.rotate(m.a); o.strokeStyle = 'rgba(134,172,186,.85)'; o.lineWidth = 1.6 * this.k; o.beginPath(); o.arc(0, 0, r, -0.5, 0.5); o.stroke(); o.rotate(-m.a);
        o.fillStyle = 'rgba(160,190,200,.8)'; o.font = `${10.5 * this.k}px "B612 Mono", monospace`; o.textAlign = 'center'; o.fillText(m.name.toUpperCase(), 0, r + 13 * this.k); o.restore();
      }
    }
  };
})(window);
