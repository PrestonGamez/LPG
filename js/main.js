/* Boot, input and the frame loop. */
(function (root) {
  const SW = root.SW, UI = SW.ui, $ = (s) => document.querySelector(s), cv = $('#game');
  const G = (SW.game = { mode: 'boot', sim: null, rend: null, demo: null });
  const keys = {}, press = {}, mouse = { x: innerWidth / 2, y: innerHeight / 2, l: false, r: false, ads: false };
  let orders = null, slow = 1, last = 0, acc = 0, hudT = 0;

  /* ---------- menu scene: a flashlight working an empty-looking room ---------- */
  const demo = () => {
    const sim = new SW.Sim(SW.MISSIONS['open-line'], { loadout: SW.defaultLoadout(), team: 0, seed: 3, entry: 'front' }), p = sim.player;
    p.x = 10.5; p.y = 16.2; p.a = -2.2; p.lightOn = true;
    const f = sim.ents.find((e) => e.key === 'pineda'); f.state = 'idle';
    const spots = [[5.4, 11.2, 0.7], [11.8, 11.6, 2.2], [7.2, 9.2, 1.3], [-9, -9, 0], [6, 14.4, 0.4]]; let k = 0, side = 0;
    sim.scene = (t) => { p.a = -2.05 + Math.sin(t * 0.21) * 0.62 + Math.sin(t * 0.9) * 0.025; const s = Math.sin(t * 0.21) > 0 ? 1 : 0; if (s !== side) { side = s; k = (k + 1) % spots.length; } if (Math.abs(SW.angDiff(p.a, Math.atan2(f.y - p.y, f.x - p.x))) > 1.05 || f.placed === undefined) { [f.x, f.y, f.a] = spots[k]; f.placed = 1; } };
    return sim;
  };
  G.toMenu = (then) => {
    G.mode = 'menu'; G.sim = G.demoSim; $('#hud').hidden = $('#cross').hidden = true; document.body.classList.remove('playing');
    G.rend = G.demo; G.rend.resize(); SW.audio.resume(); SW.music.play('city', true); SW.audio.ear = null; (then || UI.menu)();
  };

  /* ---------- mission ---------- */
  G.deploy = (id) => {
    const m = SW.MISSIONS[id], S = SW.save; let sim, rend; G.mode = 'load'; document.body.classList.remove('playing'); $('#hud').hidden = $('#cross').hidden = true;
    UI.loading(m.title, `${m.date} ${m.time}, ${m.place}`, [
      [m.load[0], () => { sim = new SW.Sim(m, { loadout: UI.loadout(m), team: S.team, difficulty: S.difficulty, entry: S.entry, seed: G.seed || (Date.now() & 0xffffff) }); }, 700],
      [m.load[1], () => { rend = new SW.Renderer(cv, sim, {}); }, 900],
      [m.load[2], () => rend.draw(0), 1100],
    ], () => {
      G.sim = sim; G.rend = rend; G.mode = 'play'; UI.clear(); UI.hud(); $('#cross').hidden = false; document.body.classList.add('playing');
      for (const k in keys) keys[k] = false; for (const k in press) delete press[k]; mouse.l = mouse.r = mouse.ads = false; orders = null; slow = 1; acc = 0; seenTips = {};
      SW.audio.start(); SW.music.play(m.music || 'city'); SW.audio.sim = sim; SW.audio.world = sim.world; SW.audio.ear = sim.player; SW.audio.load(m);
      sim.line('radio', 'open');
      UI.hint('F uses doors and objects. V shouts. Space gives orders. Esc shows every control.', 7000);
    });
  };
  G.pause = () => { if (G.mode !== 'play') return; closeOrders(); G.mode = 'pause'; document.body.classList.remove('playing'); $('#cross').hidden = $('#hud').hidden = true; SW.audio.machines({}); SW.audio.suspend(); UI.pause(G.sim); };
  G.resume = () => { G.mode = 'play'; UI.clear(); document.body.classList.add('playing'); $('#cross').hidden = $('#hud').hidden = false; for (const k in keys) keys[k] = false; mouse.l = mouse.r = false; SW.audio.resume(); };
  const finish = () => {
    const r = G.sim.result(), m = G.sim.m; G.mode = 'report'; document.body.classList.remove('playing'); $('#hud').hidden = $('#cross').hidden = true; closeOrders(); SW.audio.machines({}); SW.music.play(m.music || 'city', true);
    if (r.how === 'done') { const old = SW.save.record[m.id]; if (!old || r.score > old.score) SW.save.record[m.id] = { grade: r.grade, score: r.score }; SW.store(); }
    UI.debrief(m, r);
  };

  /* ---------- orders ---------- */
  const closeOrders = () => { orders = null; slow = 1; UI.closeOrders(); document.body.classList.toggle('playing', G.mode === 'play'); };
  const openOrders = () => {
    if (orders) { closeOrders(); return; }
    if (!G.sim.mates.some((m) => G.sim.alive(m))) { UI.hint('You are on your own.'); return; }
    const at = G.rend.toWorld(mouse.x, mouse.y), d = G.sim.world.doorNear(at.x, at.y, 1.1);
    const items = d && !d.broken ? [['stack', 'Stack up'], ['clear', 'Open and clear'], ['kick', 'Kick and clear'], ['flash', 'Flashbang and clear']] : d ? [['stack', 'Stack up'], ['clear', 'Move in and clear'], ['flash', 'Flashbang and clear']] : [];
    items.push(['move', 'Move there'], ['follow', 'Fall in on me'], ['hold', 'Hold position'], ['search', 'Secure this area']);
    orders = { items: items.map(([k, label]) => ({ k, label })), at, d }; slow = 0.12; document.body.classList.remove('playing');
    UI.orders({ title: d ? d.name : 'team orders', items: orders.items }, mouse.x, mouse.y, giveOrder);
  };
  const giveOrder = (i) => { if (!orders || !orders.items[i]) return; press.order = { k: orders.items[i].k, x: orders.at.x, y: orders.at.y, door: orders.d }; closeOrders(); };

  /* ---------- input ---------- */
  addEventListener('keydown', (e) => {
    if (G.mode === 'pause' && (e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) { G.resume(); return; }
    if (G.mode !== 'play') return;
    if (e.ctrlKey || e.metaKey) return;
    if (/^(Space|Tab|Arrow|Quote|Slash|Enter)/.test(e.code)) e.preventDefault();
    if (e.repeat) return;
    if (orders) { const n = /^Digit(\d)$/.exec(e.code); if (n) { giveOrder(+n[1] - 1); return; } if (e.code === 'Escape' || e.code === 'Space') { closeOrders(); return; } }
    if (e.code === 'Escape' || e.code === 'KeyP') { G.pause(); return; }
    if (e.code === 'Space') { openOrders(); return; }
    keys[e.code] = true; press[e.code] = true;
  });
  addEventListener('keyup', (e) => { keys[e.code] = false; });
  addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
  addEventListener('mousedown', (e) => {
    if (G.mode !== 'play') return; SW.audio.start(); if (orders) { closeOrders(); return; }
    if (e.button === 0) { mouse.l = true; press.fire = true; } if (e.button === 1) { e.preventDefault(); openOrders(); }
    if (e.button === 2) { if (SW.save.settings.aimToggle) mouse.ads = !mouse.ads; else mouse.r = true; }
  });
  addEventListener('mouseup', (e) => { if (e.button === 0) mouse.l = false; if (e.button === 2) mouse.r = false; });
  addEventListener('contextmenu', (e) => { if (G.mode === 'play' || G.mode === 'pause') e.preventDefault(); });
  let wheelAt = 0; addEventListener('wheel', (e) => { if (G.mode !== 'play') return; const t = performance.now(); if (t - wheelAt < 90) return; wheelAt = t; press.wheel = e.deltaY < 0 ? 1 : -1; }, { passive: true });
  addEventListener('blur', G.pause); document.addEventListener('visibilitychange', () => { if (document.hidden) { G.pause(); SW.audio.suspend(); } else if (G.mode !== 'pause') SW.audio.resume(); });
  addEventListener('resize', () => { if (G.rend) G.rend.resize(); });

  const input = () => {
    const a = G.rend.toWorld(mouse.x, mouse.y), k = (c) => (keys[c] ? 1 : 0), P = press, i = {
      mx: k('KeyD') + k('ArrowRight') - k('KeyA') - k('ArrowLeft'), my: k('KeyS') + k('ArrowDown') - k('KeyW') - k('ArrowUp'), ax: a.x, ay: a.y, sprint: !!(keys.ShiftLeft || keys.ShiftRight), quiet: !!keys.KeyC, fire: mouse.l && !orders, firePressed: !!P.fire, ads: mouse.r || mouse.ads,
      reload: !!P.KeyR, use: !!keys.KeyF, usePressed: !!P.KeyF, kick: !!P.KeyX, shout: !!P.KeyV, flash: !!P.KeyG, drone: !!P.KeyB, view: G.rend.frame(), tool: !!keys.KeyQ, toolPressed: !!P.KeyQ, light: !!P.KeyL, nvg: !!P.KeyN, mode: !!P.KeyT, bandage: !!keys.KeyH, finish: !!keys.Enter, weapon: P.Digit1 ? 0 : P.Digit2 ? 1 : undefined, wheel: P.wheel || (P.Period ? 1 : P.Comma ? -1 : 0), order: P.order,
    };
    G.rend.aim = a; for (const q in P) delete P[q]; return i;
  };

  /* Short prompts the first time something matters. */
  let seenTips = {};
  const tip = (k, t) => { if (!seenTips[k]) { seenTips[k] = 1; UI.hint(t, 5000); } };
  const events = () => {
    const s = G.sim, me = s.player.id;
    for (const e of s.events) {
      G.rend.on(e); SW.audio.on(e, me);
      if (e.t === 'say') UI.say(e); else if (e.t === 'hint') UI.hint(e.text); else if (e.t === 'evidence') UI.evidence(e.v);
      if (e.t === 'hit' && e.player) tip('bleed', 'You are hit. Get out of the line of fire, then hold H to stop the bleeding.');
      if (e.t === 'bomber') tip('vest', 'He is wearing a vest. Stop him before he reaches you. The head is safest.');
      if (e.t === 'reach') tip('reach', 'He is going for a weapon.');
    }
    s.events.length = 0;
    if (!seenTips.dark && !s.player.lightOn && s.t > 12 && s.lightAt(s.player.x, s.player.y) < 0.2) tip('dark', 'L turns on your weapon light. N is night vision, if your helmet has it.');
    if (s.ents.some((e) => ['surrender', 'comply'].includes(e.state) && SW.dist(e, s.player) < 4)) tip('cuff', 'Hold F next to someone who has surrendered to restrain them.');
  };

  /* ---------- loop ---------- */
  G.frames = 0; let thump = 0, calls = 5;
  const frame = (now) => {
    requestAnimationFrame(frame);
    const cap = G.mode === 'play' ? SW.save.settings.fps : G.mode === 'menu' ? 24 : 0;
    if (!cap) { last = now; return; } // paused and report screens draw nothing
    if (now - last < 1000 / cap - 3) return;
    const dt = Math.min(0.1, (now - last) / 1000); last = now; G.frames++;
    if (G.mode === 'menu') { if (!$('.menu')) return; G.demoSim.scene(now / 1000); G.demo.draw(dt); return; }
    acc += dt * slow; let steps = 0; const s = G.sim;
    while (acc >= 1 / 60 && steps < 6) { s.step(1 / 60, input()); acc -= 1 / 60; steps++; if (s.over) break; }
    if (steps >= 6) acc = 0;
    G.rend.aim = G.rend.toWorld(mouse.x, mouse.y); events();
    const h = s.m.thump, D = s.drone && s.drone.up ? s.drone : null, fly = !!s.flying && !!s.drone; // a machine somewhere in the building
    if (h.sound !== 'gen') { thump -= dt * slow; if (thump <= 0) { thump = h.every; if (s.power) SW.audio.play(h.sound, h); } }
    SW.audio.ear = fly ? s.drone : s.player; SW.audio.away = fly;
    SW.audio.machines({ gen: h.sound === 'gen' && s.power ? { x: h.x, y: h.y, v: 0.55 } : null, drone: D ? { x: D.x, y: D.y, v: fly ? 0.1 : D.t.heli ? 0.18 : 0.5, rate: (D.t.heli ? 1.7 : D.t.span < 0.3 ? 1.35 : 1) * (0.94 + D.speed * 0.05) } : null });
    calls -= dt * slow; if (calls <= 0 && s.m.calls) { calls = 6 + Math.random() * 9; SW.audio.play(s.m.calls.sound, s.m.calls); } // and the animals
    G.rend.draw(dt * slow);
    if (document.body.classList.contains('feed') !== fly) document.body.classList.toggle('feed', fly);
    const c = $('#cross'), w = s.weapon(), p = s.player; c.style.transform = `translate(${mouse.x}px,${mouse.y}px)`;
    if (now - hudT > 90) { hudT = now; UI.update(s); const a = G.rend.aim, d = Math.hypot(a.x - p.x, a.y - p.y), r = Math.max(8, Math.tan((p.ads ? w.ads : w.hip) * (1 + p.speed * 0.32 + p.bloom * 1.5)) * d * G.rend.z / G.rend.k * 2); c.lastChild.style.width = c.lastChild.style.height = Math.min(150, r) + 'px'; c.className = (p.low ? 'no ' : '') + (p.ads && r < 14 ? 'ads' : ''); }
    if (s.over) finish();
  };

  /* ---------- boot ---------- */
  SW.loadSave(); UI.loadout();
  const fonts = () => { if (document.fonts) for (const f of ['600 20px "Saira Extra Condensed"', '400 14px Saira', '600 14px Saira', '12px "B612 Mono"']) document.fonts.load(f).catch(() => {}); };
  UI.loading('SWATMAN', 'Port Harlan Metro SWAT', [['Checking plates and batteries.', fonts, 250], ['Reading the floor plan.', () => { G.demoSim = demo(); G.demo = new SW.Renderer(cv, G.demoSim, { bare: true, front: true, zoom: 1.15, fixedCam: { x: 6.9, y: 13.4 } }); }, 250], ['Radio check.', () => { G.demoSim.scene(0); G.demo.draw(0); }, 350]], () => { G.toMenu(); requestAnimationFrame(frame); });
})(window);
