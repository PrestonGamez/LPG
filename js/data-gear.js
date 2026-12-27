/* Real weapons, attachments and equipment. Figures are close to published
   specs (barrel lengths, capacities, cyclic rates), then tuned for play. */
(function (root) {
  const SW = root.SW;

  SW.WEAPONS = {
    m4a1: { slot: 'primary', name: 'Colt M4A1', cal: '5.56×45mm', family: 'ar', barrel: 14.5, dmg: 58, rpm: 800, mag: 30, spares: 5, modes: ['SEMI', 'AUTO'], recoil: 1.0, ergo: 62, len: 0.84, reload: 2.5, loud: 32, pen: 0.62, spread: 0.034,
      note: 'The baseline. Reaches the end of any hallway and punches through interior walls, so mind what is behind your target.' },
    mk18: { slot: 'primary', name: 'Colt Mk 18 Mod 1', cal: '5.56×45mm', family: 'ar', barrel: 10.3, dmg: 52, rpm: 850, mag: 30, spares: 5, modes: ['SEMI', 'AUTO'], recoil: 1.12, ergo: 72, len: 0.7, reload: 2.4, loud: 36, pen: 0.55, spread: 0.038,
      note: 'A 10.3-inch M4 made for hallways and vehicles. Easier to swing through a doorframe, brutally loud without a suppressor.' },
    hk416: { ch: 'swat', slot: 'primary', name: 'HK416 D10RS', cal: '5.56×45mm', family: 'ar', hk: true, barrel: 10.4, dmg: 53, rpm: 850, mag: 30, spares: 5, modes: ['SEMI', 'AUTO'], recoil: 0.94, ergo: 66, len: 0.72, reload: 2.5, loud: 35, pen: 0.55, spread: 0.034,
      note: 'Piston-driven and heavier up front. The weight keeps the muzzle flat in fast strings.' },
    mp5: { ch: 'swat', slot: 'primary', name: 'HK MP5A3', cal: '9×19mm', family: 'mp5', barrel: 8.9, dmg: 36, rpm: 800, mag: 30, spares: 5, modes: ['SEMI', 'AUTO'], recoil: 0.55, ergo: 78, len: 0.6, reload: 2.8, loud: 24, pen: 0.3, spread: 0.03,
      note: 'Roller-delayed 9mm. Almost no recoil and far less likely to go through a wall into the next room. Struggles against body armor.' },
    r870: { slot: 'primary', name: 'Remington 870 Police', cal: '12 gauge', family: 'shotgun', barrel: 18, dmg: 15, pellets: 9, rpm: 75, mag: 6, spares: 3, modes: ['PUMP'], recoil: 2.6, ergo: 52, len: 0.95, reload: 0.55, shell: true, loud: 36, pen: 0.35, spread: 0.055,
      note: 'Pump-action, 00 buckshot. Ends a fight inside a room. Loads one shell at a time, and you can stop early.' },
    g17: { year: 2017, slot: 'secondary', name: 'Glock 17 Gen5', cal: '9×19mm', family: 'pistol', shape: 'glock', barrel: 4.5, dmg: 34, rpm: 420, mag: 17, spares: 2, modes: ['SEMI'], recoil: 0.9, ergo: 92, len: 0.38, reload: 1.7, loud: 24, pen: 0.28, spread: 0.045,
      note: 'What most American officers carry. Seventeen rounds and nothing to think about.' },
    m17: { year: 2017, slot: 'secondary', name: 'SIG Sauer M17', cal: '9×19mm', family: 'pistol', shape: 'sig', barrel: 4.7, dmg: 35, rpm: 400, mag: 17, spares: 2, modes: ['SEMI'], recoil: 0.95, ergo: 90, len: 0.39, reload: 1.75, loud: 24, pen: 0.28, spread: 0.042,
      note: 'The US service pistol. A slightly longer slide and a clean trigger.' },
    m1911: { year: 2012, slot: 'secondary', name: 'Colt M45A1', cal: '.45 ACP', family: 'pistol', shape: '1911', barrel: 5, dmg: 46, rpm: 340, mag: 7, spares: 3, modes: ['SEMI'], recoil: 1.3, ergo: 86, len: 0.4, reload: 1.8, loud: 25, pen: 0.25, spread: 0.04,
      note: 'The Marine Raiders’ rail-equipped 1911. Hits hard, holds seven. Count your rounds.' },
    g19g5: { ch: 'swat', year: 2020, slot: 'secondary', name: 'Glock 19 Gen5 MOS', mark: 'GLOCK 19 Gen5', cal: '9×19mm', family: 'pistol', shape: 'glock', barrel: 4, dmg: 33, rpm: 430, mag: 15, spares: 2, modes: ['SEMI'], recoil: 0.95, ergo: 96, len: 0.36, reload: 1.6, loud: 24, pen: 0.28, spread: 0.045,
      note: 'The compact. 185 mm long, 15 rounds, and the slide is cut at the factory to take a red dot. More parts fit it than any other pistol here.' },
    g19: { ch: 'afghan', slot: 'secondary', name: 'Glock 19 Gen4', mark: 'GLOCK 19 Gen4', cal: '9×19mm', family: 'pistol', shape: 'glock', barrel: 4, dmg: 33, rpm: 430, mag: 15, spares: 2, modes: ['SEMI'], recoil: 0.95, ergo: 95, len: 0.36, reload: 1.65, loud: 24, pen: 0.28, spread: 0.047,
      note: 'The compact Glock special operations units kept asking for. Quick to bring up, fifteen rounds.' },
    m9: { slot: 'secondary', name: 'Beretta M9', cal: '9×19mm', family: 'pistol', shape: 'm9', barrel: 4.9, dmg: 34, rpm: 380, mag: 15, spares: 2, modes: ['SEMI'], recoil: 0.82, ergo: 84, len: 0.41, reload: 1.8, loud: 24, pen: 0.28, spread: 0.043,
      note: 'Standard US military sidearm from 1985 until the M17. Heavy, soft shooting, and full of sand by August.' },
  };

  // Each option lists changes against the bare weapon: m* multiplies, others add.
  SW.ATTACH = {
    optic: {
      label: 'Optic', for: ['ar', 'mp5', 'shotgun', 'pistol'],
      options: {
        iron: { name: 'Iron sights', fov: 70, range: 15 },
        rmr6: { ch: 'afghan', name: 'Trijicon RMR on a milled slide', ids: ['g19'], fov: 68, range: 16, mAds: 0.8, ergo: -1 },
        rmr: { year: 2016, name: 'Trijicon RMR Type 2', ids: ['g17', 'g19g5', 'm17'], fov: 68, range: 16, mAds: 0.8, ergo: -1 },
        sro: { year: 2019, name: 'Trijicon SRO', ids: ['g17', 'g19g5', 'm17'], fov: 72, range: 16, mAds: 0.76, ergo: -2 },
        '507c': { year: 2020, name: 'Holosun HS507C-X2', ids: ['g17', 'g19g5', 'm17'], fov: 69, range: 16.4, mAds: 0.78, ergo: -1.5 },
        acro: { year: 2021, name: 'Aimpoint ACRO P-2', ids: ['g17', 'g19g5', 'm17'], fov: 67, range: 16.8, mAds: 0.74, ergo: -3 },
        t2: { name: 'Aimpoint Micro T-2', not: ['pistol'], fov: 66, range: 17, mAds: 0.8, ergo: -1 },
        exps3: { name: 'EOTech EXPS3', not: ['pistol'], fov: 72, range: 16.5, mAds: 0.78, ergo: -3 },
        acog: { name: 'Trijicon ACOG TA31', only: ['ar'], fov: 40, range: 23, mAds: 0.5, ergo: -5 },
      },
    },
    muzzle: {
      label: 'Muzzle', for: ['ar', 'mp5', 'pistol', 'shotgun'],
      options: {
        none: { name: 'Factory muzzle' },
        a2: { name: 'A2 flash hider', only: ['ar'], flash: 0.6 },
        comp: { year: 2014, name: 'SureFire WARCOMP', only: ['ar'], mRecoil: 0.8, mLoud: 1.12, flash: 0.8 },
        supp556: { year: 2013, name: 'SureFire SOCOM556-RC2', only: ['ar'], mLoud: 0.42, len: 0.13, ergo: -7, mRecoil: 0.9, flash: 0.12, suppressed: true },
        nt4: { name: 'Knight’s Armament NT4 suppressor', only: ['ar'], mLoud: 0.5, len: 0.12, ergo: -8, mRecoil: 0.92, flash: 0.18, suppressed: true },
        pcomp: { year: 2022, name: 'Radian Afterburner compensator', ids: ['g19g5'], mRecoil: 0.7, mLoud: 1.08, len: 0.02, flash: 1.1 },
        ghost: { year: 2016, name: 'Dead Air Ghost-M suppressor', not: ['ar', 'mp5', 'shotgun'], mLoud: 0.32, len: 0.15, ergo: -8, flash: 0.08, mRecoil: 0.94, suppressed: true },
        osprey: { ch: 'afghan', name: 'SilencerCo Osprey suppressor', only: ['pistol'], mLoud: 0.34, len: 0.17, ergo: -8, flash: 0.1, mRecoil: 0.95, suppressed: true },
        supp9: { year: 2016, name: 'SilencerCo Omega 9K suppressor', only: ['mp5', 'pistol'], mLoud: 0.36, len: 0.1, ergo: -5, flash: 0.1, suppressed: true },
      },
    },
    grip: {
      label: 'Foregrip', for: ['ar'],
      options: {
        none: { name: 'Bare rail' },
        vfg: { name: 'BCM Gunfighter vertical grip', mRecoil: 0.84, ergo: -1 },
        afg: { name: 'Magpul AFG-2', mRecoil: 0.92, ergo: 3 },
      },
    },
    light: {
      label: 'Light and laser', for: ['ar', 'mp5', 'shotgun', 'pistol'],
      options: {
        none: { name: 'None', ergo: 2 },
        m600: { name: 'SureFire M600 Scout', not: ['pistol'], light: 12, ergo: -1 },
        peq15: { name: 'M600 with AN/PEQ-15 laser', only: ['ar'], light: 12, laser: true, mHip: 0.7, ergo: -3 },
        x300: { name: 'SureFire X300', only: ['pistol'], notIds: ['m9'], light: 10, ergo: -1 },
        tlr7: { year: 2020, name: 'Streamlight TLR-7A', ids: ['g17', 'g19g5', 'm17'], light: 8.5, ergo: 0 },
        tlr8: { year: 2018, name: 'Streamlight TLR-8 with laser', only: ['pistol'], notIds: ['m9'], light: 7.5, laser: true, mHip: 0.75, ergo: -1 },
      },
    },
    mag: {
      label: 'Magazine', for: ['ar', 'pistol'],
      options: {
        std: { name: 'Standard magazine' },
        pmag: { year: 2012, name: 'Magpul PMAG 30', only: ['ar'], kind: 'pmag', reload: -0.1 },
        pmag40: { ch: 'swat', year: 2014, name: 'Magpul PMAG 40', only: ['ar'], kind: 'pmag', mag: 40, ergo: -4, reload: 0.15, long: 42 },
        g17m: { name: 'Glock 17 magazine, 17 rounds', ids: ['g19', 'g19g5'], mag: 17, ergo: -1, long: 13 },
        g24: { ch: 'swat', year: 2018, name: 'Glock 24-round magazine', ids: ['g17', 'g19g5'], mag: 24, ergo: -4, long: 46 },
        g33: { name: 'Glock 33-round magazine', ids: ['g17', 'g19', 'g19g5'], mag: 33, ergo: -9, reload: 0.2, long: 88 },
        sig21: { name: 'SIG 21-round magazine', ids: ['m17'], mag: 21, ergo: -3, long: 22 },
      },
    },
    trigger: {
      label: 'Trigger', for: ['pistol'], ids: ['g17', 'g19', 'g19g5'],
      options: { factory: { name: 'Factory trigger' }, flat: { ch: 'swat', year: 2018, name: 'Apex flat-faced trigger', mAds: 0.9, ergo: 1 } },
    },
    frame: {
      label: 'Frame color', for: ['pistol'], ids: ['g17', 'g19', 'g19g5'],
      options: { blk: { name: 'Black', c: '#26282a' }, fde: { name: 'Flat dark earth', c: '#75664d' }, od: { name: 'Olive drab', c: '#474c38' }, gry: { name: 'Gray', c: '#54585b' } },
    },
    ammo: {
      label: 'Ammunition', for: ['ar', 'mp5', 'pistol'],
      options: {
        fmj: { name: 'Full metal jacket', mPen: 1.25, armor: 0.62 },
        jhp: { name: 'Hollow point', mDmg: 1.18, mPen: 0.55, armor: 0.36 },
      },
    },
    finish: {
      label: 'Finish', for: ['ar', 'mp5', 'shotgun', 'pistol'],
      options: {
        black: { name: 'Matte black', c: ['#2b2d2f', '#1b1c1e', '#3b3e41'] },
        fde: { name: 'Flat dark earth', c: ['#7b6a50', '#5b4e3b', '#93805f'] },
        odg: { name: 'OD green', c: ['#4b5140', '#363b2e', '#5f6751'] },
        grey: { name: 'Sniper grey', c: ['#5a5f63', '#43474a', '#70767a'] },
      },
    },
  };

  SW.GEAR = {
    armor: {
      label: 'Body armor',
      options: {
        soft: { name: 'Level IIIA soft vest', soak: 0.42, plates: 90, speed: 1.06, note: 'Stops pistol rounds. Light and quiet.' },
        plate: { name: 'Level IV plate carrier', soak: 0.2, plates: 170, speed: 0.95, note: 'Ceramic plates that stop rifle rounds until they crack. Heavy.' },
      },
    },
    helmet: {
      label: 'Headgear',
      options: {
        fast: { name: 'Ops-Core FAST with night vision', nvg: true, head: 0.75, note: 'Night vision for when you cut the power.' },
        shield: { name: 'Ballistic helmet with face shield', head: 0.42, note: 'Better odds against a head shot. No night vision.' },
      },
    },
    grenade: {
      label: 'Grenades',
      options: {
        flash: { name: 'Def-Tec 7290 flashbang ×3', count: 3, note: 'Blinds and deafens for about five seconds.' },
        sting: { name: 'Stinger ball ×3', count: 3, sting: true, note: 'Rubber pellets. Hurts, and breaks the will to fight.' },
      },
    },
    tool: {
      label: 'Entry tool',
      options: {
        optiwand: { name: 'Optiwand mirror', count: 0, note: 'Hold Q at a closed door to see the room behind it.' },
        ram: { name: 'Battering ram', count: 0, note: 'Q takes any door off its latch in one hit.' },
        c2: { name: 'C2 breaching charge ×2', count: 2, note: 'Q to place, Q again to blow. Stuns everyone inside.' },
        wedge: { name: 'Door wedges ×4', count: 4, note: 'Q jams a door shut so nothing comes out behind you.' },
      },
    },
    drone: {
      label: 'Drone',
      options: {
        lemur: { ch: 'swat', year: 2023, name: 'BRINC LEMUR 2', note: 'Built for police entries. Light, speaker, and a glass breaker. Big and loud, but it takes two hits.' },
        loki: { ch: 'swat', year: 2021, name: 'Sky-Hero Loki Mk2', note: 'Smaller, quicker and quieter than the LEMUR. One hit ends it. No speaker.' },
        hornet: { ch: 'afghan', year: 2013, name: 'Black Hornet PD-100', note: 'A 16-gram helicopter that fits in a palm. Nearly silent and very hard to hit. No light, no speaker.' },
        none: { name: 'No drone', note: 'Travel light and listen instead.' },
      },
    },
    uniform: {
      label: 'Uniform',
      options: {
        navy: { ch: 'swat', name: 'Navy', c: ['#46566c', '#364354'], kit: '#33393f' },
        black: { ch: 'swat', name: 'Black', c: ['#424448', '#323437'], kit: '#36383b' },
        ranger: { name: 'Ranger green', c: ['#666c52', '#4f5440'], kit: '#565c45' },
        multicam: { ch: 'afghan', name: 'MultiCam', c: ['#847a5c', '#786e52'], kit: '#6d6448', camo: true },
        grey: { ch: 'swat', name: 'Wolf grey', c: ['#767c82', '#5a6066'], kit: '#44484c' },
      },
    },
  };

  SW.defaultLoadout = () => ({
    primary: 'mk18', secondary: 'g19g5',
    mods: {
      mk18: { optic: 'exps3', muzzle: 'a2', grip: 'afg', light: 'm600', ammo: 'jhp', finish: 'black' },
      g17: { optic: 'iron', muzzle: 'none', light: 'x300', ammo: 'jhp', finish: 'black' },
      g19g5: { optic: 'rmr', muzzle: 'none', light: 'tlr7', ammo: 'jhp', finish: 'black' },
    },
    armor: 'plate', helmet: 'fast', grenade: 'flash', tool: 'optiwand', drone: 'lemur', uniform: 'navy',
  });

  SW.fieldLoadout = () => ({
    primary: 'm4a1', secondary: 'm9',
    mods: {
      m4a1: { optic: 'exps3', muzzle: 'nt4', grip: 'vfg', light: 'peq15', ammo: 'fmj', finish: 'fde' },
      m9: { optic: 'iron', muzzle: 'none', light: 'none', ammo: 'fmj', finish: 'black' },
    },
    armor: 'plate', helmet: 'fast', grenade: 'flash', tool: 'c2', drone: 'hornet', uniform: 'multicam',
  });

  /* A saved loadout can name kit that has since moved to another chapter. Swap those for what is issued. */
  SW.fixLoadout = (lo, ctx) => {
    const d = ctx.chapter === 'afghan' ? SW.fieldLoadout() : SW.defaultLoadout();
    for (const k of ['primary', 'secondary']) if (!SW.WEAPONS[lo[k]] || !SW.issued(SW.WEAPONS[lo[k]], ctx)) { lo[k] = d[k]; lo.mods[d[k]] = lo.mods[d[k]] || d.mods[d[k]]; }
    for (const k in SW.GEAR) { const o = SW.GEAR[k].options[lo[k]]; if (!o || !SW.issued(o, ctx)) lo[k] = d[k]; }
    return lo;
  };

  /* Is this kit issued here? ctx is a mission: its chapter, and the year it takes place. */
  SW.issued = (o, ctx) => !ctx || (!(o.year && ctx.year && o.year > ctx.year) && !(o.ch && o.ch !== ctx.chapter));

  SW.optionsFor = (slot, id, ctx) => {
    const s = SW.ATTACH[slot], family = SW.WEAPONS[id].family;
    if (!s.for.includes(family) || (s.ids && !s.ids.includes(id))) return [];
    return Object.keys(s.options).filter((k) => {
      const o = s.options[k];
      return SW.issued(o, ctx) && !(o.only && !o.only.includes(family)) && !(o.not && o.not.includes(family)) && !(o.ids && !o.ids.includes(id)) && !(o.notIds && o.notIds.includes(id));
    });
  };

  SW.modsFor = (lo, id, ctx) => {
    const m = (lo.mods[id] = lo.mods[id] || {});
    for (const slot in SW.ATTACH) {
      const opts = SW.optionsFor(slot, id, ctx);
      if (!opts.length) delete m[slot];
      else if (!opts.includes(m[slot])) m[slot] = slot === 'light' ? opts[1] || opts[0] : opts[0];
    }
    return m;
  };

  /* Final numbers for a weapon with its attachments fitted. */
  SW.buildWeapon = (id, mods) => {
    const b = SW.WEAPONS[id];
    const w = Object.assign({ id, mods, hip: b.spread, ads: b.spread * 0.36, flash: 1, armor: 0.5, light: 0, laser: false, suppressed: false, fov: 70, range: 15 }, b);
    for (const slot in mods) {
      const o = SW.ATTACH[slot] && SW.ATTACH[slot].options[mods[slot]];
      if (!o) continue;
      w.ergo += o.ergo || 0; w.len += o.len || 0;
      w.recoil *= o.mRecoil || 1; w.loud *= o.mLoud || 1; w.pen *= o.mPen || 1; w.dmg *= o.mDmg || 1;
      if (o.mag) w.mag = o.mag; if (o.long) w.magLong = o.long - (id === 'g17' && o.ids ? 11 : 0); if (o.kind) w.magKind = o.kind; w.reload += o.reload || 0;
      w.ads *= o.mAds || 1; w.hip *= o.mHip || 1; w.flash *= o.flash || 1;
      for (const k of ['fov', 'range', 'light', 'laser', 'suppressed', 'armor']) if (o[k] !== undefined) w[k] = o[k];
    }
    return w;
  };

  // What the other side carries. Street guns for the city, insurgent small arms for Helmand.
  SW.THREAT_GUNS = {
    glockx: { name: 'Glock 19 with 33-round magazine', dmg: 32, rpm: 420, burst: [4, 8], spread: 0.09, loud: 24, pen: 0.28, mag: 33, long: false },
    draco: { name: 'Romarm Draco', dmg: 45, rpm: 440, burst: [3, 5], spread: 0.1, loud: 40, pen: 0.62, mag: 30, long: true },
    pkm: { name: 'PKM machine gun', dmg: 54, rpm: 650, burst: [7, 14], spread: 0.1, loud: 44, pen: 0.8, mag: 100, long: true },
    makarov: { name: 'Makarov PM', dmg: 30, rpm: 260, burst: [1, 3], spread: 0.07, loud: 23, pen: 0.25, mag: 8, long: false },
    vest: { name: 'suicide vest', dmg: 0, rpm: 60, burst: [1, 1], spread: 0, loud: 0, pen: 0, mag: 0, long: false },
    glock: { name: 'Glock 19', dmg: 32, rpm: 300, burst: [2, 4], spread: 0.075, loud: 24, pen: 0.28, mag: 15, long: false },
    revolver: { name: 'S&W Model 10', dmg: 38, rpm: 150, burst: [1, 2], spread: 0.07, loud: 25, pen: 0.25, mag: 6, long: false },
    mossberg: { name: 'Mossberg 500', dmg: 13, pellets: 9, rpm: 60, burst: [1, 1], spread: 0.09, loud: 36, pen: 0.35, mag: 5, long: true },
    akm: { name: 'AKM', dmg: 48, rpm: 420, burst: [3, 6], spread: 0.085, loud: 38, pen: 0.7, mag: 30, long: true },
  };
})(typeof window !== 'undefined' ? window : globalThis);
