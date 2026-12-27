/* Headless checks on the levels and the rules: node --test tests/*.test.js */
const test = require('node:test');
const assert = require('node:assert');
for (const f of ['core', 'world', 'data-gear', 'mission-open-line', 'mission-guest-house', 'chapters', 'sim']) require('../js/' + f + '.js');
const SW = globalThis.SW;
const line = SW.MISSIONS['open-line'], house = SW.MISSIONS['guest-house'];
const make = (m, o) => new SW.Sim(m, Object.assign({ loadout: m === house ? SW.fieldLoadout() : SW.defaultLoadout(), team: 3, seed: 7, difficulty: 'standard' }, o));
const run = (s, secs, f) => { for (let i = 0; i < secs * 60 && !s.over; i++) { s.step(1 / 60, Object.assign(SW.idleInput(), { ay: -5, ax: s.player.x }, f && f(s, i))); s.events.length = 0; } };

for (const m of [line, house]) {
  test(`${m.title}: every person and objective can be reached from every entry`, () => {
    const w = new SW.World(m);
    for (const k in m.spawns) for (const e of [...m.suspects, ...m.civilians].flatMap((q) => q.at).concat(m.evidence, m.breaker, (m.traps || []).flat()))
      assert.ok(w.path(m.spawns[k].x, m.spawns[k].y, e.x, e.y, { passLocked: true }), `${k} -> ${e.x},${e.y}`);
  });
  test(`${m.title}: nobody starts in a wall or out of bounds, whoever they came with`, () => {
    for (const entry in m.spawns) for (let seed = 1; seed < 20; seed++) for (const e of make(m, { entry, seed }).ents) { const s = make(m, { entry, seed }), g = s.world.g[s.world.cell(e.x, e.y)]; assert.ok(g === 0 || g === SW.MAT.DOOR, `${entry} ${e.name} in ${g}`); }
  });
  test(`${m.title}: nothing outside the playable area can be entered or seen`, () => {
    const w = new SW.World(m), inside = (x, y) => m.area.some((r) => x >= r[0] && y >= r[1] && x <= r[0] + r[2] && y <= r[1] + r[3]);
    const s = make(m, { team: 0 }), sp = Object.values(m.spawns)[0];
    for (let a = 0; a < 6.28; a += 0.05) { const d = w.cast(sp.x, sp.y, Math.cos(a), Math.sin(a), 40, 'sight'); assert.ok(inside(sp.x + Math.cos(a) * (d - 0.01), sp.y + Math.sin(a) * (d - 0.01))); }
    for (const [mx, my] of [[0, 1], [-1, 0], [1, 0], [1, 1], [-1, 1]]) { run(s, 8, () => ({ mx, my, sprint: true })); assert.ok(inside(s.player.x, s.player.y)); }
  });
  test(`${m.title}: only kit from that year and chapter is issued`, () => {
    for (const lo of [SW.defaultLoadout(), SW.fieldLoadout()]) for (const id in SW.WEAPONS) if (SW.issued(SW.WEAPONS[id], m)) { const mods = SW.modsFor(lo, id, m); for (const k in mods) assert.ok(SW.issued(SW.ATTACH[k].options[mods[k]], m), id + k); }
    assert.ok(m !== house || !SW.issued(SW.WEAPONS.g17, m));
  });
  test(`${m.title}: every debrief decision has two outcomes`, () => {
    for (const unlawful of [0, 1, 2]) for (const st of ['dead', 'secured']) for (const saved of [0, 1]) for (const d of m.decisions({ unlawful, unlawfulNames: ['A', 'B'].slice(0, unlawful), status: { danny: st, hamid: st, zmarai: st }, saved })) assert.equal(d.options.filter((o) => o.result).length, 2);
  });
}
const clear = (m, seq, spots, min) => {
  let wins = 0; const n = 8;
  for (let seed = 1; seed <= n; seed++) {
    const s = make(m, { seed, difficulty: 'recruit', entry: Object.keys(m.spawns)[0] }); s.player.hp = 1e6; s.traps = [];
    let k = -1, t0 = 0;
    run(s, 420, (q) => {
      if (q.secure) return { finish: true };
      const busy = q.mates.some((x) => q.alive(x) && (['stack', 'enter', 'move'].includes(x.order.k) || x.cuffing));
      if (!busy && q.t - t0 > 9) { t0 = q.t; k++; const id = seq[k % seq.length], d = q.world.doors.find((x) => x.id === id); [q.player.x, q.player.y] = spots[id]; return { order: { k: 'flash', door: d } }; }
    });
    const r = s.result(); if (r.how === 'done') wins++;
    for (const e of s.ents) assert.ok(isFinite(e.x) && isFinite(e.y));
    if (process.env.V) console.log(m.id, seed, r.how, r.grade, r.score, Math.round(r.time), JSON.stringify(r.status), 'down', s.stats.mateDown);
  }
  assert.ok(wins >= min, `${wins} of ${n}`);
};
test('Open Line: a squad can clear the house on orders alone', () => clear(line, ['front', 'mother', 'bath', 'danny', 'khall', 'garage', 'locked'],
  { front: [10.5, 18], mother: [7.5, 9.1], bath: [12, 9.1], danny: [16.5, 9.1], khall: [18, 9.1], garage: [19.4, 12], locked: [23, 9.1] }, 4));
