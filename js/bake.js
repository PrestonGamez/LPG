/* Paints the level once into a big canvas, and each light once into a small one.
   Per frame the game only copies from these, which is what keeps it cool. */
(function (root) {
  const SW = root.SW, PX = 64, TAU = SW.TAU;
  SW.PX = PX;
  SW.canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

  SW.noiseTile = (size, f) => {
    const c = SW.canvas(size, size), g = c.getContext('2d'), im = g.createImageData(size, size), d = im.data;
    for (let i = 0; i < d.length; i += 4) { const [v, a] = f(Math.random()); d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = a; }
    g.putImageData(im, 0, 0); return c;
  };
  let grain;
  SW.grain = () => grain || (grain = SW.noiseTile(256, (r) => [r > 0.5 ? 255 : 0, Math.abs(r - 0.5) * 60]));

  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = (v) => SW.clamp(Math.round(v * k), 0, 255); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
  SW.shade = shade;
  SW.fade = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  SW.rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };

  SW.bakeMap = (world, seed) => {
    const def = world.def, W = def.w * PX, H = def.h * PX, rnd = SW.rng(seed || 5);
    const cv = SW.canvas(W, H), g = cv.getContext('2d');
    const R = (a, b) => rnd.range(a, b);
    const speck = (x, y, w, h, n, cols, s0, s1) => { for (let i = 0; i < n; i++) { g.fillStyle = rnd.pick(cols); const s = R(s0, s1); g.fillRect(x + rnd() * w, y + rnd() * h, s, s); } };
    const stain = (x, y, r, c, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(0.45, SW.fade(c, 0.75)); q.addColorStop(1, SW.fade(c, 0)); g.globalAlpha = a; g.fillStyle = q; g.beginPath(); g.ellipse(x, y, r, r * R(0.6, 1), R(0, 3), 0, TAU); g.fill(); g.globalAlpha = 1; };
    const grainOver = (x, y, w, h, a) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.globalAlpha = a; g.fillStyle = g.createPattern(SW.grain(), 'repeat'); g.fillRect(x, y, w, h); g.restore(); };

    /* ground */
    const desert = def.ground === 'desert', mud = def.wall === 'mud';
    g.fillStyle = desert ? '#85745a' : '#3c4434'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) stain(rnd() * W, rnd() * H, R(60, 190), desert ? rnd.pick(['#6f5f48', '#97866a']) : rnd.chance(0.5) ? '#2e3528' : '#4d4a38', 0.5);
    if (desert) { speck(0, 0, W, H, 9000, ['rgba(60,46,30,.35)', 'rgba(190,170,135,.3)'], 1, 3); grainOver(0, 0, W, H, 0.9); }
    else { g.lineWidth = 1; for (let i = 0; i < 15000; i++) { const x = rnd() * W, y = rnd() * H; g.strokeStyle = rnd.pick(['#4e5a3f', '#2c3326', '#5a5d44', '#39422f']); g.beginPath(); g.moveTo(x, y); g.lineTo(x + R(-3, 3), y - R(2, 6)); g.stroke(); }
    const sy = 22 * PX; g.fillStyle = '#77756f'; g.fillRect(0, sy, W, 0.75 * PX); g.fillStyle = '#4b4d50'; g.fillRect(0, sy + 0.75 * PX, W, H);
    for (let x = 0; x < W; x += 1.5 * PX) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x, sy, 2, 0.75 * PX); } g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, sy + 0.72 * PX, W, 3);
    grainOver(0, sy, W, H - sy, 0.8); }

    const floors = {
      wood(x, y, w, h) {
        const horiz = w > h, pw = 8;
        for (let k = 0; k < (horiz ? h : w); k += pw) {
          let t = -R(0, 90);
          while (t < (horiz ? w : h)) {
            const L = R(70, 150), v = R(0.78, 1.08); g.fillStyle = shade('#7d6247', v);
            const a = Math.max(0, t), b = Math.min(horiz ? w : h, t + L);
            if (b > a) { if (horiz) g.fillRect(x + a, y + k, b - a - 1, pw - 1); else g.fillRect(x + k, y + a, pw - 1, b - a - 1); }
            t += L;
          }
        }
        grainOver(x, y, w, h, 0.5); for (let i = 0; i < 5; i++) stain(x + rnd() * w, y + rnd() * h, R(14, 40), '#2f2115', 0.25);
      },
      carpet(x, y, w, h, c) { g.fillStyle = c || '#746b5e'; g.fillRect(x, y, w, h); speck(x, y, w, h, (w * h) / 26, ['rgba(255,255,255,.07)', 'rgba(0,0,0,.13)'], 1, 2.4); grainOver(x, y, w, h, 0.9); for (let i = 0; i < 9; i++) stain(x + rnd() * w, y + rnd() * h, R(12, 52), '#3b3024', R(0.12, 0.3)); },
      dirt(x, y, w, h) { // swept earth with wheel ruts and footprints
        g.fillStyle = '#8c7a5e'; g.fillRect(x, y, w, h); for (let i = 0; i < 16; i++) stain(x + rnd() * w, y + rnd() * h, R(40, 130), rnd.pick(['#75644b', '#9c8a6c', '#6a5a44']), 0.4); speck(x, y, w, h, (w * h) / 190, ['rgba(58,44,28,.4)', 'rgba(196,178,142,.35)'], 1, 3.4); grainOver(x, y, w, h, 1);
        for (let i = 0; i < 60; i++) { g.save(); g.translate(x + rnd() * w, y + rnd() * h); g.rotate(rnd() * TAU); g.fillStyle = 'rgba(50,38,24,.16)'; g.beginPath(); g.ellipse(0, 0, 8, 3.2, 0, 0, TAU); g.fill(); g.restore(); }
      },
      packed(x, y, w, h) { g.fillStyle = '#75654e'; g.fillRect(x, y, w, h); for (let i = 0; i < 10; i++) stain(x + rnd() * w, y + rnd() * h, R(20, 90), rnd.pick(['#5e5140', '#86755b']), 0.4); grainOver(x, y, w, h, 1); },
      straw(x, y, w, h) { floors.packed(x, y, w, h); g.lineWidth = 1.2; for (let i = 0; i < (w * h) / 70; i++) { const a = x + rnd() * w, b = y + rnd() * h, t = rnd() * TAU; g.strokeStyle = rnd.pick(['#b59c5c', '#8f7a45', '#c8b070', '#6e5c34']); g.beginPath(); g.moveTo(a, b); g.lineTo(a + Math.cos(t) * 8, b + Math.sin(t) * 8); g.stroke(); } },
      carpetb(x, y, w, h) { floors.carpet(x, y, w, h, '#6d6a72'); },
      tile(x, y, w, h) { const s = 20; g.fillStyle = '#6e746f'; g.fillRect(x, y, w, h); for (let j = 0; j < h; j += s) for (let i = 0; i < w; i += s) { g.fillStyle = shade('#a9b0a6', R(0.86, 1.04)); g.fillRect(x + i + 1, y + j + 1, Math.min(s - 1.5, w - i - 1), Math.min(s - 1.5, h - j - 1)); } grainOver(x, y, w, h, 0.4); for (let i = 0; i < 4; i++) stain(x + rnd() * w, y + rnd() * h, R(14, 40), '#4e4a32', 0.35); },
      lino(x, y, w, h) { const s = 32; for (let j = 0; j < h; j += s) for (let i = 0; i < w; i += s) { g.fillStyle = shade(((i + j) / s) & 1 ? '#8f8a78' : '#a39d87', R(0.94, 1.03)); g.fillRect(x + i, y + j, Math.min(s, w - i), Math.min(s, h - j)); } grainOver(x, y, w, h, 0.6); for (let i = 0; i < 10; i++) stain(x + rnd() * w, y + rnd() * h, R(8, 46), rnd.pick(['#4a3b22', '#3a2f28']), R(0.15, 0.35)); },
      concrete(x, y, w, h) {
        g.fillStyle = '#7c7d7b'; g.fillRect(x, y, w, h); for (let i = 0; i < 14; i++) stain(x + rnd() * w, y + rnd() * h, R(30, 110), rnd.pick(['#64655f', '#8c8c88']), 0.35); for (let i = 0; i < 6; i++) stain(x + rnd() * w, y + rnd() * h, R(10, 34), '#201d1a', 0.4);
        g.strokeStyle = 'rgba(30,28,26,.5)'; g.lineWidth = 1; for (let i = 0; i < 4; i++) { let a = x + rnd() * w, b = y + rnd() * h; g.beginPath(); g.moveTo(a, b); for (let k = 0; k < 9; k++) { a += R(-20, 24); b += R(-16, 20); g.lineTo(SW.clamp(a, x, x + w), SW.clamp(b, y, y + h)); } g.stroke(); } grainOver(x, y, w, h, 1);
      },
    };
    const flat = def.props.filter((p) => p.t === 'path' || p.t === 'drive');
    for (const p of flat) { g.save(); g.beginPath(); g.rect(p.x * PX, p.y * PX, p.w * PX, p.h * PX); g.clip(); floors.concrete(p.x * PX, p.y * PX, p.w * PX, p.h * PX); g.restore(); }
    for (const r of def.rooms) { g.save(); g.beginPath(); g.rect((r.x - 0.25) * PX, (r.y - 0.25) * PX, (r.w + 0.5) * PX, (r.h + 0.5) * PX); g.clip(); floors[r.floor]((r.x - 0.25) * PX, (r.y - 0.25) * PX, (r.w + 0.5) * PX, (r.h + 0.5) * PX); g.restore(); }
    // thresholds
    for (const d of world.doors) { g.fillStyle = mud ? '#5d4d38' : '#4b3c2c'; g.fillRect(d.x * PX, d.y * PX, (d.dir === 'h' ? d.len : 0.25) * PX, (d.dir === 'h' ? 0.25 : d.len) * PX); }

    /* household mess */
    const litter = (r, n) => { for (let i = 0; i < n; i++) { const x = R(r.x + 0.2, r.x + r.w - 0.2) * PX, y = R(r.y + 0.2, r.y + r.h - 0.2) * PX, k = rnd(); g.save(); g.translate(x, y); g.rotate(rnd() * TAU); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 3; g.shadowOffsetY = 1.5;
      if (k < 0.35) { g.fillStyle = shade('#cfc9b8', R(0.65, 1)); g.fillRect(-6, -8, 12, 16); g.shadowBlur = 0; g.fillStyle = 'rgba(0,0,0,.25)'; for (let l = -5; l < 6; l += 2.5) g.fillRect(-4, l, R(4, 8), 0.7); }
      else if (k < 0.6) { g.fillStyle = rnd.pick(['#5d3a1c', '#33502f', '#7b8a8c']); SW.rr(g, -7, -2.4, 10, 4.8, 2); g.fill(); g.fillRect(2, -1.2, 5, 2.4); }
      else if (k < 0.8) { g.fillStyle = rnd.pick(['#9c2f27', '#b0b3b5', '#2f4d7a']); SW.rr(g, -4, -2.4, 8, 4.8, 1.5); g.fill(); }
      else { g.fillStyle = shade('#a1835a', R(0.7, 1)); g.beginPath(); for (let q = 0; q < 7; q++) g.lineTo(Math.cos(q) * R(4, 8), Math.sin(q) * R(4, 8)); g.fill(); }
      g.restore(); } };
    for (const r of def.rooms) litter(r, mud ? 0 : { living: 26, hall: 14, kitchen: 20, garage: 15, danny: 22, locked: 18, mother: 5, bath: 5 }[r.id] || 6);

    /* contact shadow under walls and furniture */
    const solids = SW.canvas(W / 4, H / 4), sg = solids.getContext('2d'); sg.fillStyle = '#000';
    for (let y = 0; y < world.h; y++) for (let x = 0; x < world.w; x++) { const m = world.g[y * world.w + x]; if (m === 1 || m === 2 || m === 5) sg.fillRect(x * 4, y * 4, 4, 4); }
    g.save(); g.imageSmoothingEnabled = true; for (const [o, a] of [[0, 0.5], [5, 0.22], [10, 0.12], [16, 0.08]]) { g.globalAlpha = a; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]]) g.drawImage(solids, dx * o, dy * o, W, H); } g.restore();

    for (const p of def.props) if (P[p.t]) { g.save(); g.translate(p.x * PX, p.y * PX); P[p.t](g, p.w * PX, p.h * PX, p, rnd); g.restore(); }

    /* walls: cut-away tops with a lit lip, plaster inside, brick outside */
    const isW = (x, y) => { if (x < 0 || y < 0 || x >= world.w || y >= world.h) return 0; const m = world.g[y * world.w + x]; return m === 1 || m === 2 ? m : 0; }, c = PX / 4;
    for (let y = 0; y < world.h; y++) for (let x = 0; x < world.w; x++) {
      const m = isW(x, y); if (!m) continue;
      const X = x * c, Y = y * c; g.fillStyle = mud ? shade('#8a7354', R(0.94, 1.05)) : m === 1 ? shade('#5a4a43', R(0.9, 1.08)) : shade('#6d6a63', R(0.97, 1.03)); g.fillRect(X, Y, c, c);
      if (mud) { for (let q = 0; q < 5; q++) { g.fillStyle = rnd.pick(['rgba(60,44,26,.35)', 'rgba(200,176,132,.3)']); g.fillRect(X + rnd() * c, Y + rnd() * c, R(1, 5), 1.2); } }
      else if (m === 1) { g.fillStyle = 'rgba(20,14,12,.55)'; g.fillRect(X, Y + 7, c, 1.2); g.fillRect(X + (y & 1 ? 3 : 10), Y, 1.2, 8); }
      const lip = (a, b, w, h, col) => { g.fillStyle = col; g.fillRect(a, b, w, h); };
      if (!isW(x, y - 1)) lip(X, Y, c, 3, 'rgba(230,224,208,.45)'); if (!isW(x - 1, y)) lip(X, Y, 3, c, 'rgba(230,224,208,.35)');
      if (!isW(x, y + 1)) lip(X, Y + c - 3, c, 3, 'rgba(0,0,0,.45)'); if (!isW(x + 1, y)) lip(X + c - 3, Y, 3, c, 'rgba(0,0,0,.4)');
    }
    for (const w of world.windows) { const h = w.dir === 'h', x = w.x * PX, y = w.y * PX, a = (h ? w.len : 0.25) * PX, b = (h ? 0.25 : w.len) * PX; g.fillStyle = '#3c3a36'; g.fillRect(x, y, a, b); g.fillStyle = '#9fb4bd'; if (h) g.fillRect(x + 3, y + 6, a - 6, 4); else g.fillRect(x + 6, y + 3, 4, b - 6); }
    // switches and breaker
    g.fillStyle = '#d8d4c6'; for (const s of def.switches) if (!/lamp|television|lantern/.test(s.name)) g.fillRect(s.x * PX - 3, s.y * PX - 4, 5, 8);
    const br = def.breaker; if (!br.generator) { g.fillStyle = '#8b9196'; g.fillRect(br.x * PX + 6, br.y * PX - 14, 9, 28); g.fillStyle = '#3e4246'; g.fillRect(br.x * PX + 8, br.y * PX - 10, 3, 20); }
    // out of bounds is black
    g.fillStyle = '#000'; for (let y = 0; y < world.h; y++) for (let x = 0; x < world.w; x++) if (world.g[y * world.w + x] === SW.MAT.VOID) g.fillRect(x * c, y * c, c + 0.5, c + 0.5);
    return cv;
  };

  /* ---------- furniture, seen from above ---------- */
  const box = (g, x, y, w, h, c, r, sh) => { g.save(); g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = sh === undefined ? 12 : sh; g.shadowOffsetX = 2; g.shadowOffsetY = 3; const q = g.createLinearGradient(x, y, x + w * 0.5, y + h); q.addColorStop(0, SW.shade(c, 1.18)); q.addColorStop(1, SW.shade(c, 0.76)); g.fillStyle = q; SW.rr(g, x, y, w, h, r || 3); g.fill(); g.restore(); g.strokeStyle = 'rgba(255,255,255,.09)'; g.lineWidth = 1; SW.rr(g, x + 1, y + 1, w - 2, h - 2, r || 3); g.stroke(); };
  const grit = (g, x, y, w, h, a) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.globalAlpha = a || 0.5; g.fillStyle = g.createPattern(SW.grain(), 'repeat'); g.fillRect(x, y, w, h); g.restore(); };
  const disc = (g, x, y, r, c, sh) => { g.save(); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = sh || 0; const q = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r); q.addColorStop(0, SW.shade(c, 1.3)); q.addColorStop(1, SW.shade(c, 0.65)); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore(); };
  const P = {
    rug(g, w, h) { box(g, 0, 0, w, h, '#5e2f2a', 2, 4); g.strokeStyle = '#a5865c'; g.lineWidth = 3; g.strokeRect(9, 9, w - 18, h - 18); g.lineWidth = 1; g.strokeRect(16, 16, w - 32, h - 32); g.fillStyle = '#8b6a48'; for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) { g.save(); g.translate(34 + (i * (w - 68)) / 8, 30 + (j * (h - 60)) / 4); g.rotate(0.785); g.fillRect(-4, -4, 8, 8); g.restore(); } grit(g, 0, 0, w, h, 0.9); },
    runner(g, w, h) { box(g, 0, 0, w, h, '#4d4438', 1, 3); g.strokeStyle = 'rgba(180,150,100,.5)'; g.lineWidth = 2; g.strokeRect(6, 6, w - 12, h - 12); grit(g, 0, 0, w, h, 0.9); },
    sofa(g, w, h) { const c = '#58503f'; box(g, 0, 0, w, h, c, 9); box(g, 0, h - 20, w, 20, '#4b4435', 8, 5); box(g, 0, 0, 18, h, '#4b4435', 7, 5); box(g, w - 18, 0, 18, h, '#4b4435', 7, 5); const n = 2, cw = (w - 38) / n; for (let i = 0; i < n; i++) box(g, 19 + i * cw, 3, cw - 1, h - 25, '#665d49', 6, 4); g.save(); g.translate(46, 24); g.rotate(0.4); box(g, -16, -11, 32, 22, '#7d3f36', 6, 6); g.restore(); grit(g, 0, 0, w, h, 0.7); },
    armchair(g, w, h) { box(g, 0, 0, w, h, '#4a3a31', 10); box(g, 0, 0, 16, h, '#3d3029', 7, 5); box(g, 15, 10, w - 18, h - 20, '#5d493d', 7, 4); grit(g, 0, 0, w, h, 0.6); },
    coffee(g, w, h, p, r) { box(g, 0, 0, w, h, '#4a3322', 3); grit(g, 0, 0, w, h, 0.5); for (let i = 0; i < 5; i++) disc(g, 14 + r() * (w - 28), 10 + r() * (h - 20), 4, r.pick(['#33502f', '#5d3a1c', '#b0b3b5']), 4); g.fillStyle = '#2a2a2a'; g.fillRect(w * 0.55, h * 0.4, 22, 7); disc(g, w * 0.3, h * 0.55, 8, '#8d8a80', 4); disc(g, w * 0.3, h * 0.55, 5, '#3b3937'); },
    tv(g, w, h) { box(g, 0, 0, w, h - 6, '#33271d', 2); box(g, 8, 13, w - 16, 7, '#14161a', 1, 4); g.fillStyle = '#a9c8f0'; g.fillRect(12, 18.5, w - 24, 2.4); },
    shelf(g, w, h, p, r) { box(g, 0, 0, w, h, '#3b2c20', 2); let y = 5; while (y < h - 8) { const t = r.range(4, 9); g.fillStyle = r.pick(['#6b2d28', '#2f4257', '#77705c', '#3e4a35', '#8a7a4c']); g.fillRect(8, y, w - 16, t - 1); y += t; } },
    boxes(g, w, h, p, r) { box(g, 0, 0, w * 0.95, h * 0.62, '#84684a', 1); box(g, w * 0.14, h * 0.45, w * 0.7, h * 0.52, '#94764f', 1); g.fillStyle = 'rgba(210,190,140,.5)'; g.fillRect(w * 0.42, 0, 6, h * 0.44); g.fillRect(w * 0.45, h * 0.46, 6, h * 0.5); grit(g, 0, 0, w, h, 0.6); },
    console(g, w, h) { box(g, 0, 0, w, h, '#4c3827', 1); disc(g, 14, h / 2, 5, '#8a8578', 3); },
    bags(g, w, h) { for (const [x, y, s] of [[14, 14, 15], [32, 16, 13], [20, 32, 15]]) { disc(g, x, y, s, '#1d1f22', 8); g.strokeStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.arc(x - 3, y - 3, s * 0.5, 2.8, 4.8); g.stroke(); } },
    bed(g, w, h, p) { box(g, 0, 0, w, h, '#4a382a', 3); box(g, 5, 4, w - 8, h - 8, '#b5ae9f', 6, 3); box(g, 8, 12, 30, h / 2 - 16, '#d2ccbd', 8, 5); box(g, 8, h / 2 + 4, 30, h / 2 - 16, '#c7c0b0', 8, 5); box(g, 52, 5, w - 58, h - 10, p.c, 7, 5); g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(58 + i * 16, 10); g.bezierCurveTo(70 + i * 14, h * 0.3, 52 + i * 18, h * 0.6, 66 + i * 14, h - 10); g.stroke(); } grit(g, 0, 0, w, h, 0.6); },
    mattress(g, w, h, p) { box(g, 1, 2, w - 2, h - 4, '#9d9482', 7, 8); g.strokeStyle = 'rgba(60,50,35,.3)'; g.lineWidth = 1; for (let y = 12; y < h - 8; y += 12) { g.beginPath(); g.moveTo(5, y); g.lineTo(w - 5, y); g.stroke(); } const s = g.createRadialGradient(w * 0.5, h * 0.55, 2, w * 0.5, h * 0.55, 26); s.addColorStop(0, 'rgba(70,52,28,.5)'); s.addColorStop(1, 'transparent'); g.fillStyle = s; g.fillRect(0, 0, w, h); g.save(); g.translate(w * 0.5, h * 0.66); g.rotate(0.16); box(g, -w * 0.42, -h * 0.17, w * 0.8, h * 0.4, p.c, 8, 6); g.restore(); box(g, w * 0.18, 8, w * 0.6, 18, '#b9b19e', 7, 4); grit(g, 0, 0, w, h, 0.7); },
    oxygen(g, w, h) { box(g, 2, 2, w - 4, h - 4, '#8f969b', 5); disc(g, w / 2, h / 2, 8, '#4d7a5a', 4); g.strokeStyle = 'rgba(190,210,205,.6)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(w / 2, h / 2); g.bezierCurveTo(60, 20, 40, -30, 20, -62); g.stroke(); },
    dresser(g, w, h) { box(g, 0, 0, w, h, '#5c4331', 2); disc(g, w / 2, 20, 7, '#9e7f56', 4); g.fillStyle = '#c9bfa8'; g.fillRect(8, h * 0.45, 14, 18); g.fillStyle = '#3e3a36'; g.fillRect(10, h * 0.45 + 2, 10, 14); disc(g, w / 2, h - 20, 5, '#b5763a', 4); disc(g, w / 2 + 6, h - 30, 4, '#b5763a', 4); },
    walker(g, w, h) { g.strokeStyle = '#a3a8ab'; g.lineWidth = 3; g.shadowColor = '#000'; g.shadowBlur = 5; g.beginPath(); g.moveTo(4, 4); g.lineTo(w - 4, 4); g.lineTo(w - 4, h - 4); g.lineTo(4, h - 4); g.stroke(); },
    tub(g, w, h) { box(g, 0, 0, w, h, '#c2c4bb', 8); box(g, 8, 8, w - 16, h - 16, '#8f938a', 14, 0); g.fillStyle = 'rgba(90,70,30,.25)'; g.beginPath(); g.ellipse(w / 2, h * 0.65, 14, 34, 0, 0, TAU); g.fill(); disc(g, w / 2, 18, 3.5, '#4a4c4c'); },
    toilet(g, w, h) { box(g, w - 14, 6, 14, h - 12, '#cfd0c8', 3); g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 7; g.fillStyle = '#d7d8d0'; g.beginPath(); g.ellipse(w * 0.4, h / 2, 17, 13, 0, 0, TAU); g.fill(); g.restore(); g.fillStyle = '#7f8a88'; g.beginPath(); g.ellipse(w * 0.38, h / 2, 11, 8, 0, 0, TAU); g.fill(); },
    sink(g, w, h) { box(g, 0, 0, w, h, '#a7a496', 3); g.fillStyle = '#d5d6cd'; g.beginPath(); g.ellipse(w / 2, h / 2, 16, 13, 0, 0, TAU); g.fill(); disc(g, w / 2, h / 2, 3, '#55585a'); g.fillStyle = '#7b8083'; g.fillRect(w - 12, h / 2 - 2, 12, 4); },
    desk(g, w, h) { box(g, 0, 0, w, h, '#4b3a2c', 2); box(g, w - 12, 34, 6, 40, '#15171a', 1, 4); g.fillStyle = '#8f7ad0'; g.fillRect(w - 14, 36, 2.4, 36); box(g, 12, 38, 14, 34, '#24262a', 2, 3); disc(g, 14, 92, 6, '#7a2f2a', 3); },
    wardrobe(g, w, h) { box(g, 0, 0, w, h, '#3f2f23', 2); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(w / 2 - 1, 0, 2, h); },
    clothes(g, w, h, p, r) { for (let i = 0; i < 9; i++) { g.save(); g.translate(r() * w, r() * h); g.rotate(r() * TAU); box(g, -13, -9, r.range(16, 30), r.range(10, 20), r.pick(['#3d4754', '#59503f', '#6b3732', '#2b2d30', '#77736a']), 6, 5); g.restore(); } },
    bucket(g, w, h) { disc(g, w / 2, h / 2, 14, '#9b9a90', 9); disc(g, w / 2, h / 2, 11, '#4b4634'); },
    counter(g, w, h, p) { box(g, 0, 0, w, h, '#a89f8c', 2); grit(g, 0, 0, w, h, 0.9); if (p.stove) { box(g, w - 62, 3, 48, h - 6, '#33363a', 3, 3); for (const [a, b] of [[-50, 14], [-28, 14], [-50, 33], [-28, 33]]) { disc(g, w + a, b, 7, '#17181a'); g.strokeStyle = '#6b6e70'; g.beginPath(); g.arc(w + a, b, 5, 0, TAU); g.stroke(); } disc(g, w - 50, 14, 8, '#8c9093', 5); for (let i = 0; i < 5; i++) disc(g, 20 + i * 17, 14 + (i % 2) * 18, 6, i % 2 ? '#c9c5b6' : '#786c5a', 4); } if (p.sink) { box(g, 9, 46, w - 18, 56, '#7f868a', 6, 0); disc(g, w / 2, 74, 3, '#3a3d3f'); disc(g, w / 2 - 5, 60, 8, '#d0ccbd', 3); disc(g, w / 2 + 4, 86, 7, '#c2bda9', 3); } },
    fridge(g, w, h) { box(g, 0, 0, w, h, '#b3b5b0', 3); g.fillStyle = '#6d706e'; g.fillRect(4, h - 7, w * 0.3, 3); },
    table(g, w, h, p, r) { box(g, 0, 0, w, h, '#6a4b30', 5); grit(g, 0, 0, w, h, 0.6); disc(g, 30, 30, 11, '#cdc8b8', 4); disc(g, 30, 30, 7, '#8e5c36'); disc(g, w - 26, h - 22, 11, '#cdc8b8', 4); for (let i = 0; i < 3; i++) disc(g, 56 + i * 15, 62 - i * 7, 4, '#5d3a1c', 4); g.fillStyle = '#2b2d30'; g.fillRect(w - 44, 14, 24, 9); },
    chair(g, w, h) { box(g, 2, 2, w - 4, h - 4, '#59402a', 4, 7); box(g, 2, 2, w - 4, 6, '#46311f', 2, 3); },
    trash(g, w, h) { box(g, 1, 1, w - 2, h - 2, '#2d3436', 5); g.fillStyle = '#1b1f20'; g.fillRect(4, h / 2 - 1, w - 8, 2); },
    press(g, w, h) { box(g, 0, 0, w, h, '#4c5961', 4); box(g, 10, 10, w - 20, h - 20, '#717c82', 3, 6); disc(g, w / 2, h / 2, 13, '#99a1a5', 6); disc(g, w / 2, h / 2, 6, '#33393c'); box(g, w - 12, 18, 16, 26, '#a5662b', 2, 5); g.fillStyle = '#5b86b8'; for (let i = 0; i < 60; i++) { const a = i * 2.4, r = 14 + (i % 11) * 2.5; g.fillRect(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r, 2.2, 2.2); } },
    workbench(g, w, h, p, r) { box(g, 0, 0, w, h, '#6c553b', 2); grit(g, 0, 0, w, h, 0.8); for (let i = 0; i < 9; i++) { g.save(); g.translate(16 + i * 24, 14 + r() * 18); g.rotate(r() * 2); box(g, -8, -6, 16, 11, r.pick(['#b7bdc0', '#4d7196', '#c9c5b6', '#33363a']), 2, 4); g.restore(); } g.fillStyle = '#6f97c4'; for (let i = 0; i < 90; i++) g.fillRect(100 + r() * 50, 8 + r() * 26, 2, 2); },
    barrels(g, w, h) { disc(g, 30, 28, 24, '#2f5578', 10); disc(g, 32, 72, 23, '#7a3a2a', 10); for (const y of [28, 72]) { g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 2; g.beginPath(); g.arc(31, y, 18, 0, TAU); g.stroke(); disc(g, 38, y - 7, 3, '#1b1c1e'); } },
    metalrack(g, w, h, p, r) { box(g, 0, 0, w, h, '#6b7072', 1); for (let i = 0; i < 9; i++) box(g, 5 + i * 17, 5, 13, h - 10, r.pick(['#84684a', '#a9adae', '#4c5961', '#7a3a2a']), 2, 3); },
    car(g, w, h, p) {
      g.fillStyle = '#0c0d0e'; for (const [x, y] of [[44, -3], [44, h - 11], [w - 82, -3], [w - 82, h - 11]]) { SW.rr(g, x, y, 40, 14, 4); g.fill(); }
      box(g, 0, 2, w, h - 4, p.c, 26, 20); box(g, w * 0.27, 10, w * 0.5, h - 20, SW.shadeHex(p.c, 0.85), 16, 0);
      g.fillStyle = '#10161b'; g.beginPath(); g.moveTo(w * 0.7, 14); g.quadraticCurveTo(w * 0.79, h / 2, w * 0.7, h - 14); g.lineTo(w * 0.61, h - 22); g.quadraticCurveTo(w * 0.655, h / 2, w * 0.61, 22); g.fill(); g.beginPath(); g.moveTo(w * 0.27, 18); g.quadraticCurveTo(w * 0.225, h / 2, w * 0.27, h - 18); g.lineTo(w * 0.34, h - 24); g.quadraticCurveTo(w * 0.315, h / 2, w * 0.34, 24); g.fill();
      g.fillRect(w * 0.36, 11, w * 0.23, 7); g.fillRect(w * 0.36, h - 18, w * 0.23, 7); g.strokeStyle = 'rgba(255,255,255,.1)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(w * 0.74, 16); g.lineTo(w * 0.97, 24); g.moveTo(w * 0.74, h - 16); g.lineTo(w * 0.97, h - 24); g.stroke();
      g.fillStyle = '#c9c6b4'; g.fillRect(w - 9, 14, 6, 18); g.fillRect(w - 9, h - 32, 6, 18); g.fillStyle = '#7a1c1a'; g.fillRect(3, 14, 5, 18); g.fillRect(3, h - 32, 5, 18);
    },
    bush(g, w, h, p, r) { for (let i = 0; i < 16; i++) disc(g, r() * w, r() * h, r.range(8, 17), r.pick(['#2c3a25', '#35452c', '#232f1e']), 7); },
    // Helmand
    rugred(g, w, h, p, r) { box(g, 0, 0, w, h, p.c || '#6b2620', 1, 4); g.strokeStyle = 'rgba(24,16,14,.7)'; g.lineWidth = 5; g.strokeRect(8, 8, w - 16, h - 16); g.strokeStyle = '#b08a52'; g.lineWidth = 1.5; g.strokeRect(14, 14, w - 28, h - 28); const n = Math.max(2, Math.round(w / 48)), m = Math.max(1, Math.round(h / 48)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { g.save(); g.translate(((i + 0.5) * (w - 32)) / n + 16, ((j + 0.5) * (h - 32)) / m + 16); g.rotate(0.785); g.fillStyle = '#2a1a1c'; g.fillRect(-10, -10, 20, 20); g.fillStyle = '#c09b63'; g.fillRect(-5, -5, 10, 10); g.fillStyle = '#6b2620'; g.fillRect(-2, -2, 4, 4); g.restore(); } g.fillStyle = '#c7b48c'; for (let y = 2; y < h; y += 5) { g.fillRect(-4, y, 4, 1.5); g.fillRect(w, y, 4, 1.5); } grit(g, 0, 0, w, h, 0.9); },
    toshak(g, w, h, p, r) { box(g, 0, 0, w, h, p.c || '#7a3340', 7, 8); g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 1; for (let i = 10; i < Math.max(w, h); i += 14) { g.beginPath(); if (w > h) { g.moveTo(i, 4); g.lineTo(i, h - 4); } else { g.moveTo(4, i); g.lineTo(w - 4, i); } g.stroke(); } const s = Math.min(w, h) * 0.7; box(g, 5, 5, w > h ? 22 : s, w > h ? s : 22, '#b98a4a', 6, 5); grit(g, 0, 0, w, h, 0.7); },
    charpoy(g, w, h) { box(g, 0, 0, w, h, '#5a4028', 4); g.fillStyle = '#a9956a'; g.fillRect(7, 7, w - 14, h - 14); g.strokeStyle = 'rgba(70,52,28,.75)'; g.lineWidth = 1.4; for (let i = 7; i < w + h; i += 7) { g.save(); g.beginPath(); g.rect(7, 7, w - 14, h - 14); g.clip(); g.beginPath(); g.moveTo(i, 7); g.lineTo(i - h, h); g.moveTo(w - i, 7); g.lineTo(w - i + h, h); g.stroke(); g.restore(); } for (const [x, y] of [[5, 5], [w - 5, 5], [5, h - 5], [w - 5, h - 5]]) disc(g, x, y, 5, '#6f5236', 3); },
    well(g, w, h) { disc(g, w / 2, h / 2, w / 2, '#8a7354', 14); disc(g, w / 2, h / 2, w / 2 - 11, '#0a0a0a'); g.strokeStyle = '#5a4028'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); g.strokeStyle = '#b7a57c'; g.lineWidth = 2.5; for (let i = -2; i < 3; i++) { g.beginPath(); g.arc(w / 2 + i * 3, h / 2, 5, 0, TAU); g.stroke(); } },
    generator(g, w, h) { box(g, 0, 0, w, h, '#8c2f26', 4); box(g, 8, 8, w * 0.42, h - 16, '#33363a', 4, 4); for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(12 + i * 5, 12, 2, h - 24); } disc(g, w * 0.74, h * 0.36, 9, '#1d1f22', 3); g.fillStyle = '#c9a53a'; g.fillRect(w * 0.6, h * 0.66, w * 0.28, 7); },
    firewood(g, w, h, p, r) { for (let i = 0; i < Math.round((w * h) / 170); i++) { g.save(); g.translate(r.range(8, w - 8), r.range(6, h - 6)); g.rotate(r.range(-0.3, 0.3) + (w > h ? 1.57 : 0)); box(g, -18, -4, 36, 8, r.pick(['#6a4e33', '#7c5f40', '#54402b']), 3, 4); g.restore(); } },
    tandoor(g, w, h) { disc(g, w / 2, h / 2, w / 2, '#7d6547', 12); disc(g, w / 2, h / 2, w * 0.3, '#1a0d07'); const q = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.26); q.addColorStop(0, '#ffb35a'); q.addColorStop(0.5, '#b5441a'); q.addColorStop(1, 'transparent'); g.fillStyle = q; g.fillRect(0, 0, w, h); },
    pots(g, w, h, p, r) { for (let i = 0; i < 6; i++) { const x = 11 + (i % 3) * ((w - 22) / 2), y = 12 + Math.floor(i / 3) * (h - 24); disc(g, x, y, r.range(9, 13), r.pick(['#8f9496', '#8a5a38', '#45484a']), 6); disc(g, x, y, 6, '#1f1c19'); } },
    motorbike(g, w, h) { g.save(); g.shadowColor = '#000'; g.shadowBlur = 9; g.fillStyle = '#121314'; SW.rr(g, 0, h / 2 - 5, 36, 10, 5); g.fill(); SW.rr(g, w - 36, h / 2 - 5, 36, 10, 5); g.fill(); g.restore(); box(g, 28, h / 2 - 8, w * 0.4, 16, '#2c2a28', 7, 5); box(g, w * 0.5, h / 2 - 11, w * 0.24, 22, '#9b2a22', 9, 5); g.strokeStyle = '#9aa0a3'; g.lineWidth = 4; g.beginPath(); g.moveTo(w - 40, 2); g.quadraticCurveTo(w - 30, h / 2, w - 40, h - 2); g.stroke(); disc(g, w - 24, h / 2, 6, '#c9cbc4', 2); },
    sacks(g, w, h, p, r) { for (let i = 0; i < Math.round((w * h) / 900); i++) { g.save(); g.translate(r.range(18, w - 18), r.range(14, h - 14)); g.rotate(r.range(-0.4, 0.4)); box(g, -20, -13, 40, 26, r.pick(['#b7a883', '#a49672', '#c4b792']), 7, 7); g.fillStyle = 'rgba(40,80,120,.35)'; g.fillRect(-9, -4, 18, 7); g.restore(); } grit(g, 0, 0, w, h, 0.5); },
    jugs(g, w, h, p, r) { for (let y = 12; y < h - 6; y += 23) for (let x = 12; x < w - 6; x += 21) { box(g, x - 9, y - 10, 18, 20, '#c7a238', 4, 5); disc(g, x + 4, y - 5, 3.4, '#8c2f26'); } },
    bombbench(g, w, h, p, r) { box(g, 0, 0, w, h, '#6a4e33', 2); grit(g, 0, 0, w, h, 0.8); for (let i = 0; i < 4; i++) { box(g, 10 + i * 22, 9, 18, 26, '#b3a27c', 2, 4); g.fillStyle = '#8f2f25'; g.fillRect(10 + i * 22, 20, 18, 4); } g.lineWidth = 1.6; for (let i = 0; i < 9; i++) { g.strokeStyle = r.pick(['#b8322a', '#d8b23a', '#2f5fa0', '#c9c4b4']); g.beginPath(); const x = r.range(100, w - 20), y = r.range(8, h - 8); g.moveTo(x, y); g.bezierCurveTo(x + r.range(-40, 40), y + r.range(-24, 24), x + r.range(-40, 40), y + r.range(-24, 24), x + r.range(-30, 30), y + r.range(-14, 14)); g.stroke(); } for (let i = 0; i < 12; i++) disc(g, r.range(104, w - 12), r.range(8, h - 8), 2.6, '#9ea3a6'); g.fillStyle = '#c9c4b4'; disc(g, w - 26, h / 2, 9, '#d0c7ae', 3); },
    chest(g, w, h) { box(g, 0, 0, w, h, '#34566a', 3); g.fillStyle = '#b08a3e'; g.fillRect(w * 0.2, 0, 5, h); g.fillRect(w * 0.8 - 5, 0, 5, h); g.fillRect(w / 2 - 6, h - 9, 12, 7); },
    trough(g, w, h) { box(g, 0, 0, w, h, '#6f5b40', 4); g.fillStyle = '#2d3a3a'; SW.rr(g, 7, 7, w - 14, h - 14, 3); g.fill(); g.fillStyle = 'rgba(160,190,200,.16)'; g.fillRect(10, 10, w - 24, 4); },
    goat(g, w, h, p) { g.save(); g.translate(w / 2, h / 2); g.rotate(p.r || 0); g.shadowColor = '#000'; g.shadowBlur = 10; g.fillStyle = p.c || '#4a3b2d'; g.beginPath(); g.ellipse(0, 0, 25, 12, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(28, 3, 9, 6, 0.3, 0, TAU); g.fill(); g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.ellipse(-4, -3, 17, 5, 0, 0, TAU); g.fill(); g.strokeStyle = '#a69a83'; g.lineWidth = 2.5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(26, 3 + s * 3); g.quadraticCurveTo(18, 3 + s * 9, 12, 3 + s * 7); g.stroke(); } g.restore(); },
    ac(g, w, h) { box(g, 0, 0, w, h, '#8b8e8b', 4); disc(g, w / 2, h / 2, 24, '#3b3e3e'); g.strokeStyle = '#777a78'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(w / 2, h / 2, 6 + i * 5, 0, TAU); g.stroke(); } },
  };
  SW.shadeHex = (hex, k) => '#' + [1, 3, 5].map((i) => SW.clamp(Math.round(parseInt(hex.slice(i, i + 2), 16) * k), 0, 255).toString(16).padStart(2, '0')).join('');

  /* ---------- lights ---------- */
  const LP = 16; SW.LP = LP;
  SW.castPoly = (world, x, y, a0, a1, r, step, push) => {
    const n = Math.max(2, Math.ceil((a1 - a0) / step)), pts = new Float32Array((n + 1) * 2);
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n, dx = Math.cos(a), dy = Math.sin(a), lim = typeof r === 'function' ? r(a) : r;
      let d = world.cast(x, y, dx, dy, lim, 'sight'); if (world.hit.cell >= 0) d += push;
      pts[i * 2] = x + dx * d; pts[i * 2 + 1] = y + dy * d;
    }
    return pts;
  };
  SW.tracePoly = (g, pts, k, ox, oy) => { g.beginPath(); for (let i = 0; i < pts.length; i += 2) g.lineTo((pts[i] - ox) * k, (pts[i + 1] - oy) * k); g.closePath(); };
  SW.lightSprite = (world, l, col) => {
    const s = l.r * 2 * LP, c = SW.canvas(s, s), g = c.getContext('2d'), open = (world.voidOpen = !!l.out), pts = SW.castPoly(world, l.x, l.y, 0, TAU, l.r, TAU / 420, 0.24);
    if (open) world.voidOpen = false;
    const q = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2), k = (a) => `rgba(${col[0]},${col[1]},${col[2]},${a * l.a})`;
    q.addColorStop(0, k(1)); q.addColorStop(0.15, k(0.92)); q.addColorStop(0.4, k(0.56)); q.addColorStop(0.7, k(0.2)); q.addColorStop(1, k(0));
    g.fillStyle = q; SW.tracePoly(g, pts, LP, l.x - l.r, l.y - l.r); g.fill();
    return c;
  };
})(window);
