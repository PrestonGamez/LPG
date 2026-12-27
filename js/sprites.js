/* People and guns from above, drawn once each at double size and cached.
   Everything faces +x; units are metres. */
(function (root) {
  const SW = root.SW, S = 160, TAU = SW.TAU, cache = new Map();
  const SKIN_G = '#4b4a44';
  SW.SPR = S;
  const make = (key, w, h, draw, camo) => {
    if (cache.has(key)) return cache.get(key);
    const c = SW.canvas(w * S, h * S), g = c.getContext('2d');
    g.scale(S, S); g.translate(w / 2, h / 2); g.lineCap = g.lineJoin = 'round'; draw(g);
    if (camo) { const r = SW.rng(9); g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 120; i++) { g.globalAlpha = 0.34; g.fillStyle = ['#4f5a3c', '#a4936a', '#5a4630', '#6f7450'][i % 4]; g.beginPath(); g.ellipse((r() - 0.5) * w, (r() - 0.5) * h, 0.02 + r() * 0.05, 0.012 + r() * 0.022, r() * 3, 0, TAU); g.fill(); } g.globalAlpha = 1; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.45; g.fillStyle = g.createPattern(SW.grain(), 'repeat'); g.fillRect(0, 0, c.width, c.height);
    c.mw = w; c.mh = h; cache.set(key, c); return c;
  };
  const sh = (c, k) => SW.shade(c, k);
  const ell = (g, x, y, rx, ry, c, rot, dark) => { const q = g.createRadialGradient(x - rx * 0.2, y - ry * 0.25, 0, x, y, Math.max(rx, ry)); q.addColorStop(0, sh(c, 1.28)); q.addColorStop(0.6, c); q.addColorStop(1, sh(c, dark || 0.55)); g.fillStyle = q; g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, TAU); g.fill(); };
  const limb = (g, pts, w, c) => {
    const path = () => { g.beginPath(); g.moveTo(pts[0], pts[1]); if (pts.length === 6) g.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); else g.lineTo(pts[2], pts[3]); };
    g.strokeStyle = sh(c, 0.5); g.lineWidth = w; path(); g.stroke(); g.strokeStyle = c; g.lineWidth = w * 0.76; path(); g.stroke(); g.strokeStyle = sh(c, 1.25); g.lineWidth = w * 0.3; path(); g.stroke();
  };
  const rect = (g, x, y, w, h, c, r) => { const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, sh(c, 1.25)); q.addColorStop(0.5, c); q.addColorStop(1, sh(c, 0.6)); g.fillStyle = q; g.beginPath(); g.roundRect(x, y, w, h, r === undefined ? 0.01 : r); g.fill(); };

  /* guns from above, grip hand at x=0 */
  const GUN = {
    ar(g, o) {
      const c = o.c || '#26282a', L = o.len || 0.5;
      rect(g, -0.3, -0.017, 0.14, 0.034, c, 0.012); rect(g, -0.2, -0.011, 0.12, 0.022, sh2(c, 0.8)); rect(g, -0.09, -0.02, 0.2, 0.04, c); rect(g, 0.1, -0.019, L - 0.17, 0.038, sh2(c, 1.1)); rect(g, L - 0.08, -0.007, 0.13, 0.014, '#17181a');
      g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 0.004; for (let x = 0.12; x < L - 0.08; x += 0.02) { g.beginPath(); g.moveTo(x, -0.009); g.lineTo(x, 0.009); g.stroke(); }
      if (o.supp) rect(g, L, -0.019, 0.16, 0.038, '#2f2d2a', 0.008);
      if (o.light) rect(g, L - 0.2, 0.017, 0.1, 0.024, '#1c1d1f', 0.008);
      if (o.optic && o.optic !== 'iron') { rect(g, -0.03, -0.024, o.optic === 'acog' ? 0.14 : 0.075, 0.048, '#141517', 0.01); g.fillStyle = 'rgba(150,190,200,.5)'; g.fillRect(-0.03, -0.015, 0.006, 0.03); }
    },
    mp5(g, o) { const c = o.c || '#232527'; rect(g, -0.27, -0.02, 0.05, 0.04, c); rect(g, -0.24, -0.012, 0.17, 0.006, c); rect(g, -0.24, 0.006, 0.17, 0.006, c); rect(g, -0.09, -0.02, 0.22, 0.04, c, 0.015); rect(g, 0.12, -0.026, 0.15, 0.052, sh2(c, 0.9), 0.014); rect(g, 0.26, -0.008, 0.05, 0.016, '#141517'); if (o.supp) rect(g, 0.29, -0.02, 0.14, 0.04, '#2f2d2a'); if (o.light) rect(g, 0.16, 0.022, 0.09, 0.022, '#1c1d1f'); if (o.optic && o.optic !== 'iron') rect(g, -0.02, -0.024, 0.07, 0.048, '#141517'); },
    shotgun(g, o) { const c = o.c || '#26282a', st = o.wood || c; rect(g, -0.34, -0.02, 0.24, 0.04, st, 0.014); rect(g, -0.11, -0.019, 0.2, 0.038, c); rect(g, 0.08, -0.01, 0.46, 0.02, '#1b1c1e'); rect(g, 0.16, -0.023, 0.19, 0.046, st, 0.012); if (o.light) rect(g, 0.34, 0.012, 0.09, 0.022, '#1c1d1f'); },
    ak(g) { rect(g, -0.32, -0.018, 0.24, 0.036, '#6a4227', 0.012); rect(g, -0.09, -0.02, 0.24, 0.04, '#2a2b2c'); rect(g, 0.14, -0.022, 0.17, 0.044, '#75492b', 0.01); rect(g, 0.3, -0.007, 0.22, 0.014, '#17181a'); g.fillStyle = '#17181a'; g.fillRect(0.47, -0.013, 0.02, 0.026); },
    pistol(g, o) { const c = o.c || '#1e2022'; if (o.long) rect(g, -0.06, -0.011, 0.03, 0.05, '#141517', 0.004); rect(g, -0.05, -0.015, 0.19, 0.03, c, 0.005); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 0.003; for (let x = -0.045; x < -0.01; x += 0.009) { g.beginPath(); g.moveTo(x, -0.013); g.lineTo(x, 0.013); g.stroke(); } g.fillStyle = '#5d6265'; g.fillRect(0.012, -0.009, 0.034, 0.018); if (o.supp) rect(g, 0.14, -0.017, 0.15, 0.034, '#2f2d2a'); if (o.light) rect(g, 0.1, -0.014, 0.055, 0.028, '#101113', 0.004); if (o.optic && o.optic !== 'iron') { rect(g, -0.034, -0.014, 0.044, 0.028, '#141517', 0.004); g.fillStyle = 'rgba(150,190,200,.6)'; g.fillRect(-0.006, -0.011, 0.005, 0.022); } },
    draco(g) { rect(g, -0.12, -0.019, 0.05, 0.038, '#26282a'); rect(g, -0.09, -0.02, 0.24, 0.04, '#2a2b2c'); rect(g, 0.14, -0.022, 0.13, 0.044, '#7a4c2c', 0.01); rect(g, 0.26, -0.007, 0.09, 0.014, '#17181a'); },
    pkm(g) { rect(g, -0.4, -0.022, 0.26, 0.044, '#6a4227', 0.014); rect(g, -0.15, -0.028, 0.34, 0.056, '#2b2d2d'); rect(g, 0.18, -0.01, 0.46, 0.02, '#1a1b1d'); rect(g, 0.62, -0.014, 0.08, 0.028, '#141517'); rect(g, 0, -0.14, 0.13, 0.115, '#4d5540', 0.01); g.strokeStyle = '#b08a3e'; g.lineWidth = 0.016; g.beginPath(); g.moveTo(0.06, -0.03); g.lineTo(0.06, 0.02); g.stroke(); g.strokeStyle = '#232527'; g.lineWidth = 0.012; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0.5, 0); g.lineTo(0.34, s * 0.045); g.stroke(); } },
    clicker(g) { rect(g, -0.02, -0.014, 0.06, 0.028, '#8d2a20', 0.006); g.strokeStyle = '#c9c4b4'; g.lineWidth = 0.008; g.beginPath(); g.moveTo(-0.02, 0); g.quadraticCurveTo(-0.16, 0.05, -0.24, 0.0); g.stroke(); },
    revolver(g) { rect(g, -0.05, -0.012, 0.08, 0.024, '#4b4d50'); ell(g, 0.02, 0, 0.03, 0.024, '#5b5e61'); rect(g, 0.04, -0.008, 0.11, 0.016, '#3c3e40'); },
  };
  const sh2 = (c, k) => SW.shadeHex(c, k);
  const THREAT = { glock: ['pistol', {}], revolver: ['revolver', {}], mossberg: ['shotgun', { wood: '#5b3f28' }], akm: ['ak', {}], glockx: ['pistol', { long: true }], draco: ['draco', {}], pkm: ['pkm', {}], makarov: ['pistol', { c: '#34363a' }], vest: ['clicker', {}] };
  SW.gunSprite = (id) => make('floor-' + id, 1.5, 0.34, (g) => { g.shadowColor = '#000'; g.shadowBlur = 5; const t = THREAT[id]; GUN[t[0]](g, t[1]); });

  const legsFlat = (g, c, boot, kneel) => { if (kneel) { limb(g, [0.02, -0.12, -0.12, -0.17, -0.3, -0.14], 0.15, c); limb(g, [0.02, 0.12, -0.12, 0.17, -0.3, 0.14], 0.15, c); ell(g, -0.36, -0.13, 0.07, 0.05, boot); ell(g, -0.36, 0.13, 0.07, 0.05, boot); } };

  const head = (g, k, x, y) => {
    if (k.op) {
      g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x - 0.01, y, 0.155, 0.138, 0, 0, TAU); g.fill(); ell(g, x, y, 0.135, 0.115, k.shell, 0, 0.45);
      g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 0.012; g.beginPath(); g.moveTo(x - 0.08, y - 0.092); g.lineTo(x + 0.05, y - 0.1); g.moveTo(x - 0.08, y + 0.092); g.lineTo(x + 0.05, y + 0.1); g.stroke();
      ell(g, x - 0.01, y - 0.117, 0.045, 0.026, '#1d1f21'); ell(g, x - 0.01, y + 0.117, 0.045, 0.026, '#1d1f21'); // headset cups
      rect(g, x - 0.1, y - 0.028, 0.05, 0.056, sh2(k.shell, 0.7), 0.01);
      if (k.nvg) { rect(g, x + 0.09, y - 0.02, 0.04, 0.04, '#141517'); if (k.down) { rect(g, x + 0.12, y - 0.045, 0.085, 0.035, '#1b1c1e', 0.012); rect(g, x + 0.12, y + 0.01, 0.085, 0.035, '#1b1c1e', 0.012); } }
      else { g.strokeStyle = 'rgba(170,195,205,.5)'; g.lineWidth = 0.014; g.beginPath(); g.arc(x + 0.02, y, 0.135, -0.95, 0.95); g.stroke(); }
      if (k.tag) { g.fillStyle = k.tag; g.fillRect(x - 0.075, y - 0.02, 0.022, 0.04); }
    } else {
      ell(g, x + 0.02, y, 0.1, 0.082, k.skin); ell(g, x + 0.115, y, 0.022, 0.016, k.skin); // face and nose
      ell(g, x, y - 0.083, 0.024, 0.014, k.skin); ell(g, x, y + 0.083, 0.024, 0.014, k.skin);
      ell(g, x - 0.014, y, 0.1, 0.086, k.hair, 0, 0.6);
      g.strokeStyle = sh(k.hair, 1.5); g.globalAlpha = 0.5; g.lineWidth = 0.004; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(x + 0.065, y + i * 0.014); g.quadraticCurveTo(x, y + i * 0.019, x - 0.09, y + i * 0.013); g.stroke(); } g.globalAlpha = 1;
      if (k.beard) { ell(g, x + 0.095, y, 0.034, 0.05, k.beard); ell(g, x + 0.112, y, 0.02, 0.014, k.skin); }
      if (k.hat === 'cap') { const b = k.back ? -1 : 1; ell(g, x + b * 0.1, y, 0.07, 0.066, sh2(k.hatC, 0.8)); ell(g, x - 0.004, y, 0.104, 0.09, k.hatC, 0, 0.6); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 0.005; for (const a of [0, 1.05, 2.1]) { g.beginPath(); g.moveTo(x - Math.cos(a) * 0.09, y - Math.sin(a) * 0.08); g.lineTo(x + Math.cos(a) * 0.09, y + Math.sin(a) * 0.08); g.stroke(); } ell(g, x, y, 0.011, 0.011, k.hatC); }
      if (k.hat === 'beanie') { ell(g, x - 0.004, y, 0.108, 0.094, k.hatC, 0, 0.55); g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 0.005; for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; g.beginPath(); g.moveTo(x + Math.cos(a) * 0.03, y + Math.sin(a) * 0.026); g.lineTo(x + Math.cos(a) * 0.1, y + Math.sin(a) * 0.087); g.stroke(); } }
      if (k.hat === 'bandana') { ell(g, x - 0.006, y, 0.106, 0.092, k.hatC, 0, 0.6); g.fillStyle = 'rgba(240,235,225,.6)'; for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.02 + i * 0.0048; g.beginPath(); g.arc(x - 0.006 + Math.cos(a) * r, y + Math.sin(a) * r * 0.86, 0.0055, 0, TAU); g.fill(); } seg(g, x - 0.1, y - 0.008, x - 0.165, y - 0.04, 0.016, 0.01, k.hatC); seg(g, x - 0.1, y + 0.008, x - 0.155, y + 0.045, 0.016, 0.01, k.hatC); }
      if (k.hat === 'turban') { ell(g, x - 0.012, y, 0.132, 0.124, k.hatC, 0, 0.5); g.lineWidth = 0.009; for (let i = 0; i < 6; i++) { g.strokeStyle = i % 2 ? 'rgba(0,0,0,.38)' : 'rgba(255,255,255,.13)'; g.beginPath(); g.ellipse(x - 0.012, y, 0.12 - i * 0.017, 0.112 - i * 0.016, 0.5 + i * 0.5, 0.2, 5.2); g.stroke(); } seg(g, x - 0.1, y + 0.06, x - 0.2, y + 0.15, 0.03, 0.022, k.hatC); }
      if (k.hat === 'pakol') { ell(g, x - 0.006, y, 0.122, 0.112, sh2(k.hatC, 0.78), 0, 0.5); ell(g, x - 0.006, y, 0.092, 0.084, k.hatC, 0, 0.8); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 0.006; g.beginPath(); g.ellipse(x - 0.006, y, 0.098, 0.09, 0, 0, TAU); g.stroke(); }
      if (k.hat === 'chador') { ell(g, x - 0.05, y, 0.17, 0.17, k.hatC, 0, 0.55); ell(g, x + 0.06, y, 0.05, 0.06, k.skin); g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 0.007; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(x + 0.02, y + i * 0.03); g.quadraticCurveTo(x - 0.08, y + i * 0.045, x - 0.19, y + i * 0.05); g.stroke(); } }
      if (k.style === 'gown') { ell(g, x - 0.09, y, 0.045, 0.045, k.hair); }
      if (k.style === 'hoodie') { g.strokeStyle = sh(k.top, 0.8); g.lineWidth = 0.05; g.beginPath(); g.arc(x - 0.03, y, 0.105, 1.7, 4.58); g.stroke(); }
    }
  };
  const torso = (g, k, x) => {
    ell(g, x, 0, k.style === 'puffer' ? 0.165 : 0.145, k.style === 'puffer' ? 0.285 : 0.265, k.top);
    if (k.op) {
      rect(g, x - 0.15, -0.165, 0.27, 0.33, k.kit, 0.04);
      rect(g, x - 0.13, -0.17, 0.2, 0.05, sh2(k.kit, 1.25), 0.02); rect(g, x - 0.13, 0.12, 0.2, 0.05, sh2(k.kit, 1.25), 0.02); // shoulder straps
      for (const y of [-0.13, -0.045, 0.045]) rect(g, x + 0.1, y, 0.055, 0.075, sh2(k.kit, 0.9), 0.012); // front pouches
      rect(g, x - 0.19, -0.13, 0.055, 0.09, sh2(k.kit, 0.85), 0.014); rect(g, x - 0.185, 0.03, 0.05, 0.1, '#1c1e20', 0.012); // back: radio and IFAK
      if (k.mil) rect(g, x - 0.125, -0.03, 0.035, 0.06, '#5a5238', 0.004);
      else { g.save(); g.translate(x - 0.112, 0); g.rotate(-Math.PI / 2); g.fillStyle = '#c9c7bc'; g.font = '700 0.052px Saira, sans-serif'; g.textAlign = 'center'; g.fillText('POLICE', 0, 0.01); g.restore(); }
    } else if (k.style === 'flannel') { g.save(); g.globalAlpha = 0.35; g.strokeStyle = '#1a1210'; g.lineWidth = 0.014; for (let i = -5; i <= 5; i++) { g.beginPath(); g.moveTo(x - 0.12, i * 0.045); g.lineTo(x + 0.12, i * 0.045); g.stroke(); } for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(x + i * 0.05, -0.24); g.lineTo(x + i * 0.05, 0.24); g.stroke(); } g.restore(); }
    else if (k.style === 'vest') { rect(g, x - 0.13, -0.17, 0.25, 0.34, '#24262a', 0.035); rect(g, x + 0.07, -0.12, 0.06, 0.24, '#1a1c1f', 0.012); }
    else if (k.style === 'tank') { ell(g, x, -0.22, 0.075, 0.06, k.skin); ell(g, x, 0.22, 0.075, 0.06, k.skin); }
    else if (k.style === 'puffer') { g.strokeStyle = 'rgba(0,0,0,.42)'; g.lineWidth = 0.009; for (let i = -5; i <= 5; i++) { g.beginPath(); g.moveTo(x - 0.13, i * 0.05); g.quadraticCurveTo(x, i * 0.053, x + 0.13, i * 0.05); g.stroke(); } g.strokeStyle = 'rgba(255,255,255,.13)'; g.lineWidth = 0.007; for (let i = -5; i <= 5; i++) { g.beginPath(); g.moveTo(x - 0.11, i * 0.05 + 0.014); g.lineTo(x + 0.1, i * 0.05 + 0.014); g.stroke(); } }
    else if (k.style === 'kameez') { g.strokeStyle = 'rgba(0,0,0,.24)'; g.lineWidth = 0.008; for (const i of [-4, -2.6, -1.2, 1.2, 2.6, 4]) { g.beginPath(); g.moveTo(x + 0.1, i * 0.045); g.quadraticCurveTo(x, i * 0.058, x - 0.13, i * 0.05); g.stroke(); } }
    if (k.coat) { ell(g, x - 0.01, 0, 0.14, 0.19, k.coat); g.fillStyle = k.top; g.beginPath(); g.moveTo(x + 0.15, -0.045); g.lineTo(x + 0.02, 0); g.lineTo(x + 0.15, 0.045); g.fill(); }
    if (k.wear === 'chain') { g.strokeStyle = '#d2a43c'; g.lineWidth = 0.013; g.setLineDash([0.012, 0.008]); g.beginPath(); g.ellipse(x + 0.02, 0, 0.115, 0.105, 0, -1.25, 1.25); g.stroke(); g.setLineDash([]); ell(g, x + 0.138, 0, 0.016, 0.014, '#e0b44c'); }
    if (k.wear === 'rig') { g.strokeStyle = '#4c4a33'; g.lineWidth = 0.034; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + 0.09, s * 0.13); g.lineTo(x - 0.13, s * 0.05); g.stroke(); } for (let i = -2; i <= 2; i++) { rect(g, x + 0.085, i * 0.068 - 0.03, 0.062, 0.06, '#5b5940', 0.01); rect(g, x + 0.1, i * 0.068 - 0.018, 0.035, 0.036, '#2a2826', 0.004); } }
    if (k.wear === 'bomb') { rect(g, x - 0.15, -0.18, 0.3, 0.36, '#5a5442', 0.03); for (let i = -2; i <= 2; i++) { rect(g, x + 0.075, i * 0.07 - 0.03, 0.085, 0.06, '#b3a27c', 0.008); g.fillStyle = '#8f2f25'; g.fillRect(x + 0.1, i * 0.07 - 0.03, 0.014, 0.06); rect(g, x - 0.165, i * 0.07 - 0.03, 0.07, 0.06, '#a8966f', 0.008); } g.lineWidth = 0.008; for (const [c, o] of [['#b8322a', 0], ['#d8b23a', 0.02], ['#2f5fa0', -0.02]]) { g.strokeStyle = c; g.beginPath(); g.moveTo(x + 0.11, -0.15 + o); g.bezierCurveTo(x + 0.2, -0.05, x + 0.02, 0.05 + o, x + 0.12, 0.16 + o); g.stroke(); } }
    if (k.scarf) { g.lineWidth = 0.062; g.strokeStyle = k.scarf; g.beginPath(); g.ellipse(x + 0.035, 0, 0.1, 0.12, 0, 0, TAU); g.stroke(); g.lineWidth = 0.05; g.strokeStyle = 'rgba(25,22,20,.55)'; g.setLineDash([0.008, 0.016]); g.beginPath(); g.ellipse(x + 0.035, 0, 0.1, 0.12, 0, 0, TAU); g.stroke(); g.setLineDash([]); }
  };
  /* shoulder -> elbow -> wrist, as two tapered segments with a real bend */
  const seg = (g, x1, y1, x2, y2, w1, w2, c) => {
    const a = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(a), ny = Math.cos(a), q = g.createLinearGradient(x1 + nx * w1, y1 + ny * w1, x1 - nx * w1, y1 - ny * w1);
    q.addColorStop(0, sh(c, 0.5)); q.addColorStop(0.45, sh(c, 1.12)); q.addColorStop(0.65, c); q.addColorStop(1, sh(c, 0.5)); g.fillStyle = q;
    g.beginPath(); g.arc(x1, y1, w1, a + Math.PI / 2, a - Math.PI / 2); g.arc(x2, y2, w2, a - Math.PI / 2, a + Math.PI / 2); g.closePath(); g.fill(); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 0.006; g.stroke();
  };
  const arms = (g, k, p) => { // short sleeves show skin
    const bare = !k.op && !['flannel', 'hoodie', 'puffer', 'kameez'].includes(k.style), ex = p[2] * 0.82 + (p[0] + p[4]) * 0.09, ey = p[3] * 0.82 + (p[1] + p[5]) * 0.09, c = bare ? k.skin : k.top;
    seg(g, p[0], p[1], ex, ey, k.style === 'puffer' ? 0.074 : 0.062, k.style === 'puffer' ? 0.062 : 0.048, k.style === 'tank' ? k.skin : k.top); seg(g, ex, ey, p[4], p[5], k.style === 'puffer' ? 0.058 : 0.046, k.style === 'kameez' ? 0.042 : 0.032, c);
    if (k.ink && bare) { g.strokeStyle = 'rgba(28,36,46,.62)'; g.lineWidth = 0.007; for (let i = 0; i < 7; i++) { const t = 0.12 + i * 0.11, x = ex + (p[4] - ex) * t, y = ey + (p[5] - ey) * t; g.beginPath(); g.arc(x + (i % 2 ? 0.01 : -0.01), y, 0.012 + (i % 3) * 0.004, i, i + 3.6); g.stroke(); } }
    if (k.op) { ell(g, ex, ey, 0.05, 0.044, sh2(k.kit, 0.8), Math.atan2(p[5] - ey, p[4] - ex)); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 0.007; for (const t of [0.4, 0.62]) { const x = p[0] + (ex - p[0]) * t, y = p[1] + (ey - p[1]) * t, a = Math.atan2(ey - p[1], ex - p[0]) + 1.57; g.beginPath(); g.moveTo(x - Math.cos(a) * 0.045, y - Math.sin(a) * 0.045); g.lineTo(x + Math.cos(a) * 0.045, y + Math.sin(a) * 0.045); g.stroke(); } }
    const h = Math.atan2(p[5] - ey, p[4] - ex); ell(g, p[4], p[5], 0.042, 0.033, k.op ? SKIN_G : k.skin, h);
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 0.005; for (const o of [-0.012, 0, 0.012]) { g.beginPath(); g.moveTo(p[4] + Math.cos(h) * 0.012 - Math.sin(h) * o, p[5] + Math.sin(h) * 0.012 + Math.cos(h) * o); g.lineTo(p[4] + Math.cos(h) * 0.038 - Math.sin(h) * o, p[5] + Math.sin(h) * 0.038 + Math.cos(h) * o); g.stroke(); }
  };

  SW.person = (k, pose, gun, gopt) => make([k.key, pose, gun, JSON.stringify(gopt || 0)].join('|'), pose === 'dead' ? 2.2 : 1.7, pose === 'dead' ? 1.7 : 1.4, (g) => {
    if (pose === 'dead') {
      limb(g, [-0.2, -0.08, -0.5, -0.12, -0.78, -0.2], 0.15, k.legs); limb(g, [-0.2, 0.08, -0.46, 0.22, -0.68, 0.14], 0.15, k.legs); ell(g, -0.84, -0.21, 0.09, 0.05, k.boot, 0.3); ell(g, -0.73, 0.16, 0.09, 0.05, k.boot, -0.5);
      ell(g, 0.02, 0, 0.34, 0.19, k.top); if (k.op) rect(g, -0.18, -0.16, 0.38, 0.32, k.kit, 0.04); else if (k.style === 'vest') rect(g, -0.16, -0.16, 0.36, 0.32, '#24262a', 0.04);
      if (k.coat) ell(g, 0.03, 0, 0.28, 0.15, k.coat); if (k.wear === 'rig') for (let i = -2; i <= 2; i++) rect(g, 0.0, i * 0.068 - 0.03, 0.16, 0.058, '#5b5940', 0.01); if (k.wear === 'bomb') for (let i = -2; i <= 2; i++) { rect(g, -0.1, i * 0.07 - 0.03, 0.24, 0.06, '#b3a27c', 0.008); g.fillStyle = '#8f2f25'; g.fillRect(0, i * 0.07 - 0.03, 0.016, 0.06); } if (k.scarf) ell(g, 0.32, 0.01, 0.07, 0.11, k.scarf);
      arms(g, k, [0.24, -0.19, 0.3, -0.42, 0.52, -0.5]); arms(g, k, [0.2, 0.19, 0.02, 0.4, 0.12, 0.55]); head(g, k, 0.46, 0.03); return;
    }
    if (pose === 'hands') { legsFlat(g, k.legs, k.boot, true); torso(g, k, 0); arms(g, k, [0, -0.23, 0.06, -0.42, 0.13, -0.24]); arms(g, k, [0, 0.23, 0.06, 0.42, 0.13, 0.24]); head(g, k, 0.03, 0); return; }
    if (pose === 'cuffed') { legsFlat(g, k.legs, k.boot, true); torso(g, k, 0.02); arms(g, k, [0, -0.23, -0.14, -0.28, -0.2, -0.05]); arms(g, k, [0, 0.23, -0.14, 0.28, -0.2, 0.05]); g.strokeStyle = '#d9d6c6'; g.lineWidth = 0.018; g.beginPath(); g.moveTo(-0.2, -0.055); g.lineTo(-0.2, 0.055); g.stroke(); head(g, k, 0.1, 0); return; }
    if (pose === 'cower') { legsFlat(g, k.legs, k.boot, true); torso(g, k, 0.02); head(g, k, 0.12, 0); arms(g, k, [0.02, -0.21, 0.22, -0.3, 0.17, -0.07]); arms(g, k, [0.02, 0.21, 0.22, 0.3, 0.17, 0.07]); return; }
    if (pose === 'stand') { torso(g, k, 0); arms(g, k, [0, -0.23, 0.08, -0.3, 0.17, -0.2]); arms(g, k, [0, 0.23, 0.08, 0.3, 0.17, 0.2]); if (gun === 'phone') { rect(g, 0.16, 0.17, 0.09, 0.05, '#101113'); g.fillStyle = '#9fc3e8'; g.fillRect(0.17, 0.178, 0.07, 0.034); } head(g, k, 0.02, 0); return; }
    const long = gun !== 'pistol' && gun !== 'revolver' && gun !== 'clicker';
    const put = (x, y, r) => { g.save(); g.translate(x, y); g.rotate(r || 0); GUN[gun](g, gopt || {}); g.restore(); };
    if (pose === 'low') { torso(g, k, 0); if (long) { put(0.2, 0.08, -0.85); arms(g, k, [0.02, 0.23, 0.12, 0.27, 0.2, 0.08]); arms(g, k, [0.02, -0.23, 0.2, -0.27, 0.31, -0.06]); } else { put(0.24, 0.02, -0.5); arms(g, k, [0.02, 0.23, 0.16, 0.24, 0.24, 0.04]); arms(g, k, [0.02, -0.23, 0.16, -0.22, 0.24, -0.01]); } head(g, k, 0.02, 0); return; }
    torso(g, k, 0);
    if (long) { put(0.24, 0.1); arms(g, k, [0.02, 0.24, 0.12, 0.31, 0.24, 0.11]); arms(g, k, [0.03, -0.23, 0.3, -0.2, 0.45, 0.08]); head(g, k, 0.05, 0.035); }
    else { put(0.44, 0.0); arms(g, k, [0.02, 0.23, 0.26, 0.2, 0.42, 0.015]); arms(g, k, [0.02, -0.23, 0.26, -0.2, 0.41, -0.02]); head(g, k, 0.03, 0); }
  }, k.camo);
  SW.boot = (c, boot) => make('leg' + c + boot, 0.5, 0.26, (g) => { ell(g, 0.02, 0, 0.14, 0.058, boot, 0, 0.4); ell(g, -0.06, 0, 0.1, 0.085, c); });
  SW.opLook = (uniform, nvg, down, tag, mil) => { const u = SW.GEAR.uniform.options[uniform]; return { mil: !!mil, camo: !!u.camo, op: true, key: 'op' + uniform + nvg + down + tag + !!mil, top: u.c[0], legs: u.c[1], boot: '#17181a', kit: u.kit, shell: SW.shadeHex(u.c[0], 0.85), nvg, down, tag }; };
  SW.civLook = (e) => Object.assign({ key: e.key, legs: { kameez: e.look.top, puffer: '#2a2d33', gown: '#6f6880', flannel: '#2c3644', vest: '#3a3a34', hoodie: '#24282e', tank: '#4a4a45', tee: '#343c49' }[e.look.style], boot: e.look.style === 'gown' ? '#c4a698' : '#2b2622' }, e.look);
  SW.THREAT_ART = THREAT;
})(window);
