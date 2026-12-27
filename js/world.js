/* The level: a 25 cm grid used for sight, movement, bullets and pathfinding.
   Nothing here knows how the level is drawn, so it can be tested without a browser. */
(function (root) {
  const SW = root.SW;
  const C = 0.25; // metres per cell
  const EMPTY = 0, BRICK = 1, DRYWALL = 2, LOW = 3, TALL = 4, GLASS = 5, DOOR = 6, VOID = 7; // VOID: outside the playable area
  SW.CELL = C;
  SW.MAT = { EMPTY, BRICK, DRYWALL, LOW, TALL, GLASS, DOOR, VOID };

  SW.World = class {
    constructor(def) {
      this.def = def;
      this.w = Math.round(def.w / C);
      this.h = Math.round(def.h / C);
      this.g = new Uint8Array(this.w * this.h);
      this.doorAt = new Int16Array(this.w * this.h).fill(-1);
      this.hit = { cell: -1, mat: 0, nx: 0, ny: 0 };
      this.rooms = def.rooms;
      for (const [x1, y1, x2, y2, m] of def.walls) this.fill(x1, y1, x2 + C, y2 + C, m ? BRICK : DRYWALL);
      for (const o of def.openings || []) this.span(o, EMPTY);
      this.windows = (def.windows || []).map((o) => { this.span(o, GLASS); return Object.assign({ broken: false }, o); });
      this.doors = def.doors.map((o, i) => {
        const cells = this.span(o, DOOR);
        cells.forEach((c) => (this.doorAt[c] = i));
        const h = o.dir === 'h';
        return Object.assign({
          i, cells, open: 0, target: 0, swing: 1, locked: false, hp: 100, wedged: false, broken: false,
          cx: o.x + (h ? o.len / 2 : C / 2), cy: o.y + (h ? C / 2 : o.len / 2),
          nx: h ? 0 : 1, ny: h ? 1 : 0,
        }, o);
      });
      this.props = (def.props || []).map((p) => {
        if (p.solid) this.fill(p.x, p.y, p.x + p.w, p.y + p.h, p.solid === 'tall' ? TALL : LOW, true);
        return Object.assign({}, p);
      });
      // Everything outside def.area is out of bounds: it stops people, bullets and sight, and is drawn black.
      this.voidOpen = false;
      if (def.area) for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
        const px = (x + 0.5) * C, py = (y + 0.5) * C;
        if (!def.area.some((r) => px >= r[0] && py >= r[1] && px < r[0] + r[2] && py < r[1] + r[3])) this.g[y * this.w + x] = VOID;
      }
      // Cells a body can stand in with shoulder clearance. Doors are checked live.
      this.nav = new Uint8Array(this.w * this.h);
      for (let y = 1; y < this.h - 1; y++) for (let x = 1; x < this.w - 1; x++) {
        let ok = 1;
        for (let j = -1; j <= 1 && ok; j++) for (let i = -1; i <= 1; i++) {
          const m = this.g[(y + j) * this.w + x + i];
          if (m && m !== DOOR) { ok = 0; break; }
        }
        this.nav[y * this.w + x] = ok;
      }
      this._g = new Float32Array(this.w * this.h);
      this._from = new Int32Array(this.w * this.h);
      this._stamp = new Int32Array(this.w * this.h);
      this._run = 0;
    }
    fill(x1, y1, x2, y2, m, onlyEmpty) {
      for (let y = Math.round(y1 / C); y < Math.round(y2 / C); y++)
        for (let x = Math.round(x1 / C); x < Math.round(x2 / C); x++) {
          const c = y * this.w + x;
          if (x >= 0 && y >= 0 && x < this.w && y < this.h && !(onlyEmpty && this.g[c])) this.g[c] = m;
        }
    }
    span(o, m) {
      const out = [], n = Math.round(o.len / C), x0 = Math.round(o.x / C), y0 = Math.round(o.y / C);
      for (let k = 0; k < n; k++) {
        const c = (o.dir === 'h' ? y0 : y0 + k) * this.w + (o.dir === 'h' ? x0 + k : x0);
        this.g[c] = m; out.push(c);
      }
      return out;
    }
    cell(x, y) {
      const i = Math.floor(x / C), j = Math.floor(y / C);
      return i < 0 || j < 0 || i >= this.w || j >= this.h ? -1 : j * this.w + i;
    }
    /* A door cracked open clears its cells one at a time, from the handle side. */
    doorBlocks(c, move) {
      const d = this.doors[this.doorAt[c]];
      if (d.broken) return false;
      if (move) return d.open < 0.7;
      const k = d.cells.indexOf(c), n = d.cells.length;
      return (n - 1 - k) / n >= d.open - 0.001;
    }
    blocksSight(c) {
      const m = this.g[c];
      return m === BRICK || m === DRYWALL || m === TALL || (m === VOID && !this.voidOpen) || (m === DOOR && this.doorBlocks(c, false));
    }
    blocksMove(c) {
      const m = this.g[c];
      return m === DOOR ? this.doorBlocks(c, true) : m !== EMPTY;
    }
    /* Grid walk. mode: 'sight' | 'move' | 'bullet' (bullet also stops on furniture). */
    cast(x, y, dx, dy, max, mode) {
      const w = this.w, h = this.h;
      let cx = Math.floor(x / C), cy = Math.floor(y / C);
      const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1;
      const tdx = dx ? C / Math.abs(dx) : Infinity, tdy = dy ? C / Math.abs(dy) : Infinity;
      let tx = dx ? ((dx > 0 ? (cx + 1) * C - x : x - cx * C)) / Math.abs(dx) : Infinity;
      let ty = dy ? ((dy > 0 ? (cy + 1) * C - y : y - cy * C)) / Math.abs(dy) : Infinity;
      let t = 0, side = 0;
      const hit = this.hit;
      for (;;) {
        if (tx < ty) { t = tx; tx += tdx; cx += sx; side = 0; } else { t = ty; ty += tdy; cy += sy; side = 1; }
        if (t > max) { hit.cell = -1; return max; }
        if (cx < 0 || cy < 0 || cx >= w || cy >= h) { hit.cell = -1; return t; }
        const c = cy * w + cx, m = this.g[c];
        if (m && (mode === 'sight' ? this.blocksSight(c) : mode === 'move' ? this.blocksMove(c) : m === DOOR ? this.doorBlocks(c, false) : true)) {
          hit.cell = c; hit.mat = m; hit.nx = side ? 0 : -sx; hit.ny = side ? -sy : 0;
          return t;
        }
      }
    }
    los(x1, y1, x2, y2) {
      const d = Math.hypot(x2 - x1, y2 - y1);
      return d < 0.01 || this.cast(x1, y1, (x2 - x1) / d, (y2 - y1) / d, d, 'sight') >= d - 0.001;
    }
    /* Push a circle out of solid cells. */
    collide(e, r) {
      for (let pass = 0; pass < 2; pass++) {
        const x0 = Math.floor((e.x - r) / C), x1 = Math.floor((e.x + r) / C);
        const y0 = Math.floor((e.y - r) / C), y1 = Math.floor((e.y + r) / C);
        for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
          if (i >= 0 && j >= 0 && i < this.w && j < this.h && !this.blocksMove(j * this.w + i)) continue;
          const px = SW.clamp(e.x, i * C, (i + 1) * C), py = SW.clamp(e.y, j * C, (j + 1) * C);
          const dx = e.x - px, dy = e.y - py, d = Math.hypot(dx, dy);
          if (d >= r) continue;
          if (d > 1e-5) { e.x = px + (dx / d) * r; e.y = py + (dy / d) * r; }
        }
      }
      e.x = SW.clamp(e.x, r, this.w * C - r);
      e.y = SW.clamp(e.y, r, this.h * C - r);
    }
    roomAt(x, y) {
      return this.rooms.find((r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) || null;
    }
    nearNav(x, y) {
      const cx = Math.floor(x / C), cy = Math.floor(y / C);
      let best = -1, bd = 1e9;
      for (let r = 0; r < 9; r++) {
        for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
          if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
          const X = cx + i, Y = cy + j;
          if (X < 0 || Y < 0 || X >= this.w || Y >= this.h) continue;
          const c = Y * this.w + X;
          if (!this.nav[c]) continue;
          const px = (X + 0.5) * C, py = (Y + 0.5) * C;
          let d = Math.hypot(px - x, py - y);
          if (d > 0.36 && !this.los(x, y, px, py)) d += 5; // never snap through a wall
          if (d < bd) { bd = d; best = c; }
        }
        if (best >= 0 && bd < r * C) break;
      }
      return best;
    }
    /* A* over the grid. passLocked lets a caller test reachability through locks. */
    path(x0, y0, x1, y1, o) {
      o = o || {};
      const s = this.nearNav(x0, y0), e = this.nearNav(x1, y1), w = this.w;
      if (s < 0 || e < 0) return null;
      const run = ++this._run, G = this._g, F = this._from, S = this._stamp;
      const ex = e % w, ey = (e / w) | 0;
      const hf = (c) => { const a = Math.abs((c % w) - ex), b = Math.abs(((c / w) | 0) - ey); return a + b - 0.586 * Math.min(a, b); };
      const heap = [], hp = [];
      const push = (c, p) => {
        let i = heap.length; heap.push(c); hp.push(p);
        while (i) { const q = (i - 1) >> 1; if (hp[q] <= p) break; heap[i] = heap[q]; hp[i] = hp[q]; i = q; }
        heap[i] = c; hp[i] = p;
      };
      const pop = () => {
        const top = heap[0], c = heap.pop(), p = hp.pop(), n = heap.length;
        if (n) {
          let i = 0;
          for (;;) { let k = 2 * i + 1; if (k >= n) break; if (k + 1 < n && hp[k + 1] < hp[k]) k++; if (hp[k] >= p) break; heap[i] = heap[k]; hp[i] = hp[k]; i = k; }
          heap[i] = c; hp[i] = p;
        }
        return top;
      };
      S[s] = run; G[s] = 0; F[s] = -1; push(s, hf(s));
      const closed = new Uint8Array(this.g.length);
      while (heap.length) {
        const c = pop();
        if (c === e) break;
        if (closed[c]) continue;
        closed[c] = 1;
        for (let k = 0; k < 8; k++) {
          const dx = [1, -1, 0, 0, 1, 1, -1, -1][k], dy = [0, 0, 1, -1, 1, -1, 1, -1][k];
          const n = c + dx + dy * w;
          if (!this.nav[n] || closed[n]) continue;
          if (k > 3 && (!this.nav[c + dx] || !this.nav[c + dy * w])) continue;
          let cost = k > 3 ? 1.414 : 1;
          if (this.g[n] === DOOR) {
            const d = this.doors[this.doorAt[n]];
            if (!d.broken && d.open < 0.7) {
              if ((d.locked || d.wedged) && !o.passLocked) continue;
              if (o.noDoors) continue;
              cost += 6;
            }
          }
          const ng = G[c] + cost;
          if (S[n] !== run || ng < G[n]) { S[n] = run; G[n] = ng; F[n] = c; push(n, ng + hf(n)); }
        }
      }
      if (S[e] !== run) return null;
      const pts = [];
      for (let c = e; c !== -1; c = F[c]) pts.push({ x: ((c % w) + 0.5) * C, y: (((c / w) | 0) + 0.5) * C });
      pts.reverse();
      // straighten
      const out = [pts[0]];
      let a = 0;
      while (a < pts.length - 1) {
        let b = pts.length - 1;
        while (b > a + 1 && !this.walkable(pts[a], pts[b])) b--;
        out.push(pts[b]); a = b;
      }
      out.shift();
      return out.length ? out : [pts[0]];
    }
    walkable(a, b) {
      const d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.ceil(d / 0.1);
      for (let i = 0; i <= n; i++) {
        const c = this.cell(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n);
        if (c < 0 || !this.nav[c]) return false;
        if (this.g[c] === DOOR) return false; // keep a waypoint at every door
      }
      return true;
    }
    doorNear(x, y, r) {
      let best = null, bd = r;
      for (const d of this.doors) { const k = Math.hypot(d.cx - x, d.cy - y); if (k < bd) { bd = k; best = d; } }
      return best;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
