/* The three chapters. A chapter opens once it has at least one mission. */
(function (root) {
  const SW = root.SW;
  SW.CHAPTERS = [
    { id: 'swat', name: 'City SWAT', who: 'Sgt. Elias Marrow, Metro SWAT, 1 Element', when: 'Port Harlan, present day',
      text: 'Nineteen years on the job. The calls all start in ordinary houses, on ordinary streets, and somebody next door always heard something.', missions: ['open-line'], ready: true },
    { id: 'afghan', name: 'Night Raid', who: 'SFC Dana Reyes, Special Forces ODA', when: 'Helmand Province, 2013',
      text: 'Compound clearances under night vision, eleven days before the unit goes home. Bad intelligence costs the same as good.', missions: ['guest-house'], ready: true },
    { id: 'narco', name: 'The Supplier', who: 'Det. Owen Pryce, multi-agency task force', when: 'Port Harlan and the border, present day',
      text: 'Follow the money from Alder Court to a narco house, then to the ring of men who buy and sell children. The job is to get them out.', missions: [], ready: false },
  ];
})(typeof window !== 'undefined' ? window : globalThis);
