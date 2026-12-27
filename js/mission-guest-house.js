/* NIGHT RAID, chapter 2, mission 1. A mud-walled family compound in Helmand. Metres; north is up. */
(function (root) {
  const SW = root.SW, PI = Math.PI;
  SW.MISSIONS['guest-house'] = {
    id: 'guest-house', chapter: 'afghan', title: 'The Guest House',
    place: 'Kala Shin, Helmand Province', time: '01:32', date: '19 AUG 2011',
    w: 31, h: 24, year: 2011, ground: 'desert', wall: 'mud', sky: [50, 56, 72], music: 'desert',
    area: [[3, 3, 24, 17], [9, 20, 21, 3.25], [27, 15.5, 3, 7.75]],
    thump: { x: 9.4, y: 10, every: 0.3, sound: 'gen' }, calls: { x: 23, y: 18, sound: 'goat' },
    rescue: ['farid'],
    load: ['Eleven minutes on foot from the landing zone. No lights.', 'Two dogs barking to the north. Then none.', 'Overwatch counts ten warm bodies. One of them has not moved since sundown.'],
    voice: {
      me: 'Reyes', unit: 'Viper 21', radio: 'Overwatch', foe: 'fighter', own: 'Soldier', team: ['Halvorsen', 'Quill', 'Karimi'], guns: ['mk18', 'm4a1', 'm4a1'], muzzle: 'nt4',
      open: 'Viper Two-One, you are clear to enter. Ten inside. We cannot tell you which ones.',
      secure: 'Compound is yours, Two-One. Collect what you can, then hold Enter to call the birds.',
      warn: 'Two-One, that one did not look armed from up here. Say again your target.',
      wounded: 'Copy. Medic has him after you clear.', held: 'Detained. He is flex-cuffed.',
      bomber: '(a young man’s voice, praying, getting closer)', arrestLine: 'Fighters detained',
      failed: 'Reyes went home eleven days early.', status: { wounded: 'Critical, evacuated', secured: 'Detained' },
      shouts: ['Wadrega! Lasuna porta! (Stop! Hands up!)', 'Lasuna! Lasuna porta! (Hands! Hands up!)', 'Wadrega! (Stop!)', 'US Forces! Wadrega!'],
      gaveUp: ['(his rifle hits the dirt)', '(in Pashto) “Do not shoot. Do not shoot.”', '(in Pashto) “God is my witness, I will not move.”'],
      heard: ['(two men, low, in Pashto)', '(a bolt is drawn back, slowly)', '(sandals on packed earth)', '(in Pashto) “Did you hear the dog stop?”'],
    },
    walls: [
      [3, 3, 26.75, 3, 1], [3, 19.75, 26.75, 19.75, 1], [3, 3, 3, 19.75, 1], [26.75, 3, 26.75, 19.75, 1],
      [3, 8.5, 26.75, 8.5, 1], [11, 3, 11, 8.5, 1], [17, 3, 17, 8.5, 1],
      [19, 8.5, 19, 19.75, 1], [19, 13, 26.75, 13, 1], [19, 16.5, 26.75, 16.5, 1],
      [3, 14.5, 7.5, 14.5, 1], [7.5, 14.5, 7.5, 19.75, 1],
    ],
    openings: [], windows: [{ x: 5, y: 8.5, len: 0.75, dir: 'h' }, { x: 19, y: 11.75, len: 0.75, dir: 'v' }],
    doors: [
      { id: 'gate', name: 'compound gate', x: 12, y: 19.75, len: 1.25, dir: 'h', locked: true, heavy: true },
      { id: 'pen', name: 'goat pen door', x: 26.75, y: 17.5, len: 1, dir: 'v', locked: true },
      { id: 'guest', name: 'guest room door', x: 8, y: 8.5, len: 1, dir: 'h' },
      { id: 'shop', name: 'workshop door', x: 13.5, y: 8.5, len: 1, dir: 'h', locked: true },
      { id: 'inner', name: 'inner door', x: 11, y: 5.5, len: 1, dir: 'v' },
      { id: 'family', name: 'family room door', x: 17.5, y: 8.5, len: 1, dir: 'h' },
      { id: 'cook', name: 'kitchen door', x: 19, y: 9.75, len: 1, dir: 'v' },
      { id: 'cookin', name: 'inner door', x: 22.5, y: 8.5, len: 1, dir: 'h' },
      { id: 'cell', name: 'padlocked door', x: 19, y: 14.25, len: 1, dir: 'v', locked: true, padlock: true },
      { id: 'penin', name: 'pen door', x: 19, y: 17.75, len: 1, dir: 'v' },
      { id: 'guard', name: 'gatehouse door', x: 7.5, y: 16.5, len: 1, dir: 'v' },
    ],
    rooms: [
      { id: 'guest', name: 'Guest room', x: 3.25, y: 3.25, w: 7.75, h: 5.25, floor: 'packed' },
      { id: 'shop', name: 'Workshop', x: 11.25, y: 3.25, w: 5.75, h: 5.25, floor: 'packed' },
      { id: 'family', name: 'Family room', x: 17.25, y: 3.25, w: 9.5, h: 5.25, floor: 'packed' },
      { id: 'cook', name: 'Kitchen', x: 19.25, y: 8.75, w: 7.5, h: 4.25, floor: 'packed' },
      { id: 'cell', name: 'Store room', x: 19.25, y: 13.25, w: 7.5, h: 3.25, floor: 'packed' },
      { id: 'pen', name: 'Goat pen', x: 19.25, y: 16.75, w: 7.5, h: 3, floor: 'straw' },
      { id: 'guard', name: 'Gatehouse', x: 3.25, y: 14.75, w: 4.25, h: 5, floor: 'packed' },
      { id: 'yard', name: 'Courtyard', x: 3.25, y: 8.75, w: 15.75, h: 11, floor: 'dirt', open: true },
    ],
    props: [
      // guest room
      { t: 'rugred', x: 4.75, y: 4.6, w: 5, h: 2.8 },
      { t: 'toshak', x: 3.25, y: 3.25, w: 4.5, h: 0.75, solid: 'low' }, { t: 'toshak', x: 3.25, y: 4.25, w: 0.75, h: 3, solid: 'low', c: '#5b3a5a' },
      { t: 'pots', x: 6.6, y: 5.6, w: 1, h: 0.75 }, { t: 'chest', x: 9.75, y: 3.25, w: 1.25, h: 0.75, solid: 'low' },
      // workshop
      { t: 'bombbench', x: 12, y: 3.25, w: 3, h: 0.75, solid: 'low' }, { t: 'jugs', x: 15.75, y: 3.25, w: 1.25, h: 1.5, solid: 'low' },
      { t: 'sacks', x: 15.5, y: 6.75, w: 1.5, h: 1.5, solid: 'low' }, { t: 'mattress', x: 11.25, y: 7, w: 1.75, h: 1, solid: 'low', c: '#5f5a48' },
      // family room
      { t: 'rugred', x: 20, y: 4.4, w: 4, h: 2.6, c: '#5a2a3a' }, { t: 'toshak', x: 18.5, y: 3.25, w: 3.5, h: 0.75, solid: 'low', c: '#4a5f58' },
      { t: 'toshak', x: 26, y: 4, w: 0.75, h: 3, solid: 'low' }, { t: 'chest', x: 23.25, y: 3.25, w: 1.5, h: 0.75, solid: 'low' },
      // kitchen
      { t: 'tandoor', x: 25.25, y: 8.9, w: 1.25, h: 1.25, solid: 'low' }, { t: 'pots', x: 23.5, y: 12.25, w: 1.75, h: 0.75, solid: 'low' },
      { t: 'sacks', x: 20.75, y: 12, w: 1.5, h: 1, solid: 'low' }, { t: 'firewood', x: 25.75, y: 11, w: 1, h: 1.5, solid: 'low' },
      // store room
      { t: 'sacks', x: 24.75, y: 13.25, w: 2, h: 1.25, solid: 'low' }, { t: 'bucket', x: 26.25, y: 16, w: 0.5, h: 0.5 }, { t: 'jugs', x: 21, y: 13.25, w: 1.5, h: 0.75, solid: 'low' },
      { t: 'mattress', x: 24, y: 15.5, w: 1.75, h: 1, c: '#57503f' },
      // pen
      { t: 'trough', x: 21, y: 19, w: 2.25, h: 0.75, solid: 'low' }, { t: 'goat', x: 23.2, y: 17.1, w: 1, h: 0.75, r: 0.4, c: '#54412f' }, { t: 'goat', x: 24.6, y: 18.7, w: 1, h: 0.75, r: 2.6, c: '#2c2622' }, { t: 'goat', x: 21.6, y: 17.6, w: 1, h: 0.75, r: -1.1, c: '#8d7d66' },
      // gatehouse
      { t: 'charpoy', x: 3.25, y: 17.5, w: 1, h: 2, solid: 'low' }, { t: 'rugred', x: 4.6, y: 15.4, w: 2, h: 1.5 }, { t: 'sacks', x: 6.25, y: 19, w: 1.25, h: 0.75, solid: 'low' },
      // courtyard
      { t: 'well', x: 13.5, y: 12.25, w: 1.5, h: 1.5, solid: 'low' }, { t: 'generator', x: 8.9, y: 9.6, w: 1.25, h: 0.75, solid: 'low' },
      { t: 'charpoy', x: 4, y: 11.5, w: 2, h: 1, solid: 'low' }, { t: 'motorbike', x: 9.2, y: 17.75, w: 2, h: 0.75, solid: 'low' }, { t: 'firewood', x: 17.75, y: 11.75, w: 1, h: 1.75, solid: 'low' },
      { t: 'jugs', x: 16, y: 18.75, w: 1.5, h: 0.75, solid: 'low' }, { t: 'sacks', x: 10.5, y: 14.5, w: 1.5, h: 0.75, solid: 'low' },
    ],
    lights: [
      { id: 'lantern', x: 7.1, y: 5.2, r: 6, c: [255, 168, 84], a: 0.9, flicker: 'fire', own: true },
      { id: 'bulb', x: 14, y: 5.4, r: 6, c: [255, 214, 150], a: 1, flicker: 'bad' },
      { id: 'fire', x: 25.9, y: 9.6, r: 6, c: [255, 120, 46], a: 0.85, flicker: 'fire', own: true },
      { id: 'gatebulb', x: 6.4, y: 15.3, r: 4.5, c: [255, 196, 120], a: 0.75 },
    ],
    switches: [{ x: 7.1, y: 5.2, light: 'lantern', name: 'lantern' }],
    breaker: { x: 9.5, y: 10, name: 'generator', generator: true, cut: 'Shut off the generator', reach: 1.3 },
    // One spot is picked from each group, so the plates move between runs.
    traps: [
      [{ x: 14.1, y: 9.4, a: 0.2 }, { x: 13.9, y: 7.6, a: 1.4 }],
      [{ x: 12.6, y: 17.9, a: 0 }, { x: 18.2, y: 14.8, a: 1.5 }, { x: 8.6, y: 13.2, a: 0.8 }],
    ],
    spawns: {
      gate: { name: 'Main gate', x: 12.6, y: 21.4, a: -PI / 2, note: 'Into the open courtyard with every door facing you. Watch the ground.' },
      pen: { name: 'Goat pen', x: 28.3, y: 18, a: PI, note: 'Quiet, narrow, and it smells. Puts you next to the store room.' },
    },
    evidence: [
      { id: 'parts', x: 13.4, y: 3.9, t: 'vestparts', name: 'Vest components', log: 'Canvas, ball bearings, cast explosive. Enough cut fabric for four vests. You have seen one.' },
      { id: 'letters', x: 9.9, y: 4.2, t: 'letters', name: 'Night letters', log: '“You have fed the Americans. You will now feed us.” Stamped, dated, and addressed to the man who owns this house.' },
      { id: 'receipt', x: 4.6, y: 17.1, t: 'ledger', name: 'Payment book', log: 'A line for Hamid, age 19. Beside it: “Mother paid in full.”' },
      { id: 'radio', x: 7.6, y: 7.4, t: 'radio', name: 'ICOM radio', log: 'Still warm. The last channel used is one your own partner force was issued.' },
    ],
    // Taliban fighters in local dress. So is the family. The difference is what they are carrying.
    suspects: [
      { id: 'nasrullah', name: 'Haji Nasrullah', age: 47, gun: 'makarov', morale: 0.55, react: 0.5, look: { hair: '#2a241f', skin: '#a9795a', top: '#4b5046', style: 'kameez', coat: '#2a2b2e', hat: 'turban', hatC: '#1b1c1f', beard: '#4b4640' },
        at: [{ x: 14.2, y: 5, a: 1.6 }, { x: 9.4, y: 6.6, a: 1.4 }], stay: true },
      { id: 'hamid', name: 'Hamid', age: 19, pitch: 138, gun: 'vest', morale: 0.5, react: 0.8, look: { hair: '#1c1613', skin: '#b5835f', top: '#b9b09a', style: 'kameez', wear: 'bomb' },
        at: [{ x: 12.2, y: 5.9, a: 0.4 }, { x: 4.6, y: 7.6, a: 0 }, { x: 5.2, y: 18.6, a: -1 }], stay: true },
      { id: 'gulagha', name: 'Gul Agha', age: 33, gun: 'pkm', morale: 0.85, react: 0.55, look: { hair: '#201a16', skin: '#9c6d4e', top: '#5c5646', style: 'kameez', wear: 'rig', hat: 'turban', hatC: '#3a3b34', beard: '#201a16' },
        at: [{ x: 8.5, y: 7.4, a: 1.57 }, { x: 5, y: 10.2, a: 0.7 }, { x: 16.6, y: 10, a: 2.4 }], stay: true },
      { id: 'sherkhan', name: 'Sher Khan', age: 28, gun: 'akm', morale: 0.7, react: 0.42, look: { hair: '#1c1713', skin: '#a9795a', top: '#6a6250', style: 'kameez', wear: 'rig', hat: 'pakol', hatC: '#77684f', scarf: '#c9c2b0', beard: '#1c1713' },
        at: [{ x: 11, y: 12, a: 1.6 }, { x: 16.4, y: 16.4, a: 3 }, { x: 9, y: 11.4, a: 0.4 }], patrol: true },
      { id: 'baryalai', name: 'Baryalai', age: 36, gun: 'akm', morale: 0.62, react: 0.45, look: { hair: '#2c241d', skin: '#94694b', top: '#3f4a45', style: 'kameez', wear: 'rig', hat: 'turban', hatC: '#5b5140', beard: '#2c241d' },
        at: [{ x: 5.4, y: 16.2, a: 0 }, { x: 6.4, y: 18, a: -0.4 }], stay: true },
      { id: 'anwar', name: 'Anwar', age: 25, gun: 'akm', morale: 0.42, react: 0.6, look: { hair: '#17120f', skin: '#b5835f', top: '#7a7462', style: 'kameez', scarf: '#8f2f2a', coat: '#3a3a32' },
        at: [{ x: 21.4, y: 10.6, a: PI }, { x: 20.4, y: 18.4, a: 0 }, { x: 24.4, y: 11, a: PI }], hide: true },
    ],
    civilians: [
      { id: 'wali', name: 'Abdul Wali', age: 68, look: { hair: '#cfcac0', skin: '#a9795a', top: '#c9c2b0', style: 'kameez', hat: 'turban', hatC: '#d6d0c0', beard: '#dcd8cf', coat: '#57503f' }, at: [{ x: 20.4, y: 5.6, a: 1.4 }], frail: true },
      { id: 'gul', name: 'Bibi Gul', age: 63, pitch: 178, look: { hair: '#6a6460', skin: '#b5835f', top: '#4a5f6a', style: 'kameez', hat: 'chador', hatC: '#5f7d8c' }, at: [{ x: 24.6, y: 5.8, a: 2.6 }], frail: true },
      { id: 'zmarai', name: 'Zmarai', age: 31, look: { hair: '#1c1713', skin: '#a9795a', top: '#6f7a68', style: 'kameez', coat: '#4a4438', beard: '#1c1713' }, at: [{ x: 22.4, y: 6.2, a: 1.6 }, { x: 22.6, y: 18.3, a: PI }], holds: 'phone', bolts: true },
      { id: 'farid', name: 'Farid Samimi', age: 27, look: { hair: '#17120f', skin: '#b5835f', top: '#6d6a62', style: 'tee', legs: '#54503f' }, at: [{ x: 24.4, y: 15.2, a: PI }] },
    ],
    brief: {
      tapeTitle: 'Intercept and tip line',
      summary: 'Nine days ago your interpreter, Farid Samimi, got into a taxi to visit his mother. A caller says he is alive in a family compound in Kala Shin, with the man who builds vests for the district.',
      transcript: [
        ['16:20:08', 'CALLER', '(in Pashto) They have guests they did not invite.'],
        ['16:20:15', 'OPERATOR', 'How many guests?'],
        ['16:20:19', 'CALLER', 'Six. Haji Nasrullah sleeps there. One of them only prays. He does not eat.'],
        ['16:20:31', 'OPERATOR', 'And the interpreter?'],
        ['16:20:34', 'CALLER', 'I hear someone in the store room. At night he speaks English, so they will think he is praying.'],
        ['16:20:52', '', '(call ends, number out of service)'],
      ],
      intel: [
        'Target: Haji Nasrullah, 47. Builds vests and pressure plates. Wanted alive.',
        'Expect AK rifles, a PKM belt-fed machine gun, and at least one man wearing a vest. If he runs at you, he is not surrendering. A head shot keeps his thumb on the switch.',
        'Pressure plates are likely in the courtyard and near the workshop. Look for disturbed dirt and a yellow jug.',
        'An old couple and their grown son live here. They dress like the men you are looking for. Mud walls stop bullets, so nothing comes through them but sound.',
      ],
    },
  };

  SW.MISSIONS['guest-house'].decisions = (r) => {
    const out = [];
    if (r.unlawful > 0) out.push({
      id: 'report', title: 'Civilian casualty report',
      text: `The helmet camera shows ${r.unlawful === 1 ? r.unlawfulNames[0] + ' was' : r.unlawful + ' people were'} not a threat when you fired. A colonel wants one paragraph before the elders arrive at the gate.`,
      options: [
        { id: 'truth', label: 'Write what happened', result: 'An officer hands the family twenty-five hundred dollars in an envelope and an interpreter says the word sorry. Your promotion is pulled. The elders keep talking to the next unit.' },
        { id: 'lie', label: 'Write “enemy killed in action”', result: 'The number goes up by one on a slide in Kandahar. Nobody comes to the gate. By October the road to Kala Shin has a new bomb in it every week.' },
      ],
    });
    if (r.status.hamid === 'secured') out.push({
      id: 'hamid', title: 'Hamid is nineteen',
      text: 'He will not stop thanking you and he will not stop shaking. They told his mother he was already dead and paid her for him. Afghan intelligence has a truck outside and wants him now. Everyone knows what happens in the basement of that building.',
      options: [
        { id: 'nds', label: 'Hand him to the Afghans', result: 'You get two names by noon and both are good. When you ask to see Hamid again, the officer smiles and says he was moved. There is no record of where.' },
        { id: 'us', label: 'Fly him to Bagram', result: 'He is logged, photographed and fed. He gives you nothing useful, because he never knew anything. His mother gets a letter from the Red Cross, and does not believe it.' },
      ],
    });
    if (r.status.zmarai !== 'dead') out.push({
      id: 'zmarai', title: 'The son’s fingerprints',
      text: 'Zmarai’s prints match the tape on a bomb that killed two Marines in June. He says they put a rifle to his father’s head and told him to hold the roll. His father says the same thing, word for word.',
      options: [
        { id: 'detain', label: 'Detain him', result: 'He is held for three years without a trial. Abdul Wali cannot bring in the harvest alone, and sells the field to a cousin of Haji Nasrullah.' },
        { id: 'release', label: 'Leave him with his father', result: 'You leave him standing in the courtyard holding a lantern. In November a Marine is killed by a plate wrapped in the same brand of tape. You never find out who wrapped it.' },
      ],
    });
    if (r.saved > 0) out.push({
      id: 'farid', title: 'Farid Samimi',
      text: 'He has two broken fingers and he is making jokes. He also saw the courier’s face. Command wants him on the next raid on Thursday. He has asked you for one thing, which is a signature on his visa letter, so he can take his mother and go.',
      options: [
        { id: 'sign', label: 'Sign it and send him home', result: 'You raid the wrong house on Thursday. Farid’s visa takes three years and four months. He sends you a photo of a parking lot in Houston with the words “very flat, very good.”' },
        { id: 'keep', label: '“One more. Then I’ll sign.”', result: 'He points out the courier in eleven seconds. The letter is still in your bag when a man on a motorbike finds Farid at a fruit stand. You mail it anyway.' },
      ],
    });
    else out.push({
      id: 'mother', title: 'Farid’s mother',
      text: 'She has walked to the base gate every morning for nine days. The guard asks if you want to be the one to speak to her.',
      options: [
        { id: 'go', label: 'Walk down to the gate', result: 'She holds your sleeve and says his name, and you find out how little Pashto you ever learned. She does not come back the next morning.' },
        { id: 'send', label: 'Send the chaplain', result: 'The chaplain is kind, and does not speak Pashto either. She comes back the next morning, and the one after that.' },
      ],
    });
    return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
