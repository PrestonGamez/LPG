/* Everything anyone says. The voice clips in soundbank.js are made from this file
   by tools/make-voices.py, so edit a line here and run that to hear it.
   A line is its text, or { t: subtitle, s: what is spoken if different, p: phonemes for Pashto and Spanish }. */
(function (root) {
  const SW = root.SW, dont = { t: '(in Pashto) “Don’t shoot! Don’t shoot!”', p: 'mˈa wəlˈa! mˈa wəlˈa!' }, yield_ = { t: '(in Pashto) “I give up. I give up.”', p: 'zˈə taslˈim jəm. zˈə taslˈim jəm.' };
  const came = { t: '(in Pashto) “The Americans are here!”', p: 'amrikɑjˈɑn rˈɑɣləl! rˈɑɣləl!' }, shoot = { t: '(in Pashto) “Shoot him!”', p: 'wˈi je wəlˈa! wəlˈa!' }, whois = { t: '(in Pashto) “Who is that?”', p: 'tsˈok dˈaj? hˈɑ?' }, pain = { t: '(he cries out for his mother)', p: 'ˈɑːx. mˈoɾe. mˈoɾe.' };
  const heard = { t: '(in Pashto) “Did you hear that?”', p: 'dˈɑ de wˈɑwɾedəl?' }, dogs = { t: '(in Pashto) “Why did the dogs stop?”', p: 'spˈi wˈale ɣˈəli ʃwˈəl?' }, tea = { t: '(in Pashto) “Bring the tea.”', p: 'tʃˈɑj rˈɑwɽa.' }, sleep = { t: '(in Pashto) “Go to sleep. We move at dawn.”', p: 'wˈidə ʃˈa. sahˈɑɾ bə zˈu.' };
  const crew = { fight0: 'It’s the cops!', fight1: 'Back up! Back up!', give0: 'Okay! Okay, don’t shoot!', give1: 'I’m done! I’m done!', heard0: 'You hear that?', hurt0: { t: '(groaning) “I’m hit.”', s: 'Ahh! I’m hit. I’m hit.' } };
  const taliban = { fight0: came, fight1: shoot, give0: dont, give1: yield_, heard0: heard, heard1: whois, hurt0: pain };

  SW.LINES = {
    // Said by whoever on your team is closest to it
    team: {
      gun: 'Weapon secured.', ied: { t: 'IED is safe.', s: 'I E D is safe.' }, heldC: 'Civilian secured.', downC: 'One civilian down.', hit: 'Man down! Man down!', trap: { t: 'IED! On the ground, right there. Watch your feet.', s: 'I E D! On the ground, right there. Watch your feet.' }, onyou: 'On you.', holding: 'Holding.', moving: 'Moving.', search: 'Securing the room.',
      stack: 'Stacking up.', clear: 'Stack, open and clear. Moving.', kick: 'Kick it and clear. Moving.', flash: 'Bang and clear. Moving.', clr0: 'Clear!', clr1: 'Room clear.', clr2: 'Clear. Nobody moves.', bang: 'Bang out!', contact: 'Contact!', up: 'Drone’s up.', lost: 'I lost the drone.',
    },
    'open-line': {
      ops: { shout0: 'Police! Show me your hands!', shout1: 'Metro SWAT! Drop it!', shout2: 'Get on the ground! Now!', shout3: 'Hands! Let me see your hands!', heldS: 'Suspect in custody.', downS: 'One suspect down.', downM: 'Officer down. Need a medic inside.' },
      radio: { open: 'Marrow, line is still open. Entry is yours when you are ready.', secure: 'All subjects accounted for. Collect what you can, then hand over the scene.', warn: 'Marrow, I have shots fired and no threat called. Confirm your target.', wounded: 'Copy. EMS is staged and waiting for you to clear.', dead: 'Copy. Marked deceased.', lost: 'We lost one of yours. Marrow, answer me.' },
      ray: { ...crew, talk0: 'We’re out by six. All of it.', talk1: 'Nobody goes near that back door.', fight1: 'Get out of my house!', heard0: 'Kill the TV.' },
      danny: { ...crew, talk0: 'She can’t breathe right, Ray. She needs a hospital.', talk1: 'I didn’t sign up for this.', give0: 'Please! Please don’t shoot!' },
      cole: { ...crew, talk0: 'Count it again.', talk1: 'That press is too loud.', fight0: 'Come on, then!', hurt0: { t: '(groaning) “My leg. My leg.”', s: 'Agh! My leg. My leg.' } },
      pineda: { ...crew, talk0: 'Somebody’s got to answer that phone.', talk1: 'You smell that? Something’s burning.' },
      salas: { ...crew, talk0: 'I don’t like this, man. It’s too quiet.', talk1: 'There’s been a van out there all night.', give0: 'Alright! Alright! I put it down!' },
      lorraine: { talk0: 'Danny? Danny, who is that?', cry0: 'Please. Please, not my boys.', cry1: 'I can’t breathe.', ok0: 'I called you. I’m the one who called.' },
      ines: { talk0: { t: '(in Spanish, whispering) “Did you hear that?”', p: 'lo oˈiste?' }, cry0: { t: '(in Spanish) “Don’t shoot! Please!”', p: 'no disˈpaɾe! poɾ faˈβoɾ!' }, cry1: { t: '(in Spanish) “We’re in here. We’re locked in.”', p: 'esˈtamos aˈki. esˈtamos enseˈraðos.' }, ok0: { t: '(in Spanish) “Thank God. Thank God.”', p: 'ɡˈɾasjas a ðjˈos. ɡˈɾasjas a ðjˈos.' } },
      tomas: { talk0: { t: '(in Spanish) “Someone is coming.”', p: 'aʎˈa βjˈene ˈalɡjen.' }, cry0: { t: '(in Spanish) “Here! We’re in here!”', p: 'aˈki! esˈtamos aˈki!' }, cry1: { t: '(in Spanish) “Please, sir.”', p: 'poɾ faˈβoɾ, seɲˈoɾ.' }, ok0: { t: '(in Spanish) “Yes. Yes, okay.”', p: 'sˈi. sˈi, estˈa bjˈen.' } },
      minh: { talk0: 'They took our phones.', cry0: 'Please. We didn’t do anything.', cry1: 'The door’s locked. We can’t get out.', ok0: 'Okay. Okay. Thank you.' },
    },
    'guest-house': {
      ops: { shout0: { t: 'Wadrega! Lasuna porta! (Stop! Hands up!)', p: 'wʌdɹˈɛɡʌ! lɑsˈunʌ pˈɔɹtʌ!' }, shout1: { t: 'Lasuna! Lasuna porta! (Hands! Hands up!)', p: 'lɑsˈunʌ! lɑsˈunʌ pˈɔɹtʌ!' }, shout2: { t: 'Wadrega! (Stop!)', p: 'wʌdɹˈɛɡʌ! wʌdɹˈɛɡʌ!' }, shout3: { t: 'US Forces! Wadrega!', p: 'jˌuːˈɛs fˈɔɹsᵻz! wʌdɹˈɛɡʌ!' }, heldS: 'Detained. He is flex-cuffed.', downS: 'One fighter down.', downM: 'Man down. Need the medic in here.' },
      radio: { open: 'Viper Two-One, you are clear to enter. Ten inside. We cannot tell you which ones.', secure: 'Compound is yours, Two-One. Collect what you can, then call the birds.', warn: 'Two-One, that one did not look armed from up here. Say again your target.', wounded: 'Copy. Medic has him after you clear.', dead: 'Copy. Marked deceased.', lost: 'We lost one of yours. Reyes, answer me.' },
      nasrullah: { ...taliban, talk0: sleep, talk1: tea }, hamid: { ...taliban, talk0: { t: '(a young man, praying under his breath)', p: 'lɑ ilˈɑha illallˈɑh. lɑ ilˈɑha illallˈɑh.' }, bomber: { t: '(a young man’s voice, praying, getting closer)', p: 'jˈɑ allˈɑh! jˈɑ allˈɑh! mˈoɾe! jˈɑ allˈɑh!' } },
      gulagha: { ...taliban, talk0: dogs, talk1: tea }, sherkhan: { ...taliban, talk0: whois, talk1: sleep }, baryalai: { ...taliban, talk0: tea, talk1: dogs }, anwar: { ...taliban, talk0: dogs },
      wali: { talk0: { t: '(in Pashto, an old man) “God, let them leave.”', p: 'xudˈɑja, dˈuj də zˈi.' }, cry0: { t: '(in Pashto) “Don’t shoot. This is my house.”', p: 'mˈa wəlˈa. dˈɑ zmˈɑ kˈor dˈaj.' }, ok0: { t: '(in Pashto) “Thank you. Thank you.”', p: 'manˈana. manˈana.' } },
      gul: { talk0: { t: '(in Pashto, an old woman) “Quiet. Quiet, son.”', p: 'tʃˈup ʃˈa. tʃˈup ʃˈa, zˈoja.' }, cry0: { t: '(in Pashto) “Oh God. Oh God.”', p: 'xudˈɑja! ˈɑj xudˈɑja!' }, ok0: { t: '(in Pashto) “My son. Where is my son?”', p: 'zmˈɑ zˈoj. zˈoj me tʃˈeɾta dˈaj?' } },
      zmarai: { talk0: heard, cry0: { t: '(in Pashto) “I am not Taliban! I am not Taliban!”', p: 'zˈə tɑlˈib nˈə jəm! zˈə tɑlˈib nˈə jəm!' }, ok0: dont },
      farid: { talk0: { t: '(someone reciting baseball scores in English)', s: 'Red Sox four, Yankees two. Red Sox four, Yankees two.' }, cry0: 'I’m in here! I speak English!', cry1: 'My name is Farid. I’m the interpreter. Don’t shoot.', ok0: 'You came. I told them you would come.' },
    },
  };
  const norm = (v) => (typeof v === 'string' ? { t: v } : v);
  /* who: 'radio', an operator's name, or a person's id. Returns { id, t } or null. */
  SW.lineFor = (mission, who, key) => {
    const M = SW.LINES[mission.id], v = who === 'radio' ? M.radio[key] : M[who] ? M[who][key] : SW.LINES.team[key] || M.ops[key];
    return v ? { id: (who === 'radio' ? mission.id + '-radio' : who.toLowerCase()) + '.' + key, t: norm(v).t } : null;
  };
  /* Every clip the game can ask for: used by the voice builder and the tests. */
  SW.allLines = () => {
    const out = {}; for (const id in SW.MISSIONS) { const m = SW.MISSIONS[id], M = SW.LINES[id];
      for (const k in M.radio) out[id + '-radio.' + k] = norm(M.radio[k]);
      for (const n of [m.voice.me, ...m.voice.team]) for (const set of [SW.LINES.team, M.ops]) for (const k in set) out[n.toLowerCase() + '.' + k] = norm(set[k]);
      for (const p of [...m.suspects, ...m.civilians]) for (const k in M[p.id]) out[p.id + '.' + k] = norm(M[p.id][k]); }
    return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
