/* The loadout screen, laid out like an intelligence workstation: a measured drawing of the weapon in the middle,
   with every fitted part called out, and what each change does to the numbers on the right. */
(function (root) {
  const SW = root.SW, UI = SW.ui, $ = (s, r) => (r || document).querySelector(s), esc = UI.esc;
  let tab = 'primary', slot = 'optic';

  /* What a player feels, as [label, 0..1, reading]. */
  const readings = (b) => [
    ['Stopping power', (b.dmg * (b.pellets || 1)) / 140, b.pellets ? `${b.pellets} × ${Math.round(b.dmg)}` : String(Math.round(b.dmg))],
    ['Aimed accuracy', 1 - b.ads / 0.026, `${(b.ads * 2000).toFixed(0)} cm at 10 m`],
    ['Recoil control', 1 - b.recoil / 3, b.recoil < 0.8 ? 'Flat' : b.recoil < 1.2 ? 'Firm' : 'Heavy'],
    ['Handling', b.ergo / 100, String(Math.round(b.ergo))],
    ['Quiet', 1 - b.loud / 46, `heard at ${Math.round(b.loud)} m`],
    ['Goes through walls', b.pen / 0.85, b.pen > 0.5 ? 'Often' : b.pen > 0.28 ? 'Sometimes' : 'Rarely'],
  ];
  const meter = ([n, v, t], was) => {
    const N = 24, a = Math.round(SW.clamp(v, 0.04, 1) * N), b = Math.round(SW.clamp(was, 0.04, 1) * N), d = a - b;
    return `<div class="mt"><div><span>${n}</span><b>${t}</b></div><i>${Array.from({ length: N }, (_, i) => `<u class="${i < Math.min(a, b) ? 'on' : i < a ? 'up' : i < b ? 'dn' : ''}"></u>`).join('')}</i></div>`;
  };
  /* What picking this option would change against what is fitted now. */
  const deltas = (id, mods, s, k) => {
    const now = SW.buildWeapon(id, mods), then = SW.buildWeapon(id, Object.assign({}, mods, { [s]: k })), out = [];
    const add = (l, a, b, good, f) => { if (Math.abs(b - a) > 1e-3 * Math.max(1, Math.abs(a))) out.push(`<em class="${(b > a) === good ? 'g' : 'b'}">${l} ${f(a, b)}</em>`); };
    const pct = (a, b) => `${b > a ? '+' : '−'}${Math.max(1, Math.round((Math.abs(b - a) / a) * 100))}%`, n = (a, b) => `${b > a ? '+' : '−'}${Math.abs(Math.round((b - a) * 10) / 10)}`;
    add('Rounds', now.mag, then.mag, true, n); add('Spread', now.ads, then.ads, false, pct); add('Hip', now.hip, then.hip, false, pct); add('Recoil', now.recoil, then.recoil, false, pct); add('Handling', now.ergo, then.ergo, true, n); add('Noise', now.loud, then.loud, false, pct); add('Damage', now.dmg, then.dmg, true, pct); add('Walls', now.pen, then.pen, true, pct); add('Light', now.light, then.light, true, (a, b) => (b ? `${b} m` : 'off')); add('Reach', now.range, then.range, true, (a, b) => `${b} m`); add('Reload', now.reload, then.reload, false, (a, b) => `${n(a, b)} s`);
    return out.slice(0, 4).join(' ') || (mods[s] === k ? '<em>Fitted</em>' : '<em>No change</em>');
  };

  UI.armory = (back, mission) => {
    const M = SW.MISSIONS[mission || 'open-line'], lo = UI.loadout(M), G = SW.GEAR, gun = tab === 'primary' || tab === 'secondary', id = gun ? lo[tab] : null, mods = gun ? SW.modsFor(lo, id, M) : null, fits = gun ? Object.keys(SW.ATTACH).filter((s) => s in mods) : [], W = gun ? SW.WEAPONS[id] : null, again = () => UI.armory(back, mission);
    if (gun && !(slot in mods)) slot = fits[0];
    const rows = [['primary', 'Primary', SW.WEAPONS[lo.primary].name], ['secondary', 'Sidearm', SW.WEAPONS[lo.secondary].name], ...Object.keys(G).map((k) => [k, G[k].label, G[k].options[lo[k]].name])];
    let mid, right;
    if (gun) {
      const b = SW.buildWeapon(id, mods), bare = SW.buildWeapon(id, Object.fromEntries(Object.keys(mods).map((s) => [s, SW.optionsFor(s, id, M)[0]]))), was = readings(bare), O = SW.ATTACH[slot].options;
      mid = `<div class="scope"><canvas id="gun"></canvas><svg aria-hidden="true"></svg><div class="tags"></div><div class="nm"><h2>${W.name}</h2><p>${W.cal}  BBL ${Math.round(W.barrel * 25.4)} MM  ${b.mag} RDS  ${W.rpm} RPM</p></div></div>
        <div class="pick">${Object.entries(SW.WEAPONS).filter(([, w]) => w.slot === tab && SW.issued(w, M)).map(([k, w]) => `<button data-a="gun" data-v="${k}" aria-pressed="${k === id}">${w.name}</button>`).join('')}</div>
        <div class="bay"><div class="bays" role="tablist">${fits.map((s) => `<button role="tab" data-a="slot" data-v="${s}" aria-selected="${s === slot}">${SW.ATTACH[s].label}</button>`).join('')}</div>
        <div class="parts">${SW.optionsFor(slot, id, M).map((k) => `<button data-a="fit" data-v="${k}" aria-pressed="${mods[slot] === k}">${O[k].c ? `<s style="background:${[].concat(O[k].c)[0]}"></s>` : ''}<b>${O[k].name}</b><span>${O[k].c ? (mods[slot] === k ? '<em>Fitted</em>' : '') : deltas(id, mods, slot, k)}</span></button>`).join('')}</div></div>`;
      right = `<div class="read"><h3>Performance</h3>${readings(b).map((r, i) => meter(r, was[i][1])).join('')}<p class="key"><u class="on"></u> as issued <u class="up"></u> gained <u class="dn"></u> lost</p></div><div class="read"><h3>Group at 10 metres</h3><canvas id="grp"></canvas></div><p class="note">${W.note}</p>`;
    } else {
      mid = `<div class="scope"><canvas id="op"></canvas><svg aria-hidden="true"></svg><div class="tags"></div><div class="nm"><h2>${G[tab].label}</h2><p>${esc(M.voice.me.toUpperCase())}  ${esc(M.voice.unit.toUpperCase())}</p></div></div>
        <div class="bay"><div class="parts big">${Object.entries(G[tab].options).filter(([, o]) => SW.issued(o, M)).map(([k, o]) => `<button data-a="gear" data-v="${k}" aria-pressed="${lo[tab] === k}">${o.c ? `<s style="background:${o.c[0]}"></s>` : ''}<b>${o.name}</b>${o.note ? `<span>${o.note}</span>` : ''}</button>`).join('')}</div></div>`;
      const A = G.armor.options[lo.armor], H = G.helmet.options[lo.helmet], D = SW.DRONES[lo.drone], w = SW.buildWeapon(lo.primary, SW.modsFor(lo, lo.primary, M));
      const line = (a, b) => `<div class="kv"><span>${a}</span><b>${b}</b></div>`;
      right = tab === 'drone' && D ? `<div class="read"><h3>Airframe</h3>${line('Width', `${Math.round(D.span * 100)} cm`)}${line('Top speed indoors', `${(D.speed * 1.35).toFixed(1)} m/s`)}${line('Motors heard at', `${D.hear.toFixed(0)} m`)}${line('Camera reach', `${D.sees} m`)}${line('Takes', D.hits === 1 ? 'One hit' : `${D.hits} hits`)}${line('Light', D.lamp ? 'Yes, L' : 'No')}${line('Speaker', D.speaker ? 'Yes, V' : 'No')}${line('Breaks windows', D.glass ? 'Yes' : 'No')}</div><p class="note">B sends it up and gives you its camera. Your body stays where you leave it, so put it somewhere safe and shut the door.</p>`
        : `<div class="read"><h3>On your body</h3>${line('Plates stop', `${A.plates} damage`)}${line('Damage let through', `${Math.round(A.soak * 100)}%`)}${line('Move speed', `${Math.round(A.speed * 100)}%`)}${line('Head shots do', `${Math.round(H.head * 100)}%`)}${line('Night vision', H.nvg ? 'Yes, N' : 'No')}${line('Grenades', String(G.grenade.options[lo.grenade].count))}${line('Rounds carried', String(w.shell ? w.mag * (w.spares + 1) : w.mag * (w.spares + 1)))}</div>`;
    }
    UI.show(`<section class="page ops"><header class="bar"><h1>Loadout</h1><p>${esc(M.title.toUpperCase())}  ${M.date} ${M.time}  ${esc(M.place.toUpperCase())}</p><p class="lk"><i></i>${esc(M.voice.unit.toUpperCase())}, ${esc(M.voice.me.toUpperCase())}</p></header>
      <div class="arm"><nav class="slots" aria-label="Equipment">${rows.map(([k, l, n], i) => `<button data-a="tab" data-v="${k}" aria-pressed="${tab === k}"><i>${String(i + 1).padStart(2, '0')}</i><span><b>${l}</b><small>${n}</small></span>${i < 2 ? `<canvas data-g="${lo[k]}"></canvas>` : ''}</button>`).join('')}</nav><div class="bench">${mid}</div><aside class="stats">${right}</aside></div>
      <footer><button class="btn ghost" data-a="back">Back</button>${mission ? '<button class="btn" data-a="go">Deploy</button>' : ''}</footer></section>`, {
      back, go: () => SW.game.deploy(mission), tab: (v) => { tab = v; again(); }, gun: (v) => { lo[tab] = v; SW.store(); again(); }, slot: (v) => { slot = v; again(); }, fit: (v) => { mods[slot] = v; SW.store(); again(); const q = $(`.parts [data-v="${v}"]`); if (q) q.focus({ preventScroll: true }); }, gear: (v) => { lo[tab] = v; SW.store(); again(); },
    });
    document.querySelectorAll('.slots canvas').forEach((c) => SW.drawWeapon(c, c.dataset.g, SW.modsFor(lo, c.dataset.g, M)));
    if (gun) { const at = SW.drawWeapon($('#gun'), id, mods); if (at) callouts(at, id, mods); group($('#grp'), SW.buildWeapon(id, mods)); } else person($('#op'), lo, M);
  };

  /* Leader lines from each part to its label, and a ruler along the bottom. */
  const TOP = ['finish', 'optic', 'ammo', 'muzzle'];
  const callouts = (at, id, mods) => {
    const box = $('.scope'), cv = $('#gun'), svg = $('.scope svg'), tags = $('.tags'), W = box.clientWidth, H = box.clientHeight, ox = cv.offsetLeft, oy = cv.offsetTop, L = [];
    for (const top of [true, false]) {
      const list = Object.keys(mods).filter((s) => at.parts[s] && TOP.includes(s) === top).sort((a, b) => at.parts[a][0] - at.parts[b][0]), step = (W - 24) / Math.max(1, list.length);
      list.forEach((s, i) => {
        const o = SW.ATTACH[s].options[mods[s]], x = 12 + step * i, b = document.createElement('button'); b.dataset.a = 'slot'; b.dataset.v = s; b.className = (top ? 't' : 'u') + (s === slot ? ' on' : ''); b.style.cssText = `left:${x}px;max-width:${step - 12}px`; b.innerHTML = `<i>${SW.ATTACH[s].label}</i>${o.name}`; tags.append(b);
        const px = at.parts[s][0] + ox, py = at.parts[s][1] + oy, lx = x + 4, ly = top ? b.offsetTop + b.offsetHeight + 3 : b.offsetTop - 3, k = Math.min(Math.abs(py - ly) * 0.5, 26), my = top ? ly + k : ly - k;
        L.push(`<g class="${s === slot ? 'on' : ''}"><path d="M${lx} ${ly}V${my}L${px} ${py}"/><circle cx="${px}" cy="${py}" r="3.4"/><circle cx="${px}" cy="${py}" r="1.2" class="d"/></g>`);
      });
    }
    const x0 = cv.offsetLeft + at.at(0, 0)[0], y = H - 24, mm = at.mm, big = mm * 100 > 90 ? 50 : 100; // ruler, true to the drawing
    let r = ''; for (let q = Math.ceil((14 - x0) / mm / 10) * 10; q * mm + x0 < W - 14; q += 10) { const X = q * mm + x0, m = q % big === 0; if (!m && mm * 10 < 4 && q % 50) continue; r += `<path d="M${X} ${y}v${m ? 8 : 4}"/>`; if (m) r += `<text x="${X + 3}" y="${y + 13}">${q}</text>`; }
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = `<g class="rule"><path d="M14 ${y}H${W - 14}"/>${r}<text x="${W - 34}" y="${y - 5}">MM</text></g>${L.join('')}`;
  };
  /* Where thirty rounds land on a man-sized target at ten metres: from the shoulder, and from the hip. */
  const group = (c, w) => {
    const r = c.getBoundingClientRect(), k = Math.min(2, root.devicePixelRatio || 1); c.width = r.width * k; c.height = r.height * k; const g = c.getContext('2d'), W = r.width, H = r.height, s = H / 1.25, cx = W * 0.5, cy = H * 0.52, R = SW.rng(11); g.scale(k, k);
    g.strokeStyle = 'rgba(134,172,186,.16)'; g.lineWidth = 1; for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(cx + i * 0.2 * s, 0); g.lineTo(cx + i * 0.2 * s, H); g.moveTo(0, cy + i * 0.2 * s); g.lineTo(W, cy + i * 0.2 * s); g.stroke(); }
    g.fillStyle = 'rgba(134,172,186,.17)'; g.beginPath(); g.ellipse(cx, cy - 0.42 * s, 0.09 * s, 0.12 * s, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(cx - 0.22 * s, H); g.lineTo(cx - 0.24 * s, cy - 0.12 * s); g.quadraticCurveTo(cx - 0.22 * s, cy - 0.27 * s, cx, cy - 0.29 * s); g.quadraticCurveTo(cx + 0.22 * s, cy - 0.27 * s, cx + 0.24 * s, cy - 0.12 * s); g.lineTo(cx + 0.22 * s, H); g.fill();
    for (const [sp, col, n] of [[w.hip, 'rgba(224,161,84,.5)', w.pellets ? 27 : 24], [w.ads, '#e9e6da', w.pellets ? 18 : 24]]) { g.fillStyle = col; for (let i = 0; i < n; i++) { const d = ((R() + R() + R()) / 1.5 - 1) * sp * 10 * s, a = R() * 6.28; g.beginPath(); g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 1.7, 0, 7); g.fill(); } }
    g.font = '10px "B612 Mono", monospace'; g.fillStyle = '#e9e6da'; g.fillText('AIMED', 6, H - 18); g.fillStyle = '#e0a154'; g.fillText('HIP', 6, H - 5);
  };
  const person = (c, lo, M) => {
    const r = c.getBoundingClientRect(), k = Math.min(1.5, root.devicePixelRatio || 1); if (tab === 'drone' && lo.drone !== 'none') { SW.drawDrone(c, lo.drone); return; }
    c.width = r.width * k; c.height = r.height * k; const g = c.getContext('2d'), w = SW.WEAPONS[lo.primary], m = SW.modsFor(lo, lo.primary, M), z = c.height * 1.12, cx = c.width * 0.47, cy = c.height * 0.5, rot = -0.18;
    const s = SW.person(SW.opLook(lo.uniform, lo.helmet === 'fast', false, '', M.chapter === 'afghan'), 'aim', w.family, { len: w.barrel > 12 ? 0.6 : 0.5, optic: m.optic, supp: SW.buildWeapon(lo.primary, m).suppressed, light: m.light !== 'none', c: SW.ATTACH.finish.options[m.finish].c[0] });
    g.imageSmoothingQuality = 'high'; g.save(); g.translate(cx, cy); g.rotate(rot); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 30; g.shadowOffsetY = 16; g.drawImage(s, (-s.mw / 2) * z, (-s.mh / 2) * z, s.mw * z, s.mh * z); g.restore();
    const box = $('.scope'), W = box.clientWidth, H = box.clientHeight, svg = $('.scope svg'), P = { helmet: [0.05, 0.035], armor: [-0.1, -0.12], uniform: [0.2, -0.21], grenade: [-0.16, 0.14], tool: [-0.2, -0.02] }, p = P[tab]; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); if (!p) return;
    const X = c.offsetLeft + (cx + (Math.cos(rot) * p[0] - Math.sin(rot) * p[1]) * z) / k, Y = c.offsetTop + (cy + (Math.sin(rot) * p[0] + Math.cos(rot) * p[1]) * z) / k; svg.innerHTML = `<g class="on"><path d="M${X} ${Y}L${W * 0.72} 46H${W - 20}"/><circle cx="${X}" cy="${Y}" r="15"/><circle cx="${X}" cy="${Y}" r="1.6" class="d"/><text x="${W * 0.72 + 8}" y="38">${esc(SW.GEAR[tab].options[lo[tab]].name.toUpperCase())}</text></g>`;
  };
  addEventListener('resize', () => { const c = $('#gun'); if (c) { clearTimeout(UI.arT); UI.arT = setTimeout(() => { const t = $('.slots [aria-pressed=true]'); if (t) t.click(); }, 180); } });
})(window);
