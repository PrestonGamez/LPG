/* Side views for the armory, right side of the gun, muzzle to the right, in real millimetres.
   Pistols: x = 0 is the back of the slide and y = 0 its top. Long guns: x = 0 is the front of the receiver and y = 0 the bore. */
(function (root) {
  const SW = root.SW, { box, disc } = SW.Relief, IN = 25.4;
  const metal = (c, m) => Object.assign({}, SW.MATERIAL[m || 'nitride'], { c });

  /* ---------- shared parts ---------- */
  const rail = (R, x0, x1, y, dir, mat, z) => { // picatinny: 10 mm pitch, 5.2 mm slots. dir -1 is a top rail.
    R.put(box(x0, dir < 0 ? y - 4 : y, x1 - x0, 4), mat, { z: z - 3, b: 0.4 }); const n = Math.floor((x1 - x0 - 3) / 10); for (let i = 0; i < n; i++) R.put(box(x0 + 3 + i * 10, dir < 0 ? y - 8.6 : y + 3.4, 4.9, 5.2, 0.4), mat, { z, b: 0.8 });
  };
  const slots = (R, x0, x1, y, h, len, step) => { for (let x = x0; x + len <= x1; x += step) R.cut(box(x, y, len, h, h / 2), 5, { b: 0.9 }); };
  const optic = (R, id, x, y) => { // x: middle of the mount, y: top of the rail
    if (id === 't2') {
      R.put([[x - 17, y], [x - 15, y - 14, 3], [x + 15, y - 14, 3], [x + 17, y]], 'alu', { z: 12, b: 1 }).put(box(x - 13, y - 9, 26, 5, 1), 'alu', { z: 14, b: 1 }).screw(x - 7, y - 4, 2.6, 15).screw(x + 7, y - 4, 2.6, 15);
      R.put(box(x - 34, y - 45, 68, 31, 2), 'alu', { z: 18, round: 'x', b: 0.8 }); for (const q of [-34, 27]) R.put(box(x + q, y - 46, 7, 33, 1), 'steel', { z: 19, round: 'x', b: 0.7 });
      R.put(box(x - 11, y - 50, 22, 9, 2), 'alu', { z: 9, b: 1.2 }).put(box(x - 7, y - 54, 14, 6, 1.5), 'steel', { z: 7, round: 'y', bulge: 4 }).put(disc(x, y - 30, 11.5), 'alu', { z: 24, b: 2 }).put(disc(x, y - 30, 8.5), 'steel', { z: 26, b: 1.2 }); for (let i = 0; i < 8; i++) R.groove(x - 6, y - 36 + i * 1.7, x + 6, y - 36 + i * 1.7, 0.6, 0.5);
      R.put(box(x + 33, y - 43, 2, 27), 'amber', { z: 13, round: 'x' }).put(box(x - 35, y - 43, 2, 27), 'glass', { z: 13, round: 'x' });
    }
    if (id === 'exps3') {
      R.put([[x - 46, y], [x - 46, y - 11, 2], [x + 42, y - 11, 2], [x + 44, y]], 'alu', { z: 16, b: 1.2 }).put([[x - 48, y - 11], [x - 48, y - 27, 4], [x - 26, y - 29, 3], [x - 23, y - 11]], 'alu', { z: 17, b: 1.6 });
      R.put([[x - 28, y - 11], [x - 28, y - 57, 5], [x - 20, y - 65, 5], [x + 24, y - 65, 5], [x + 31, y - 57, 5], [x + 31, y - 11]], 'alu', { z: 20, b: 2 }).put([[x - 21, y - 21, 2], [x - 21, y - 52, 5], [x - 16, y - 58, 4], [x + 18, y - 58, 4], [x + 24, y - 51, 4], [x + 24, y - 21, 2]], 'alu', { z: 17, b: 1.4 });
      R.cut([[x - 17, y - 26, 2], [x - 17, y - 50, 3], [x - 13, y - 54, 3], [x + 15, y - 54, 3], [x + 20, y - 49, 3], [x + 20, y - 26, 2]], 4, { m: 'glass', b: 1 }); R.screw(x - 22, y - 60 + 38, 2.4, 21).screw(x + 26, y - 18, 2.4, 21); for (const q of [-41, -33]) R.put(disc(x + q, y - 19, 3), 'rubber', { z: 19, b: 1.2 });
      R.put(box(x + 6, y - 8, 26, 7, 2), 'steel', { z: 21, b: 1.6 }).text('EXPS3', x - 12, y - 14, 6, '#767c80');
    }
    if (id === 'acog') {
      R.put([[x - 34, y], [x - 30, y - 15, 3], [x + 34, y - 15, 3], [x + 38, y]], 'alu', { z: 13, b: 1.2 }).screw(x - 16, y - 7, 5, 17).screw(x + 20, y - 7, 5, 17);
      R.put([[x - 74, y - 45, 3], [x - 48, y - 45, 6], [x - 30, y - 49, 8], [x + 24, y - 49, 8], [x + 42, y - 55, 5], [x + 73, y - 55, 2], [x + 73, y - 12, 2], [x + 42, y - 12, 5], [x + 24, y - 15, 8], [x - 30, y - 15, 8], [x - 48, y - 18, 6], [x - 74, y - 18, 3]], 'alu', { z: 20, round: 'x', bulge: 15, b: 1 });
      R.put(box(x - 76, y - 47, 12, 31, 2), 'rubber', { z: 18, round: 'x', b: 1 }).put(box(x - 18, y - 60, 15, 12, 2), 'alu', { z: 9, round: 'y', bulge: 5 }).put(disc(x - 10, y - 32, 9), 'alu', { z: 23, b: 1.6 }).put(disc(x - 10, y - 32, 6.6), 'steel', { z: 25, b: 1 }).put(box(x - 30, y - 57, 94, 3.6, 1.5), 'red', { z: 8, round: 'x' }).put(box(x + 71, y - 52, 2.5, 38), 'amber', { z: 15, round: 'x' }).text('ACOG 4x32', x + 8, y - 28, 6, '#767c80');
      R.groove(x + 45, y - 54, x + 45, y - 13, 1, 0.8);
    }
  };
  /* Pistol sight: 45 mm long, 25 mm tall, with a window you look through. */
  const slideSight = (R, id, x, y) => {
    if (id === 'rmr6') id = 'rmr';
    const s = { rmr: [45, 24, 30], sro: [49, 29, 28], acro: [47, 31, 30], '507c': [45, 25, 29] }[id], [L, Ht, wx] = s, c = 'alu';
    R.put([[x - L / 2, y + 0.5], [x - L / 2, y - 7, 2], [x - L / 2 + 6, y - 9.5, 3], [x + L / 2, y - 9.5, 3], [x + L / 2, y + 0.5]], c, { z: 13.6, b: 1.2 });
    if (id === 'acro') { R.put(box(x - L / 2, y - Ht, L, Ht - 1, 4), c, { z: 14.6, b: 1.8 }).put(box(x + 1, y - 13, 11, 8, 2), 'steel', { z: 15.6, b: 1 }).put(box(x + L / 2 - 1.6, y - Ht + 4, 2, Ht - 12, 1), 'amber', { z: 11 }).put(box(x - L / 2 - 0.4, y - Ht + 4, 2, Ht - 12, 1), 'glass', { z: 11 }).text('ACRO P-2', x - 17, y - 18, 5, '#858b8f'); return; }
    const a = x - L / 2 + wx - 11; // hood, with the glass set in it
    R.put([[a, y - 8], [a + 3, y - Ht + 4, 5], [a + 10, y - Ht, 4], [a + 20, y - Ht, 4], [a + 24, y - 8]], c, { z: 14, b: 1.4 }); if (id === 'rmr') R.cut([[a + 5, y - 11], [a + 8, y - Ht + 5, 3], [a + 17, y - Ht + 4, 3], [a + 19, y - 11]], 3, { m: 'glass', b: 0.8 }); else R.cut([[a + 5, y - 11, 2], [a + 7, y - Ht + 4, 5], [a + 18, y - Ht + 4, 5], [a + 20, y - 11, 2]], 3, { m: 'glass', b: 0.8 });
    R.put(disc(x - L / 2 + 8, y - 4.8, 2.7), 'rubber', { z: 14.8, b: 0.8 }).screw(x + 1, y - 4.2, 1.7, 14.6).text({ rmr: 'RMR', sro: 'SRO', '507c': '507C' }[id], x + 5, y - 2.6, 4, '#858b8f');
  };
  const muzzle = (R, id, x, y, r) => { // returns how far it sticks out
    if (id === 'a2') { R.put(box(x, y - 11, 44, 22, 1.5), 'steel', { z: 11, round: 'x', b: 0.6 }); for (let i = 0; i < 3; i++) R.cut(box(x + 13, y - 8.2 + i * 6.2, 25, 3.2, 1.6), 4); R.groove(x + 9, y - 11, x + 9, y + 11, 1.4, 0.8); return 44; }
    if (id === 'comp') { R.put(box(x, y - 11.5, 24, 23, 1.5), 'steel', { z: 11.5, round: 'x', b: 0.6 }); for (const s of [-1, 0, 1]) R.put([[x + 22, y - 2.6 + s * 7], [x + 68, y - 2.2 + s * 7.6, 1], [x + 68, y + 2.2 + s * 7.6, 1], [x + 22, y + 2.6 + s * 7]], 'steel', { z: 10 - Math.abs(s) * 3, b: 1.2 }); R.cut(box(x + 9, y - 8, 9, 5, 2), 4).groove(x + 5, y - 11, x + 5, y + 11, 1.2, 0.8); return 68; }
    const can = (len, d, c, rings, at) => { R.put(box(x + (at || 0), y - d / 2, len, d, 1.4), metal(c, 'nitride'), { z: d / 2, round: 'x', b: 1 }); for (const q of rings) R.groove(x + q, y - d / 2, x + q, y + d / 2, 1.1, 0.9); };
    if (id === 'nt4') { R.put(box(x - 6, y - 12, 22, 24, 1), 'steel', { z: 12, round: 'x', b: 0.6 }); can(148, 38, '#282a2c', [28, 32, 130, 143], 10); for (let i = 0; i < 6; i++) R.groove(x + 14 + i * 2.2, y - 18, x + 14 + i * 2.2, y + 18, 0.9, 0.6); return 158; }
    if (id === 'supp556') { R.put(box(x - 8, y - 13, 24, 26, 1), 'steel', { z: 13, round: 'x', b: 0.6 }); can(140, 38.1, '#35332f', [20, 24, 28, 126, 134], 12); R.text('SOCOM556-RC2', x + 62, y - 3, 6.4, '#8c877a'); return 152; }
    if (id === 'supp9') { can(119, 38, '#2b2c2e', [24, 82, 86, 112]); R.text('OMEGA 9K', x + 36, y - 2, 6, '#85898c'); return 119; }
    if (id === 'ghost') { can(158, 34.9, '#2c2e30', [30, 34, 96, 100, 150]); R.text('GHOST-M', x + 44, y - 2, 5.6, '#85898c'); return 158; }
    if (id === 'osprey') { R.put([[x, y - 14, 2], [x + 178, y - 14, 2], [x + 178, y + 23, 5], [x + 6, y + 23, 5], [x, y + 16, 3]], metal('#2a2c2e', 'nitride'), { z: 16, b: 5 }); R.groove(x + 170, y - 14, x + 170, y + 23, 1, 0.8).put(box(x + 6, y + 9, 18, 7, 2), 'steel', { z: 17.5, b: 1.4 }).text('OSPREY', x + 60, y + 8, 7, '#85898c'); return 178; }
    if (id === 'pcomp') { R.put([[x, y - 10, 1], [x + 26, y - 10, 2], [x + 26, y + 10, 3], [x, y + 10, 1]], 'nitride', { z: 12.6, b: 1.2 }); for (const q of [4, 14]) R.cut(box(x + q, y - 10.5, 7, 9, 1.5), 7); return 26; }
    if (id === 'thread') { R.put(box(x, y - r, 14, r * 2, 0.5), 'steel', { z: r, round: 'x', b: 0.4 }); for (let i = 0; i < 9; i++) R.groove(x + 2.4 + i * 1.3, y - r, x + 2.4 + i * 1.3, y + r, 0.5, 0.4); return 14; }
    R.put(box(x, y - r, 6, r * 2, 0.8), 'steel', { z: r, round: 'x', b: 0.6 }); return 6;
  };
  const scout = (R, x, y) => { // M600: 25 mm body, 28 mm head
    R.put([[x + 4, y], [x + 8, y + 9, 2], [x + 34, y + 9, 2], [x + 38, y]], 'alu', { z: 15, b: 1.2 }).screw(x + 21, y + 4, 4, 18); R.put(box(x - 60, y + 7, 12, 22, 3), 'rubber', { z: 15, round: 'x' }).put(box(x - 48, y + 5.5, 88, 25, 2), 'alu', { z: 17, round: 'x', b: 0.8 }).put([[x + 36, y + 6], [x + 44, y + 3.6, 2], [x + 64, y + 3.6, 1], [x + 64, y + 32.4, 1], [x + 44, y + 32.4, 2], [x + 36, y + 30]], 'alu', { z: 18.5, round: 'x', b: 0.8 });
    for (let i = 0; i < 7; i++) R.groove(x - 40 + i * 5, y + 5, x - 40 + i * 5, y + 31, 1.4, 0.8); for (let i = 0; i < 3; i++) R.groove(x + 47 + i * 4, y + 4, x + 47 + i * 4, y + 32, 1.3, 0.8); R.put(box(x + 63, y + 7, 2.4, 22, 1), 'lens', { z: 13, round: 'x' });
  };
  const pistolGrip = (R, x, y, mat) => { // A2-angle grip, x is the back of the trigger guard
    R.put([[x + 2, y - 4], [x + 3, y + 10, 8], [x - 4, y + 32, 40], [x - 14, y + 66, 30], [x - 20, y + 94, 5], [x - 46, y + 90, 8], [x - 54, y + 80, 8], [x - 42, y + 40, 60], [x - 34, y + 14, 14], [x - 44, y + 2, 6], [x - 44, y - 4]], mat, { z: 15, b: 6 });
    R.put([[x - 6, y + 26, 6], [x - 18, y + 66, 20], [x - 22, y + 86, 4], [x - 43, y + 82, 5], [x - 34, y + 42, 30], [x - 28, y + 24, 8]], 'grip', { z: 15.6, b: 1.2 }); R.put(box(x - 50, y + 88, 32, 5, 2), 'poly', { z: 13, b: 1.4 });
  };
  const guard = (R, pts, w, mat, z) => R.line(pts, w, mat, { z, b: w * 0.42 });

  /* ---------- pistols ----------
     One frame builder, driven by each maker's published length, slide length, height and trigger reach. */
  const P = {
    //        slide, top of slide to frame, overhang behind slide, height without sights, web x, trigger x, grip lean
    glock17: { L: 186, S: 21.5, tail: 14, Ht: 134, web: 17, trig: 88, lean: 0.4, mark: 'GLOCK 17 Gen5' }, glock19: { L: 174, S: 21.5, tail: 11, Ht: 123, web: 17, trig: 87, lean: 0.4 },
    sig: { L: 184, S: 25, tail: 17, Ht: 135, web: 14, trig: 84, lean: 0.33, mark: 'M17' }, 1911: { L: 189, S: 23, tail: 24, Ht: 133, web: 8, trig: 78, lean: 0.3, mark: 'COLT M45A1' }, m9: { L: 199, S: 21, tail: 16, Ht: 131, web: 9, trig: 82, lean: 0.33, mark: 'M9  9mm-P. BERETTA' },
  };
  const magazine = (R, d, bot, ext, mat) => { // sticks out of the grip by ext mm along the lean
    const [xb, xf, yb, yf] = bot, k = d.lean, dy = ext, dx = -ext * k; if (ext > 8) { R.put([[xb + 5, yb - 4], [xf - 5, yf - 4], [xf - 5 + dx, yf + dy - 3], [xb + 5 + dx, yb + dy - 3]], 'nitride', { z: 10.5, b: 2.2 }); for (let i = 0; i < 3; i++) { const t = 0.25 + i * 0.25; R.put(disc(xb + 12 + dx * t, yb + dy * t + 3, 1.6), 'brass', { z: 10.6, b: 0.4 }); } }
    R.put([[xb - 3 + dx, yb + dy - 2, 1.5], [xf + 2 + dx, yf + dy - 2, 1.5], [xf + 3 + dx, yf + dy + 4, 2], [xb - 2 + dx, yb + dy + 5, 3]], mat || 'poly', { z: 14, b: 1.6 });
  };
  const pistol = (R, w, m, c) => {
    const key = w.shape === 'glock' ? (w.barrel < 4.2 ? 'glock19' : 'glock17') : w.shape, d = P[key], { L, S, Ht } = d, steel = metal(c[0], 'nitride'), is = (k) => w.shape === k, B = 7.4, by = is('m9') ? 9.5 : 10.5; // by: bore height below the top of the slide
    const frameC = m.frame && SW.ATTACH.frame ? SW.ATTACH.frame.options[m.frame].c : null, fr = is('m9') ? metal(c[0], 'alu') : is('1911') ? metal(c[0], 'nitride') : metal(frameC || (is('sig') ? '#6d5c45' : '#26282a'), 'poly'), grip = is('1911') ? 'g10' : metal(frameC || (is('sig') ? '#665640' : '#232527'), 'grip');
    // barrel and whatever is on it
    const threaded = ['ghost', 'osprey', 'supp9', 'pcomp', 'thread'].includes(m.muzzle), top = 0; if (is('m9')) R.put(box(L - 34, by - 7, 43, 14, 1), 'steel', { z: 7, round: 'x', b: 0.6 }); R.put(box(L - 6, by - 6.6, threaded ? 10 : is('m9') ? 15.5 : 8, 13.2, 0.8), 'steel', { z: 6.6, round: 'x', b: 0.6 });
    if (threaded) muzzle(R, m.muzzle, L + (m.muzzle === 'pcomp' ? 0.8 : 3), by, 6.6);
    // frame: dust cover, trigger guard, grip
    const gx = d.trig + 30, gy = S + 14, gb = S + 43, k = d.lean, yb = Ht - 13, yf = Ht - 2, xb = -d.tail + 2, xf = xb + (is('1911') ? 50 : 52), noseX = L - (is('1911') ? 4 : is('m9') ? 20 : 9);
    guard(R, [[gx - 2, gy - 6], [gx + (is('glock') ? 3 : 0), gy + 8, gx + (is('glock') ? 1 : -4), gb - 9], [gx - 3, gb - 1.5, gx - 13, gb - 1], [d.trig - 12, gb - 2], [d.trig - 22, gb - 4, d.trig - 24, gb - 16]], is('1911') ? 5 : 6, fr, 7.5);
    R.put([[xb + 8, S - 3], [noseX, S - 3], [noseX, S + 13, 2.5], [gx + 2, S + 15, 4], [d.trig + 14, S + 15.5, 6], [d.trig - 8, S + 17, 8], [d.trig - 17, S + 30, 12], [xf + 14, Ht - 60, 60], [xf, yf, 3], [xb, yb, 4], [xb + 1, yb - 22, 30], [xb + 10, yb - 48, 50], [d.web + 1, S + 16, 11], [d.web - 10, S + 5.5, 5], [is('1911') ? -20 : is('m9') ? -7 : -4, S + 3.5, 3], [is('1911') ? -18 : -3, S - 2, 1.5]], fr, { z: is('1911') || is('m9') ? 13 : 15, b: 4.2 });
    // grip panel follows the frame
    R.put([[d.web + 8, S + 24, 8], [d.trig - 23, S + 25, 8], [xf + 9, Ht - 58, 50], [xf - 3, yf - 9, 4], [xb + 5, yb - 7, 4], [xb + 6, yb - 24, 30], [xb + 15, yb - 48, 40]], grip, { z: is('1911') ? 16.5 : is('m9') ? 16 : 15.5, b: is('1911') ? 2.6 : 1.4, pitch: is('glock') ? 2 : 2.4 });
    if (is('1911')) { R.screw(d.web + 26, S + 33, 3.6, 17.4).screw(xb + 24, yb - 15, 3.6, 17.4); } if (is('m9')) R.screw(d.web + 25, S + 38, 4, 17).screw(xb + 23, yb - 18, 4, 17).put(disc(xb + 26, yb - 40, 6.5), 'steel', { z: 16.6, b: 0.8 });
    if (is('glock')) { R.put([[d.web + 6, S + 19, 4], [d.web + 24, S + 18, 5], [d.web + 21, S + 27, 5], [d.web + 5, S + 28, 5]], fr, { z: 14.4, b: 1.2 }); R.put(disc(xb + 24, yb - 27, 5.5), fr, { z: 15.9, b: 1 }).text('G', xb + 21.6, yb - 24.6, 6.6, '#0e0f10'); }
    R.put(disc(d.trig - 14, S + 26, 3.6), 'steel', { z: 15.6, b: 1.4 }); // magazine catch
    // magazine
    const base = 0; magazine(R, d, [xb, xf, yb + base, yf + base], w.magLong ? w.magLong : 3, is('1911') ? 'steel' : 'poly');
    // accessory rail
    if (!is('m9')) { R.cut([[gx + 8, S + 7.5], [noseX - 1, S + 7.5], [noseX - 1, S + 10], [gx + 8, S + 10]], 2.4, { m: fr, b: 0.5 }); for (const q of is('glock') ? [0.45] : [0.2, 0.5, 0.8]) R.cut(box(gx + 8 + (noseX - gx - 12) * q, S + 9.5, 5.2, 7), 3, { m: fr, b: 0.5 }); }
    // trigger
    if (is('1911')) { R.put([[d.trig - 5, S + 14], [d.trig + 3, S + 14], [d.trig + 1, S + 25, 12], [d.trig + 4, S + 36, 2], [d.trig - 5, S + 35, 2]], 'bare', { z: 4, b: 1 }); for (const q of [19, 25, 31]) R.cut(disc(d.trig - 1.4, S + q, 1.7), 4); }
    else R.put([[d.trig - 6, S + 12], [d.trig + 4, S + 12], [d.trig + 1, S + 23, 14], [d.trig + 5, S + 37, 2.5], [d.trig + 1, S + 38, 2], [d.trig - 6, S + 24, 16]], is('m9') ? 'steel' : m.trigger === 'flat' ? 'alu' : 'poly', { z: 4.5, b: 1.3 }); if (is('glock')) R.groove(d.trig + 1.4, S + 18, d.trig + 2.4, S + 33, 1.1, 0.8);
    // slide
    const ser = (x, n, st, lean, y0 = 2.4, y1 = S - 1.6) => { for (let i = 0; i < n; i++) R.groove(x + i * st + lean, y0, x + i * st, y1, st * 0.48, 1); };
    if (is('m9')) { // open top: barrel shows between breech and front band
      R.put([[-2, S], [-2, 3, 3], [4, 0, 3], [70, 0, 3], [78, 8, 6], [L - 32, 8, 5], [L - 27, 1, 3], [L - 3, 1, 3], [L, 5, 3], [L, S, 1]], steel, { z: 13.5, b: 2.2 }); R.put(box(66, 1.5, L - 94, 11.5, 3), 'steel', { z: 7.5, round: 'x', b: 0.6 }); ser(3, 8, 3.1, 0, 6); R.put([[17, 4, 2], [36, 6, 2], [36, 11, 2], [17, 13, 3]], 'steel', { z: 16, b: 1.5 }).put(disc(30, 9, 2), 'red', { z: 16.4, b: 0.3 }); R.put([[-12, -1, 3], [-3, 2, 3], [0, S - 2], [-8, S - 1, 3], [-15, 7, 4]], 'steel', { z: 4, b: 1.6 });
      R.put(box(100, S + 0.4, 27, 5.6, 2), 'steel', { z: 14.4, b: 1.2 }).put(disc(100, S + 4, 4), 'steel', { z: 14.8, b: 1 });
    } else {
      const nose = is('glock') ? [[L, 1.5, 1.5], [L, S - 5, 3], [L - 5, S, 2]] : is('1911') ? [[L - 2, 2, 5], [L, 7, 5], [L, S, 1]] : [[L - 2, 1, 3], [L, 6, 4], [L, S, 1.5]];
      R.put([[0, S], [0, is('sig') ? 4 : 1.2, is('sig') ? 4 : 1.2], ...nose], steel, { z: is('glock') ? 12.75 : 12.4, b: is('glock') ? 2.6 : 4 });
      if (is('sig')) R.put([[0, S], [0, 11], [L, 11], [L, S, 1.5]], steel, { z: 13.6, b: 1 });
      ser(is('sig') ? 8 : 6, is('sig') ? 8 : is('1911') ? 11 : 9, is('glock') ? 3.3 : is('sig') ? 4 : 2.6, is('glock') ? 0 : is('1911') ? 3 : 4, is('glock') ? 3 : 5); if (is('1911') || is('sig')) ser(L - (is('sig') ? 38 : 34), is('sig') ? 6 : 9, is('sig') ? 4 : 2.6, is('sig') ? 4 : 3, 7);
      const px = is('1911') ? 74 : is('sig') ? 62 : key === 'glock19' ? 60 : 63, pl = is('1911') ? 40 : 36; // ejection port: the barrel hood fills it
      R.cut([[px, -1], [px + pl, -1], [px + pl, 11.5, 2.5], [px + 3, 11.5, 2.5], [px, 8, 2]], 2, { m: steel, b: 0.6 }).put([[px + 1.2, 0.6], [px + pl - 1.2, 0.6], [px + pl - 1.2, 9.8, 1.5], [px + 3.4, 9.8, 1.5]], 'bare', { z: 10.6, b: 1.6 }); R.text(w.cal === '.45 ACP' ? '.45 ACP' : '9x19', px + 11, 6.6, 3.4, '#2c2f31');
      if (is('1911')) R.groove(px - 26, 14, px, 14, 1.4, 0.5); else R.put([[px - 24, 6.4, 1], [px, 5.6, 1], [px, 10.4, 1], [px - 24, 9.8, 1]], 'steel', { z: 12.9, b: 0.7 });
      if (is('1911')) { R.put([[-15, 4, 4], [-8, 1, 4], [-1, 8, 3], [0, S - 2], [-9, S, 3]], 'steel', { z: 4.5, b: 1.6 }).cut(disc(-8, 7.5, 2.8), 5); R.put([[6, S - 0.5], [28, S + 0.5, 1], [28, S + 5, 1.5], [6, S + 6, 2]], 'steel', { z: 14.4, b: 1.2 }); R.put(disc(gx - 14, S + 5, 3.4), 'steel', { z: 14, b: 1 }); }
      if (is('sig')) { R.put([[14, S + 1, 1], [34, S + 2, 2], [35, S + 7, 2], [15, S + 8, 3]], 'steel', { z: 16.6, b: 1.4 }); R.put([[gx - 34, S + 1.5, 2], [gx - 8, S + 2, 2], [gx - 8, S + 6.5, 2], [gx - 34, S + 8, 3]], 'steel', { z: 16, b: 1.2 }); R.put(disc(gx + 1, S + 5.5, 4), 'steel', { z: 15.6, b: 1.2 }); }
      if (is('glock')) { R.put([[d.trig - 28, S + 0.8, 1], [d.trig - 4, S + 1.4, 1], [d.trig - 4, S + 5, 1.4], [d.trig - 28, S + 4.4, 1.4]], 'steel', { z: 15.8, b: 1 }); R.put(box(gx - 8, S + 3.6, 7, 3.4, 0.6), 'steel', { z: 15.4, b: 0.6 }); for (const [x, y] of [[d.trig - 2, S + 10], [d.trig - 30, S + 9.5]]) R.put(disc(x, y, 1.7), 'steel', { z: 15.2, b: 0.5 }); }
    }
    const mark = w.mark || d.mark; R.text(mark, is('m9') ? 84 : is('1911') ? 118 : is('sig') ? 106 : key === 'glock19' ? 101 : 106, is('m9') ? 16.6 : is('1911') ? 16.5 : is('sig') ? 19 : 14.6, is('glock') ? 5.8 : is('m9') ? 4.6 : 5.4, '#a9aeb1');
    // sights
    const tall = threaded && m.muzzle !== 'pcomp' && m.muzzle !== 'thread' ? 4 : 0, sy = 0.6; R.put([[L - 15, sy], [L - 13, -4 - tall, 0.6], [L - 9, -4 - tall, 0.6], [L - 7, sy]], 'steel', { z: 2, b: 0.6 }).put(disc(L - 12, -2.4 - tall, 1), 'white', { z: 2.2, b: 0 });
    const cutx = is('sig') ? 32 : 31; if (m.optic && m.optic !== 'iron') slideSight(R, m.optic, cutx, 0.6); R.put([[2.5, sy], [3.5, -5.4 - tall, 0.8], [12, -4.4 - tall, 1], [15, sy]], 'steel', { z: 10.5, b: 0.8 });
    // light on the rail
    const lx = noseX + 2, ly = S + 14; if (m.light === 'x300') { R.put([[lx - 58, ly, 2], [lx - 6, ly, 1], [lx - 6, ly + 24, 2], [lx - 50, ly + 24, 5], [lx - 58, ly + 14, 4]], 'alu', { z: 14, b: 2.4 }).put(box(lx - 10, ly - 3, 28, 29, 2), 'alu', { z: 15.5, round: 'x', b: 0.8 }); for (let i = 0; i < 4; i++) R.groove(lx + i * 4 - 4, ly - 3, lx + i * 4 - 4, ly + 26, 1.4, 0.9); R.put(box(lx + 17.4, ly, 2, 23, 1), 'lens', { z: 11, round: 'x' }).put(box(lx - 64, ly + 5, 9, 9, 2), 'rubber', { z: 13, b: 1.6 }).text('X300', lx - 44, ly + 15, 5.6, '#7e8488'); }
    if (m.light === 'tlr7' || m.light === 'tlr8') { const h = m.light === 'tlr8' ? 27 : 21; R.put([[lx - 48, ly, 2], [lx - 2, ly, 1], [lx - 2, ly + h, 3], [lx - 40, ly + h, 5], [lx - 48, ly + 12, 4]], 'alu', { z: 13.4, b: 2.2 }).put(box(lx - 18, ly - 2, 20, 21, 2), 'alu', { z: 14.4, round: 'x', b: 0.8 }); for (let i = 0; i < 3; i++) R.groove(lx - 13 + i * 4, ly - 2, lx - 13 + i * 4, ly + 19, 1.3, 0.8); R.put(box(lx + 1.4, ly + 0.5, 1.8, 16, 1), 'lens', { z: 10, round: 'x' }).put(box(lx - 53, ly + 4, 8, 8, 2), 'rubber', { z: 12.4, b: 1.6 }); if (m.light === 'tlr8') R.put(box(lx - 2, ly + 20, 2.4, 4), 'green', { z: 10, b: 0.4 }).screw(lx - 16, ly + 23, 1.6, 14); R.text(m.light === 'tlr8' ? 'TLR-8' : 'TLR-7', lx - 41, ly + 11, 5, '#7e8488'); }
  };

  /* ---------- long guns ---------- */
  const ART = {
    pistol,
    ar(R, w, m, c) {
      const hk = !!w.hk, hg = w.barrel > 12 ? 311 : hk ? 228 : 241, bl = w.barrel * IN + 4, fin = metal(c[0], 'alu'), dk = metal(c[1], 'alu');
      R.put(box(hg - 12, -8.6, bl - hg + 14, 17.2, 0.5), 'steel', { z: 8.6, round: 'x', b: 0.4 }); if (hk) R.put(box(hg - 6, -24, 16, 15, 1), 'steel', { z: 8, b: 1.4 }); muzzle(R, m.muzzle, bl, 0, 8.6);
      // buffer tube and stock
      R.put(box(-392, -15, 196, 29, 3), 'alu', { z: 14.5, round: 'x', b: 0.6 }); for (let i = 0; i < 6; i++) R.cut(disc(-372 + i * 20, 9, 2.8), 3);
      R.put([[-420, -25, 3], [-292, -25, 5], [-278, -16, 5], [-278, 10, 5], [-296, 20, 10], [-330, 24, 20], [-372, 62, 40], [-386, 98, 8], [-412, 102, 6], [-420, 92, 4]], 'poly', { z: 20, b: 5 }); R.cut([[-404, 38, 5], [-404, 26, 5], [-346, 24, 5], [-392, 72, 5]], 12, { b: 1.4 }); R.put([[-416, -14, 3], [-300, -14, 6], [-300, 4, 6], [-416, 8, 3]], 'poly', { z: 22, b: 3 }); R.put(box(-432, -26, 14, 130, 4), 'rubber', { z: 19, b: 3 }); for (let i = 0; i < 14; i++) R.groove(-432, -14 + i * 8, -420, -14 + i * 8, 2, 1); R.put([[-338, 14, 3], [-300, 12, 3], [-304, 22, 4], [-336, 24, 4]], 'poly', { z: 23, b: 2 });
      // magazine
      const steelMag = w.magKind !== 'pmag', ex = w.magLong || 0; if (ex) R.put([[-50, 150], [8, 140], [12 + ex * 0.32, 176 + ex, 4], [-46 + ex * 0.34, 190 + ex, 4]], 'poly', { z: 11, b: 2.6 }); R.put([[-78, 44], [-15, 44], [-11, 90, 200], [12, 176, 4], [-46, 190, 4], [-66, 130, 260]], steelMag ? 'alu' : 'poly', { z: 11, b: 2.6 }); if (steelMag) for (const q of [0, 1, 2]) R.line([[-62 + q * 17, 66], [-60 + q * 17, 118, -40 + q * 17, 170 - q * 5]], 3, 'alu', { z: 12, b: 1.2 }); else { for (let i = 0; i < 9; i++) R.line([[-68 + i * 1.6 + (i > 4 ? (i - 4) * 1.7 : 0), 84 + i * 11], [-12 + i * 2.2, 76 + i * 11]], 3.4, 'poly', { z: 12.4, b: 1.4 }); } if (ex) for (let i = 0; i < 4; i++) R.line([[-44 + i * 3.4, 192 + i * 10], [14 + i * 3.4, 177 + i * 10]], 3.4, 'poly', { z: 12.4, b: 1.4 }); R.put([[-50 + ex * 0.34, 186 + ex, 1], [14 + ex * 0.34, 171 + ex, 1], [18 + ex * 0.34, 180 + ex, 2], [-46 + ex * 0.34, 197 + ex, 3]], steelMag ? 'alu' : 'poly', { z: 13.5, b: 1.6 });
      // lower receiver
      pistolGrip(R, -128, 42, 'poly'); guard(R, [[-88, 46], [-92, 72, -100, 74], [-132, 73], [-138, 66, -138, 44]], 5, fin, 7); R.put([[-116, 40], [-107, 40], [-111, 54, 18], [-103, 68, 3], [-108, 69, 2], [-119, 52, 16]], 'steel', { z: 4, b: 1.4 });
      R.put([[-196, 8], [-2, 8], [-2, 22, 3], [-9, 26, 3], [-9, 62, 4], [-82, 66, 5], [-86, 46, 8], [-180, 46, 10], [-202, 30, 14], [-212, 26, 4], [-212, -8, 3], [-198, -10]], fin, { z: 15, b: 2.6 }); R.put([[-80, 26, 4], [-12, 26, 3], [-12, 60, 3], [-79, 63, 4]], fin, { z: 16.5, b: 2 }); for (let i = 0; i < 1; i++) R.text(hk ? 'HK416' : w.barrel < 11 ? 'MK18 MOD 1' : 'M4A1 CARBINE', -70, 40, 6.2, '#93989b').text('CAL 5.56 MM', -70, 49, 4.6, '#7d8285');
      // upper receiver
      R.put([[-198, 9], [-200, -14, 6], [-196, -29, 3], [-1, -29, 2], [-1, 9]], fin, { z: 15, b: 2.4 }); rail(R, -196, 0, -29, -1, dk, 11);
      R.cut([[-104, -20, 3], [-38, -20, 3], [-38, 2, 3], [-104, 2, 3]], 2, { m: fin, b: 0.8 }).put([[-101, -17.5, 2], [-41, -17.5, 2], [-41, -0.5, 2], [-101, -0.5, 2]], 'bare', { z: 13.4, b: 2.4 }); R.groove(-84, -10, -44, -10, 1.2, 0.8); R.line([[-104, 5], [-38, 5]], 3.6, 'steel', { z: 16.5, b: 1.6 }).put([[-100, 7, 2], [-42, 7, 2], [-42, 21, 3], [-100, 21, 3]], fin, { z: 16.4, b: 1.6 });
      R.put([[-126, 4], [-126, -8, 2], [-110, -22, 2], [-106, -22, 1], [-106, 4]], fin, { z: 21, b: 2.4 }).put(disc(-142, -7, 8.4), fin, { z: 20, b: 1.6 }).put(disc(-142, -7, 6), 'steel', { z: 23, b: 1.4 }); R.put([[-224, -27, 3], [-196, -27, 1], [-196, -19, 1], [-224, -19, 3]], 'alu', { z: 14, b: 1.4 });
      R.screw(-186, 20, 4.4, 17).screw(-13.5, 18, 4.4, 17); for (const [x, y] of [[-96, 28], [-122, 25]]) R.put(disc(x, y, 2.6), 'steel', { z: 16, b: 0.7 }); R.put(disc(-154, 28, 5.4), 'steel', { z: 18, b: 1.2 }).put([[-155, 25, 2], [-130, 24, 2], [-130, 30, 2], [-155, 32, 2]], 'steel', { z: 20, b: 1.6 }); R.put(box(-79, 25, 14, 10, 3), 'steel', { z: 18.6, b: 1.4 });
      // handguard: quad rail
      const gm = hk ? 'alu' : fin, gd = hk ? 'alu' : dk; R.put([[1, -29], [hg - 4, -29, 3], [hg, -25, 3], [hg, 22, 3], [hg - 6, 27, 3], [1, 27]], gm, { z: 15, b: 3 }); rail(R, 2, hg - 2, -29, -1, gd, 11); rail(R, 6, hg - 6, 27, 1, gd, 11);
      if (hk) { R.put(box(4, -10, hg - 10, 19, 1), gd, { z: 17, b: 0.6 }); for (let x = 9; x < hg - 14; x += 10) R.put(box(x, -10, 5, 19, 0.4), gd, { z: 21, b: 1 }); slots(R, 16, hg - 14, -21, 6, 22, 34); slots(R, 16, hg - 14, 14, 6, 22, 34); }
      else { R.put(box(4, -9, hg - 10, 17, 1), gd, { z: 17, b: 0.6 }); for (let x = 9; x < hg - 14; x += 10) R.put(box(x, -9, 5, 17, 0.4), gd, { z: 21, b: 1 }); slots(R, 12, hg - 12, -22, 7, 26, 36); slots(R, 12, hg - 12, 14, 7, 26, 36); for (const x of [10, 22]) R.screw(x, -25.5 + (x > 12 ? 0 : 0), 2.2, 16); }
      if (m.optic !== 'iron') optic(R, m.optic, m.optic === 'acog' ? -92 : -72, -37);
      const up = m.optic === 'iron'; for (const x of [-182, hg - 30]) { R.put(box(x, -46, 27, 10, 2), 'poly', { z: 14, b: 1.4 }); if (up) { R.put([[x + 5, -44], [x + 7, -84, 4], [x + 20, -84, 4], [x + 23, -44]], 'poly', { z: 11, b: 2 }).cut(box(x + 10.5, -80, 6, 14, 3), 6); R.put(box(x + 12.6, -78, 1.8, 14), 'steel', { z: 4, b: 0.4 }); } else R.put([[x - 8, -53, 3], [x + 28, -53, 3], [x + 28, -46], [x - 8, -46, 2]], 'poly', { z: 12, b: 1.6 }); }
      if (m.grip === 'vfg') { R.put([[86, 34], [124, 34], [122, 44, 4], [118, 60, 20], [121, 104, 4], [115, 113, 4], [94, 113, 4], [88, 104, 4], [91, 60, 20], [87, 44, 4]], 'poly', { z: 15, round: 'y', bulge: 9, b: 1.4 }); for (let i = 0; i < 9; i++) R.groove(92, 54 + i * 6, 118, 54 + i * 6, 2, 0.9); }
      if (m.grip === 'afg') { R.put([[58, 34], [178, 34], [178, 43, 3], [152, 48, 12], [108, 74, 14], [86, 77, 6], [78, 68, 5], [84, 48, 10], [58, 43, 3]], 'poly', { z: 15, b: 4.4 }); R.put([[98, 52, 6], [142, 48, 6], [106, 70, 8], [90, 71, 5]], 'grip', { z: 15.4, b: 1 }); }
      if (m.light !== 'none') scout(R, hg - 66, 34);
      if (m.light === 'peq15') { const x = hg - 124; R.put([[x, -37], [x, -60, 3], [x + 8, -66, 4], [x + 82, -66, 4], [x + 84, -44, 4], [x + 74, -37]], metal('#6f6047', 'poly'), { z: 22, b: 2.6 }); R.put(disc(x + 20, -52, 6), 'poly', { z: 25, b: 1.4 }).put(box(x + 34, -60, 22, 9, 2), metal('#5e5140', 'poly'), { z: 24, b: 1.4 }).screw(x + 68, -52, 3.4, 24).put(box(x + 82, -62, 3, 8), 'lens', { z: 14, b: 0.6 }).put(box(x + 82, -52, 3, 6), 'green', { z: 14, b: 0.6 }).text('AN/PEQ-15', x + 32, -42, 5.4, '#3b3324'); }
      return [-432, bl + 160];
    },
    mp5(R, w, m, c) {
      const fin = metal(c[0], 'nitride'), lower = 'poly';
      for (const y of [-16, 6]) R.put(box(-352, y, 208, 7, 2), 'steel', { z: 12, round: 'x', b: 0.6 }); R.put([[-374, -30, 5], [-352, -30, 4], [-350, 26, 10], [-354, 66, 20], [-368, 92, 6], [-380, 88, 5], [-376, 30, 60]], 'rubber', { z: 17, b: 4 });
      R.put(box(176, -9.5, 48, 16, 0.6), 'steel', { z: 8, round: 'x', b: 0.5 }); for (const q of [-1, 0, 1]) R.put(box(204, -3 + q * 6, 6, 4, 1), 'steel', { z: 10 - Math.abs(q) * 3, b: 1 }); muzzle(R, m.muzzle === 'none' ? 'none' : m.muzzle, 222, -1.5, 7.4);
      R.put([[-46, 30], [-9, 30], [-7, 84, 260], [18, 178, 3], [-18, 190, 3], [-42, 96, 260]], 'steel', { z: 9.5, b: 2.2 }); for (const q of [0, 1]) R.line([[-33 + q * 13, 50], [-31 + q * 13, 104, -10 + q * 13, 172]], 2.4, 'steel', { z: 10.6, b: 1 }); R.put([[-21, 187, 1], [21, 175, 1], [23, 182, 2], [-18, 195, 2]], 'steel', { z: 11, b: 1.2 });
      pistolGrip(R, -106, 38, 'poly'); guard(R, [[-58, 40], [-58, 72, -72, 75], [-104, 74], [-112, 68, -112, 42]], 6.5, 'poly', 8); R.put([[-90, 40], [-80, 40], [-86, 54, 16], [-77, 68, 3], [-82, 69, 2], [-93, 52, 14]], 'steel', { z: 4, b: 1.4 });
      R.put([[-198, 12], [-52, 12], [-52, 34, 4], [-62, 44, 6], [-176, 44, 8], [-200, 34, 6]], lower, { z: 16.5, b: 3 }); R.put([[-200, -20, 6], [-184, -36, 8], [62, -36, 4], [62, 14], [-4, 16, 4], [-6, 38, 3], [-52, 38, 3], [-52, 16, 3], [-200, 16]], fin, { z: 14.5, b: 6 });
      R.line([[-194, -3], [58, -3]], 3, fin, { z: 15.6, b: 1.3 }).groove(-194, 2, 58, 2, 1.2, 0.8); R.cut([[-88, -22, 3], [-28, -22, 3], [-28, -3, 3], [-88, -3, 3]], 2, { m: fin, b: 0.8 }).put([[-85, -19.5, 2], [-31, -19.5, 2], [-31, -5, 2], [-85, -5, 2]], 'bare', { z: 13, b: 3 });
      R.put(disc(-148, 24, 6.4), 'steel', { z: 19, b: 1.4 }).put([[-150, 21, 2], [-122, 27, 2], [-123, 32, 2], [-150, 27, 2]], 'steel', { z: 21, b: 1.4 }); [['#d5d8d2', -128, 18], ['#a3291f', -121, 21], ['#a3291f', -117, 26]].forEach(([k, x, y]) => R.put(disc(x, y, 1.7), { c: k, rough: 0.7, spec: 0.2 }, { z: 16.6, b: 0 })); R.screw(-190, 25, 4.6, 18).screw(-72, 27, 3.4, 17.6).put(disc(-40, 27, 5), 'steel', { z: 16.6, b: 1.4 }); R.text('MP5 A3', -24, 9, 6, '#8e9396').text('Kal. 9mm x 19', 8, 9, 4.4, '#7c8184');
      R.put([[56, -20], [66, -26, 6], [176, -26, 4], [184, -18, 5], [184, 30, 10], [172, 40, 8], [76, 40, 8], [58, 28, 6]], 'poly', { z: 19, b: 8 }); for (let i = 0; i < 10; i++) R.groove(76 + i * 10.4, -6, 76 + i * 10.4, 30, 3.4, 1.4);
      R.put(box(52, -46, 134, 16, 4), fin, { z: 9, round: 'x', b: 1 }); R.cut(box(74, -44, 66, 5, 2), 4).put([[84, -52, 3], [96, -58, 3], [104, -52, 3], [100, -40], [88, -40]], 'poly', { z: 19, b: 2.6 });
      R.put([[168, -30], [172, -66, 8], [196, -66, 8], [200, -30]], fin, { z: 8, b: 2 }).cut(disc(184, -54, 7.4), 7).put(box(183, -60, 2.2, 12), 'steel', { z: 3, b: 0.4 }); R.put([[-190, -34], [-186, -48, 3], [-158, -48, 3], [-154, -34]], fin, { z: 11, b: 1.6 });
      if (m.optic === 'iron') R.put(disc(-171, -56, 11), 'steel', { z: 10, b: 2 }).cut(disc(-171, -58, 3), 6); else { R.put(box(-142, -43, 140, 8, 1), 'alu', { z: 12, b: 1 }); rail(R, -140, -4, -43, -1, 'alu', 10.5); optic(R, m.optic, -72, -51); }
      if (m.light !== 'none') scout(R, 116, 38); return [-380, 350];
    },
    shotgun(R, w, m, c) {
      const fin = metal(c[0], 'steel'), B = w.barrel * IN - 20;
      R.put([[-198, -24], [-222, -26, 6], [-262, -8, 40], [-300, 2, 60], [-500, 8, 5], [-506, 14, 4], [-508, 122, 5], [-490, 126, 6], [-330, 68, 60], [-276, 44, 30], [-246, 46, 12], [-224, 52, 14], [-198, 34]], 'poly', { z: 20, b: 9 }); R.put(box(-522, 8, 17, 118, 5), 'rubber', { z: 18, b: 4 }); for (let i = 0; i < 8; i++) R.groove(-520, 20 + i * 13, -510, 20 + i * 13, 4, 1.6); R.put([[-262, 4, 8], [-226, -10, 8], [-216, 34, 10], [-246, 38, 10], [-272, 34, 12]], 'grip', { z: 20.2, b: 1.4, pitch: 2.6 }); R.screw(-470, 104, 4.4, 14);
      R.put(box(-2, -23, B + 2, 21, 0.6), 'steel', { z: 10.5, round: 'x', b: 0.6 }); R.put(box(-2, 1, 352, 26, 1), 'steel', { z: 12, round: 'x', b: 0.6 }).put(box(348, -1, 22, 30, 3), 'steel', { z: 13, round: 'x', b: 1.4 }); for (let i = 0; i < 5; i++) R.groove(352 + i * 3.4, -1, 352 + i * 3.4, 29, 1.2, 0.8); R.put([[338, -26, 3], [352, -26, 3], [352, 30, 3], [338, 30, 3]], 'steel', { z: 13.5, b: 1.6 }); R.put(box(B - 2, -23.6, 6, 22.2, 1), 'steel', { z: 11, round: 'x', b: 1 });
      R.put([[-206, -25, 6], [-190, -30, 6], [-2, -30, 4], [2, -24, 3], [2, 30, 3], [-34, 36, 6], [-150, 38, 6], [-206, 34, 5]], fin, { z: 15, b: 5 }); R.cut([[-114, -18, 5], [-40, -18, 5], [-40, 4, 5], [-114, 4, 5]], 2.4, { m: fin, b: 0.8 }).put([[-110, -15, 3], [-43, -15, 3], [-43, 1, 3], [-110, 1, 3]], 'bare', { z: 12.4, b: 4 }); R.cut([[-118, 37], [-36, 34], [-42, 27, 3], [-112, 28, 3]], 8);
      guard(R, [[-122, 36], [-122, 68, -138, 71], [-168, 70], [-186, 66, -186, 36]], 6.5, 'alu', 8); R.put([[-154, 34], [-144, 34], [-149, 48, 16], [-140, 63, 3], [-145, 64, 2], [-158, 47, 14]], 'steel', { z: 4, b: 1.4 }); R.put(disc(-176, 45, 4), 'steel', { z: 10, b: 1.2 }); for (const [x, y] of [[-186, 14], [-138, 26]]) R.screw(x, y, 3.4, 16); R.text('REMINGTON', -196, -12, 6.6, '#93989b').text('870 POLICE MAGNUM', -196, -3, 5, '#7f8487');
      R.put([[88, -6, 8], [262, -6, 8], [270, 4, 6], [270, 30, 8], [260, 42, 8], [92, 42, 8], [82, 30, 8], [82, 4, 6]], 'poly', { z: 20, b: 9 }); for (let i = 0; i < 17; i++) R.groove(98 + i * 9.8, 2, 98 + i * 9.8, 35, 4, 1.6);
      if (m.optic === 'iron') { R.put([[B - 32, -23], [B - 26, -34, 2], [B - 18, -34, 2], [B - 14, -23]], 'steel', { z: 3, b: 1 }).put([[-196, -29], [-192, -40, 3], [-172, -40, 3], [-168, -29]], 'steel', { z: 9, b: 1.4 }); } else { rail(R, -176, -6, -30, -1, 'alu', 10.5); optic(R, m.optic, -92, -38); }
      if (m.light !== 'none') scout(R, 316, 27); return [-522, 500];
    },
  };

  /* Draws a weapon with everything fitted into a canvas. Finished pictures are kept, because working one out takes a moment.
     Returns where the parts ended up, in CSS pixels, so labels can point at them. */
  const done = new Map();
  SW.drawWeapon = (cv, id, mods) => {
    const w = SW.buildWeapon ? SW.buildWeapon(id, mods) : SW.WEAPONS[id], dpr = Math.min(1.5, root.devicePixelRatio || 1), r = cv.getBoundingClientRect(), W = Math.round((r.width || cv.width) * dpr), H = Math.round((r.height || cv.height) * dpr), gun = w.family === 'pistol'; if (!W || !H) return null;
    const box0 = gun ? [-34, -40, 420, 190] : w.family === 'ar' ? [-440, -90, 1000, 300] : w.family === 'mp5' ? [-386, -90, 760, 300] : [-526, -90, 1010, 230];
    const long = ['ghost', 'osprey', 'supp9'].includes(mods.muzzle); if (gun && !long) box0[2] = 286; else if (gun) box0[2] = mods.muzzle === 'supp9' ? 350 : 400; if (w.magLong) box0[3] += w.magLong * 0.9; if (w.family === 'ar') { const e = w.barrel * IN + (/supp|nt4/.test(mods.muzzle) ? 165 : 80); box0[2] = 440 + e; }
    const k = Math.min((W * 0.94) / box0[2], (H * 0.9) / box0[3]), x0 = box0[0] - (W / k - box0[2]) / 2, y0 = box0[1] - (H / k - box0[3]) / 2, key = [id, JSON.stringify(mods), W, H].join('|');
    let pic = done.get(key); if (!pic) { const R = new SW.Relief(W, H, x0, y0, k); ART[w.family](R, w, mods, SW.ATTACH.finish.options[mods.finish || 'black'].c); pic = R.shade(); done.set(key, pic); if (done.size > 14) done.delete(done.keys().next().value); }
    cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.clearRect(0, 0, W, H); g.save(); g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 16 * dpr; g.shadowOffsetY = 9 * dpr; g.drawImage(pic, 0, 0); g.restore();
    const at = (x, y) => [((x - x0) * k) / dpr, ((y - y0) * k) / dpr], L = gun ? P[w.shape === 'glock' ? (w.barrel < 4.2 ? 'glock19' : 'glock17') : w.shape] : null, hg = w.barrel > 12 ? 311 : w.hk ? 228 : 241, bl = w.barrel * IN;
    return { mm: k / dpr, at, parts: gun ? { optic: at(31, -16), muzzle: at(L.L + (long ? 60 : 4), 10), light: at(L.L - 20, 46), mag: at(8, L.Ht - 4 + (w.magLong || 0)), grip: at(30, 70), frame: at(26, 66), trigger: at(L.trig, 52), ammo: at(78, 5), finish: at(130, 12) } : w.family === 'ar' ? { optic: at(-72, -78), muzzle: at(bl + 30, 0), grip: at(105, 74), light: at(hg - 20, 52), mag: at(-26, 150), ammo: at(-72, -10), finish: at(-150, 20) } : w.family === 'mp5' ? { optic: at(-72, -70), muzzle: at(238, 0), light: at(150, 56), mag: at(-10, 150), ammo: at(-58, -12), finish: at(20, -8) } : { optic: at(-92, -60), muzzle: at(bl, -12), light: at(330, 44), mag: at(200, 14), ammo: at(-76, -6), finish: at(-190, 10) } };
  };
})(window);
/* The drones from above, to scale. */
(function (root) {
  const SW = root.SW, { box, disc } = SW.Relief;
  SW.drawDrone = (cv, id) => {
    const D = SW.DRONES[id], dpr = Math.min(1.5, root.devicePixelRatio || 1), r = cv.getBoundingClientRect(), W = Math.round(r.width * dpr), H = Math.round(r.height * dpr); cv.width = W; cv.height = H;
    const s = D.span * 500, k = Math.min(W / (s * 2.9), H / (s * 2.95)), R = new SW.Relief(W, H, -W / 2 / k, -H / 2 / k, k), hub = [[0.62, 0.62], [0.62, -0.62], [-0.62, 0.62], [-0.62, -0.62]];
    const blade = (x, y, len, a, w, mat) => { const c = Math.cos(a), t = Math.sin(a), q = (u, v) => [x + c * u - t * v, y + t * u + c * v]; R.put([q(len * 0.08, -w * 0.4), q(len * 0.45, -w), [...q(len, -w * 0.5), w * 0.5], [...q(len, w * 0.3), w * 0.4], q(len * 0.4, w * 0.6), q(len * 0.08, w * 0.4)], mat || 'poly', { z: 30, b: w * 0.5 }); };
    if (D.heli) {
      R.put([[-s * 1.02, -1.4], [-s * 0.1, -2.6], [-s * 0.1, 2.6], [-s * 1.02, 1.4]], { c: '#5d6252', rough: 0.7, spec: 0.25 }, { z: 6, round: 'x' }).put([[-s * 0.42, -9, 8], [s * 0.35, -12, 10], [s * 0.88, -6, 7], [s * 0.88, 6, 7], [s * 0.35, 12, 10], [-s * 0.42, 9, 8]], { c: '#6b705d', rough: 0.62, spec: 0.3 }, { z: 14, round: 'x', bulge: 10, b: 3 }).put(disc(s * 0.78, 0, 4), 'glass', { z: 15, b: 2 }).put(box(-s * 0.2, -4, 22, 8, 2), 'alu', { z: 16, b: 1.4 }).text('PD-100', s * 0.12, 2, 5, '#2f3228');
      blade(s * 0.08, 0, s * 0.86, 0.72, 5); blade(s * 0.08, 0, s * 0.86, 0.72 + Math.PI, 5); R.put(disc(s * 0.08, 0, 5), 'steel', { z: 32, b: 2 }); blade(-s * 1.0, 0, 13, 1.2, 1.6); blade(-s * 1.0, 0, 13, 1.2 + Math.PI, 1.6);
    } else {
      for (const [x, y] of hub) { R.line([[x * s * 0.2, y * s * 0.2], [x * s, y * s]], s * 0.13, 'poly', { z: 16, b: s * 0.05 }); R.put(disc(x * s, y * s, s * 0.44), 'poly', { z: 20, b: s * 0.03 }, (g) => { g.lineWidth = s * 0.045; g.beginPath(); g.arc(x * s, y * s, s * 0.41, 0, 7); g.stroke(); }); R.put(disc(x * s, y * s, s * 0.115), 'alu', { z: 24, b: 2.4 }); for (let i = 0; i < 3; i++) blade(x * s, y * s, s * 0.37, 0.5 + x * 2 + y + i * 2.094, s * 0.045); R.put(disc(x * s, y * s, s * 0.05), 'steel', { z: 32, b: 1.6 }); }
      R.put([[-s * 0.6, -s * 0.2, 10], [s * 0.42, -s * 0.24, 16], [s * 0.66, -s * 0.14, 8], [s * 0.66, s * 0.14, 8], [s * 0.42, s * 0.24, 16], [-s * 0.6, s * 0.2, 10]], 'poly', { z: 30, b: 9 }).put(box(-s * 0.46, -s * 0.13, s * 0.62, s * 0.26, 5), { c: '#33373b', rough: 0.6, spec: 0.35 }, { z: 34, b: 3 }); for (let i = 0; i < 5; i++) R.groove(-s * 0.4 + i * s * 0.045, -s * 0.08, -s * 0.4 + i * s * 0.045, s * 0.08, 2.4, 1.2);
      R.text(id === 'lemur' ? 'LEMUR 2' : 'LOKI Mk2', -s * 0.12, s * 0.03, s * 0.08, '#a4aaad'); for (const y of [-0.1, 0.1]) R.put(box(s * 0.58, y * s - s * 0.035, s * 0.09, s * 0.07, 2), 'lens', { z: 26, b: 1.4 }); R.put(disc(s * 0.61, 0, s * 0.035), 'glass', { z: 28, b: 2 }); if (D.speaker) { R.put(disc(s * 0.32, 0, s * 0.085), 'alu', { z: 33, b: 2 }); for (let i = 0; i < 9; i++) R.cut(disc(s * 0.32 + ((i % 3) - 1) * s * 0.04, (Math.floor(i / 3) - 1) * s * 0.04, s * 0.011), 3, { b: 0 }); }
    }
    const pic = R.shade(), g = cv.getContext('2d'); g.save(); g.translate(W / 2, H / 2); g.rotate(-0.42); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 22; g.shadowOffsetY = 20; g.drawImage(pic, -W / 2, -H / 2); g.restore();
  };
})(window);
