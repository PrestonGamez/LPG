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
    g19: { slot: 'secondary', name: 'Glock 19 Gen4', mark: 'GLOCK 19 Gen4', cal: '9×19mm', family: 'pistol', shape: 'glock', barrel: 4, dmg: 33, rpm: 430, mag: 15, spares: 2, modes: ['SEMI'], recoil: 0.95, ergo: 95, len: 0.36, reload: 1.65, loud: 24, pen: 0.28, spread: 0.047,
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
        rmr: { year: 2016, name: 'Trijicon RMR Type 2', only: ['pistol'], fov: 68, range: 16, mAds: 0.8, ergo: -1 },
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
        supp9: { year: 2016, name: 'SilencerCo Omega 9K', only: ['mp5', 'pistol'], mLoud: 0.36, len: 0.1, ergo: -5, flash: 0.1, suppressed: true },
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
        x300: { name: 'SureFire X300', only: ['pistol'], light: 10, ergo: -1 },
        tlr8: { year: 2018, name: 'Streamlight TLR-8', only: ['pistol'], light: 7.5, laser: true, mHip: 0.75, ergo: -1 },
      },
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
    primary: 'mk18', secondary: 'g17',
    mods: {
      mk18: { optic: 'exps3', muzzle: 'a2', grip: 'afg', light: 'm600', ammo: 'jhp', finish: 'black' },
      g17: { optic: 'iron', muzzle: 'none', light: 'x300', ammo: 'jhp', finish: 'black' },
    },
    armor: 'plate', helmet: 'fast', grenade: 'flash', tool: 'optiwand', uniform: 'navy',
  });

  SW.fieldLoadout = () => ({
    primary: 'm4a1', secondary: 'm9',
    mods: {
      m4a1: { optic: 'exps3', muzzle: 'nt4', grip: 'vfg', light: 'peq15', ammo: 'fmj', finish: 'fde' },
      m9: { optic: 'iron', muzzle: 'none', light: 'none', ammo: 'fmj', finish: 'black' },
    },
    armor: 'plate', helmet: 'fast', grenade: 'flash', tool: 'c2', uniform: 'multicam',
  });

  /* Is this kit issued here? ctx is a mission: its chapter, and the year it takes place. */
  SW.issued = (o, ctx) => !ctx || (!(o.year && ctx.year && o.year > ctx.year) && !(o.ch && o.ch !== ctx.chapter));

  SW.optionsFor = (slot, family, ctx) => {
    const s = SW.ATTACH[slot];
    if (!s.for.includes(family)) return [];
    return Object.keys(s.options).filter((k) => {
      const o = s.options[k];
      return SW.issued(o, ctx) && !(o.only && !o.only.includes(family)) && !(o.not && o.not.includes(family));
    });
  };

  SW.modsFor = (lo, id, ctx) => {
    const fam = SW.WEAPONS[id].family, m = (lo.mods[id] = lo.mods[id] || {});
    for (const slot in SW.ATTACH) {
      const opts = SW.optionsFor(slot, fam, ctx);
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
