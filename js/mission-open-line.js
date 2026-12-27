/* CITY SWAT, chapter 1, mission 1. All measurements in metres; north is up. */
(function (root) {
  const SW = root.SW;
  const brick = 'brick';
  SW.MISSIONS = SW.MISSIONS || {};
  SW.MISSIONS['open-line'] = {
    id: 'open-line', chapter: 'swat', title: 'Open Line',
    place: '1417 Alder Court', time: '02:47', date: '14 NOV',
    w: 31, h: 24, year: 2026,
    // The house, the front walk and driveway, and the side yard. Everything else is black.
    area: [[4, 3, 23, 14.25], [8.5, 17.25, 21.75, 5], [27, 8, 3.25, 14.25]],
    thump: { x: 22.7, y: 13.2, every: 1.15, sound: 'thump' }, // the pill press
    rescue: ['ines', 'tomas', 'minh'],
    load: ['En route. Lights off two blocks out.', 'Patrol has the street closed. Neighbors are awake and watching.', 'Dispatch still has the line open. She has not spoken since 02:44.'],
    voice: {
      me: 'Marrow', unit: 'Unit 1-1', radio: 'TOC', foe: 'suspect', own: 'Officer', team: ['Okafor', 'Lindqvist', 'Bautista'], guns: ['mk18', 'mp5', 'mk18'],
      open: 'Marrow, line is still open. Entry is yours when you are ready.',
      secure: 'All subjects accounted for. Collect what you can, then hold Enter to hand over the scene.',
      warn: 'Marrow, I have shots fired and no threat called. Confirm your target.',
      wounded: 'Copy. EMS is staged and waiting for you to clear.', held: 'Suspect in custody.',
      failed: 'Marrow did not walk out of Alder Court.', status: { wounded: 'Critical, with EMS', secured: 'In custody' },
      shouts: ['Police! Show me your hands!', 'Metro SWAT! Drop it!', 'Get on the ground! Now!', 'Hands! Let me see your hands!'],
      gaveUp: ['“Okay! Okay, don’t shoot!”', '“I’m done, I’m done.”', '“Please. I got nothing.”'],
      heard: ['(a man’s voice) “You hear that?”', '(floorboards, then silence)', '(a man’s voice) “Kill the TV.”', '(something heavy is dragged)'],
    },
    walls: [
      [4, 3, 26.75, 3, brick], [4, 17, 26.75, 17, brick], [4, 3, 4, 17, brick], [26.75, 3, 26.75, 17, brick],
      [4, 8, 26.75, 8], [4, 10, 26.75, 10],
      [10, 3, 10, 8], [13.5, 3, 13.5, 8], [19.5, 3, 19.5, 8],
      [13, 10, 13, 17], [20, 10, 20, 17],
      [8, 3, 8, 4.5], // closet nib in the mother's room
    ],
    openings: [
      { x: 6.5, y: 10, len: 1.75, dir: 'h' }, { x: 13, y: 12, len: 1.75, dir: 'v' },
    ],
    windows: [
      { x: 5.25, y: 17, len: 2, dir: 'h' }, { x: 17.75, y: 17, len: 1.5, dir: 'h' },
      { x: 5.5, y: 3, len: 1.5, dir: 'h' }, { x: 15.5, y: 3, len: 1.5, dir: 'h' },
    ],
    doors: [
      { id: 'front', name: 'front door', x: 10, y: 17, len: 1, dir: 'h', locked: true, heavy: true },
      { id: 'kitchen', name: 'kitchen door', x: 15.5, y: 17, len: 1, dir: 'h', locked: true },
      { id: 'side', name: 'garage side door', x: 26.75, y: 13, len: 1, dir: 'v', locked: true },
      { id: 'back', name: 'hall end door', x: 26.75, y: 8.75, len: 1, dir: 'v', locked: false },
      { id: 'mother', name: 'bedroom door', x: 7, y: 8, len: 1, dir: 'h' },
      { id: 'bath', name: 'bathroom door', x: 11.5, y: 8, len: 1, dir: 'h' },
      { id: 'danny', name: 'bedroom door', x: 16, y: 8, len: 1, dir: 'h' },
      { id: 'locked', name: 'padlocked door', x: 22.5, y: 8, len: 1, dir: 'h', locked: true, padlock: true },
      { id: 'khall', name: 'kitchen door', x: 17.5, y: 10, len: 1, dir: 'h' },
      { id: 'garage', name: 'garage door', x: 20, y: 11.5, len: 1, dir: 'v' },
    ],
    rooms: [
      { id: 'living', name: 'Living room', x: 4.25, y: 10.25, w: 8.75, h: 6.75, floor: 'carpet' },
      { id: 'hall', name: 'Hallway', x: 4.25, y: 8.25, w: 22.5, h: 1.75, floor: 'wood' },
      { id: 'mother', name: 'Back bedroom', x: 4.25, y: 3.25, w: 5.75, h: 4.75, floor: 'carpetb' },
      { id: 'bath', name: 'Bathroom', x: 10.25, y: 3.25, w: 3.25, h: 4.75, floor: 'tile' },
      { id: 'danny', name: 'Middle bedroom', x: 13.75, y: 3.25, w: 5.75, h: 4.75, floor: 'wood' },
      { id: 'locked', name: 'Locked room', x: 19.75, y: 3.25, w: 7, h: 4.75, floor: 'concrete' },
      { id: 'kitchen', name: 'Kitchen', x: 13.25, y: 10.25, w: 6.75, h: 6.75, floor: 'lino' },
      { id: 'garage', name: 'Garage', x: 20.25, y: 10.25, w: 6.5, h: 6.75, floor: 'concrete' },
    ],
    props: [
      // living room
      { t: 'rug', x: 6.2, y: 12.4, w: 3.6, h: 2.6 },
      { t: 'sofa', x: 6.5, y: 15.25, w: 2.5, h: 1, solid: 'low', face: 'n' },
      { t: 'armchair', x: 4.75, y: 13, w: 1, h: 1, solid: 'low', face: 'e' },
      { t: 'coffee', x: 7, y: 13.5, w: 1.5, h: 0.75, solid: 'low' },
      { t: 'tv', x: 9.25, y: 10.25, w: 2, h: 0.5, solid: 'low', face: 's' },
      { t: 'shelf', x: 12.25, y: 14.5, w: 0.75, h: 2, solid: 'tall' },
      { t: 'boxes', x: 4.25, y: 16, w: 0.75, h: 0.75, solid: 'low' },
      // hall
      { t: 'runner', x: 9.5, y: 8.55, w: 9, h: 1.1 },
      { t: 'console', x: 13.75, y: 8.25, w: 1.25, h: 0.25, solid: 'low' },
      { t: 'bags', x: 4.25, y: 8.25, w: 0.75, h: 0.75, solid: 'low' },
      // mother's bedroom
      { t: 'bed', x: 4.25, y: 5, w: 2.25, h: 1.75, solid: 'low', face: 'e', c: '#8b8272' },
      { t: 'oxygen', x: 4.25, y: 7, w: 0.5, h: 0.5, solid: 'low' },
      { t: 'dresser', x: 9.5, y: 5.25, w: 0.5, h: 1.75, solid: 'low' },
      { t: 'walker', x: 6.8, y: 5.4, w: 0.6, h: 0.6 },
      // bathroom
      { t: 'tub', x: 10.25, y: 3.25, w: 1, h: 2, solid: 'low' },
      { t: 'toilet', x: 12.75, y: 4.25, w: 0.75, h: 0.75, solid: 'low', face: 'w' },
      { t: 'sink', x: 12.75, y: 5.75, w: 0.75, h: 0.75, solid: 'low' },
      // danny
      { t: 'mattress', x: 13.75, y: 3.5, w: 1.25, h: 2.25, solid: 'low', c: '#5e6470' },
      { t: 'desk', x: 18.75, y: 4, w: 0.75, h: 1.75, solid: 'low' },
      { t: 'wardrobe', x: 17.75, y: 3.25, w: 1, h: 0.5, solid: 'tall' },
      { t: 'clothes', x: 15.6, y: 5.2, w: 1.4, h: 1 },
      // locked room
      { t: 'mattress', x: 20, y: 3.5, w: 1, h: 2, solid: 'low', c: '#6e675a' },
      { t: 'mattress', x: 21.75, y: 3.5, w: 1, h: 2, solid: 'low', c: '#66604f' },
      { t: 'mattress', x: 23.5, y: 3.5, w: 1, h: 2, solid: 'low', c: '#6b6458' },
      { t: 'bucket', x: 26, y: 3.5, w: 0.5, h: 0.5, solid: 'low' },
      { t: 'boxes', x: 25.75, y: 6.75, w: 1, h: 1, solid: 'low' },
      // kitchen
      { t: 'counter', x: 13.25, y: 10.25, w: 3, h: 0.75, solid: 'low', stove: true },
      { t: 'fridge', x: 19.25, y: 10.25, w: 0.75, h: 0.75, solid: 'tall' },
      { t: 'table', x: 15.25, y: 13, w: 2, h: 1.25, solid: 'low' },
      { t: 'chair', x: 15.6, y: 12.35, w: 0.5, h: 0.5 }, { t: 'chair', x: 16.6, y: 14.45, w: 0.5, h: 0.5 },
      { t: 'counter', x: 19.25, y: 14, w: 0.75, h: 2.5, solid: 'low', sink: true },
      { t: 'trash', x: 13.25, y: 16.25, w: 0.5, h: 0.5, solid: 'low' },
      // garage
      { t: 'press', x: 22.25, y: 12.75, w: 1, h: 1, solid: 'low' },
      { t: 'workbench', x: 21, y: 16, w: 3.5, h: 0.75, solid: 'low' },
      { t: 'barrels', x: 25.5, y: 10.5, w: 1, h: 1.5, solid: 'tall' },
      { t: 'metalrack', x: 22, y: 10.25, w: 2.5, h: 0.5, solid: 'tall' },
      { t: 'boxes', x: 25.75, y: 15.5, w: 1, h: 1.25, solid: 'low' },
      // yard
      { t: 'car', x: 21, y: 18.75, w: 4.75, h: 2, solid: 'low', c: '#3b4148' },
      { t: 'path', x: 9.75, y: 17.25, w: 1.5, h: 4.75 }, { t: 'drive', x: 20, y: 17.25, w: 7, h: 4.75 },
      { t: 'bush', x: 12.5, y: 17.5, w: 1.5, h: 0.75, solid: 'low' },
      { t: 'trash', x: 28, y: 15.5, w: 0.75, h: 0.75, solid: 'low' }, { t: 'trash', x: 28, y: 16.5, w: 0.75, h: 0.75, solid: 'low' },
    ],
    // flicker: 'tv' | 'bad' | 'police'
    lights: [
      { id: 'tv', x: 10.25, y: 11, r: 7.5, c: [90, 130, 190], a: 0.85, flicker: 'tv', room: 'living', prop: 'tv' },
      { id: 'kitchen', x: 16.5, y: 13.4, r: 7, c: [255, 208, 140], a: 1.0, room: 'kitchen' },
      { id: 'garage', x: 23.4, y: 13.6, r: 7, c: [205, 225, 235], a: 1.0, flicker: 'bad', room: 'garage' },
      { id: 'lamp', x: 4.6, y: 4.6, r: 4, c: [255, 160, 80], a: 0.75, room: 'mother' },
      { id: 'bath', x: 12, y: 5.4, r: 4, c: [190, 215, 200], a: 0.7, room: 'bath' },
      { id: 'monitor', x: 18.6, y: 4.9, r: 3.6, c: [110, 90, 170], a: 0.6, room: 'danny' },
      { id: 'porch', x: 10.5, y: 17.6, r: 4.5, c: [255, 190, 110], a: 0.6, out: true },
      { id: 'police', x: 14, y: 23.6, r: 18, c: [200, 40, 40], c2: [50, 80, 220], a: 0.65, flicker: 'police', out: true, street: true },
    ],
    switches: [
      { x: 13.4, y: 11.6, light: 'kitchen', name: 'kitchen light' }, { x: 11.2, y: 7.8, light: 'bath', name: 'bathroom light' },
      { x: 20.4, y: 11.2, light: 'garage', name: 'garage light' }, { x: 4.9, y: 4.8, light: 'lamp', name: 'bedside lamp' },
      { x: 10.25, y: 10.8, light: 'tv', name: 'television' },
    ],
    breaker: { x: 26.5, y: 12.4, name: 'breaker panel' },
    spawns: {
      front: { name: 'Front door', x: 10.5, y: 20, a: -Math.PI / 2, note: 'Straight into the living room. The TV is on, so they will have trouble seeing out.' },
      side: { name: 'Garage side door', x: 28.3, y: 13.5, a: Math.PI, note: 'Puts you beside the breaker panel, and beside whoever is guarding the garage.' },
    },
    evidence: [
      { id: 'phone', x: 24, y: 7.4, t: 'phone', name: 'Prepaid phone, call still open', log: 'The 911 call is still running: 41 minutes, 12 seconds. Battery at 3%.' },
      { id: 'ledger', x: 16.2, y: 13.5, t: 'ledger', name: 'Spiral notebook', log: 'Names, dates, dollar amounts. Eleven weeks of “rent” added to each name. Nobody’s number ever goes down.' },
      { id: 'ids', x: 19, y: 4.4, t: 'ids', name: 'Rubber-banded passports', log: 'Nine passports in the desk. You are looking for three people.' },
      { id: 'pills', x: 22.8, y: 16.3, t: 'pills', name: 'Pill dies and blue tablets', log: 'Dies stamped M 30. Field test positive for fentanyl. No masks anywhere near the press.' },
    ],
    // One crew, mixed backgrounds. What marks them is the red they wear, the ink and what is in their hands.
    suspects: [
      { id: 'ray', name: 'Raymond Voss', age: 38, gun: 'mossberg', morale: 0.85, react: 0.42, look: { hair: '#4a3626', skin: '#c79a7c', top: '#30333b', style: 'puffer', hat: 'cap', back: true, hatC: '#7d1f1f', beard: '#4a3626', wear: 'chain' },
        at: [{ x: 17.6, y: 13.6, a: Math.PI }, { x: 14.6, y: 12.6, a: Math.PI }, { x: 18.4, y: 9.1, a: Math.PI }], patrol: true },
      { id: 'danny', name: 'Daniel Voss', age: 24, gun: 'glock', morale: 0.22, react: 0.75, look: { hair: '#6a4a2c', skin: '#d0a385', top: '#3c4a44', style: 'tee', ink: true },
        at: [{ x: 15.6, y: 4.6, a: 1.6 }, { x: 18.2, y: 5.4, a: 0 }], stay: true },
      { id: 'cole', name: 'Marcus Cole', age: 41, gun: 'draco', morale: 0.7, react: 0.36, armor: true, look: { hair: '#1d1a18', skin: '#7a5039', top: '#8a8c8e', style: 'vest', hat: 'bandana', hatC: '#8a2222', beard: '#1d1a18', ink: true },
        at: [{ x: 24.4, y: 12.2, a: Math.PI }, { x: 21.4, y: 14.8, a: -1.2 }, { x: 24.8, y: 9.1, a: Math.PI }], patrol: true },
      { id: 'pineda', name: 'Luis Pineda', age: 29, gun: 'glockx', morale: 0.45, react: 0.5, look: { hair: '#1f1a17', skin: '#b07e5c', top: '#6b6c70', style: 'hoodie', hat: 'cap', hatC: '#7d1f1f', wear: 'chain' },
        at: [{ x: 9.4, y: 14.4, a: -1.4 }, { x: 5.8, y: 11.4, a: 0.6 }], stay: true },
      { id: 'salas', name: 'Ruben Salas', age: 33, gun: 'revolver', morale: 0.5, react: 0.45, look: { hair: '#17130f', skin: '#a87452', top: '#d5d2c8', style: 'tank', hat: 'bandana', hatC: '#8a2222', ink: true },
        at: [{ x: 12, y: 7, a: 1.6 }, { x: 9, y: 3.9, a: 2.6 }, { x: 26, y: 5.6, a: 2.4 }], hide: true },
    ],
    civilians: [
      { id: 'lorraine', name: 'Lorraine Voss', age: 71, pitch: 172, look: { hair: '#c9c6c0', skin: '#dcb8a2', top: '#8a7f96', style: 'gown' }, at: [{ x: 7.2, y: 6.6, a: 0 }], frail: true },
      { id: 'ines', name: 'Inés Robledo', age: 34, pitch: 208, look: { hair: '#1c1512', skin: '#b98562', top: '#7b5b4a', style: 'tee' }, at: [{ x: 24.6, y: 6.6, a: 1.6 }, { x: 23, y: 6.2, a: 1.4 }], holds: 'phone' },
      { id: 'tomas', name: 'Tomás Robledo', age: 36, look: { hair: '#17120f', skin: '#a87452', top: '#4d5a4a', style: 'tee' }, at: [{ x: 21.4, y: 6.6, a: 1.2 }] },
      { id: 'minh', name: 'Minh Tran', age: 45, look: { hair: '#141210', skin: '#c79f7a', top: '#c4c2ba', style: 'tee' }, at: [{ x: 22.8, y: 14.6, a: -1.6 }, { x: 22, y: 7, a: 0 }], bolts: true },
    ],
    brief: {
      summary: 'A 911 call from a prepaid phone has been open for 41 minutes. A woman spoke for eleven seconds, then stopped. Dispatch can still hear the room.',
      transcript: [
        ['02:06:14', 'DISPATCH', '911, what is the address of your emergency?'],
        ['02:06:19', 'CALLER', '(whispering) They lock it from the outside.'],
        ['02:06:24', 'DISPATCH', 'Ma’am, who locks it? Are you hurt?'],
        ['02:06:27', 'CALLER', 'He is coming back. I am putting you under the bed.'],
        ['02:06:31', '', '(footsteps, a padlock, a man’s voice, unintelligible)'],
        ['02:19:50', '', '(two people crying, one is told to be quiet)'],
        ['02:44:02', '', '(line still open)'],
      ],
      intel: [
        'Renter on file: Raymond Voss, 38. Prior for aggravated assault. His mother, Lorraine, lives at the address and is on oxygen.',
        'A neighbor reports men coming and going at night, and a “machine that thumps” in the garage.',
        'Expect at least four adults who will fight, and an unknown number who cannot leave.',
        'You are authorized to use deadly force only against an imminent threat. Give them the chance to put it down.',
      ],
    },
  };

  /* After the mission: choices that depend on what happened, saved for later missions. */
  SW.MISSIONS['open-line'].decisions = (r) => {
    const out = [];
    if (r.unlawful > 0) out.push({
      id: 'report', title: 'Use of force report',
      text: r.unlawful === 1
        ? `Your body camera shows ${r.unlawfulNames[0]} was not an imminent threat when the shot was fired. The lieutenant has not watched the footage yet. The form has one box.`
        : `Your body camera shows ${r.unlawfulNames.length} people who were not an imminent threat when they were shot. The lieutenant has not watched the footage yet. The form has one box.`,
      options: [
        { id: 'truth', label: 'Write what happened', result: 'You are placed on review. The family is told the truth in a small room with a box of tissues on the table. Two people on your team stop talking to you.' },
        { id: 'lie', label: 'Write “furtive movement toward waistband”', result: 'It is signed by morning. The footage is archived, not deleted. Your team knows, and now they have something on you.' },
      ],
    });
    if (r.status.danny === 'dead') out.push({
      id: 'lorraine', title: 'Lorraine Voss',
      text: 'She is sitting on the ambulance step with the oxygen tank between her feet. She asks which of her boys is dead. Then she asks if Danny was scared.',
      options: [
        { id: 'truth', label: '“Yes, ma’am. He was.”', result: 'She nods for a long time. Later she tells detectives about the men who came for the rent, and gives them a license plate she had written on a pill box.' },
        { id: 'kind', label: '“It was quick. He didn’t know.”', result: 'She thanks you. She asks for nothing else, and she never mentions that she kept a license plate number, in case anyone ever asked.' },
      ],
    });
    else out.push({
      id: 'danny', title: 'Daniel Voss will talk',
      text: 'He is shaking, and he wants a deal before his lawyer wakes up. He says Alder Court is one house of four, and that the passports belong to people who were moved. In return he walks in eighteen months. He carried the key to that padlock.',
      options: [
        { id: 'deal', label: 'Take the deal', result: 'He names a man called the Supplier and draws you a map. Inés Robledo watches him leave the station through the front door, on his way to a hotel you are paying for.' },
        { id: 'charge', label: 'Charge him with everything', result: 'He stops talking. He will be sixty-one when he gets out. When you reach the second address nine days later, it has been bleached and the carpet is gone.' },
      ],
    });
    if (r.saved > 0) out.push({
      id: 'visa', title: 'The people in the locked room',
      text: 'They have no papers. If you certify that they are victims helping an investigation, they can apply to stay, and the defense will tell a jury you bought their testimony. If you do not, immigration has them on Monday.',
      options: [
        { id: 'sign', label: 'Sign the certification', result: 'The wait for a decision is measured in years. They stay in Port Harlan while it runs. Tomás finds work. Inés still sleeps with a chair against the door.' },
        { id: 'refuse', label: 'Leave it unsigned', result: 'The case is cleaner. On Tuesday the detention center confirms three names on a transport list. Your best witness is on a plane.' },
      ],
    });
    return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
