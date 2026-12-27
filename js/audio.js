/* Every sound is synthesised, so there is nothing to download. Nothing loops: silence means nobody is making noise.
   Music lives in music.js and has its own volume. */
(function (root) {
  const SW = root.SW, { clamp } = SW, R = (a, b) => a + Math.random() * (b - a);
  let ac, out, verb, noiseBuf, muffled;
  const A = (SW.audio = { world: null, ear: null, sim: null });
  A.start = () => {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = root.AudioContext || root.webkitAudioContext; if (!AC) return;
    try { ac = new AC(); } catch (e) { return; }
    out = ac.createGain(); muffled = ac.createBiquadFilter(); muffled.type = 'lowpass'; muffled.frequency.value = 20000;
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6; out.connect(muffled); muffled.connect(comp);
    const soft = ac.createWaveShaper(), curve = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = (i / 1024 - 1) * 2, a = Math.abs(x); curve[i] = Math.sign(x) * (a < 0.6 ? a : 0.6 + 0.38 * Math.tanh((a - 0.6) / 0.38)); } // rounds off the loudest peaks
    soft.curve = curve; const half = ac.createGain(); half.gain.value = 0.5; comp.connect(half); half.connect(soft); soft.connect(ac.destination);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    verb = ac.createConvolver(); const L = ac.sampleRate * 0.9, ir = ac.createBuffer(2, L, ac.sampleRate); for (let c = 0; c < 2; c++) { const q = ir.getChannelData(c); for (let i = 0; i < L; i++) q[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 4.2); } verb.buffer = ir; const vg = ac.createGain(); vg.gain.value = 0.32; verb.connect(vg); vg.connect(out);
    SW.music.attach(ac, comp); A.volume();
  };
  A.volume = () => { if (out) out.gain.value = SW.save.settings.volume * 0.9; SW.music.volume(); };
  A.suspend = () => ac && ac.suspend(); A.resume = () => ac && ac.resume();

  /* Where a sound sits for the listener: left or right, how far, and dull if a wall is in the way.
     Things you cannot see are kept a little louder than real life, because hearing them is how you find them. */
  const place = (o) => {
    const g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; let v = 1, pan = 0, cut = 18000;
    if (o && A.ear && o.x !== undefined) { const dx = o.x - A.ear.x, dy = o.y - A.ear.y, d = Math.hypot(dx, dy); v = 1 / (1 + d * d * 0.024); pan = clamp(dx / 6, -0.9, 0.9); cut = 18000 / (1 + d * 0.09); if (d > 0.7 && A.world && !A.world.los(A.ear.x, A.ear.y, o.x, o.y)) { cut = 1150; v *= 0.75; } }
    g.gain.value = v; f.frequency.value = cut; f.connect(g); if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(out); p.connect(verb); } else { g.connect(out); g.connect(verb); }
    return f;
  };
  const burst = (dst, type, freq, q, vol, dur, t, slide) => { const s = ac.createBufferSource(); s.buffer = noiseBuf; const f = ac.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); if (slide) f.frequency.exponentialRampToValueAtTime(slide, t + dur); f.Q.value = q; const g = ac.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); s.connect(f); f.connect(g); g.connect(dst); s.start(t, Math.random() * 1.5, dur + 0.05); };
  const tone = (dst, type, f0, f1, vol, dur, t) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(g); g.connect(dst); o.start(t); o.stop(t + dur + 0.02); };
  const clack = (d, f, v, t) => { burst(d, 'bandpass', f, 5, v, 0.035, t); tone(d, 'triangle', f * 0.42, f * 0.3, v * 0.22, 0.03, t); }; // metal on metal

  /* ---------- guns: each family has its own crack, weight, tail and action ---------- */
  const GUNS = { //      crack, body from, to, length, thump Hz, thump, tail s, loud, action Hz
    pistol: [3300, 4300, 520, 0.12, 215, 0.8, 0.3, 0.85, 5200], makarov: [3900, 4700, 700, 0.09, 260, 0.55, 0.22, 0.75, 5800], revolver: [2500, 3500, 360, 0.17, 170, 1.1, 0.42, 0.98, 0],
    smg: [3500, 4700, 580, 0.1, 205, 0.65, 0.26, 0.78, 4300], ar: [4300, 6400, 540, 0.13, 190, 1, 0.5, 1, 4800], ak: [2100, 3900, 280, 0.2, 128, 1.5, 0.66, 1.12, 2900], pkm: [2700, 5000, 260, 0.17, 108, 1.6, 0.6, 1.18, 2300], shotgun: [1400, 2900, 170, 0.29, 92, 1.9, 0.85, 1.22, 0],
  };
  const KIND = { g17: 'pistol', g19: 'pistol', m17: 'pistol', m9: 'pistol', m1911: 'revolver', glock: 'pistol', glockx: 'pistol', makarov: 'makarov', revolver: 'revolver', mp5: 'smg', r870: 'shotgun', mossberg: 'shotgun', akm: 'ak', draco: 'ak', pkm: 'pkm' };
  const kind = (id) => KIND[id] || 'ar';

  /* ---------- footsteps: the floor and the shoe both matter ---------- */
  const FLOOR = {
    carpet(d, t, v) { burst(d, 'lowpass', 300, 0.7, 0.75 * v, 0.09, t, 110); }, carpetb(d, t, v) { FLOOR.carpet(d, t, v); },
    wood(d, t, v) { tone(d, 'sine', R(150, 185), 95, 0.42 * v, 0.07, t); burst(d, 'lowpass', 760, 1.2, 0.5 * v, 0.06, t, 200); if (Math.random() < 0.09) tone(d, 'sawtooth', R(260, 330), R(340, 420), 0.03 * v, 0.24, t + 0.06); },
    tile(d, t, v) { burst(d, 'bandpass', 1900, 2.2, 0.5 * v, 0.035, t); burst(d, 'lowpass', 520, 0.8, 0.4 * v, 0.06, t, 180); }, lino(d, t, v) { burst(d, 'bandpass', 1300, 1.6, 0.4 * v, 0.045, t); burst(d, 'lowpass', 420, 0.8, 0.45 * v, 0.07, t, 150); },
    concrete(d, t, v) { burst(d, 'lowpass', 900, 0.8, 0.5 * v, 0.055, t, 240); burst(d, 'bandpass', 2700, 1.4, 0.16 * v, 0.05, t + 0.012); },
    dirt(d, t, v) { burst(d, 'bandpass', 760, 0.8, 0.6 * v, 0.07, t, 320); burst(d, 'bandpass', 2100, 1.1, 0.2 * v, 0.06, t + 0.03); }, packed(d, t, v) { burst(d, 'lowpass', 480, 0.9, 0.65 * v, 0.07, t, 160); burst(d, 'bandpass', 1700, 1.2, 0.09 * v, 0.04, t + 0.02); },
    straw(d, t, v) { for (let i = 0; i < 4; i++) burst(d, 'bandpass', R(2300, 3800), 1.8, 0.24 * v, 0.03, t + i * 0.022 + R(0, 0.01)); burst(d, 'lowpass', 380, 0.8, 0.35 * v, 0.06, t, 140); }, grass(d, t, v) { burst(d, 'bandpass', 1900, 0.7, 0.24 * v, 0.1, t, 1100); burst(d, 'lowpass', 260, 0.8, 0.4 * v, 0.07, t, 110); },
  };
  const seen = (o) => !A.world || !A.ear || A.world.los(A.ear.x, A.ear.y, o.x, o.y);
  const step = (e, me) => {
    const p = A.sim && A.sim.ents.find((q) => q.id === e.src), mine = e.src === me; if (!p) return;
    const room = A.world.roomAt(e.x, e.y), floor = FLOOR[room ? room.floor : A.sim.m.ground === 'desert' ? 'dirt' : 'grass'] || FLOOR.concrete;
    const op = p.type === 'player' || p.type === 'mate', pace = clamp(0.5 + e.r * 0.08, 0.5, 1.15), d = place(mine ? undefined : e), t = ac.currentTime, v = pace * (mine ? 0.24 : op ? 0.42 : seen(e) ? 1.2 : 3);
    floor(d, t, v); floor(d, t + 0.05, v * 0.45); // heel, then toe
    if (op) { burst(d, 'bandpass', R(3600, 5200), 6, 0.05 * pace, 0.03, t + 0.03); burst(d, 'bandpass', 1100, 1.5, 0.06 * pace, 0.07, t + 0.01); } // boots carry gear
  };

  /* ---------- voices: a throat and a mouth, no words. Enough to tell who, how many and in what mood ---------- */
  const VOWEL = [[700, 1150], [480, 1750], [330, 2150], [540, 920], [390, 800]];
  const speak = (d, t, o) => {
    let at = t; const src = ac.createOscillator(), mix = ac.createGain(), F = [0, 1].map((i) => { const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = i ? 7 : 5; const g = ac.createGain(); g.gain.value = i ? 0.55 : 1; mix.connect(f); f.connect(g); g.connect(d); return f; });
    const env = ac.createGain(); env.gain.setValueAtTime(0.0001, t); src.type = 'sawtooth'; src.connect(env); env.connect(mix);
    const air = ac.createBufferSource(); air.buffer = noiseBuf; air.loop = true; const ag = ac.createGain(); ag.gain.value = o.air || 0.02; air.connect(ag); ag.connect(env); if (o.whisper) src.disconnect();
    src.frequency.setValueAtTime(o.f0, t);
    for (let i = 0; i < o.n; i++) {
      const len = R(0.09, 0.19) * (o.slow || 1), v = VOWEL[Math.floor(Math.random() * 5)], fall = 1 - (i / o.n) * (o.fall === undefined ? 0.16 : o.fall), f = o.f0 * fall * R(0.94, 1.1);
      src.frequency.linearRampToValueAtTime(f * (o.lift || 1), at + len * 0.4); src.frequency.linearRampToValueAtTime(f * 0.95, at + len);
      F.forEach((q, k) => q.frequency.setTargetAtTime(v[k] * (o.f0 > 150 ? 1.15 : 1), at, 0.02));
      env.gain.setTargetAtTime(o.v * R(0.7, 1.1), at, 0.014); env.gain.setTargetAtTime(0.0001, at + len * 0.72, 0.022);
      if (!o.whisper && Math.random() < 0.4) burst(d, 'bandpass', R(2200, 4200), 1.5, o.v * 0.12, 0.03, at);
      at += len + (Math.random() < 0.16 ? R(0.12, 0.3) : 0.012);
    }
    src.start(t); src.stop(at + 0.1); air.start(t); air.stop(at + 0.1);
  };
  const pitch = (p) => (p && p.pitch) || 92 + (((p ? p.id : 1) * 37) % 38);
  const MOOD = {
    talk: (d, t, f0) => speak(d, t, { f0, n: Math.floor(R(5, 13)), v: 0.75 }), whisper: (d, t, f0) => speak(d, t, { f0, n: Math.floor(R(4, 8)), v: 1.1, air: 0.9, whisper: true }),
    plead: (d, t, f0) => speak(d, t, { f0: f0 * 1.45, n: 7, v: 0.8, lift: 1.15 }), pray: (d, t, f0) => speak(d, t, { f0: f0 * 1.12, n: 18, v: 0.9, fall: 0, slow: 0.95 }),
    sob(d, t, f0) { for (let i = 0; i < 3; i++) { speak(d, t + i * 0.42, { f0: f0 * 1.7, n: 1, v: 1.05, slow: 1.7, fall: 0.3, air: 0.1 }); burst(d, 'bandpass', 1700, 1.2, 0.2, 0.16, t + i * 0.42 + 0.27, 2300); } },
    cough(d, t, f0) { for (const o of [0, 0.24]) { burst(d, 'bandpass', 850, 1.1, 0.7, 0.11, t + o, 480); tone(d, 'sawtooth', f0 * 1.3, f0 * 0.7, 0.16, 0.09, t + o); } },
  };

  const S = {
    shot(d, t, e) {
      if (e.suppressed) { burst(d, 'bandpass', 1500, 0.8, 0.9, 0.11, t, 500); clack(d, 3800, 0.3, t + 0.02); tone(d, 'sine', 170, 60, 0.45, 0.09, t); return; }
      const [crack, b0, b1, len, th, thv, tail, loud, act] = GUNS[kind(e.gun)];
      burst(d, 'highpass', crack, 0.5, 0.9 * loud, 0.03, t); burst(d, 'lowpass', b0, 0.45, 1.6 * loud, len, t, b1); tone(d, 'triangle', th, th * 0.24, thv, len * 1.15, t); burst(d, 'lowpass', b1 * 1.5, 0.6, 0.5 * loud, tail, t + 0.03, 85);
      if (act) clack(d, act, 0.16, t + 0.055);
    },
    ready(d0, t, e) { const k = kind(e.gun), d = ac.createGain(); d.gain.value = 2.2; d.connect(d0); if (e.gun === 'vest') { clack(d, 2600, 0.4, t); return; } if (k === 'ak') { clack(d, 1500, 0.8, t); clack(d, 2100, 0.9, t + 0.32); clack(d, 1300, 1, t + 0.46); } else if (k === 'shotgun') { clack(d, 1000, 1, t); burst(d, 'bandpass', 1300, 1.2, 0.4, 0.1, t + 0.02); clack(d, 1250, 1.1, t + 0.19); } else if (k === 'pkm') { clack(d, 900, 1, t); for (let i = 0; i < 5; i++) clack(d, 2600, 0.3, t + 0.1 + i * 0.05); clack(d, 800, 1.1, t + 0.42); } else if (k === 'revolver') { clack(d, 2900, 0.6, t); clack(d, 3500, 0.6, t + 0.09); } else { burst(d, 'bandpass', 2300, 2.2, 0.5, 0.06, t); clack(d, 2900, 0.9, t + 0.13); } },
    voice(d, t, e) { MOOD[e.kind](d, t, pitch(A.sim && A.sim.ents.find((q) => q.id === e.src))); },
    door(d, t) { clack(d, 1100, 0.55, t); burst(d, 'lowpass', 520, 1, 0.55, 0.2, t + 0.06, 160); tone(d, 'sawtooth', 240, 330, 0.035, 0.32, t + 0.04); },
    creak(d, t) { tone(d, 'sawtooth', R(190, 250), 270, 0.045, 0.28, t); }, rattle(d, t) { for (let i = 0; i < 4; i++) clack(d, 2100, 0.4, t + i * 0.07); },
    kick(d, t) { tone(d, 'sine', 130, 38, 1.3, 0.24, t); burst(d, 'lowpass', 1700, 0.7, 1, 0.16, t, 260); }, smash(d, t) { burst(d, 'bandpass', 1500, 0.6, 1.1, 0.34, t, 400); for (let i = 0; i < 6; i++) burst(d, 'bandpass', R(1700, 3700), 4, 0.32, 0.05, t + R(0.05, 0.45)); },
    flash(d, t) { burst(d, 'lowpass', 9000, 0.3, 2.6, 0.34, t, 250); tone(d, 'triangle', 240, 30, 1.7, 0.32, t); burst(d, 'lowpass', 500, 0.5, 0.8, 1.2, t + 0.05, 60); }, boom(d, t) { S.flash(d, t); tone(d, 'sine', 85, 22, 2, 0.8, t); burst(d, 'lowpass', 340, 0.6, 1.6, 1.7, t, 45); },
    pin(d, t) { clack(d, 4600, 0.5, t); clack(d, 3100, 0.45, t + 0.14); }, tink(d, t) { tone(d, 'sine', 3100, 2500, 0.16, 0.07, t); }, clatter(d, t) { for (let i = 0; i < 3; i++) clack(d, 1500 + i * 600, 0.7, t + i * 0.09); },
    glass(d, t) { for (let i = 0; i < 14; i++) tone(d, 'sine', R(2300, 6500), 2100, 0.1, R(0.09, 0.19), t + R(0, 0.35)); burst(d, 'highpass', 4200, 0.6, 0.7, 0.2, t); },
    reload(d, t, e) { clack(d, e.kind === 'in' ? 1500 : 2100, 0.6, t); if (e.kind === 'in') { clack(d, 2600, 0.5, t + 0.16); clack(d, 1300, 0.65, t + 0.23); } }, click(d, t) { clack(d, 3600, 0.35, t); }, dry(d, t) { clack(d, 2700, 0.6, t); },
    cuff(d, t) { for (let i = 0; i < 9; i++) burst(d, 'bandpass', 3300, 7, 0.22, 0.02, t + i * 0.028); }, pickup(d, t) { burst(d, 'bandpass', 1500, 0.8, 0.22, 0.13, t, 900); }, swap(d, t) { burst(d, 'bandpass', 900, 1.5, 0.28, 0.11, t); },
    hit(d, t) { burst(d, 'lowpass', 900, 1, 0.75, 0.085, t, 170); tone(d, 'sine', 140, 70, 0.5, 0.08, t); }, plate(d, t) { tone(d, 'square', 820, 420, 0.13, 0.05, t); }, impact(d, t, e) { burst(d, 'bandpass', e.mat === 1 ? 2600 : 1100, 1.4, 0.32, 0.055, t); }, fall(d, t) { tone(d, 'sine', 95, 38, 0.9, 0.17, t); burst(d, 'lowpass', 360, 0.8, 0.5, 0.2, t + 0.04); },
    radio(d, t) { tone(d, 'sine', 980, 980, 0.05, 0.05, t); tone(d, 'sine', 1310, 1310, 0.05, 0.06, t + 0.065); }, // two clean tones, no squelch
    shout(d, t, e) { speak(d, t, { f0: 150 + ((e.src || 0) % 4) * 14, n: 5, v: 1.7, lift: 1.12, slow: 1.15 }); },
    ui(d, t) { burst(d, 'bandpass', 2300, 5, 0.12, 0.022, t); }, nvg(d, t) { tone(d, 'sine', 2600, 7200, 0.03, 0.5, t); }, power(d, t) { tone(d, 'sawtooth', 100, 26, 0.32, 0.65, t); burst(d, 'lowpass', 600, 1, 0.6, 0.14, t); },
    thump(d, t) { tone(d, 'sine', 62, 36, 0.55, 0.16, t); clack(d, 700, 0.18, t + 0.02); }, gen(d, t) { tone(d, 'sine', 74, 48, 0.2, 0.09, t); tone(d, 'triangle', 148, 96, 0.05, 0.05, t); },
    goat(d, t) { const o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(), f = ac.createBiquadFilter(), n = R(0.5, 0.8); o.type = 'sawtooth'; o.frequency.setValueAtTime(R(330, 400), t); o.frequency.linearRampToValueAtTime(290, t + n); l.frequency.value = 11; lg.gain.value = 26; l.connect(lg); lg.connect(o.frequency); f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 1.6; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.5, t + 0.06); g.gain.exponentialRampToValueAtTime(0.001, t + n); o.connect(f); f.connect(g); g.connect(d); o.start(t); l.start(t); o.stop(t + n); l.stop(t + n); },
    gasp(d, t) { burst(d, 'bandpass', 1500, 1.3, 0.35, 0.28, t, 2500); },
  };
  A.play = (name, e) => { if (!ac || ac.state !== 'running' || !S[name]) return; S[name](place(e), ac.currentTime, e || {}); };
  A.on = (e, me) => {
    if (!ac || ac.state !== 'running') return;
    if (e.t === 'noise') { if (e.kind === 'step') step(e, me); return; }
    if (e.t === 'say') { if (e.kind === 'radio') A.play('radio'); return; }
    if (e.t === 'stunned') { const t = ac.currentTime; muffled.frequency.cancelScheduledValues(t); muffled.frequency.setValueAtTime(320, t); muffled.frequency.exponentialRampToValueAtTime(20000, t + 2 + 4 * e.k); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 5200; g.gain.setValueAtTime(0.03 * e.k * SW.save.settings.volume, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5 + 2 * e.k); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 4); return; }
    if ((e.t === 'shot' && e.by === 'suspect') || e.t === 'boom' || e.t === 'bomber' || (e.t === 'hit' && e.player)) SW.music.fight();
    if (e.t === 'evidence' || e.t === 'over') return; A.play(e.t, e.src === me ? undefined : e);
  };
})(window);
