/* Plays the recordings in soundbank.js: where they are, how far, and whether a wall is in the way.
   Nothing loops except machines that really run (a generator, a drone). Music lives in music.js and has its own volume. */
(function (root) {
  const SW = root.SW, { clamp } = SW, R = (a, b) => a + Math.random() * (b - a);
  let ac, out, bang, duck, verb, muffled, want;
  const A = (SW.audio = { world: null, ear: null, sim: null });
  A.start = () => {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = root.AudioContext || root.webkitAudioContext; if (!AC) return;
    try { ac = new AC(); } catch (e) { return; }
    out = ac.createGain(); muffled = ac.createBiquadFilter(); muffled.type = 'lowpass'; muffled.frequency.value = 20000;
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6;
    duck = ac.createGain(); out.connect(duck); duck.connect(comp); comp.connect(muffled); bang = ac.createGain(); bang.connect(muffled); // gunfire skips the compressor, so it stays far louder than anything else
    const soft = ac.createWaveShaper(), curve = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = (i / 1024 - 1) * 2, a = Math.abs(x); curve[i] = Math.sign(x) * (a < 0.6 ? a : 0.6 + 0.38 * Math.tanh((a - 0.6) / 0.38)); } // rounds off the loudest peaks
    soft.curve = curve; const half = ac.createGain(); half.gain.value = 0.5; muffled.connect(half); half.connect(soft); soft.connect(ac.destination);
    verb = ac.createConvolver(); const L = ac.sampleRate * 0.9, ir = ac.createBuffer(2, L, ac.sampleRate); for (let c = 0; c < 2; c++) { const q = ir.getChannelData(c); for (let i = 0; i < L; i++) q[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 4.2); } verb.buffer = ir; const vg = ac.createGain(); vg.gain.value = 0.2; verb.connect(vg); vg.connect(out);
    SW.music.attach(ac, comp); A.volume(); if (want) A.load(want);
  };
  A.volume = () => { if (out) { out.gain.value = SW.save.settings.volume * 0.9; bang.gain.value = SW.save.settings.volume * 1.55; } SW.music.volume(); };
  A.suspend = () => ac && ac.suspend(); A.resume = () => ac && ac.resume();


  /* ---------- clips ---------- */
  const clips = {}, last = {};
  const decode = (k, key) => {
    const id = k + '/' + key; if (clips[id]) return clips[id].p; const src = SW.BANK && SW.BANK[k][key]; if (!src || !ac) return Promise.resolve(null);
    const c = (clips[id] = { buf: null, off: 0 }), raw = atob(src), b = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) b[i] = raw.charCodeAt(i);
    c.p = new Promise((ok) => ac.decodeAudioData(b.buffer, (buf) => { const d = buf.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < 0.006) i++; c.off = Math.max(0, i / buf.sampleRate - 0.001); c.buf = buf; ok(c); }, () => ok(null))); // skips the silence mp3 adds at the front
    return c.p;
  };
  /* Effects are unpacked once. Voices are unpacked when someone is about to speak, and only the recent ones are kept. */
  A.load = (mission) => { want = mission; if (!ac || !SW.BANK) return Promise.resolve(); const all = Object.keys(SW.BANK.sfx).map((k) => decode('sfx', k)); if (mission) for (const n of ['shout0', 'shout1', 'shout2', 'shout3']) all.push(decode('voices', mission.voice.me.toLowerCase() + '.' + n)); return Promise.all(all); };
  let spoken = [];
  const voiceClip = (id) => { spoken = spoken.filter((q) => q !== id); spoken.push(id); while (spoken.length > 40) delete clips['voices/' + spoken.shift()]; return decode('voices', id); };
  /* One of a numbered set, never the same one twice running. */
  const pick = (set, n) => { let i = Math.floor(Math.random() * n); if (i === last[set]) i = (i + 1) % n; last[set] = i; return set + i; };
  const spin = (c, dst, vol, at, rate) => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = c.buf; s.playbackRate.value = rate || 1; g.gain.value = vol; s.connect(g); g.connect(dst); s.start(at, c.off); return { s, g }; };
  const hit = (dst, key, vol, at, rate) => { const c = clips['sfx/' + key]; if (!c) { decode('sfx', key); return null; } return c.buf ? spin(c, dst, vol, at === undefined ? ac.currentTime : at, rate) : null; };
  const tone = (dst, f0, f1, vol, dur, t) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(g); g.connect(dst); o.start(t); o.stop(t + dur + 0.02); };

  /* ---------- where a sound sits for the listener ----------
     Left or right, how far, and dull if a wall is in the way. Things you cannot see are kept a little
     louder than real life, because hearing them is how you find them. */
  const seen = (x, y) => !A.world || !A.ear || A.world.los(A.ear.x, A.ear.y, x, y);
  const where = (o) => {
    if (!o || !A.ear || o.x === undefined) return { v: 1, pan: 0, cut: 18000 };
    const dx = o.x - A.ear.x, dy = o.y - A.ear.y, d = Math.hypot(dx, dy); let v = 1 / (1 + d * d * 0.024), cut = 18000 / (1 + d * 0.09);
    if (d > 0.7 && !seen(o.x, o.y)) { cut = 1150; v *= 0.75; }
    return { v, cut, pan: clamp(dx / 6, -0.9, 0.9) };
  };
  const place = (o, clear, big) => {
    const w = where(o), g = ac.createGain(), f = ac.createBiquadFilter(), p = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(); f.type = 'lowpass';
    g.gain.value = w.v; f.frequency.value = clear ? Math.max(clear, w.cut) : w.cut; if (p.pan) p.pan.value = w.pan; f.connect(g); g.connect(p); p.connect(big ? bang : out); p.connect(verb); f.at = p; return f;
  };

  /* ---------- which recording each gun uses ---------- */
  const KIND = { m1911: 'revolver', makarov: 'makarov', revolver: 'revolver', mp5: 'smg', r870: 'shotgun', mossberg: 'shotgun', akm: 'ak', draco: 'ak', pkm: 'pkm' };
  for (const id of ['g17', 'g19', 'm17', 'm9', 'glock', 'glockx']) KIND[id] = 'pistol';
  const kind = (id) => KIND[id] || 'ar', LOUD = { pistol: 0.8, makarov: 0.72, revolver: 0.92, smg: 0.76, ar: 1, ak: 1.08, pkm: 1.12, shotgun: 1.15 };
  const RACK = { pistol: 'rackpistol', makarov: 'rackpistol', smg: 'rackrifle', ar: 'rackrifle', ak: 'rackak', pkm: 'belt', shotgun: 'pump', revolver: 'hammer' };

  const FLOOR = { carpet: ['carpet', 0.7], carpetb: ['carpet', 0.7], wood: ['wood', 0.8], tile: ['tile', 0.62], lino: ['tile', 0.5], concrete: ['concrete', 0.65], packed: ['concrete', 0.5], dirt: ['dirt', 0.75], straw: ['grass', 0.9], grass: ['grass', 0.8] };
  const floorAt = (x, y) => { const r = A.world && A.world.roomAt(x, y); return FLOOR[r ? r.floor : A.sim && A.sim.m.ground === 'desert' ? 'dirt' : 'grass'] || FLOOR.concrete; };
  const step = (e, me) => {
    const p = A.sim && A.sim.ents.find((q) => q.id === e.src), mine = e.src === me && !A.away; if (!p) return;
    const [set, k] = floorAt(e.x, e.y), op = p.type === 'player' || p.type === 'mate', pace = clamp(0.5 + e.r * 0.08, 0.5, 1.15), d = place(mine ? undefined : e), v = pace * k * (mine ? 0.26 : op ? 0.42 : seen(e.x, e.y) ? 1 : 2.4);
    hit(d, pick('st_' + set, 5), v, undefined, R(0.94, 1.06)); if (op) hit(d, pick('gear', 5), 0.09 * pace, ac.currentTime + 0.03, R(0.95, 1.1));
  };

  /* ---------- speech ---------- */
  const live = {}; let radioFree = 0, teamFree = 0;
  A.hush = (id) => { const l = live[id]; if (!l) return; delete live[id]; try { l.g.gain.setTargetAtTime(0, ac.currentTime, 0.03); l.s.stop(ac.currentTime + 0.2); } catch (e) { /* already over */ } };
  const speak = (e, me) => {
    if (!e.clip) { if (e.kind === 'radio') hit(place(), 'ptt', 0.5); return; }
    const own = e.src === me, asked = ac.currentTime;
    voiceClip(e.clip).then((c) => {
      if (!c || !c.buf || ac.state !== 'running') return; const now = ac.currentTime, len = c.buf.duration - c.off; if (now - asked > 1.5) return;
      if (e.kind === 'radio') { const t = Math.max(now, radioFree) + 0.12; radioFree = t + len + 0.25; const d = place(); hit(d, 'ptt', 0.4, t - 0.1); spin(c, d, 0.6, t); hit(d, 'ptt2', 0.35, t + len); return; }
      const team = own || e.kind === 'team' || e.kind === 'shout', loud = e.kind === 'shout', t = team && !loud ? Math.min(Math.max(now, teamFree), now + 1.3) : now; if (team) teamFree = t + len + 0.1;
      A.hush(e.src); const d = own && !A.away ? place() : place(e, team ? 3200 : 0), far = own || seen(e.x, e.y); // your own team is also in your headset
      live[e.src] = spin(c, d, own ? 0.62 : team ? 0.95 : far ? 0.95 : 1.9, t);
    });
  };

  const S = {
    shot(d, t, e) {
      const k = kind(e.gun), r = R(0.97, 1.03);
      if (e.suppressed) hit(d, pick(k === 'ar' || k === 'ak' ? 'hushrifle' : 'hushpistol', 3), 0.62, t, r); else hit(d, pick(k, 3), LOUD[k], t, r);
      const f = floorAt(e.x, e.y)[0]; if (k !== 'revolver' && k !== 'shotgun' && (f === 'tile' || f === 'concrete' || f === 'wood') && Math.random() < 0.8) hit(place({ x: e.x, y: e.y }), pick('casing', 6), f === 'wood' ? 0.1 : 0.17, t + R(0.42, 0.6), R(0.95, 1.1));
    },
    ready(d, t, e) { hit(d, e.gun === 'vest' ? 'selector' : RACK[kind(e.gun)], 1.7, t, R(0.97, 1.04)); },
    voice(d, t, e) { if (e.kind === 'sob') { hit(d, pick('gasp', 3), 0.5, t, R(1.02, 1.12)); hit(d, pick('breath', 3), 0.5, t + 0.5); } else if (e.kind !== 'line') hit(d, pick('breath', 3), 0.8, t, R(0.9, 1)); },
    door(d, t, e) { if (e.open === 0) hit(d, 'doorshut', 0.7, t); else hit(d, pick('door', 2), 0.7, t, R(0.96, 1.04)); }, creak(d, t) { hit(d, pick('creak', 2), 0.3, t, R(0.9, 1.1)); }, rattle(d, t) { hit(d, 'locked', 0.75, t); },
    kick(d, t) { hit(d, 'kick', 1, t, R(0.96, 1.04)); }, smash(d, t) { hit(d, 'smash', 0.9, t); }, glass(d, t) { hit(d, 'glass', 0.85, t, R(0.95, 1.05)); }, flash(d, t) { hit(d, 'flash', 1.35, t); }, boom(d, t) { hit(d, 'boom', 1.5, t); },
    pin(d, t) { hit(d, 'pin', 0.6, t); }, tink(d, t) { hit(d, 'tink', 0.45, t, R(0.9, 1.1)); }, clatter(d, t) { hit(d, 'clatter', 0.6, t, R(0.95, 1.05)); }, crash(d, t) { hit(d, 'crash', 0.8, t); },
    reload(d, t, e) { const k = kind(e.gun); if (e.kind === 'shell') hit(d, 'shell', 0.6, t, R(0.95, 1.05)); else if (e.kind === 'out') hit(d, 'magout', 0.55, t); else { hit(d, 'magin', 0.7, t); hit(d, RACK[k] === 'pump' ? 'shell' : RACK[k], 0.45, t + 0.3); } },
    click(d, t) { hit(d, 'selector', 0.5, t); }, dry(d, t) { hit(d, 'dry', 0.6, t); }, cuff(d, t) { hit(d, 'zip', 0.6, t); }, pickup(d, t) { hit(d, 'pickup', 0.45, t); }, swap(d, t) { hit(d, 'sling', 0.45, t); },
    hit(d, t) { hit(d, pick('hit', 3), 0.75, t, R(0.94, 1.06)); }, plate(d, t) { hit(d, 'plate', 0.6, t); }, fall(d, t) { hit(d, pick('fall', 3), 0.8, t, R(0.94, 1.04)); }, whiz(d, t) { hit(d, pick('whiz', 3), 0.4, t, R(0.95, 1.1)); },
    impact(d, t, e) { hit(d, pick(e.mat === 1 ? 'wall' : e.mat === 4 || e.mat === 6 ? 'metal' : 'plank', 3), 0.4, t, R(0.92, 1.1)); },
    ui(d, t) { hit(d, 'selector', 0.22, t, 1.25); }, nvg(d, t) { hit(d, 'selector', 0.4, t); tone(d, 2600, 7200, 0.02, 0.5, t); }, power(d, t) { hit(d, 'power', 0.9, t); }, press(d, t) { hit(d, 'press', 0.5, t, R(0.98, 1.02)); },
    goat(d, t) { hit(d, pick('goat', 3), 0.55, t, R(0.92, 1.12)); }, gasp(d, t) { hit(d, pick('gasp', 3), 0.6, t); }, lost(d, t) { hit(d, 'ptt2', 0.6, t); hit(d, 'ptt', 0.6, t + 0.14); hit(d, 'ptt2', 0.4, t + 0.3); },
  };
  const BIG = { shot: 1, flash: 1, boom: 1, kick: 1 };
  A.play = (name, e) => {
    if (!ac || ac.state !== 'running' || !S[name]) return; const t = ac.currentTime, big = BIG[name] && !(e && e.suppressed); S[name](place(e, 0, big), t, e || {});
    if (big && name !== 'kick') { const k = duck.gain, v = where(e).v; k.cancelScheduledValues(t); k.setTargetAtTime(1 - 0.6 * v, t, 0.008); k.setTargetAtTime(1, t + 0.12, 0.22); } // ears close up for a moment
  };

  /* Machines that run without stopping. Called every frame with what is running: { gen: { x, y, v }, drone: { x, y, v, rate } }. */
  const loops = {};
  A.machines = (now) => {
    if (!ac) return;
    for (const k in now) if (now[k] && !loops[k]) { const c = clips['sfx/' + k]; if (!c || !c.buf) { decode('sfx', k); continue; } const d = place(now[k]), s = ac.createBufferSource(), g = ac.createGain(); s.buffer = c.buf; s.loop = true; s.loopStart = c.off + 0.02; s.loopEnd = c.buf.duration - 0.04; g.gain.value = 0; s.connect(g); g.connect(d); s.start(); loops[k] = { s, g, d }; }
    for (const k in loops) {
      const l = loops[k], o = now[k], t = ac.currentTime;
      if (!o) { l.g.gain.setTargetAtTime(0, t, 0.08); l.s.stop(t + 0.6); delete loops[k]; continue; }
      const w = where(o); l.d.frequency.setTargetAtTime(w.cut, t, 0.08); l.g.gain.setTargetAtTime(w.v * o.v, t, 0.08); l.s.playbackRate.setTargetAtTime(o.rate || 1, t, 0.09); if (l.d.at.pan) l.d.at.pan.setTargetAtTime(w.pan, t, 0.08);
    }
  };

  A.on = (e, me) => {
    if (!ac || ac.state !== 'running') return;
    if (e.t === 'noise') { if (e.kind === 'step') step(e, me); return; }
    if (e.t === 'say') { speak(e, me); return; }
    if (e.t === 'stunned') { const t = ac.currentTime; muffled.frequency.cancelScheduledValues(t); muffled.frequency.setValueAtTime(320, t); muffled.frequency.exponentialRampToValueAtTime(20000, t + 2 + 4 * e.k); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 5200; g.gain.setValueAtTime(0.03 * e.k * SW.save.settings.volume, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5 + 2 * e.k); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 4); return; }
    if ((e.t === 'shot' && e.by === 'suspect') || e.t === 'boom' || e.t === 'bomber' || (e.t === 'hit' && e.player)) SW.music.fight();
    if (e.t === 'fall') A.hush(e.id);
    if (e.t === 'evidence' || e.t === 'over') return; A.play(e.t, e.src === me && !A.away ? undefined : e);
  };
})(window);
