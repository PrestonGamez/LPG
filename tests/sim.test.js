/* Headless checks on the level and the rules: node --test tests/ */
const test = require('node:test');
const assert = require('node:assert');
for (const f of ['core', 'world', 'data-gear', 'mission-open-line', 'sim']) require('../js/' + f + '.js');
const SW = globalThis.SW;
const m = SW.MISSIONS['open-line'];
const make = (o) => new SW.Sim(m, Object.assign({ loadout: SW.defaultLoadout(), team: 3, seed: 7, entry: 'front', difficulty: 'standard' }, o));
const run = (s, secs, f) => { for (let i = 0; i < secs * 60 && !s.over; i++) { s.step(1 / 60, Object.assign(SW.idleInput(), { ay: -5, ax: s.player.x }, f && f(s, i))); s.events.length = 0; } };

test('every person and objective can be reached from both entries', () => {
  const w = new SW.World(m);
  for (const k in m.spawns) for (const e of [...m.suspects, ...m.civilians].flatMap((q) => q.at).concat(m.evidence, m.breaker))
    assert.ok(w.path(m.spawns[k].x, m.spawns[k].y, e.x, e.y, { passLocked: true }), `${k} -> ${e.x},${e.y}`);
});
test('closed doors block sight and cracking one opens it gradually', () => {
  const w = new SW.World(m), d = w.doors.find((q) => q.id === 'danny');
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
    const s = make({ team: 0 }); s.ents = [s.player]; const t = s.add('suspect', 14.6, y1, 0, { headMul: 1, moveMul: 1, state: 'combat', react: 1, morale: 1, gunT: SW.THREAT_GUNS.glock, name: 'x' });
    s.player.x = 14.6; s.player.y = y0; s.bullet(s.player, s.weapon(), Math.atan2(y1 - y0, 0), new Set()); assert.equal(t.hp < 100, want);
  }
});
test('shooting a civilian is recorded as unlawful', () => {
  const s = make({ team: 0 }), c = s.ents.find((e) => e.key === 'ines'); s.damage(c, 10, 0, s.player, 'torso'); assert.equal(s.stats.unlawful.length, 1);
});
test('a squad can clear the house on orders alone', () => {
  let wins = 0;
  for (let seed = 1; seed <= 8; seed++) {
    const s = make({ seed, difficulty: 'recruit' }); s.player.hp = 1e6;
    const seq = ['front', 'mother', 'bath', 'danny', 'khall', 'garage', 'locked'];
    let k = -1, t0 = 0;
    run(s, 420, (q) => {
      if (q.secure) return { finish: true };
      const busy = q.mates.some((x) => q.alive(x) && (['stack', 'enter', 'move'].includes(x.order.k) || x.cuffing));
      if (!busy && q.t - t0 > 9) { t0 = q.t; k++; const d = q.world.doors.find((x) => x.id === seq[k % seq.length]);
        const inside = { front: [10.5, 18], garage: [19.4, 12] }[d.id] || [d.cx, 9.1]; q.player.x = inside[0]; q.player.y = inside[1]; return { order: { k: 'flash', door: d } }; }
    });
    const r = s.result(); if (r.how === 'done') wins++;
    for (const e of s.ents) assert.ok(isFinite(e.x) && isFinite(e.y));
    if (process.env.V) console.log(seed, r.how, r.grade, r.score, Math.round(r.time), JSON.stringify(r.status), 'down', s.stats.mateDown);
  }
  assert.ok(wins >= 4, wins + ' of 8');
});
test('every debrief decision has two outcomes', () => {
  for (const unlawful of [0, 1, 2]) for (const danny of ['dead', 'secured']) for (const d of m.decisions({ unlawful, unlawfulNames: ['A', 'B'].slice(0, unlawful), status: { danny }, workersSaved: 2 })) assert.equal(d.options.filter((o) => o.result).length, 2);
});