test('The Guest House: a squad can clear the compound on orders alone', () => clear(house, ['gate', 'guard', 'guest', 'shop', 'family', 'cook', 'cell', 'penin'],
  { gate: [12.6, 20.8], guard: [8.4, 17], guest: [8.5, 9.4], shop: [14, 9.4], family: [18, 9.4], cook: [18.3, 10.25], cell: [18.3, 14.75], penin: [18.3, 18.25] }, 3));
test('closed doors block sight and cracking one opens it gradually', () => {
  const w = new SW.World(line), d = w.doors.find((q) => q.id === 'danny');
  const seen = () => { let n = 0; for (let x = 16.1; x < 17; x += 0.25) n += w.los(x, 8.8, x, 7.2); return n; };
  assert.equal(seen(), 0); d.open = 0.5; const half = seen(); d.open = 1; assert.ok(half > 0 && half < seen());
});
test('every weapon and attachment combination produces sane numbers', () => {
  for (const id in SW.WEAPONS) for (const slot in SW.ATTACH) for (const k of SW.optionsFor(slot, SW.WEAPONS[id].family)) {
    const lo = SW.defaultLoadout(); SW.modsFor(lo, id)[slot] = k; const w = SW.buildWeapon(id, lo.mods[id]);
    for (const f of ['dmg', 'hip', 'ads', 'recoil', 'ergo', 'loud', 'pen', 'len', 'range']) assert.ok(w[f] > 0 && isFinite(w[f]), id + slot + k + f);
  }
});
test('drywall lets a rifle round through, brick does not', () => {
  for (const [y0, y1, want] of [[9, 7.5, true], [16.5, 18, false]]) {
    const s = make(line, { team: 0 }); s.ents = [s.player]; const t = s.add('suspect', 14.6, y1, 0, { headMul: 1, moveMul: 1, state: 'combat', react: 1, morale: 1, gunT: SW.THREAT_GUNS.glock, name: 'x' });
    s.player.x = 14.6; s.player.y = y0; s.bullet(s.player, s.weapon(), Math.atan2(y1 - y0, 0), new Set()); assert.equal(t.hp < 100, want);
  }
});
test('shooting a civilian is recorded as unlawful', () => {
  const s = make(line, { team: 0 }), c = s.ents.find((e) => e.key === 'ines'); s.damage(c, 10, 0, s.player, 'torso'); assert.equal(s.stats.unlawful.length, 1);
});
test('a man in a vest runs at you and goes off, and a head shot stops him', () => {
  for (const shot of [false, true]) {
    const s = make(house, { team: 0 }), b = s.ents.find((e) => e.gun === 'vest'); s.ents = [s.player, b]; s.traps = [];
    Object.assign(s.player, { x: 12, y: 16.5 }); Object.assign(b, { x: 12, y: 10.5, a: 1.57, state: 'combat', lastSeen: { x: 12, y: 16.5, t: 0 } });
    if (shot) s.damage(b, 60, 0, s.player, 'head', 0.5);
    run(s, 8); assert.equal(!!b.blown, !shot); assert.equal(s.player.hp < 100, !shot);
  }
});
test('a pressure plate hurts, and a cut one does not', () => {
  for (const off of [false, true]) { const s = make(house, { team: 0 }); s.ents = [s.player]; s.traps[0].off = off; s.player.x = s.traps[0].x; s.player.y = s.traps[0].y; run(s, 0.2); assert.equal(s.player.hp < 100, !off); }
});
test('people you cannot see keep making sounds you can place', () => {
  for (const m of [line, house]) {
    const s = make(m, { team: 0 }), heard = []; const ids = new Set(s.ents.map((e) => e.id));
    for (let i = 0; i < 60 * 40; i++) { s.step(1 / 60, Object.assign(SW.idleInput(), { ax: s.player.x, ay: 0 })); heard.push(...s.events.filter((e) => e.t === 'voice')); s.events.length = 0; }
    assert.ok(heard.length >= 5, String(heard.length)); for (const e of heard) assert.ok(ids.has(e.src) && isFinite(e.x) && isFinite(e.y));
  }
});
