/* Shared helpers, settings and save data. Every file hangs off one global, SW,
   so the game runs by opening index.html directly: no build step, no server. */
(function (root) {
  const SW = (root.SW = root.SW || {});

  SW.TAU = Math.PI * 2;
  SW.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  SW.lerp = (a, b, t) => a + (b - a) * t;
  SW.dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  SW.angDiff = (a, b) => {
    let d = (b - a) % SW.TAU;
    if (d > Math.PI) d -= SW.TAU;
    if (d < -Math.PI) d += SW.TAU;
    return d;
  };
  SW.turn = (a, to, max) => a + SW.clamp(SW.angDiff(a, to), -max, max);

  SW.rng = (seed) => {
    let s = seed >>> 0;
    const r = () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    r.range = (a, b) => a + (b - a) * r();
    r.pick = (arr) => arr[Math.floor(r() * arr.length)];
    r.chance = (p) => r() < p;
    return r;
  };

  const KEY = 'swatman.v1';
  const fresh = () => ({
    settings: { fps: 60, scale: 1, volume: 0.8, music: 0.5, aimToggle: false, shake: 1, overlay: true, blood: true, ripples: true },
    loadout: null,
    team: 3,
    difficulty: 'standard',
    record: {}, // missionId -> { grade, score, summary }
    story: {}, // flags set by choices
  });
  SW.save = fresh();
  SW.loadSave = () => {
    try {
      const raw = root.localStorage && root.localStorage.getItem(KEY);
      if (raw) {
        const d = JSON.parse(raw), f = fresh();
        SW.save = Object.assign(f, d, { settings: Object.assign(f.settings, d.settings) });
      }
    } catch (e) { /* storage blocked: play without saving */ }
  };
  SW.store = () => {
    try { root.localStorage && root.localStorage.setItem(KEY, JSON.stringify(SW.save)); } catch (e) { /* ignore */ }
  };
  SW.resetSave = () => { const s = SW.save.settings; SW.save = fresh(); SW.save.settings = s; SW.store(); };
})(typeof window !== 'undefined' ? window : globalThis);
