/* Turns flat outlines measured in millimetres into lit metal and polymer.
   Every part has a real thickness, so edges catch the light and parts throw shadows on the ones behind them. */
(function (root) {
  const SW = root.SW, hex = (h) => [1, 3, 5].map((i) => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2));
  /* Corners are [x, y] or [x, y, radius]. */
  const trace = (g, pts) => {
    const n = pts.length, a = pts[n - 1], b = pts[0]; g.beginPath(); g.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; if (p[2]) g.arcTo(p[0], p[1], mx, my, Math.min(p[2], 400)); else g.lineTo(p[0], p[1]); g.lineTo(mx, my); }
    g.closePath();
  };
  const box = (x, y, w, h, r) => { const q = r || 0; return [[x, y, q], [x + w, y, q], [x + w, y + h, q], [x, y + h, q]]; };
  const disc = (x, y, r) => { const p = []; for (let i = 0; i < 28; i++) p.push([x + Math.cos((i / 28) * 6.2832) * r, y + Math.sin((i / 28) * 6.2832) * r]); return p; };

  // rough: how blurred reflections are. spec: how strong they are.
  const M = (SW.MATERIAL = {
    nitride: { c: '#232528', rough: 0.42, spec: 0.5 }, steel: { c: '#2b2d30', rough: 0.34, spec: 0.62 }, bare: { c: '#7d8285', rough: 0.24, spec: 0.95 }, alu: { c: '#2a2c2f', rough: 0.6, spec: 0.34 },
    poly: { c: '#25272a', rough: 0.86, spec: 0.2, grain: 0.05 }, grip: { c: '#212326', rough: 0.9, spec: 0.17, tex: 'pyramid' }, rubber: { c: '#17181a', rough: 1, spec: 0.1, grain: 0.05 }, g10: { c: '#6f5c42', rough: 0.72, spec: 0.22, tex: 'diamond' },
    hole: { c: '#060708', rough: 1, spec: 0.02 }, glass: { c: '#1c3340', rough: 0.05, spec: 1.3 }, lens: { c: '#b9ccd6', rough: 0.08, spec: 1.2 }, amber: { c: '#7c2f1c', rough: 0.06, spec: 1.3 }, brass: { c: '#a07a35', rough: 0.3, spec: 0.8 }, red: { c: '#a3291f', rough: 0.7, spec: 0.2 }, white: { c: '#d5d8d2', rough: 0.7, spec: 0.2 }, green: { c: '#39d66b', rough: 0.4, spec: 0.3 },
  });

  SW.Relief = class {
    /* x0, y0 is the top left corner in mm; k is pixels per mm. */
    constructor(W, H, x0, y0, k) {
      Object.assign(this, { W, H, x0, y0, k }); const n = W * H; this.h = new Float32Array(n); this.a = new Float32Array(n); this.col = new Float32Array(n * 3); this.ro = new Float32Array(n); this.sp = new Float32Array(n);
      this.cv = SW.canvas(W, H); this.g = this.cv.getContext('2d', { willReadFrequently: true });
    }
    mask(draw, pts) {
      let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9; for (const p of pts) { x1 = Math.min(x1, p[0]); x2 = Math.max(x2, p[0]); y1 = Math.min(y1, p[1]); y2 = Math.max(y2, p[1]); }
      const X = Math.max(0, Math.floor((x1 - this.x0) * this.k) - 2), Y = Math.max(0, Math.floor((y1 - this.y0) * this.k) - 2), E = Math.min(this.W, Math.ceil((x2 - this.x0) * this.k) + 2), F = Math.min(this.H, Math.ceil((y2 - this.y0) * this.k) + 2); if (E <= X || F <= Y) return null;
      const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(X, Y, E - X, F - Y); g.setTransform(this.k, 0, 0, this.k, -this.x0 * this.k, -this.y0 * this.k); g.fillStyle = g.strokeStyle = '#fff'; draw(g);
      const d = g.getImageData(X, Y, E - X, F - Y).data, w = E - X, h = F - Y, m = new Float32Array(w * h); for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] / 255; return { X, Y, w, h, m, y1, y2, x1, x2 };
    }
    /* o.z: height of its face above the middle of the gun, mm. o.b: how rounded its edges are. o.round: 'x' for a tube lying along the barrel, 'y' for an upright one, with o.bulge.
       o.cut: sinks into whatever is there instead of sitting on top. */
    put(pts, mat, o, draw) {
      o = o || {}; const q = this.mask(draw || ((g) => { trace(g, pts); g.fill(); }), pts); if (!q) return this;
      const { X, Y, w, h, m } = q, mt = typeof mat === 'string' ? M[mat] : mat, c = hex(o.c || mt.c), k = this.k, b = (o.b === undefined ? 0.8 : o.b) * k, D = new Float32Array(w * h);
      if (b > 0.4) { // distance to the edge, two passes
        const S = Math.SQRT2; for (let i = 0; i < D.length; i++) D[i] = m[i] > 0.5 ? 1e6 : m[i] > 0.02 ? m[i] : 0;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!D[i]) continue; let v = D[i]; const L = x ? D[i - 1] + 1 : 1, T = y ? D[i - w] + 1 : 1, TL = x && y ? D[i - w - 1] + S : S, TR = y && x < w - 1 ? D[i - w + 1] + S : S; D[i] = Math.min(v, L, T, TL, TR); }
        for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; if (!D[i]) continue; const L = x < w - 1 ? D[i + 1] + 1 : 1, T = y < h - 1 ? D[i + w] + 1 : 1, TL = x < w - 1 && y < h - 1 ? D[i + w + 1] + S : S, TR = y < h - 1 && x ? D[i + w - 1] + S : S; D[i] = Math.min(D[i], L, T, TL, TR); }
      }
      const cy = (q.y1 + q.y2) / 2, hh = (q.y2 - q.y1) / 2, cx = (q.x1 + q.x2) / 2, hw = (q.x2 - q.x1) / 2, bu = o.bulge === undefined ? (o.round === 'y' ? hw : hh) * 0.85 : o.bulge;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x, al = m[i]; if (al < 0.01) continue; const j = (Y + y) * this.W + X + x, mx = this.x0 + (X + x + 0.5) / k, my = this.y0 + (Y + y + 0.5) / k; let z = o.z || 0;
        if (o.slope) z += (mx - cx) * o.slope; if (o.tilt) z += (my - cy) * o.tilt;
        if (o.round) { const t = o.round === 'x' ? (my - cy) / hh : (mx - cx) / hw; z += bu * (Math.sqrt(Math.max(0, 1 - t * t)) - 1); }
        if (b > 0.4 && D[i] < b) { const u = 1 - D[i] / b; z -= (b / k) * (1 - Math.sqrt(Math.max(0, 1 - u * u))) * (o.cut ? -0.6 : 1); }
        if (mt.tex === 'pyramid') { const s = o.pitch || 2.1, u = ((mx + my * 0.5) / s) % 1, v = (my / s) % 1, p = Math.max(Math.abs((u + 1) % 1 - 0.5), Math.abs((v + 1) % 1 - 0.5)); if (D[i] > b * 1.2) z += Math.max(0, 0.4 - p) * 1.1; }
        else if (mt.tex === 'diamond') { const s = 3.4, u = (((mx + my) / s) % 1 + 1) % 1, v = (((mx - my) / s) % 1 + 1) % 1; if (D[i] > b) z += Math.min(Math.abs(u - 0.5), Math.abs(v - 0.5)) * 1.5; }
        if (mt.grain) z += (Math.sin(mx * 71.3 + my * 131.7) * 43758.5 % 1) * mt.grain;
        if (o.cut) z = Math.min(this.h[j], this.h[j] - o.cut + (z - (o.z || 0)));
        const f = this.a[j] > 0.01 ? al : 1; this.h[j] += (z - this.h[j]) * f; this.ro[j] += (mt.rough - this.ro[j]) * f; this.sp[j] += (mt.spec - this.sp[j]) * f; for (let e = 0; e < 3; e++) this.col[j * 3 + e] += (c[e] - this.col[j * 3 + e]) * f;
        this.a[j] = Math.max(this.a[j], al);
      }
      return this;
    }
    cut(pts, depth, o) { return this.put(pts, (o && o.m) || 'hole', Object.assign({ cut: depth, b: 0.5 }, o)); }
    /* A groove or raised line. */
    line(pts, width, mat, o) { const p = pts.flatMap(([x, y]) => [[x - width, y - width], [x + width, y + width]]); return this.put(p, mat, o, (g) => { g.lineWidth = width; g.lineCap = (o && o.cap) || 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach((q, i) => (i === 0 ? g.moveTo(q[0], q[1]) : q.length > 2 ? g.quadraticCurveTo(q[0], q[1], q[2], q[3]) : g.lineTo(q[0], q[1]))); g.stroke(); }); }
    groove(x1, y1, x2, y2, width, depth) { return this.line([[x1, y1], [x2, y2]], width, 'hole', { cut: depth || 0.8, b: width * 0.3, cap: 'butt' }); }
    text(s, x, y, size, c) { const w = s.length * size * 0.66; return this.put([[x, y - size], [x + w, y + size * 0.3]], { c: c || '#8d9296', rough: 0.8, spec: 0.1 }, { cut: 0.12, b: 0 }, (g) => { g.font = `600 ${size}px Saira, sans-serif`; g.fillText(s, x, y); }); }
    screw(x, y, r, z, mat) { return this.put(disc(x, y, r), mat || 'steel', { z, b: r * 0.35 }).put(disc(x, y, r * 0.42), 'hole', { cut: 1, b: 0 }); }

    /* A dark studio: one long softbox above, a cool strip below, a little fill from the front. */
    shade() {
      const { W, H, h, a, col, ro, sp, k } = this, out = this.g.createImageData(W, H), d = out.data, n = W * H;
      const st = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
      const N = 256, sharp = new Float32Array(N), soft = new Float32Array(N); // light arriving from straight up (0) to straight down (N)
      for (let i = 0; i < N; i++) { const v = -(i / (N - 1)) * 2 + 1; sharp[i] = 0.05 + 1.9 * st(0.05, 0.42, v) * (1 - 0.72 * st(0.72, 0.98, v)) + 0.42 * st(0.5, 0.82, -v); }
      for (let i = 0; i < N; i++) { let s = 0, w = 0; for (let j = 0; j < N; j += 2) { const g = Math.exp(-Math.pow((i - j) / 62, 2)); s += sharp[j] * g; w += g; } soft[i] = s / w; }
      // how buried each spot is, from a coarse blurred copy of the heights
      const Q = Math.max(2, Math.round(k * 1.2)), w2 = Math.ceil(W / Q) + 1, h2 = Math.ceil(H / Q) + 1, lo = new Float32Array(w2 * h2), t2 = new Float32Array(w2 * h2);
      for (let y = 0; y < h2; y++) for (let x = 0; x < w2; x++) { const j = Math.min(H - 1, y * Q) * W + Math.min(W - 1, x * Q); lo[y * w2 + x] = a[j] > 0.5 ? h[j] : -6; }
      for (let pass = 0; pass < 2; pass++) { for (let y = 0; y < h2; y++) for (let x = 0; x < w2; x++) { let s = 0, c = 0; for (let e = -3; e <= 3; e++) { const q = x + e; if (q >= 0 && q < w2) { s += lo[y * w2 + q]; c++; } } t2[y * w2 + x] = s / c; } for (let y = 0; y < h2; y++) for (let x = 0; x < w2; x++) { let s = 0, c = 0; for (let e = -3; e <= 3; e++) { const q = y + e; if (q >= 0 && q < h2) { s += t2[q * w2 + x]; c++; } } lo[y * w2 + x] = s / c; } }
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const j = y * W + x, al = a[j]; if (al < 0.01) continue; const z = h[j], L = x && a[j - 1] > 0.5 ? h[j - 1] : z, R = x < W - 1 && a[j + 1] > 0.5 ? h[j + 1] : z, T = y && a[j - W] > 0.5 ? h[j - W] : z, B = y < H - 1 && a[j + W] > 0.5 ? h[j + W] : z;
        let nx = (L - R) * k * 0.5, ny = (T - B) * k * 0.5; const q = 1 / Math.sqrt(nx * nx + ny * ny + 1); nx *= q; ny *= q; const nz = q, ry = 2 * nz * ny, rx = 2 * nz * nx, r = ro[j];
        const e = Math.max(0, Math.min(N - 1, ((ry + 1) / 2) * (N - 1))) | 0, dn = Math.max(0, Math.min(N - 1, ((ny + 1) / 2) * (N - 1))) | 0, side = 1 + 0.35 * -rx;
        const refl = (sharp[e] * (1 - r) + soft[e] * r) * side, dif = (0.3 + soft[dn] * 0.95) * (1.16 - 0.34 * (y / H)) * (1 + 0.05 * Math.sin(x * 0.011 + y * 0.004));
        const fx = x / Q, fy = y / Q, ix = Math.min(w2 - 2, fx | 0), iy = Math.min(h2 - 2, fy | 0), u = fx - ix, v = fy - iy, i2 = iy * w2 + ix, lb = (lo[i2] * (1 - u) + lo[i2 + 1] * u) * (1 - v) + (lo[i2 + w2] * (1 - u) + lo[i2 + w2 + 1] * u) * v, ao = 1 / (1 + Math.max(0, lb - z) * 0.2);
        let sh = 1; for (let s = 1; s <= 7; s++) { const D = s * 1.15, X = x - Math.round(D * k * 0.42), Y = y - Math.round(D * k * 0.9); if (X < 0 || Y < 0) break; const o = Y * W + X; if (a[o] < 0.5) continue; const over = h[o] - z - D * 0.62; if (over > 0) { const f = 1 - Math.min(0.68, over * 0.55); if (f < sh) sh = f; } }
        const fres = 1 + 1.6 * Math.pow(1 - nz, 3), s = sp[j] * refl * fres * ao * (0.45 + 0.55 * sh) * 0.2, g = ao * sh * dif;
        for (let c = 0; c < 3; c++) { const base = col[j * 3 + c] * g * 1.55 + s * (0.72 + col[j * 3 + c] * 1.6) * [0.96, 1, 1.05][c]; d[j * 4 + c] = 255 * Math.pow(base / (1 + base * 0.32), 1 / 2.2); }
        d[j * 4 + 3] = al * 255;
      }
      this.g.setTransform(1, 0, 0, 1, 0, 0); this.g.clearRect(0, 0, W, H); this.g.putImageData(out, 0, 0); return this.cv;
    }
  };
  Object.assign(SW.Relief, { box, disc });
})(window);
