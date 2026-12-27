/* Every sound is synthesised, so there is nothing to download. */
(function (root) {
  const SW = root.SW, { clamp } = SW;
  let ac, out, verb, noiseBuf, amb = [], muffled;
  const A = (SW.audio = {});
  A.start = () => {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = root.AudioContext || root.webkitAudioContext; if (!AC) return;
    try { ac = new AC(); } catch (e) { return; }
    out = ac.createGain(); muffled = ac.createBiquadFilter(); muffled.type = 'lowpass'; muffled.frequency.value = 20000;
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6; out.connect(muffled); muffled.connect(comp); comp.connect(ac.destination);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    verb = ac.createConvolver(); const L = ac.sampleRate * 0.9, ir = ac.createBuffer(2, L, ac.sampleRate); for (let c = 0; c < 2; c++) { const q = ir.getChannelData(c); for (let i = 0; i < L; i++) q[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 4.2); } verb.buffer = ir; const vg = ac.createGain(); vg.gain.value = 0.32; verb.connect(vg); vg.connect(out);
    A.volume(); if (A.wantAmb) A.ambience(A.wantAmb);
  };
  A.volume = () => { if (out) out.gain.value = SW.save.settings.volume * 0.9; };
  A.suspend = () => ac && ac.suspend(); A.resume = () => ac && ac.resume();
  /* position relative to the listener: pan, distance, and a low-pass when a wall is between */
  const place = (o) => {
    const g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; let v = 1, pan = 0, cut = 18000;
    if (o && A.ear && o.x !== undefined) { const dx = o.x - A.ear.x, dy = o.y - A.ear.y, d = Math.hypot(dx, dy); v = 1 / (1 + d * d * 0.035); pan = clamp(dx / 7, -0.85, 0.85); if (d > 0.7 && A.world && !A.world.los(A.ear.x, A.ear.y, o.x, o.y)) { cut = 900; v *= 0.62; } }
    g.gain.value = v; f.frequency.value = cut; f.connect(g); if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(out); p.connect(verb); } else { g.connect(out); g.connect(verb); }
    return f;
  };
  const burst = (dst, type, freq, q, vol, dur, t, slide) => { const s = ac.createBufferSource(); s.buffer = noiseBuf; const f = ac.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); if (slide) f.frequency.exponentialRampToValueAtTime(slide, t + dur); f.Q.value = q; const g = ac.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); s.connect(f); f.connect(g); g.connect(dst); s.start(t, Math.random() * 1.5, dur + 0.05); };
  const tone = (dst, type, f0, f1, vol, dur, t) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(g); g.connect(dst); o.start(t); o.stop(t + dur + 0.02); };
  const S = {
    shot(d, t, e) { if (e.suppressed) { burst(d, 'bandpass', 1500, 0.8, 0.9, 0.11, t, 500); burst(d, 'highpass', 3800, 0.6, 0.28, 0.04, t); tone(d, 'sine', 170, 60, 0.45, 0.09, t); } else { const b = e.big ? 1.15 : 0.85; burst(d, 'lowpass', e.long ? 5600 : 4200, 0.4, 1.7 * b, 0.17, t, 420); burst(d, 'highpass', 2600, 0.5, 0.8, 0.045, t); tone(d, 'triangle', 190, 42, 1.3 * b, 0.17, t); burst(d, 'lowpass', 700, 0.6, 0.55 * b, 0.55, t + 0.03, 90); } burst(d, 'bandpass', 5200, 5, 0.12, 0.03, t + 0.07); },
    step(d, t) { burst(d, 'lowpass', 420 + Math.random() * 220, 0.8, 0.3, 0.085, t, 120); burst(d, 'bandpass', 2300, 1.2, 0.035, 0.04, t + 0.02); },
    door(d, t) { burst(d, 'bandpass', 1100, 3, 0.35, 0.05, t); burst(d, 'lowpass', 520, 1, 0.5, 0.2, t + 0.06, 160); tone(d, 'sawtooth', 240, 330, 0.03, 0.32, t + 0.04); },
    creak(d, t) { tone(d, 'sawtooth', 190 + Math.random() * 60, 270, 0.045, 0.28, t); }, rattle(d, t) { for (let i = 0; i < 4; i++) burst(d, 'bandpass', 2100, 5, 0.32, 0.04, t + i * 0.07); },
    kick(d, t) { tone(d, 'sine', 130, 38, 1.3, 0.24, t); burst(d, 'lowpass', 1700, 0.7, 1, 0.16, t, 260); }, smash(d, t) { burst(d, 'bandpass', 1500, 0.6, 1.1, 0.34, t, 400); for (let i = 0; i < 6; i++) burst(d, 'bandpass', 1700 + Math.random() * 2000, 4, 0.32, 0.05, t + 0.05 + Math.random() * 0.4); },
    flash(d, t) { burst(d, 'lowpass', 9000, 0.3, 2.6, 0.34, t, 250); tone(d, 'triangle', 240, 30, 1.7, 0.32, t); burst(d, 'lowpass', 500, 0.5, 0.8, 1.2, t + 0.05, 60); }, boom(d, t) { S.flash(d, t); tone(d, 'sine', 85, 22, 2, 0.8, t); burst(d, 'lowpass', 340, 0.6, 1.6, 1.7, t, 45); },
    pin(d, t) { burst(d, 'bandpass', 4600, 9, 0.5, 0.05, t); burst(d, 'bandpass', 3100, 8, 0.4, 0.06, t + 0.14); }, tink(d, t) { tone(d, 'sine', 3100, 2500, 0.16, 0.07, t); }, clatter(d, t) { for (let i = 0; i < 3; i++) { burst(d, 'bandpass', 1500 + i * 600, 4, 0.5, 0.06, t + i * 0.09); } },
    glass(d, t) { for (let i = 0; i < 14; i++) tone(d, 'sine', 2300 + Math.random() * 4200, 2100, 0.1, 0.09 + Math.random() * 0.1, t + Math.random() * 0.35); burst(d, 'highpass', 4200, 0.6, 0.7, 0.2, t); },
    reload(d, t, e) { burst(d, 'bandpass', e.kind === 'in' ? 1500 : 2100, 5, 0.5, 0.045, t); if (e.kind === 'in') { burst(d, 'bandpass', 2600, 5, 0.45, 0.04, t + 0.16); burst(d, 'bandpass', 1300, 4, 0.55, 0.05, t + 0.23); } }, click(d, t) { burst(d, 'bandpass', 3600, 7, 0.32, 0.022, t); }, dry(d, t) { burst(d, 'bandpass', 2700, 7, 0.55, 0.03, t); },
    cuff(d, t) { for (let i = 0; i < 9; i++) burst(d, 'bandpass', 3300, 7, 0.22, 0.02, t + i * 0.028); }, pickup(d, t) { burst(d, 'highpass', 2200, 0.8, 0.22, 0.17, t); }, swap(d, t) { burst(d, 'bandpass', 900, 1.5, 0.28, 0.11, t); },
    hit(d, t) { burst(d, 'lowpass', 900, 1, 0.75, 0.085, t, 170); tone(d, 'sine', 140, 70, 0.5, 0.08, t); }, plate(d, t) { tone(d, 'square', 820, 420, 0.13, 0.05, t); }, impact(d, t, e) { burst(d, 'bandpass', e.mat === 1 ? 2600 : 1100, 1.4, 0.32, 0.055, t); }, fall(d, t) { tone(d, 'sine', 95, 38, 0.9, 0.17, t); burst(d, 'lowpass', 360, 0.8, 0.5, 0.2, t + 0.04); },
    squelch(d, t) { burst(d, 'bandpass', 1900, 1.4, 0.1, 0.08, t); tone(d, 'sine', 1180, 1180, 0.035, 0.05, t + 0.02); }, shout(d, t) { for (const [a, b] of [[0, 0.16], [0.19, 0.13], [0.36, 0.26]]) { const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(165 + Math.random() * 30, t + a); o.frequency.linearRampToValueAtTime(128, t + a + b); f.type = 'bandpass'; f.frequency.value = 720 + Math.random() * 500; f.Q.value = 1.6; g.gain.setValueAtTime(0.0001, t + a); g.gain.linearRampToValueAtTime(0.42, t + a + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + a + b); o.connect(f); f.connect(g); g.connect(d); o.start(t + a); o.stop(t + a + b + 0.02); } },
    ui(d, t) { burst(d, 'bandpass', 2300, 5, 0.12, 0.022, t); }, nvg(d, t) { tone(d, 'sine', 2600, 7200, 0.03, 0.5, t); }, power(d, t) { tone(d, 'sawtooth', 100, 26, 0.32, 0.65, t); burst(d, 'lowpass', 600, 1, 0.6, 0.14, t); }, thump(d, t) { tone(d, 'sine', 62, 36, 0.55, 0.16, t); burst(d, 'lowpass', 260, 1, 0.25, 0.1, t); },
    gen(d, t) { tone(d, 'sine', 74, 48, 0.2, 0.09, t); burst(d, 'lowpass', 480, 1, 0.09, 0.06, t); },
    gasp(d, t) { burst(d, 'bandpass', 1500, 1.3, 0.35, 0.28, t, 2500); },
  };
  A.play = (name, e) => { if (!ac || ac.state !== 'running' || !S[name]) return; S[name](place(e), ac.currentTime, e || {}); };
  A.on = (e, me) => {
    if (e.t === 'noise') { if (e.kind === 'step') A.play('step', e.src === me ? undefined : e); return; }
    if (e.t === 'say') { if (e.kind !== 'heard') A.play('squelch'); return; }
    if (e.t === 'stunned' && ac) { const t = ac.currentTime; muffled.frequency.cancelScheduledValues(t); muffled.frequency.setValueAtTime(320, t); muffled.frequency.exponentialRampToValueAtTime(20000, t + 2 + 4 * e.k); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 6100; g.gain.setValueAtTime(0.06 * e.k * SW.save.settings.volume, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 3 + 3 * e.k); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 7); return; }
    if (e.t === 'evidence' || e.t === 'over') return; A.play(e.t, e.src === me ? undefined : e);
  };
  A.stopAmb = () => { amb.forEach((n) => { try { n.stop ? n.stop() : n.disconnect(); } catch (x) { /* already stopped */ } }); amb = []; A.wantAmb = null; };
  A.ambience = (kind) => {
    A.stopAmb(); A.wantAmb = kind; if (!ac) return;
    const add = (type, f, q, v) => { const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = ac.createGain(); g.gain.value = v; s.connect(b); b.connect(g); g.connect(out); s.start(); amb.push(s); };
    if (kind === 'night') { for (const [f, r, v] of [[4300, 13, 0.006], [4850, 17, 0.004]]) { const o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); o.frequency.value = f; l.type = 'square'; l.frequency.value = r; g.gain.value = v; lg.gain.value = v; l.connect(lg); lg.connect(g.gain); o.connect(g); g.connect(out); o.start(); l.start(); amb.push(o, l); } } // crickets
    add('highpass', 5200, 0.4, 0.012); add('lowpass', 210, 0.7, kind === 'menu' ? 0.2 : 0.13);
    for (const [f, v] of kind === 'menu' ? [[41, 0.09], [61.4, 0.035], [82.6, 0.02]] : [[48, 0.045], [60, 0.018]]) { const o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); o.frequency.value = f; g.gain.value = v; l.frequency.value = 0.07 + f / 900; lg.gain.value = v * 0.6; l.connect(lg); lg.connect(g.gain); o.connect(g); g.connect(out); o.start(); l.start(); amb.push(o, l); }
  };
})(window);
