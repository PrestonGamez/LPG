/* Side profiles for the armory, drawn in millimetres so proportions stay true.
   x = 0 is the front face of the receiver, muzzle to the right, y down. */
(function (root) {
  const SW = root.SW, TAU = SW.TAU, sh = (c, k) => SW.shadeHex(c, k);
  const STEEL = '#26282b', BLK = '#1d1f21';
  const poly = (g, pts) => { g.beginPath(); for (const p of pts) p.length === 2 ? g.lineTo(p[0], p[1]) : g.quadraticCurveTo(p[0], p[1], p[2], p[3]); g.closePath(); };
  const paint = (g, c, y0, y1, o) => { // shaded like a rounded metal or polymer part
    const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, sh(c, 1.5)); q.addColorStop(0.12, sh(c, 1.75)); q.addColorStop(0.35, sh(c, 1.1)); q.addColorStop(0.8, sh(c, 0.72)); q.addColorStop(1, sh(c, 0.45));
    g.fillStyle = q; g.fill(); g.strokeStyle = 'rgba(0,0,0,.75)'; g.lineWidth = 1.4; g.stroke(); if (o) { g.save(); g.clip(); g.globalAlpha = 0.5; g.fillStyle = g.createPattern(SW.grain(), 'repeat'); g.fillRect(-500, -200, 1200, 500); g.restore(); }
  };
  const bx = (g, x, y, w, h, c, r) => { SW.rr(g, x, y, w, h, r === undefined ? 2 : r); paint(g, c, y, y + h); };
  const line = (g, x1, y1, x2, y2, a, w) => { g.strokeStyle = a > 0 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${-a})`; g.lineWidth = w || 1.4; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
  const pin = (g, x, y, r) => { g.fillStyle = '#0f1011'; g.beginPath(); g.arc(x, y, r + 1, 0, TAU); g.fill(); g.fillStyle = '#54585b'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.4, 0, TAU); g.fill(); };
  const rail = (g, x0, x1, y, c) => { bx(g, x0, y, x1 - x0, 5, c, 0); for (let x = x0 + 2; x < x1 - 6; x += 10) bx(g, x, y - 5, 5.6, 6, c, 0.6); };
  const slots = (g, x0, x1, y, h, st) => { for (let x = x0; x < x1 - st * 0.6; x += st) { SW.rr(g, x, y, st * 0.62, h, h / 2); g.fillStyle = 'rgba(0,0,0,.72)'; g.fill(); line(g, x + 3, y + h + 0.8, x + st * 0.55, y + h + 0.8, 0.18, 1); } };

  const optic = (g, id, x, y) => { // y = top of the rail
    if (id === 't2') { bx(g, x + 6, y - 14, 34, 15, BLK, 2); bx(g, x, y - 42, 46, 30, BLK, 9); bx(g, x - 4, y - 41, 8, 28, STEEL, 3); bx(g, x + 42, y - 41, 8, 28, STEEL, 3); bx(g, x + 15, y - 51, 15, 11, BLK, 2); g.fillStyle = 'rgba(150,60,70,.55)'; g.fillRect(x + 48, y - 37, 2.5, 20); }
    if (id === 'exps3') { poly(g, [[x, y], [x, y - 13], [x + 12, y - 19], [x + 12, y - 58], [x + 20, y - 64], [x + 52, y - 64], [x + 60, y - 56], [x + 60, y - 18], [x + 84, y - 16], [x + 86, y]]); paint(g, BLK, y - 64, y); poly(g, [[x + 20, y - 24], [x + 20, y - 54], [x + 26, y - 57], [x + 48, y - 57], [x + 53, y - 52], [x + 53, y - 24]]); g.fillStyle = '#2f4650'; g.fill(); line(g, x + 26, y - 28, x + 45, y - 54, 0.16, 5); bx(g, x + 63, y - 26, 20, 12, STEEL, 3); pin(g, x + 8, y - 7, 3); pin(g, x + 72, y - 6, 4); }
    if (id === 'acog') { bx(g, x + 14, y - 12, 74, 12, BLK, 1); poly(g, [[x, y - 41], [x + 26, y - 41], [x + 44, y - 46], [x + 88, y - 46], [x + 100, y - 51], [x + 138, y - 51], [x + 138, y - 9], [x + 100, y - 9], [x + 88, y - 13], [x + 44, y - 13], [x + 26, y - 17], [x, y - 17]]); paint(g, BLK, y - 51, y - 9, true); bx(g, x + 56, y - 56, 16, 11, STEEL, 2); bx(g, x + 92, y - 54, 42, 5, '#a43b2c', 2); g.fillStyle = 'rgba(190,120,70,.6)'; g.fillRect(x + 135, y - 47, 3, 34); line(g, x + 30, y - 38, x + 30, y - 20, -0.6); }
    if (id === 'rmr') { poly(g, [[x, y], [x, y - 8], [x + 24, y - 10], [x + 28, y - 27], [x + 34, y - 30], [x + 40, y - 27], [x + 42, y]]); paint(g, BLK, y - 30, y); g.fillStyle = 'rgba(120,170,190,.5)'; g.fillRect(x + 35, y - 25, 3, 16); pin(g, x + 12, y - 4, 2.4); }
  };
  const muzzle = (g, id, x, y, r) => {
    if (id === 'a2') { bx(g, x, y - 11, 44, 22, STEEL, 2); for (let i = 0; i < 3; i++) { g.fillStyle = '#050505'; SW.rr(g, x + 13, y - 8 + i * 6, 25, 3, 1.5); g.fill(); } return 44; }
    if (id === 'comp') { bx(g, x, y - 12, 20, 24, STEEL, 2); for (let i = 0; i < 2; i++) { poly(g, [[x + 22, y - 8 + i * 9], [x + 62, y - 9 + i * 10], [x + 62, y - 2 + i * 10], [x + 22, y - 2 + i * 9]]); paint(g, STEEL, y - 12, y + 12); } line(g, x + 5, y - 10, x + 5, y + 10, -0.7); return 62; }
    if (id === 'nt4') { bx(g, x - 4, y - 13, 20, 26, STEEL, 2); bx(g, x + 12, y - 18, 138, 36, '#26282a', 3); for (const k of [26, 120, 126]) line(g, x + k, y - 17, x + k, y + 17, -0.6); return 150; }
    if (id === 'supp556') { bx(g, x - 6, y - 14, 24, 28, STEEL, 2); bx(g, x + 14, y - 19, 134, 38, '#3a3833', 3); for (let i = 0; i < 4; i++) line(g, x + 20 + i * 5, y - 18, x + 20 + i * 5, y + 18, -0.5); line(g, x + 134, y - 18, x + 134, y + 18, -0.6); return 148; }
    if (id === 'supp9') { bx(g, x, y - 17, 118, 34, '#2d2e30', 3); for (const k of [34, 38, 80, 84]) line(g, x + k, y - 16, x + k, y + 16, -0.55); return 118; }
    bx(g, x, y - r - 1.5, 12, r * 2 + 3, STEEL, 1); return 12;
  };
  const scout = (g, x, y) => { bx(g, x + 6, y - 2, 26, 12, BLK, 2); bx(g, x - 40, y + 6, 78, 21, BLK, 5); bx(g, x + 36, y + 2, 27, 29, BLK, 4); g.fillStyle = '#cfdfe6'; g.fillRect(x + 61, y + 6, 2.6, 21); bx(g, x - 52, y + 8, 14, 17, STEEL, 3); for (let i = 0; i < 4; i++) line(g, x - 22 + i * 7, y + 7, x - 22 + i * 7, y + 26, -0.45); };
  const pistolGrip = (g, x, y, c) => { poly(g, [[x, y], [x + 34, y], [x + 31, y + 22, x + 22, y + 42], [x + 12, y + 82], [x + 6, y + 94, x - 8, y + 91], [x - 29, y + 86], [x - 36, y + 82, x - 31, y + 72], [x - 13, y + 30], [x - 11, y + 12, x - 16, y + 2]]); paint(g, c, y, y + 94, true); for (let i = 0; i < 9; i++) line(g, x - 7 - i * 2.2, y + 26 + i * 6, x + 17 - i * 1.9, y + 29 + i * 6, -0.35, 1.8); };

  const ART = {
    ar(g, w, m, c) {
      const hk = !!w.hk, hg = w.barrel > 12 ? 305 : hk ? 232 : 240, bl = w.barrel * 25.4 + 6, fc = c[0], dk = c[1];
      bx(g, hg - 8, -8.5, bl - hg + 8, 17, STEEL, 1); muzzle(g, m.muzzle, bl, 0, 8.5);
      // stock and buffer tube
      bx(g, -352, -16, 162, 27, BLK, 4); for (let i = 0; i < 6; i++) { g.fillStyle = '#000'; g.fillRect(-330 + i * 18, 8, 7, 3); }
      poly(g, [[-378, -26], [-258, -26], [-246, -18], [-246, 10], [-262, 18], [-300, 24], [-346, 66], [-358, 96], [-386, 94], [-392, 60], [-391, -16]]); paint(g, BLK, -26, 96, true);
      poly(g, [[-374, 40], [-374, 22], [-318, 20], [-350, 54]]); g.fillStyle = 'rgba(0,0,0,.55)'; g.fill(); line(g, -368, -14, -256, -14, 0.13, 2); bx(g, -396, -20, 9, 112, '#141516', 3); bx(g, -300, 14, 34, 9, STEEL, 3);
      // magazine
      poly(g, [[-76, 42], [-16, 42], [-12, 84, 2, 122], [20, 168], [-40, 188], [-58, 140, -66, 110]]); paint(g, hk ? '#3a3c3e' : '#33363a', 42, 188, true); for (let i = 0; i < 3; i++) { g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-60 + i * 15, 66); g.quadraticCurveTo(-56 + i * 15, 118, -36 + i * 15, 172 - i * 5); g.stroke(); } poly(g, [[-44, 184], [20, 163], [25, 172], [-40, 196]]); paint(g, BLK, 163, 196);
      // lower receiver
      pistolGrip(g, -158, 40, BLK);
      poly(g, [[-196, 6], [-6, 6], [-4, 60], [-12, 66], [-78, 66], [-86, 44], [-104, 42], [-184, 42], [-198, 26]]); paint(g, fc, 6, 66, true);
      g.strokeStyle = sh(fc, 0.8); g.lineWidth = 5; g.beginPath(); g.moveTo(-84, 50); g.lineTo(-90, 72); g.lineTo(-134, 72); g.lineTo(-142, 46); g.stroke(); g.lineWidth = 5; g.strokeStyle = '#3a3d40'; g.beginPath(); g.moveTo(-112, 42); g.quadraticCurveTo(-119, 54, -108, 66); g.stroke();
      for (let i = 0; i < 4; i++) line(g, -70 + i * 13, 14, -70 + i * 13, 58, -0.22, 2);
      // upper receiver
      poly(g, [[-198, -30], [-2, -30], [0, 10], [-196, 10], [-200, -6]]); paint(g, fc, -30, 10, true); rail(g, -194, 0, -34, dk);
      bx(g, -104, -20, 66, 21, '#0f1011', 3); bx(g, -100, -17, 58, 14, '#6f7478', 2); line(g, -100, 4, -42, 4, 0.2, 2.6); poly(g, [[-112, -6], [-112, -24], [-122, -17], [-122, -4]]); paint(g, dk, -24, -4); bx(g, -146, -18, 21, 13, dk, 6); pin(g, -148, -11.5, 4.5); bx(g, -216, -28, 22, 8, STEEL, 2);
      pin(g, -184, 18, 4.4); pin(g, -13, 18, 4.4); pin(g, -96, 26, 3); pin(g, -128, 26, 3); bx(g, -158, 24, 23, 6, STEEL, 3); pin(g, -152, 27, 5); bx(g, -74, 18, 13, 9, STEEL, 2); g.fillStyle = 'rgba(255,255,255,.28)'; g.font = '6.5px "B612 Mono", monospace'; g.fillText(hk ? 'HK416  5.56 x 45' : w.barrel < 11 ? 'MK18 MOD 1' : 'M4A1 CARBINE', -66, 40);
      // handguard
      poly(g, [[0, -31], [hg - 6, -31], [hg, -26], [hg, 24], [hg - 8, 30], [2, 30]]); paint(g, hk ? BLK : fc, -31, 30, true); rail(g, 2, hg - 2, -34, dk); rail(g, 6, hg - 6, 28, dk); slots(g, 14, hg - 14, -17, 11, hk ? 40 : 30); slots(g, 14, hg - 14, 5, 11, hk ? 40 : 30);
      if (m.optic !== 'iron') optic(g, m.optic, m.optic === 'acog' ? -150 : -112, -39);
      { const up = m.optic === 'iron', k = up ? 1 : 0; for (const x of [-188, hg - 34]) { bx(g, x, -48, 24, 10, BLK, 2); if (k) { poly(g, [[x + 5, -46], [x + 7, -86], [x + 17, -86], [x + 20, -46]]); paint(g, BLK, -86, -46); g.fillStyle = '#6d7275'; g.fillRect(x + 11, -84, 2.4, 12); } else bx(g, x - 6, -53, 34, 7, BLK, 2); } }
      if (m.grip === 'vfg') { poly(g, [[86, 36], [122, 36], [119, 50], [122, 104], [114, 112], [92, 112], [86, 104], [90, 50]]); paint(g, BLK, 36, 112, true); for (let i = 0; i < 6; i++) line(g, 90, 58 + i * 8, 118, 58 + i * 8, -0.4, 2); }
      if (m.grip === 'afg') { poly(g, [[60, 36], [176, 36], [176, 44], [150, 50], [104, 76], [84, 76], [78, 66], [84, 48], [60, 45]]); paint(g, BLK, 36, 76, true); for (let i = 0; i < 5; i++) line(g, 92 + i * 11, 70 - i * 5, 98 + i * 11, 50, -0.35, 2); }
      if (m.light !== 'none') scout(g, hg - 64, m.light === 'peq15' ? 30 : 30);
      if (m.light === 'peq15') { bx(g, hg - 122, -64, 78, 26, '#6d5f48', 3); bx(g, hg - 46, -61, 8, 9, STEEL, 2); g.fillStyle = '#4bff7a'; g.fillRect(hg - 39, -59, 2.6, 4); bx(g, hg - 104, -70, 14, 8, BLK, 3); bx(g, hg - 80, -70, 14, 8, BLK, 3); }
      return [-396, bl + 150];
    },
    mp5(g, w, m, c) {
      const fc = c[0], dk = c[1];
      for (const y of [-14, 8]) bx(g, -330, y, 190, 6, STEEL, 2); poly(g, [[-346, -24], [-326, -24], [-326, 20], [-330, 62], [-344, 82], [-354, 78], [-350, 30]]); paint(g, BLK, -24, 82, true);
      bx(g, 176, -9, 46, 15, STEEL, 2); muzzle(g, m.muzzle, 220, -1.5, 7);
      poly(g, [[-46, 34], [-10, 34], [-6, 90, 12, 134], [30, 178], [-2, 190], [-24, 146, -36, 100]]); paint(g, '#303336', 34, 190, true); for (let i = 0; i < 9; i++) line(g, -34 + i * 3.2, 70 + i * 13, -10 + i * 4, 64 + i * 13, -0.22, 2);
      pistolGrip(g, -136, 36, BLK); poly(g, [[-190, 8], [-60, 8], [-56, 30], [-66, 42], [-172, 42], [-190, 30]]); paint(g, dk, 8, 42, true); g.strokeStyle = sh(dk, 0.9); g.lineWidth = 6; g.beginPath(); g.moveTo(-66, 42); g.quadraticCurveTo(-66, 74, -92, 74); g.lineTo(-108, 74); g.quadraticCurveTo(-116, 66, -116, 42); g.stroke(); g.strokeStyle = '#3a3d40'; g.lineWidth = 5; g.beginPath(); g.moveTo(-86, 42); g.quadraticCurveTo(-94, 54, -83, 66); g.stroke();
      poly(g, [[-196, -28], [-186, -34], [60, -34], [60, 16], [-6, 18], [-8, 36], [-50, 36], [-52, 16], [-196, 14]]); paint(g, fc, -34, 36, true); bx(g, -86, -20, 58, 19, '#0f1011', 3); bx(g, -82, -17, 50, 13, '#6f7478', 2); line(g, -190, -4, 56, -4, -0.5, 2); line(g, -190, -1, 56, -1, 0.12, 1.4); pin(g, -152, 22, 5); pin(g, -76, 24, 3.6); for (const [i, t] of [[0, '#d9d9d2'], [1, '#c43c32'], [2, '#c43c32']]) { g.fillStyle = t; g.fillRect(-146 + i * 9, 13 + i * 2, 4, 4); }
      poly(g, [[54, -22], [180, -22], [184, -14], [184, 26], [172, 36], [74, 36], [58, 26]]); paint(g, BLK, -22, 36, true); for (let i = 0; i < 9; i++) line(g, 78 + i * 11, -4, 78 + i * 11, 28, -0.4, 3); bx(g, 54, -36, 128, 13, dk, 6); bx(g, 78, -46, 26, 10, STEEL, 4);
      poly(g, [[168, -34], [172, -64], [196, -64], [198, -34]]); paint(g, dk, -64, -34); g.fillStyle = '#0a0a0b'; g.beginPath(); g.arc(184, -54, 7, 0, TAU); g.fill(); g.fillStyle = '#777c80'; g.fillRect(182.8, -56, 2.4, 9);
      bx(g, -182, -48, 26, 15, dk, 3); if (m.optic === 'iron') { bx(g, -180, -62, 22, 16, STEEL, 5); } else { rail(g, -140, 10, -40, dk); optic(g, m.optic, -112, -45); }
      if (m.light !== 'none') scout(g, 122, 34); return [-356, 340];
    },
    shotgun(g, w, m, c) {
      const fc = c[0];
      poly(g, [[-200, -22], [-226, -24], [-268, -4], [-470, 12], [-482, 16], [-484, 112], [-472, 116], [-330, 66], [-268, 44], [-240, 40], [-214, 46], [-200, 30]]); paint(g, BLK, -24, 116, true); bx(g, -492, 14, 14, 102, '#101112', 4); for (let i = 0; i < 7; i++) line(g, -262 + i * 7, 8 - i, -256 + i * 6, 34, -0.35, 2); pin(g, -446, 92, 4);
      bx(g, 0, -22, w.barrel * 25.4 - 20, 20, STEEL, 2); bx(g, 0, 2, 346, 25, STEEL, 3); bx(g, 344, 0, 18, 29, BLK, 3); bx(g, 332, -25, 16, 54, BLK, 3); muzzle(g, 'none', w.barrel * 25.4 - 20, -12, 9.5);
      poly(g, [[-204, -28], [0, -28], [4, -20], [4, 30], [-34, 34], [-150, 36], [-204, 30]]); paint(g, fc, -28, 36, true); bx(g, -112, -18, 72, 22, '#0f1011', 3); bx(g, -108, -15, 64, 15, '#7b8084', 2); poly(g, [[-112, 32], [-34, 30], [-40, 24], [-108, 25]]); g.fillStyle = '#090909'; g.fill(); pin(g, -186, 6, 4); pin(g, -150, 22, 4);
      g.strokeStyle = '#33363a'; g.lineWidth = 6; g.beginPath(); g.moveTo(-122, 34); g.quadraticCurveTo(-120, 66, -146, 66); g.lineTo(-164, 66); g.quadraticCurveTo(-186, 62, -184, 32); g.stroke(); g.lineWidth = 5; g.strokeStyle = '#4b4f52'; g.beginPath(); g.moveTo(-150, 34); g.quadraticCurveTo(-158, 48, -147, 58); g.stroke(); g.fillStyle = 'rgba(255,255,255,.28)'; g.font = '6.5px "B612 Mono", monospace'; g.fillText('REMINGTON 870 POLICE MAGNUM', -190, -19);
      bx(g, 90, -4, 176, 42, BLK, 8); for (let i = 0; i < 14; i++) line(g, 102 + i * 12, 2, 102 + i * 12, 34, -0.42, 4);
      if (m.optic === 'iron') { bx(g, w.barrel * 25.4 - 40, -31, 14, 10, STEEL, 2); bx(g, -196, -36, 22, 9, BLK, 2); } else { rail(g, -170, -6, -32, BLK); optic(g, m.optic, -120, -37); }
      if (m.light !== 'none') scout(g, 318, 24);
      return [-492, 480];
    },
    pistol(g, w, m, c) {
      const fc = c[0], k = w.shape, bl = w.barrel * 25.4, L = k === '1911' ? 74 : 62, F = bl - 28; // back of slide at -L
      bx(g, F - 3, -26, 9, 14, STEEL, 2); if (m.muzzle === 'supp9') muzzle(g, 'supp9', F + 5, -19, 6);
      // frame and grip
      const fr = k === 'glock' || k === 'sig' ? '#26282a' : fc, m9 = k === 'm9';
      if (k === '1911') { poly(g, [[-L - 4, -8], [F - 6, -8], [F - 6, 6], [14, 8], [2, 14], [-14, 18], [-20, 56], [-36, 104], [-82, 96], [-70, 46], [-72, 12], [-92, -4], [-94, -10]]); paint(g, fr, -10, 104, true); poly(g, [[-66, 18], [-28, 18], [-34, 54], [-46, 92], [-76, 86], [-62, 48]]); paint(g, '#6a5238', 18, 92, true); for (let i = 0; i < 9; i++) line(g, -64 - i * 0.8, 24 + i * 7, -34 - i * 1.6, 26 + i * 7, -0.3, 2); pin(g, -46, 26, 2.6); pin(g, -58, 82, 2.6); bx(g, -L - 8, -30, 13, 12, STEEL, 5); }
      else { poly(g, [[-L - 2, -8], [F - 8, -8], [F - 8, 8], [12, 9], [0, 14], [-16, 18], [-20, 50], [-34, 106], [-84, 98], [-70, 44], [-70, 14], [-84, 0], [-84, -8]]); paint(g, fr, -8, 106, true); poly(g, [[-66, 26], [-26, 26], [-32, 60], [-42, 98], [-78, 92], [-62, 50]]); g.fillStyle = 'rgba(0,0,0,.25)'; g.fill(); g.fillStyle = 'rgba(255,255,255,.07)'; for (let y = 0; y < 11; y++) for (let x = 0; x < 8; x++) g.fillRect(-62 + x * 4.6 - y * 1.2, 30 + y * 5.8, 2, 2); if (k === 'sig') bx(g, -58, -4, 14, 7, STEEL, 2); }
      poly(g, k === '1911' ? [[-86, 98], [-34, 106], [-36, 114], [-88, 106]] : [[-88, 98], [-31, 107], [-33, 117], [-90, 108]]); paint(g, BLK, 98, 117);
      g.strokeStyle = sh(fr, 0.95); g.lineWidth = 6; g.beginPath(); g.moveTo(16, 8); g.lineTo(k === 'glock' ? 18 : 14, 38); g.quadraticCurveTo(10, 44, 0, 44); g.lineTo(-20, 42); g.stroke(); g.lineWidth = 5; g.strokeStyle = '#4b4f52'; g.beginPath(); if (k === '1911') { g.moveTo(-10, 14); g.lineTo(-8, 34); } else { g.moveTo(-10, 14); g.quadraticCurveTo(-16, 26, -6, 38); } g.stroke();
      for (let i = 0; i < 3; i++) { g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(F - 44 + i * 11, 4, 5, 4); }
      // slide
      const top = k === 'glock' ? -38 : -40; if (m9) { bx(g, -6, top + 4, F + 14, 15, STEEL, 6); bx(g, -L - 9, -32, 12, 13, STEEL, 4); }
      poly(g, m9 ? [[-L, top + 3], [-L + 4, top], [-8, top], [-2, -25], [F - 22, -25], [F - 17, top + 2], [F, top + 4], [F, -8], [-L, -8]] : k === 'glock' ? [[-L, top], [F, top], [F, -8], [-L, -8]] : [[-L, top + 3], [-L + 4, top], [F - 6, top], [F, top + 6], [F, -8], [-L, -8]]); paint(g, fc, top, -8, true); for (let i = 0; i < 7; i++) line(g, -L + 7 + i * 5, top + 5, -L + 5 + i * 5, -10, -0.5, 2.4); if (k !== 'glock' && !m9) for (let i = 0; i < 5; i++) line(g, F - 32 + i * 5, top + 5, F - 34 + i * 5, -10, -0.5, 2.4);
      if (!m9) bx(g, -10, top - 0.5, 34, 13, '#6f7478', 1); g.fillStyle = 'rgba(255,255,255,.3)'; g.font = '6px "B612 Mono", monospace'; g.fillText(w.mark || { glock: 'GLOCK 17 Gen5', sig: 'M17', 1911: 'M45A1', m9: 'M9 9mm BERETTA' }[k], m9 ? 6 : w.mark ? 14 : 30, m9 ? -14 : -17); if (k === 'glock') pin(g, -4, 4, 2); bx(g, -34, -5, 22, 5, STEEL, 2);
      bx(g, F - 11, top - 6, 6, 7, BLK, 1); if (m.optic === 'rmr') optic(g, 'rmr', -L + 10, top + 1); bx(g, -L + 2, top - 7, 9, 8, BLK, 1);
      if (m.light === 'x300') { bx(g, F - 48, 9, 38, 19, BLK, 3); bx(g, F - 12, 6, 24, 25, BLK, 4); g.fillStyle = '#cfdfe6'; g.fillRect(F + 10, 9, 2.4, 19); bx(g, F - 56, 13, 9, 11, STEEL, 2); } if (m.light === 'tlr8') { bx(g, F - 46, 9, 38, 21, BLK, 3); g.fillStyle = '#cfdfe6'; g.fillRect(F - 9, 11, 2, 9); g.fillStyle = '#4bff7a'; g.fillRect(F - 9, 24, 2, 3); }
      return [-96, m.muzzle === 'supp9' ? 230 : 125];
    },
  };

  /* Draw weapon id with mods, fitted to a canvas. */
  SW.drawWeapon = (cv, id, mods) => {
    const w = SW.WEAPONS[id], dpr = Math.min(2, root.devicePixelRatio || 1), r = cv.getBoundingClientRect(), W = (r.width || cv.width) * dpr, H = (r.height || cv.height) * dpr;
    cv.width = W; cv.height = H; const g = cv.getContext('2d'), pistol = w.family === 'pistol', span = pistol ? 400 : 1030, cx = pistol ? 32 : w.family === 'shotgun' ? -10 : w.family === 'mp5' ? -20 : 36, cy = pistol ? 34 : 48, k = Math.min(W / span, H / (pistol ? 215 : 330));
    g.translate(W / 2, H / 2); g.scale(k, k); g.translate(-cx, -cy); g.lineJoin = 'round';
    ART[w.family](g, w, mods, SW.ATTACH.finish.options[mods.finish || 'black'].c.map((q) => (mods.finish === 'black' || !mods.finish ? SW.shadeHex(q, 1.05) : q)));
  };
})(window);
