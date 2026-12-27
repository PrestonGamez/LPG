/* Menus, armory, briefing and reports. Plain DOM, rebuilt per screen. */
(function (root) {
  const SW = root.SW, UI = (SW.ui = {}), $ = (s, r) => (r || document).querySelector(s);
  const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const show = (html, acts) => {
    const u = $('#ui'); u.innerHTML = html; u.scrollTop = 0;
    u.onclick = (e) => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; SW.audio.start(); SW.audio.play('ui'); const f = acts[b.dataset.a]; if (f) f(b.dataset.v, b); };
    u.onchange = (e) => { const f = acts['change:' + e.target.name]; if (f) f(e.target.value, e.target); };
  };
  UI.clear = () => { $('#ui').innerHTML = ''; };
  // Each chapter keeps its own loadout.
  const loadout = (m) => (m && m.chapter === 'afghan' ? SW.save.field || (SW.save.field = SW.fieldLoadout()) : SW.save.loadout || (SW.save.loadout = SW.defaultLoadout()));
  UI.loadout = loadout;

  UI.keys = [['W A S D', 'Move'], ['Shift', 'Move fast (loud)'], ['C', 'Hold to move quietly'], ['Mouse', 'Look. You only see where your gun points'], ['Left click', 'Fire'], ['Right click', 'Aim: narrower view, longer reach'], ['F', 'Use: doors, restrain, evidence, lights, breaker'], ['Wheel or , .', 'Crack a door open or shut'], ['X', 'Kick a door'], ['V', 'Shout for surrender'], ['G', 'Throw grenade at the cursor'], ['Q', 'Entry tool'], ['Space', 'Order your team (time slows)'], ['R', 'Reload'], ['1 2', 'Primary, sidearm'], ['T', 'Fire mode'], ['L', 'Weapon light'], ['N', 'Night vision'], ['H', 'Hold to stop bleeding'], ['Enter', 'Hold to end a secured scene'], ['Esc or P', 'Pause']];
  const keyList = () => `<div class="keys">${UI.keys.map(([k, t]) => `<kbd>${k}</kbd><span>${t}</span>`).join('')}</div>`;

  /* ---------- loading ---------- */
  UI.loading = (title, line, jobs, done) => {
    show(`<section class="load"><p class="mono">${esc(line)}</p><h1>${esc(title)}</h1><p id="tip" class="dim"></p><div class="bar"><i></i></div></section>`, {});
    const bar = $('.bar i'), tip = $('#tip'); let i = 0;
    const next = () => { if (i >= jobs.length) { bar.style.width = '100%'; setTimeout(done, 350); return; } tip.textContent = jobs[i][0]; bar.style.width = `${(i / jobs.length) * 100}%`; setTimeout(() => { jobs[i][1](); i++; setTimeout(next, jobs[i - 1][2] || 60); }, 40); };
    next();
  };

  /* ---------- main menu ---------- */
  UI.menu = () => {
    const rec = SW.save.record['open-line'];
    show(`<section class="menu"><div class="stamp mono"><span class="rec">Unit 1-1, Marrow</span><span>14 NOV 02:47</span></div>
      <div class="mid"><h1>SWATMAN</h1><p class="tag">Somewhere in this house, the line is still open.</p>
      <nav><button class="on" data-a="play">${rec ? 'Choose a chapter' : 'Begin'}</button><button data-a="arm">Armory</button><button data-a="set">Settings</button><button data-a="man">Field manual</button></nav></div>
      <div class="stamp mono"><span>Contains war, violence, blood and human trafficking. Headphones help.</span></div></section>`,
    { play: UI.chapters, arm: () => UI.armory(UI.menu), set: () => UI.settings(UI.menu), man: () => UI.manual(UI.menu) });
  };
  UI.manual = (back) => show(`<section class="page"><header><h1>Field manual</h1></header><div class="set"><div><h3>Controls</h3>${keyList()}</div>
    <div><h3>How to stay alive</h3><div class="brief" style="display:block"><ul><li>You can see all the way around yourself. Walls and closed doors hide the rest, and that shows as static. A ripple in it means you heard something there.</li><li>Listen before you open a door. Talking, coughing, crying, footsteps on tile or wood, a rifle bolt or a pump shotgun all come from where the person is, left or right, near or far. A wall makes them sound dull.</li><li>Crack doors before you commit. Every wedge of a room you see from outside is one you do not have to fight for inside.</li><li>Shout first when you have the drop on someone. Flashbangs, numbers and a gun pointed at them all make surrender more likely.</li><li>Some people who give up are waiting for you to look away. Keep a gun on them until they are restrained.</li><li>Rifle rounds go through interior walls, yours and theirs. Brick stops them.</li><li>Your light helps you see and helps them see you. Dark rooms hide you if it is off.</li><li>A man in a vest runs at you. Drop him early, and if you hit him anywhere but the head, get back.</li><li>Shooting anyone who is not a threat goes in the report, and the story remembers it.</li></ul></div></div></div>
    <footer><button class="btn ghost" data-a="back">Back</button></footer></section>`, { back });

  /* ---------- settings ---------- */
  UI.settings = (back) => {
    const s = SW.save.settings, opt = (k, list) => `<div class="opts">${list.map(([v, t]) => `<button class="opt" data-a="s" data-v="${k}:${v}" aria-pressed="${String(s[k]) === String(v)}">${t}</button>`).join('')}</div>`;
    show(`<section class="page"><header><h1>Settings</h1></header><div class="set">
      <div><h3>Performance</h3><div class="row"><span>Frame rate. 30 uses about half the power.</span>${opt('fps', [[30, '30 fps, cool and quiet'], [60, '60 fps, smooth']])}</div><div class="row"><span>Resolution</span>${opt('scale', [[0.6, 'Low'], [0.8, 'Medium'], [1, 'Full']])}</div></div>
      <div><h3>Picture</h3><div class="row"><span>Camera shake</span>${opt('shake', [[0, 'Off'], [0.5, 'Half'], [1, 'Full']])}</div><div class="row"><span>Blood</span>${opt('blood', [[true, 'On'], [false, 'Off']])}</div><div class="row"><span>Body camera overlay</span>${opt('overlay', [[true, 'On'], [false, 'Off']])}</div><div class="row"><span>Show sounds as ripples in the static</span>${opt('ripples', [[true, 'On'], [false, 'Off']])}</div></div>
      <div><h3>Sound and controls</h3><div class="row"><label for="vol">Effects and voices</label><input id="vol" name="vol" type="range" min="0" max="1" step="0.05" value="${s.volume}"></div><div class="row"><label for="mus">Music. Slide it to zero to play by ear.</label><input id="mus" name="mus" type="range" min="0" max="1" step="0.05" value="${s.music}"></div><div class="row"><span>Aim with right click. Toggle is easier on a trackpad.</span>${opt('aimToggle', [[false, 'Hold'], [true, 'Toggle']])}</div><div class="row"><span>Saved story, grades and loadout</span><div class="opts"><button class="opt" data-a="wipe">Erase progress</button></div></div></div>
      </div><footer><button class="btn ghost" data-a="back">Back</button></footer></section>`, {
      back, s: (v) => { const i = v.indexOf(':'), k = v.slice(0, i); s[k] = JSON.parse(v.slice(i + 1)); SW.store(); if (k === 'scale') root.dispatchEvent(new Event('resize')); UI.settings(back); },
      'change:vol': (v) => { s.volume = +v; SW.audio.volume(); SW.store(); },
      'change:mus': (v) => { s.music = +v; SW.audio.volume(); SW.store(); },
      wipe: (_, b) => { if (b.dataset.sure) { SW.resetSave(); UI.settings(back); } else { b.dataset.sure = 1; b.textContent = 'Press again to erase'; } },
    });
  };

  /* ---------- chapters ---------- */
  const art = { // three small overhead scenes in the game's own look
    swat(g, w, h) { const m = SW.game.demo; if (m) { const k = Math.max(w / 760, h / 560); g.drawImage(m.map, 250, 640, w / k, h / k, 0, 0, w, h); g.globalCompositeOperation = 'multiply'; const q = g.createRadialGradient(w * 0.55, h * 0.1, 0, w * 0.55, h * 0.1, h); q.addColorStop(0, '#9db8e0'); q.addColorStop(1, '#0b0e16'); g.fillStyle = q; g.fillRect(0, 0, w, h); } },
    afghan(g, w, h) { g.fillStyle = '#4d6a5c'; g.fillRect(0, 0, w, h); g.lineWidth = 15; g.strokeStyle = '#7fa38f'; g.shadowColor = '#0a1511'; g.shadowBlur = 26; for (const [x, y, a, b] of [[0.12, 0.08, 0.5, 0.36], [0.12, 0.44, 0.27, 0.32], [0.62, 0.08, 0.3, 0.22]]) g.strokeRect(x * w, y * h, a * w, b * h); g.shadowBlur = 0; for (let i = 0; i < 7; i++) { g.fillStyle = '#24372f'; g.beginPath(); g.arc(w * (0.2 + ((i * 37) % 60) / 100), h * (0.16 + ((i * 53) % 46) / 100), 13, 0, 7); g.fill(); } g.globalAlpha = 0.6; const q = g.createRadialGradient(w * 0.4, h * 0.3, 20, w * 0.4, h * 0.3, h * 0.7); q.addColorStop(0, 'transparent'); q.addColorStop(1, '#030806'); g.globalAlpha = 1; g.fillStyle = q; g.fillRect(0, 0, w, h); },
    narco(g, w, h) { g.fillStyle = '#5a4434'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 46) for (let y = 0; y < h; y += 46) { g.fillStyle = (x + y) % 92 ? '#6b513c' : '#4d3a2d'; g.fillRect(x + 1, y + 1, 44, 44); } for (let i = 0; i < 12; i++) { g.save(); g.translate(w * (0.24 + (i % 4) * 0.14), h * (0.14 + Math.floor(i / 4) * 0.1)); g.rotate((i % 3) * 0.05); g.shadowColor = '#000'; g.shadowBlur = 10; g.fillStyle = i % 5 ? '#c5b48e' : '#8f9ca0'; g.fillRect(0, 0, 58, 34); g.fillStyle = 'rgba(80,50,20,.4)'; g.fillRect(24, 0, 10, 34); g.restore(); } g.globalCompositeOperation = 'multiply'; const q = g.createRadialGradient(w * 0.45, h * 0.2, 0, w * 0.45, h * 0.2, h * 0.75); q.addColorStop(0, '#ffcf8e'); q.addColorStop(1, '#120a07'); g.fillStyle = q; g.fillRect(0, 0, w, h); },
  };
  UI.chapters = () => {
    const go = (c) => { const m = SW.MISSIONS[c.missions[0]], rec = m && SW.save.record[m.id]; return !m ? 'In development' : rec ? `Play ${m.title} again (best grade ${rec.grade})` : `Play mission 1: ${m.title}`; };
    show(`<section class="page"><header><h1>Choose a chapter</h1></header><div class="chapters">${SW.CHAPTERS.map((c) => `<button class="chap" data-a="go" data-v="${c.missions[0] || ''}" ${c.ready ? '' : 'disabled'}><canvas data-c="${c.id}"></canvas><h2>${c.name}</h2><p class="who">${c.who}<br>${c.when}</p><p>${c.text}</p><span class="go">${go(c)}</span></button>`).join('')}</div>
      ${Object.keys(SW.save.story).length ? `<div class="dim"><p>${Object.values(SW.save.story).map((s) => esc(s.line)).join('<br>')}</p></div>` : ''}
      <footer><button class="btn ghost" data-a="back">Back</button></footer></section>`, { back: UI.menu, go: (id) => UI.brief(id) });
    document.querySelectorAll('.chap canvas').forEach((c) => { const r = c.getBoundingClientRect(); c.width = r.width; c.height = r.height; const g = c.getContext('2d'); g.save(); art[c.dataset.c](g, r.width, r.height); g.restore(); g.globalAlpha = 0.5; g.fillStyle = g.createPattern(SW.grain(), 'repeat'); g.fillRect(0, 0, r.width, r.height); });
  };

  /* ---------- briefing ---------- */
  UI.brief = (id) => {
    const m = SW.MISSIONS[id], b = m.brief, S = SW.save; if (!m.spawns[S.entry]) S.entry = Object.keys(m.spawns)[0];
    show(`<section class="page"><header><div><p class="mono">${m.date} ${m.time}, ${m.place}</p><h1>${m.title}</h1></div></header>
      <div class="brief"><div class="col"><h3>${b.tapeTitle || '911 recording'}</h3><div class="tape">${b.transcript.map(([t, w, x]) => `<div><span>${t}</span>${w ? `<b class="${w === 'CALLER' ? 'caller' : ''}">${w}</b><p class="${w === 'CALLER' ? 'caller' : ''}">${x}</p>` : `<em>${x}</em>`}</div>`).join('')}</div>
      <div><h3>Team</h3><div class="opts">${[[0, 'Alone'], [1, 'One teammate'], [2, 'Two'], [3, 'Three']].map(([v, t]) => `<button class="opt" data-a="team" data-v="${v}" aria-pressed="${S.team === v}">${t}</button>`).join('')}</div></div>
      <div><h3>Difficulty</h3><div class="opts">${Object.entries(SW.DIFFICULTY).map(([k, d]) => `<button class="opt" data-a="diff" data-v="${k}" aria-pressed="${S.difficulty === k}">${d.name}</button>`).join('')}</div></div></div>
      <div class="col"><p>${b.summary}</p><ul>${b.intel.map((x) => `<li>${x}</li>`).join('')}</ul>
      <div><h3>Entry</h3><div class="opts">${Object.entries(m.spawns).map(([k, s]) => `<button class="opt" data-a="entry" data-v="${k}" aria-pressed="${S.entry === k}">${s.name}<small>${s.note}</small></button>`).join('')}</div></div></div></div>
      <footer><button class="btn ghost" data-a="back">Back</button><button class="btn" data-a="next">Go to the armory</button></footer></section>`, {
      back: UI.chapters, next: () => UI.armory(() => UI.brief(id), id),
      entry: (v) => { S.entry = v; SW.store(); UI.brief(id); }, team: (v) => { S.team = +v; SW.store(); UI.brief(id); }, diff: (v) => { S.difficulty = v; SW.store(); UI.brief(id); },
    });
  };

  /* ---------- armory ---------- */
  let tab = 'primary';
  UI.armory = (back, mission) => {
    const M = SW.MISSIONS[mission || 'open-line'], lo = loadout(M), isGun = tab === 'primary' || tab === 'secondary', id = isGun ? lo[tab] : null, mods = isGun ? SW.modsFor(lo, id, M) : null, W = isGun ? SW.WEAPONS[id] : null, G = SW.GEAR;
    const slots = [['primary', 'Primary', SW.WEAPONS[lo.primary].name], ['secondary', 'Sidearm', SW.WEAPONS[lo.secondary].name], ...Object.keys(G).map((k) => [k, G[k].label, G[k].options[lo[k]].name])];
    const stat = (n, v, max, t) => `<div class="stat"><div><span>${n}</span><span>${t}</span></div><i><u style="width:${SW.clamp((v / max) * 100, 3, 100)}%"></u></i></div>`;
    let mid, right;
    if (isGun) {
      const b = SW.buildWeapon(id, mods), fin = SW.ATTACH.finish.options;
      mid = `<div class="stage"><canvas id="gun"></canvas><div class="nm"><h2>${W.name}</h2><span>${W.cal}, ${W.barrel}″ barrel, ${W.mag} rounds</span></div></div>
        <div class="pick">${Object.entries(SW.WEAPONS).filter(([, w]) => w.slot === tab && SW.issued(w, M)).map(([k, w]) => `<button class="opt" data-a="gun" data-v="${k}" aria-pressed="${k === id}">${w.name}</button>`).join('')}</div>
        <div class="mods">${Object.keys(mods).filter((s) => s !== 'finish').map((s) => `<label>${SW.ATTACH[s].label}<select name="${s}">${SW.optionsFor(s, W.family, M).map((o) => `<option value="${o}" ${mods[s] === o ? 'selected' : ''}>${SW.ATTACH[s].options[o].name}</option>`).join('')}</select></label>`).join('')}
        <label>Finish<span class="sw">${Object.keys(fin).map((k) => `<button data-a="fin" data-v="${k}" title="${fin[k].name}" aria-label="${fin[k].name}" aria-pressed="${mods.finish === k}" style="background:${fin[k].c[0]}"></button>`).join('')}</span></label></div>`;
      right = stat('Stopping power', b.dmg * (b.pellets || 1), 140, b.pellets ? `${b.pellets} × ${Math.round(b.dmg)}` : Math.round(b.dmg)) + stat('Aimed accuracy', 0.03 - b.ads, 0.03, `${(b.ads * 57.3).toFixed(1)}° spread`) + stat('Recoil control', 3 - b.recoil, 3, b.recoil < 0.8 ? 'Flat' : b.recoil < 1.2 ? 'Firm' : 'Heavy') + stat('Handling', b.ergo, 100, Math.round(b.ergo)) + stat('Quiet', 48 - b.loud, 48, `heard at ${Math.round(b.loud)} m`) + stat('Goes through walls', b.pen, 0.85, b.pen > 0.5 ? 'Often' : b.pen > 0.28 ? 'Sometimes' : 'Rarely') + `<p class="note">${W.note}</p>`;
    } else {
      mid = `<div class="stage"><canvas id="op"></canvas><div class="nm"><h2>${G[tab].label}</h2></div></div><div class="opts">${Object.entries(G[tab].options).filter(([, o]) => SW.issued(o, M)).map(([k, o]) => `<button class="opt" data-a="gear" data-v="${k}" aria-pressed="${lo[tab] === k}">${o.name}${o.note ? `<small>${o.note}</small>` : ''}</button>`).join('')}</div>`;
      right = '';
    }
    show(`<section class="page"><header><h1>Armory</h1></header><div class="arm ${isGun ? '' : 'gear'}"><div class="slots">${slots.map(([k, l, n]) => `<button data-a="tab" data-v="${k}" aria-pressed="${tab === k}"><b>${l}</b><small>${n}</small></button>`).join('')}</div><div class="bench">${mid}</div>${isGun ? `<div class="stats">${right}</div>` : ''}</div>
      <footer><button class="btn ghost" data-a="back">Back</button>${mission ? '<button class="btn" data-a="go">Deploy</button>' : ''}</footer></section>`, Object.assign({
      back, tab: (v) => { tab = v; UI.armory(back, mission); }, gun: (v) => { lo[tab] = v; SW.store(); UI.armory(back, mission); }, fin: (v) => { mods.finish = v; SW.store(); UI.armory(back, mission); }, gear: (v) => { lo[tab] = v; SW.store(); UI.armory(back, mission); }, go: () => SW.game.deploy(mission),
    }, isGun ? Object.fromEntries(Object.keys(mods).map((s) => ['change:' + s, (v) => { mods[s] = v; SW.store(); UI.armory(back, mission); const q = $(`select[name=${s}]`); if (q) q.focus(); }])) : {}));
    const gc = $('#gun'); if (gc) SW.drawWeapon(gc, id, mods);
    const oc = $('#op'); if (oc) {
      const r = oc.getBoundingClientRect(); oc.width = r.width * 1.5; oc.height = r.height * 1.5; const g = oc.getContext('2d'), w = SW.WEAPONS[lo.primary], pm = SW.modsFor(lo, lo.primary, M), h = lo.helmet === 'fast';
      const s = SW.person(SW.opLook(lo.uniform, h, false, '', M.chapter === 'afghan'), 'aim', w.family, { len: w.barrel > 12 ? 0.6 : 0.5, optic: pm.optic, supp: SW.buildWeapon(lo.primary, pm).suppressed, light: pm.light !== 'none', c: SW.ATTACH.finish.options[pm.finish].c[0] }), z = oc.height * 1.05;
      g.imageSmoothingQuality = 'high'; g.translate(oc.width * 0.47, oc.height * 0.52); g.rotate(-0.18); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 34; g.shadowOffsetY = 18; g.drawImage(s, (-s.mw / 2) * z, (-s.mh / 2) * z, s.mw * z, s.mh * z);
    }
  };

  /* ---------- pause and reports ---------- */
  UI.pause = (sim) => {
    show(`<section class="pause"><div><h1>Paused</h1><div class="acts"><button class="btn" data-a="on">Resume</button><button class="btn ghost" data-a="set">Settings</button><button class="btn ghost" data-a="re">Restart mission</button><button class="btn ghost" data-a="quit">Leave mission</button></div></div>${keyList()}</section>`,
      { on: () => SW.game.resume(), set: () => UI.settings(() => UI.pause(sim)), re: () => SW.game.deploy(sim.m.id), quit: () => SW.game.toMenu() });
  };
  UI.debrief = (m, r) => {
    const word = { dead: 'Deceased', ...m.voice.status, loose: 'Not accounted for' };
    const failed = r.how !== 'done';
    show(`<section class="page"><header><div><p class="mono">${m.place}, elapsed ${Math.floor(r.time / 60)}:${String(Math.floor(r.time % 60)).padStart(2, '0')}</p><h1>${failed ? m.voice.own + ' down' : 'After-action report'}</h1></div></header>
      <div class="aar"><div><div class="grade">${r.grade}</div><p class="dim" style="margin-top:22px">${failed ? m.voice.failed : `${r.score} of 100${r.accuracy !== null ? `<br>${r.accuracy}% of your shots hit` : '<br>You never fired a shot'}`}</p></div>
      <div><h3>Scene</h3><table>${r.lines.map(([a, b, c]) => `<tr><td>${a}</td><td class="${c < 0 ? 'bad' : ''}">${b}</td></tr>`).join('')}</table></div>
      <div><h3>People</h3><table>${r.people.map((p) => `<tr><td>${esc(p.name)}, ${p.age}</td><td class="${p.wronged ? 'bad' : ''}">${p.type === 'civ' && p.status === 'secured' ? 'Safe' : word[p.status]}${p.wronged ? ', unlawful force' : ''}</td></tr>`).join('')}</table></div></div>
      <footer>${failed ? '<button class="btn ghost" data-a="menu">Main menu</button><button class="btn" data-a="re">Try again</button>' : '<button class="btn ghost" data-a="re">Run it again</button><button class="btn" data-a="next">Continue</button>'}</footer></section>`,
    { menu: () => SW.game.toMenu(), re: () => UI.armory(() => UI.brief(m.id), m.id), next: () => decide(m, r, m.decisions(r), 0) });
  };
  const decide = (m, r, list, i) => {
    if (i >= list.length) { SW.store(); SW.game.toMenu(UI.chapters); return; }
    const d = list[i];
    show(`<section class="page"><div class="choice"><h1>${d.title}</h1><p>${esc(d.text)}</p><div class="two">${d.options.map((o, k) => `<button data-a="pick" data-v="${k}">${esc(o.label)}</button>`).join('')}</div></div></section>`, {
      pick: (k) => { const o = d.options[k]; SW.save.story[m.id + '.' + d.id] = { choice: o.id, line: o.result }; SW.store(); show(`<section class="page"><div class="choice"><p>${esc(o.result)}</p><div><button class="btn" data-a="n">Continue</button></div></div></section>`, { n: () => decide(m, r, list, i + 1) }); },
    });
  };

  /* ---------- HUD ---------- */
  UI.hud = () => { const h = $('#hud'); h.innerHTML = '<div class="h-cam mono"></div><div class="h-goal"></div><div class="h-gun"></div><div class="h-body"></div><div class="h-say"></div><div class="h-use" hidden></div><div class="h-hint" style="opacity:0"></div><div class="h-ev" style="opacity:0"></div>'; h.hidden = false; UI.h = {}; for (const k of ['cam', 'goal', 'gun', 'body', 'say', 'use', 'hint', 'ev']) UI.h[k] = $('.h-' + k, h); UI.last = {}; clearTimeout(UI.hintT); };
  const put = (k, html) => { if (UI.last[k] !== html) { UI.last[k] = html; UI.h[k].innerHTML = html; } };
  const count = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  UI.update = (sim) => {
    const p = sim.player, w = sim.weapon(), S = SW.save.settings;
    put('cam', S.overlay ? `<span class="rec">${sim.voice.unit}, ${p.name}</span><br>${sim.m.date} ${sim.clock()}<br>${esc((sim.world.roomAt(p.x, p.y) || { name: 'Outside' }).name)}` : '');
    const n = (t, f) => sim.ents.filter((e) => e.type === t && f(e)).length, done = (e) => sim.controlled(e), nade = SW.GEAR.grenade.options[sim.o.loadout.grenade];
    put('goal', sim.secure ? 'Scene secure<br><b>Hold Enter to hand over</b>' : `${count(n('suspect', done), sim.voice.foe)} controlled<br>${count(n('civ', done), 'civilian')} safe<br>${sim.evidence.filter((v) => v.got).length} of ${sim.evidence.length} evidence`);
    put('gun', `<span>${w.name}${w.modes.length > 1 ? ', ' + w.modes[w.modeI].toLowerCase() : ''}</span><br><b>${p.reloadT > 0 && !w.shell ? '··' : w.ammoIn} <small>${w.shell ? w.shells + ' shells' : w.res.length + (w.res.length === 1 ? ' mag' : ' mags')}</small></b><br><span class="dim">${p.nades} ${nade.sting ? 'stinger' : 'flashbang'}${p.nades === 1 ? '' : 's'}</span>`);
    const st = p.hp <= 0 ? 'Down' : p.hp > 85 ? 'Unhurt' : p.hp > 55 ? 'Wounded' : p.hp > 25 ? 'Badly wounded' : 'Critical';
    put('body', `<span class="${p.hp < 85 ? 'hurt' : ''}">${st}</span>${p.bleed > 0 ? `<br><b class="hurt">Bleeding. ${p.bandT > 0 ? 'Applying pressure…' : p.bandages ? 'Hold H' : 'No bandages left'}</b>` : ''}<br><span class="dim">Armor ${p.armor.hp > 0 ? Math.round((p.armor.hp / SW.GEAR.armor.options[sim.o.loadout.armor].plates) * 100) + '%' : 'broken'}, ${p.bandages} bandages</span>`);
    const tg = sim.tg; UI.h.use.hidden = !tg; if (tg) put('use', `<kbd>F</kbd> ${esc(tg.label)}${tg.time ? `<i><u style="width:${p.useT > 0 ? Math.round((p.useT / tg.time) * 100) : 0}%"></u></i>` : ''}`);
  };
  UI.say = (e) => { const q = document.createElement('p'); q.className = e.kind; q.textContent = (e.who ? e.who + ': ' : '') + e.text; UI.h.say.append(q); while (UI.h.say.children.length > 3) UI.h.say.firstChild.remove(); setTimeout(() => (q.style.opacity = 0), 3600); setTimeout(() => q.remove(), 4200); };
  UI.hint = (t, ms) => { UI.h.hint.textContent = t; UI.h.hint.style.opacity = 1; clearTimeout(UI.hintT); UI.hintT = setTimeout(() => (UI.h.hint.style.opacity = 0), ms || 2200); };
  UI.evidence = (v) => { UI.h.ev.innerHTML = `<b>${esc(v.name)}</b><br>${esc(v.log)}`; UI.h.ev.style.opacity = 1; clearTimeout(UI.evT); UI.evT = setTimeout(() => (UI.h.ev.style.opacity = 0), 7000); };
  UI.orders = (list, x, y, pick) => {
    UI.closeOrders(); const d = el(`<div class="h-order"><div class="mono">${esc(list.title)}</div>${list.items.map((o, i) => `<button data-i="${i}"><kbd>${i + 1}</kbd>${o.label}</button>`).join('')}</div>`);
    $('#hud').append(d); d.style.left = Math.min(x + 14, root.innerWidth - d.offsetWidth - 10) + 'px'; d.style.top = Math.min(y - 10, root.innerHeight - d.offsetHeight - 10) + 'px';
    d.addEventListener('mousedown', (e) => { e.stopPropagation(); const b = e.target.closest('button'); if (b) pick(+b.dataset.i); }); UI.orderEl = d;
  };
  UI.closeOrders = () => { if (UI.orderEl) { UI.orderEl.remove(); UI.orderEl = null; } };
})(window);
