/* The score, written and played live by code. Three moods: menu, quiet and fight.
   The quiet one leaves long gaps on purpose, so footsteps and voices stay readable. */
(function (root) {
  const SW = root.SW, M = (SW.music = {}), hz = (n) => 440 * Math.pow(2, (n - 69) / 12), pick = (a) => a[Math.floor(Math.random() * a.length)];
  let ac, bus, wet, theme = null, bar = 0, next = 0, hot = -99, line = [];
  const SETS = {
    city: { bpm: 62, chords: [[38, 53, 57, 62], [34, 50, 53, 58], [31, 50, 55, 58], [33, 49, 52, 57]], scale: [62, 65, 67, 69, 72, 74, 77], voice: 'piano' }, // D minor
    desert: { bpm: 58, chords: [[38, 50, 57, 62], [38, 50, 57, 62], [39, 51, 55, 63], [38, 50, 57, 62]], scale: [62, 63, 66, 67, 69, 70, 74], voice: 'string' }, // D with a flat second and a major third
  };
  M.attach = (ctx, dst) => {
    ac = ctx; bus = ac.createGain(); bus.connect(dst); wet = ac.createDelay(1); wet.delayTime.value = 0.37; const fb = ac.createGain(), lp = ac.createBiquadFilter(), send = ac.createGain(); fb.gain.value = 0.42; send.gain.value = 0.5; lp.type = 'lowpass'; lp.frequency.value = 1500; wet.connect(lp); lp.connect(fb); fb.connect(wet); lp.connect(send); send.connect(bus);
    M.volume(); if (theme) { next = ac.currentTime + 0.1; } root.setInterval(M.tick, 300);
  };
  M.volume = () => { if (bus) bus.gain.setTargetAtTime(SW.save.settings.music * 0.9, ac.currentTime, 0.05); };
  M.play = (name, menu) => { theme = Object.assign({ menu: !!menu }, SETS[name] || SETS.city); bar = 0; hot = -99; line = []; if (ac) next = Math.max(next, ac.currentTime + 0.2); };
  M.fight = () => { if (ac) hot = ac.currentTime; };

  const note = (t, f, type, v, a, d, cut, dst) => { const o = ac.createOscillator(), g = ac.createGain(), q = ac.createBiquadFilter(); o.type = type; o.frequency.value = f; q.type = 'lowpass'; q.frequency.value = cut; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0002, t + a + d); o.connect(q); q.connect(g); g.connect(bus); if (dst) g.connect(dst); o.start(t); o.stop(t + a + d + 0.05); return o; };
  const lead = (t, n, v) => {
    if (theme.voice === 'piano') { const f = hz(n); note(t, f, 'triangle', v, 0.006, 2.6, 2200, wet); note(t, f * 2.002, 'sine', v * 0.32, 0.004, 1.4, 5000, wet); note(t, f * 3.01, 'sine', v * 0.1, 0.003, 0.6, 6000); }
    else { const f = hz(n), o = note(t, f, 'sawtooth', v * 0.62, 0.004, 0.95, 1500, wet); o.frequency.setValueAtTime(f * 0.985, t); o.frequency.linearRampToValueAtTime(f, t + 0.05); note(t, f * 2, 'triangle', v * 0.3, 0.003, 0.4, 4000); }
  };
  const drum = (t, f, v, d) => { const o = note(t, f, 'sine', v, 0.004, d, 900); o.frequency.setValueAtTime(f * 1.7, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.05); };
  const tick = (t, v) => { const o = note(t, 1250, 'triangle', v, 0.001, 0.045, 5000); o.frequency.exponentialRampToValueAtTime(620, t + 0.03); };

  const writeBar = (t, fight) => {
    const T = theme, beat = 60 / (fight ? T.bpm * 1.9 : T.bpm), c = T.chords[(bar >> (fight ? 1 : 0)) % 4], len = beat * 4;
    if (fight) {
      for (let i = 0; i < 8; i++) { const s = t + i * beat / 2; note(s, hz(c[0] + (i === 3 || i === 6 ? 12 : 0)), 'sawtooth', 0.15, 0.005, beat * 0.36, 420); if (i % 2 || T.voice === 'string') tick(s, i % 2 ? 0.05 : 0.025); }
      for (const b of T.voice === 'string' ? [0, 1.5, 2, 3.5] : [0, 1.5, 2.5]) drum(t + b * beat, 52, 0.5, 0.3); drum(t + 3 * beat, 96, 0.22, 0.16);
      if (bar % 2 === 0) for (const n of c.slice(1)) note(t, hz(n), 'sawtooth', 0.026, 0.25, len * 1.5, 900, wet);
      return len;
    }
    const pad = T.menu ? 0.05 : 0.018;
    if (T.menu || bar % 2 === 0) for (const n of c.slice(1)) for (const k of [0.997, 1.003]) note(t, hz(n) * k, 'triangle', pad, len * 0.35, len * (T.menu ? 0.9 : 1.5), 700, wet);
    note(t, hz(c[0]), 'sine', T.menu ? 0.2 : 0.085, 0.05, len * 0.8, 400);
    if (!T.menu) { drum(t + 2 * beat, 48, 0.09, 0.35); drum(t + 2 * beat + 0.28, 48, 0.055, 0.3); } // a heartbeat, low in the mix
    if (!line.length || bar % 4 === 0) { let k = Math.floor(Math.random() * T.scale.length); line = [0, 1.5, 2.5, 3].map((b) => { k = Math.max(0, Math.min(T.scale.length - 1, k + pick([-2, -1, -1, 1, 1, 2]))); return [b, T.scale[k]]; }); }
    line.forEach(([b, n], i) => { if (Math.random() < (T.menu ? 0.85 : i === 0 ? 0.55 : 0.2)) lead(t + b * beat, n, T.menu ? 0.13 : 0.06); });
    return len;
  };
  M.tick = () => {
    if (!ac || ac.state !== 'running' || !theme || !SW.save.settings.music) { if (ac) next = Math.max(next, ac.currentTime); return; }
    const fight = ac.currentTime - hot < 9; if (fight && !M.on) { next = Math.min(next, ac.currentTime + 0.15); bar = 0; } M.on = fight; // the fight comes in straight away and lets go slowly
    if (next < ac.currentTime) next = ac.currentTime + 0.05;
    while (next < ac.currentTime + 0.7) { next += writeBar(next, fight); bar++; }
  };
})(window);
