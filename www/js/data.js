// Game rules: heroes, minions, buildings and items. Ranges and sizes are in tiles, speeds in world units per second.
(function (K) {
  K.TILE = 32; K.DT = 1 / 30; K.N = 72; K.SCALE = 1.25;
  K.MAX_LEVEL = 12; K.SLOTS = 6;
  K.LANES = ['top', 'mid', 'bot'];
  // Experience needed to go from level l to the next.
  K.xpFor = (l) => 110 + 62 * l;

  // ---- things on the map ----
  // living things splash when they die, the rest go up in sparks.
  const minion = (d) => ({ armor: 0, ward: 0, sight: 7, minion: true, tags: [], ...d });
  K.UNITS = {
    mote: minion({ name: 'Pebbler', race: 'lumen', hp: 330, r: 9, speed: 80, gold: 21, xp: 30, w: { dmg: 13, cd: 1.15, range: 0.5, fx: 'cut' } }),
    nipper: minion({ name: 'Twigling', race: 'mycel', living: true, hp: 270, r: 8, speed: 80, gold: 19, xp: 27, w: { dmg: 16, cd: 1, range: 0.5, fx: 'claw' } }),
    rigger: minion({ name: 'Fixbot', race: 'vanguard', hp: 215, r: 9, speed: 80, gold: 16, xp: 24, w: { dmg: 21, cd: 1.35, range: 4.4, fx: 'bolt', proj: 520 } }),
    bastion: minion({ name: 'Siegebot', race: 'vanguard', siege: true, hp: 680, armor: 20, r: 17, speed: 80, gold: 48, xp: 65, w: { dmg: 40, cd: 2, range: 6.2, fx: 'shell', proj: 560, vsBld: 1.8 } }),
    mite: minion({ name: 'Seedling', race: 'mycel', living: true, summon: true, hp: 190, r: 7.5, speed: 128, gold: 8, xp: 6, w: { dmg: 14, cd: 0.8, range: 0.5, fx: 'claw' } }),
  };

  // ---- heroes ----
  // Every pair is [at level or rank 1, added by each further one].
  // An ability's hit is what it does to enemies: dmg plus ad and ap times the hero's attack and magic, and slow [share, seconds],
  // root or stun (seconds), burn [damage a second, seconds], missing (extra damage, as a share of the health the target has lost).
  // poison [damage a second for each dose, seconds, doses], drain (share of the damage that heals the caster).
  // self is what the caster gets, ally what friends in the area get.
  K.HEROES = {
    grumble: {
      name: 'Grumble', title: 'the Boulderfist', race: 'lumen', role: 'Tank', about: 'A walking wall. Jumps on people and stands there.', r: 14, speed: 106,
      hp: [710, 102], mp: [300, 36], ad: [62, 4], armor: [32, 4], ward: [28, 2.6], regen: [2.4, 0.3], mregen: [2.4, 0.2], w: { cd: 1.3, range: 0.9, fx: 'blade' },
      passive: { id: 'crust', name: 'Crust', desc: 'After 7 seconds without damage, a shield worth 10% of his health grows back.' },
      abilities: [
        { name: 'Ground Slam', icon: 'slam', kind: 'nova', radius: 3, cd: [8, -0.5], cost: [45, 4], hit: { dmg: [80, 44], ap: 0.6, type: 'magic', slow: [0.4, 1.5] }, fx: 'rock', desc: 'Pounds the ground, hurting and slowing everyone around him.' },
        { name: 'Thick Skin', icon: 'shield', kind: 'self', cd: [14, -0.8], cost: [50, 4], self: { sh: [85, 45], shHp: 0.08, dur: 4, haste: 0.2 }, desc: 'A shield for 4 seconds, and he walks faster while it lasts.' },
        { name: 'Rockslide', icon: 'leap', kind: 'dash', range: 7, radius: 3, v: 560, cd: [75, -15], cost: [100, 0], hit: { dmg: [170, 130], ap: 0.7, type: 'magic', stun: 1.1 }, fx: 'rock', shake: 7, desc: 'Leaps a long way and lands on everyone, stunning them.' },
      ],
      build: ['boots', 'bark', 'cloak', 'heart', 'heart', 'crown'], first: 0,
    },
    runa: {
      name: 'Runa', title: 'the Runecaster', race: 'lumen', role: 'Mage', about: 'Big spells from far away. Falls over if touched.', r: 13, speed: 101,
      hp: [525, 77], mp: [410, 54], ad: [50, 2.6], armor: [18, 3.2], ward: [26, 1.8], regen: [1.3, 0.15], mregen: [4.2, 0.45], w: { cd: 1.45, range: 5.2, fx: 'bolt', proj: 620 },
      passive: { id: 'echo', name: 'Echo', desc: 'After using an ability, her next attack deals extra magic damage.' },
      abilities: [
        { name: 'Rune Bolt', icon: 'bolt', kind: 'line', range: 8, width: 0.55, v: 640, cd: [5, -0.4], cost: [46, 4], hit: { dmg: [86, 44], ap: 0.8, type: 'magic' }, fx: 'rune', desc: 'A fast bolt that hits the first enemy in its way.' },
        { name: 'Stone Step', icon: 'step', kind: 'blink', range: 5, cd: [18, -1.6], cost: [60, 0], self: { haste: 0.25, dur: 1.5 }, desc: 'Steps through stone to a nearby spot, even past trees.' },
        { name: 'Runestorm', icon: 'storm', kind: 'zone', range: 8.5, radius: 3.1, delay: 0.75, cd: [75, -15], cost: [100, 0], hit: { dmg: [230, 150], ap: 0.9, type: 'magic', stun: 0.6 }, fx: 'storm', shake: 6, desc: 'After a moment, runes erupt from the ground and stun everyone in the circle.' },
      ],
      build: ['rune', 'boots', 'crown', 'fan', 'crown', 'cloak'], first: 0,
    },
    shard: {
      name: 'Shard', title: 'the Shardcat', race: 'lumen', role: 'Assassin', about: 'Pounces on the weak and is gone before dinner.', r: 13, speed: 114,
      hp: [670, 99], mp: [300, 36], ad: [66, 4.4], armor: [31, 3.9], ward: [26, 1.8], regen: [1.9, 0.22], mregen: [2.6, 0.25], w: { cd: 1.1, range: 0.9, fx: 'blade' },
      passive: { id: 'hunger', name: 'Hungry', desc: 'Attacks deal 20% more damage to anyone below half health.' },
      abilities: [
        { name: 'Pounce', icon: 'leap', kind: 'dash', range: 5.5, radius: 1.5, v: 780, cd: [8.5, -0.7], cost: [36, 3], hit: { dmg: [68, 36], ad: 0.7, type: 'phys' }, fx: 'shard', desc: 'Leaps to a spot and scratches everyone there.' },
        { name: 'Crystal Claws', icon: 'claws', kind: 'self', cd: [13, -0.8], cost: [45, 0], self: { aspd: 0.5, leech: 0.2, dur: 4 }, desc: 'Attacks 50% faster and heals from it for 4 seconds.' },
        { name: 'Shatter', icon: 'shatter', kind: 'dash', range: 6.5, radius: 1.7, v: 900, cd: [62, -14], cost: [90, 0], hit: { dmg: [140, 95], ad: 0.9, type: 'phys', missing: 0.22 }, fx: 'shard', shake: 4, desc: 'A finishing leap. The more hurt its victims are, the harder it hits.' },
      ],
      build: ['stick', 'boots', 'thorn', 'hammer', 'gloves', 'hammer'], first: 0,
    },
    oak: {
      name: 'Grandpa Oak', title: 'the Old Oak', race: 'mycel', living: true, role: 'Tank', about: 'Slow to anger, slower to forget. Brings the grandchildren.', r: 16, speed: 100,
      hp: [730, 102], mp: [300, 34], ad: [63, 3.8], armor: [31, 3.9], ward: [28, 2.6], regen: [2.6, 0.34], mregen: [2.5, 0.2], w: { cd: 1.45, range: 1, fx: 'claw' },
      passive: { id: 'sun', name: 'Sunbathing', desc: 'Heals 1.4% of his health every second after 5 seconds without damage.' },
      abilities: [
        { name: 'Grasping Roots', icon: 'roots', kind: 'line', range: 7.5, width: 0.7, v: 480, cd: [10.5, -0.6], cost: [50, 4], hit: { dmg: [75, 38], ap: 0.5, type: 'magic', root: 1.3 }, fx: 'root', desc: 'Roots race along the ground and hold the first enemy they reach.' },
        { name: 'Long Drink', icon: 'heal', kind: 'self', cd: [16, -0.9], cost: [55, 4], self: { hot: [80, 50], hotMissing: 0.12, dur: 4 }, desc: 'Heals over 4 seconds, more if he is badly hurt.' },
        { name: 'Grandchildren', icon: 'seeds', kind: 'summon', radius: 3.2, count: [4, 2], life: 14, cd: [78, -14], cost: [100, 0], hit: { dmg: [110, 80], ap: 0.5, type: 'magic', slow: [0.45, 2] }, fx: 'root', shake: 4, desc: 'Shakes the ground and calls up Seedlings that fight at his side for 14 seconds.' },
      ],
      build: ['boots', 'bark', 'heart', 'cloak', 'heart', 'hammer'], first: 0,
    },
    weaver: {
      name: 'Weaver', title: 'the Vinespinner', race: 'mycel', living: true, role: 'Control', about: 'Nobody leaves until she says so.', r: 14, speed: 102,
      hp: [515, 73], mp: [350, 44], ad: [46, 2.3], armor: [20, 3.3], ward: [26, 1.9], regen: [1.5, 0.17], mregen: [4, 0.42], w: { cd: 1.4, range: 5, fx: 'web', proj: 520 },
      passive: { id: 'sticky', name: 'Sticky', desc: 'Her attacks slow whoever they hit by 20% for 1.2 seconds.' },
      abilities: [
        { name: 'Web Shot', icon: 'web', kind: 'zone', range: 7.5, radius: 2, delay: 0.45, cd: [8.5, -0.5], cost: [58, 6], hit: { dmg: [62, 32], ap: 0.55, type: 'magic', slow: [0.45, 2] }, fx: 'web', desc: 'A sticky web that hurts and slows everyone it lands on.' },
        { name: 'Cocoon', icon: 'cocoon', kind: 'ally', range: 7, cd: [11, -0.6], cost: [55, 5], ally: { sh: [75, 42], ap: 0.6, dur: 4, haste: 0.2 }, desc: 'Wraps the most hurt hero nearby, or herself, in a shield for 4 seconds.' },
        { name: 'The Great Web', icon: 'greatweb', kind: 'zone', range: 8, radius: 3.6, delay: 0.7, cd: [82, -14], cost: [100, 0], hit: { dmg: [160, 110], ap: 0.7, type: 'magic', root: 1.8 }, fx: 'web', shake: 3, desc: 'An enormous web that holds everyone inside in place.' },
      ],
      build: ['rune', 'boots', 'fan', 'crown', 'cloak', 'heart'], first: 0,
    },
    petal: {
      name: 'Petal', title: 'the Sapspitter', race: 'mycel', living: true, role: 'Marksman', about: 'Pretty flower. Terrible manners.', r: 12, speed: 101,
      hp: [500, 74], mp: [290, 36], ad: [53, 3.2], armor: [20, 3.2], ward: [24, 1.6], regen: [1.4, 0.17], mregen: [2.8, 0.28], w: { cd: 1.2, range: 5.7, fx: 'spit', proj: 640 },
      passive: { id: 'splash', name: 'Splatter', desc: 'Every third attack splashes on to enemies around the target.' },
      abilities: [
        { name: 'Sticky Sap', icon: 'sap', kind: 'line', range: 7.5, width: 0.6, v: 600, cd: [8.5, -0.5], cost: [45, 4], hit: { dmg: [65, 34], ad: 0.6, type: 'phys', slow: [0.4, 1.8] }, fx: 'sap', desc: 'A gob of sap that hurts and slows the first enemy it hits.' },
        { name: 'Full Bloom', icon: 'bloom', kind: 'self', cd: [16, -0.9], cost: [50, 0], self: { aspd: [0.34, 0.06], haste: 0.15, dur: 5 }, desc: 'Attacks much faster and walks a little faster for 5 seconds.' },
        { name: 'Sap Rain', icon: 'rain', kind: 'zone', range: 8, radius: 3.3, delay: 0.4, dur: 3, every: 0.5, cd: [75, -14], cost: [100, 0], hit: { dmg: [40, 24], ad: 0.28, type: 'phys', slow: [0.3, 0.7] }, fx: 'sap', desc: 'Sap pours down on an area for 3 seconds.' },
      ],
      build: ['stick', 'boots', 'gloves', 'hammer', 'thorn', 'hammer'], first: 1,
    },
    slugger: {
      name: 'Slugger', title: 'the Double Barrel', race: 'vanguard', role: 'Marksman', about: 'Two arms, both of them cannons. Cannot hold a cup.', r: 14, speed: 98,
      hp: [540, 78], mp: [280, 34], ad: [59, 3.5], armor: [23, 3.4], ward: [24, 1.6], regen: [1.5, 0.18], mregen: [2.6, 0.26], w: { cd: 1.35, range: 5.9, fx: 'slug', proj: 640 },
      passive: { id: 'wrecker', name: 'Wrecker', desc: 'Attacks deal 25% more damage to towers and other buildings.' },
      abilities: [
        { name: 'Both Barrels', icon: 'barrels', kind: 'cone', range: 5, arc: 0.95, cd: [7.5, -0.5], cost: [45, 4], hit: { dmg: [70, 34], ad: 0.75, type: 'phys' }, fx: 'shell', desc: 'Fires both cannons at once at everything in front.' },
        { name: 'Rocket Boots', icon: 'boots', kind: 'dash', range: 4.6, radius: 0, v: 620, cd: [14, -1], cost: [50, 0], self: { haste: 0.25, dur: 2 }, fx: 'smoke', desc: 'A quick jet out of trouble, or into it.' },
        { name: 'The Big One', icon: 'shell', kind: 'line', range: 30, width: 1, v: 820, stops: 'hero', splash: 2.2, cd: [80, -14], cost: [100, 0], hit: { dmg: [250, 160], ad: 1, type: 'phys', stun: 0.4 }, fx: 'big', shake: 7, desc: 'A shell that flies past minions and across the map until it finds a hero.' },
      ],
      build: ['stick', 'boots', 'hammer', 'gloves', 'hammer', 'thorn'], first: 0,
    },
    toasty: {
      name: 'Toasty', title: 'the Toaster', race: 'vanguard', role: 'Fighter', about: 'Two slots, four settings, all of them "burnt".', r: 14, speed: 106,
      hp: [630, 90], mp: [330, 40], ad: [50, 2.6], armor: [27, 3.6], ward: [28, 2.3], regen: [2, 0.25], mregen: [3.2, 0.32], w: { cd: 1.15, range: 2.4, fx: 'flame' },
      passive: { id: 'burn', name: 'Crispy', desc: 'Attacks set the target on fire for 2 seconds.' },
      abilities: [
        { name: 'Hot Toast', icon: 'toast', kind: 'zone', range: 6.5, radius: 1.7, delay: 0.5, cd: [6.5, -0.4], cost: [45, 4], hit: { dmg: [68, 36], ap: 0.65, type: 'magic', burn: [12, 2] }, fx: 'toast', desc: 'Pops two slices high in the air. They come down on fire.' },
        { name: 'Overheat', icon: 'flame', kind: 'zone', follow: true, radius: 2.5, delay: 0, dur: 4, every: 0.5, cd: [13.5, -0.8], cost: [55, 4], hit: { dmg: [17, 9], ap: 0.16, type: 'magic' }, self: { haste: 0.22, dur: 4 }, fx: 'fire', desc: 'Glows red hot for 4 seconds: walks faster and burns everyone close by.' },
        { name: 'Setting Four', icon: 'blast', kind: 'cone', range: 5.6, arc: 1.15, cd: [68, -14], cost: [100, 0], hit: { dmg: [210, 135], ap: 0.8, type: 'magic', slow: [0.4, 2], burn: [30, 3] }, fx: 'fire', shake: 5, desc: 'The setting nobody should use. A huge blast of flame in front.' },
      ],
      build: ['rune', 'boots', 'heart', 'crown', 'bark', 'crown'], first: 0,
    },
    patch: {
      name: 'Patch', title: 'the Patchbot', race: 'vanguard', role: 'Support', about: 'Qualified in medicine and light plumbing.', r: 12, speed: 104,
      hp: [560, 82], mp: [390, 50], ad: [49, 2.7], armor: [24, 3.4], ward: [28, 2], regen: [1.6, 0.18], mregen: [4.4, 0.46], w: { cd: 1.35, range: 4.8, fx: 'bolt', proj: 600 },
      passive: { id: 'care', name: 'Bedside Manner', desc: 'Friendly heroes near Patch slowly heal, even in a fight.' },
      abilities: [
        { name: 'Zap Paddles', icon: 'paddles', kind: 'line', range: 6.8, width: 0.6, v: 620, cd: [9.5, -0.5], cost: [50, 5], hit: { dmg: [68, 36], ap: 0.6, type: 'magic', stun: 0.8 }, fx: 'zap', desc: 'Clear! A shock that stuns the first enemy it hits.' },
        { name: 'Patch Up', icon: 'heal', kind: 'ally', range: 6.8, cd: [9, -0.5], cost: [65, 7], ally: { heal: [78, 42], ap: 0.55 }, desc: 'Heals the most hurt hero nearby, Patch included.' },
        { name: 'Group Checkup', icon: 'cross', kind: 'nova', radius: 6.5, cd: [88, -15], cost: [110, 0], ally: { heal: [190, 125], ap: 0.8, haste: 0.25, dur: 2.5 }, fx: 'heal', desc: 'Heals every friendly hero around and hurries them along.' },
      ],
      build: ['rune', 'boots', 'fan', 'cloak', 'heart', 'crown'], first: 0,
    },
    ronin: {
      name: 'Ronin-7', title: 'the Robo Blademaster', race: 'vanguard', role: 'Assassin', about: 'Runs silent. Literally: somebody oiled him.', r: 12, speed: 113,
      hp: [650, 96], mp: [300, 36], ad: [66, 4.2], armor: [29, 3.8], ward: [26, 1.8], regen: [1.8, 0.2], mregen: [2.8, 0.26], w: { cd: 1.1, range: 0.95, fx: 'blade' },
      passive: { id: 'ambush', name: 'First Cut', desc: 'His first attack out of hiding deals a lot of extra damage.' },
      abilities: [
        { name: 'Flash Cut', icon: 'flashcut', kind: 'dash', range: 5, radius: 1.5, v: 950, cd: [8.5, -0.6], cost: [38, 3], hit: { dmg: [74, 38], ad: 0.7, type: 'phys' }, fx: 'steel', desc: 'Dashes in a blink and cuts everyone where he stops.' },
        { name: 'Cloaking Field', icon: 'cloaking', kind: 'self', cd: [17, -1], cost: [50, 0], self: { stealth: [3, 0.35], haste: 0.25, dur: 3 }, fx: 'zap', desc: 'Vanishes and walks faster. Attacking, abilities, damage, towers and very close enemies give him away.' },
        { name: 'Thousand Cuts', icon: 'thousand', kind: 'zone', follow: true, radius: 2.6, delay: 0, dur: 2, every: 0.25, cd: [70, -14], cost: [100, 0], hit: { dmg: [26, 17], ad: 0.2, type: 'phys' }, self: { haste: 0.3, dur: 2 }, fx: 'steel', desc: 'A storm of steel for 2 seconds that follows him and cuts everyone near.' },
      ],
      build: ['stick', 'boots', 'hammer', 'thorn', 'hammer', 'gloves'], first: 0,
    },
    lyra: {
      name: 'Lyra', title: 'the Elven Blade Runner', race: 'elf', base: 'mycel', role: 'Assassin', about: 'Never misses. Sometimes hits three people by accident.', r: 11, speed: 110,
      hp: [505, 74], mp: [300, 37], ad: [53, 3.2], armor: [20, 3.1], ward: [24, 1.6], regen: [1.5, 0.17], mregen: [3, 0.3], w: { cd: 1.15, range: 5, fx: 'dagger', proj: 700 },
      passive: { id: 'ricochet', name: 'Ricochet', desc: 'Her attacks bounce to one more enemy nearby for 40% of the damage.' },
      abilities: [
        { name: 'Bouncing Dagger', icon: 'bounce', kind: 'line', range: 7.5, width: 0.6, v: 720, bounce: true, cd: [7, -0.4], cost: [44, 4], hit: { dmg: [62, 32], ad: 0.55, type: 'phys' }, fx: 'dagger', desc: 'A dagger that jumps on to other enemies: once at first, twice from rank 3 and three times at rank 5.' },
        { name: 'Leaf Step', icon: 'leafstep', kind: 'dash', range: 4.6, radius: 0, v: 760, cd: [13, -0.9], cost: [45, 0], self: { aspd: [0.22, 0.05], haste: 0.15, dur: 3 }, fx: 'root', desc: 'A light leap to safety, then faster attacks and steps for 3 seconds.' },
        { name: 'Moonlit Fan', icon: 'moonfan', kind: 'cone', range: 6, arc: 1.25, cd: [66, -14], cost: [100, 0], hit: { dmg: [165, 110], ad: 0.8, type: 'phys', missing: 0.15, slow: [0.35, 1.5] }, fx: 'moon', shake: 4, desc: 'Throws every knife she has. Hurt enemies are hit harder, and everyone hit is slowed.' },
      ],
      build: ['stick', 'boots', 'gloves', 'hammer', 'thorn', 'hammer'], first: 0,
    },
    skarn: {
      name: 'Skarn', title: 'the Warg Rider', race: 'wild', base: 'mycel', role: 'Fighter', about: 'The warg does the thinking.', r: 16, speed: 111,
      hp: [605, 87], mp: [290, 34], ad: [55, 3.4], armor: [27, 3.6], ward: [26, 2], regen: [2, 0.24], mregen: [2.6, 0.25], w: { cd: 1.3, range: 3.6, fx: 'axe', proj: 560 },
      passive: { id: 'scent', name: 'Scent of Blood', desc: 'Walks 15% faster while an enemy hero below half health is in sight and near.' },
      abilities: [
        { name: 'Twin Axes', icon: 'twinaxes', kind: 'line', range: 6.8, width: 0.9, v: 560, twin: 0.13, stops: 'none', cd: [7.5, -0.45], cost: [45, 4], hit: { dmg: [44, 23], ad: 0.42, type: 'phys' }, fx: 'axe', desc: 'Throws both axes. Each one cuts through everybody in its way.' },
        { name: 'Warg Leap', icon: 'wargleap', kind: 'dash', range: 5, radius: 1.6, v: 700, cd: [12, -0.8], cost: [45, 3], hit: { dmg: [58, 30], ad: 0.45, type: 'phys', slow: [0.35, 1.5] }, fx: 'rock', desc: 'The warg pounces, biting and slowing everyone where it lands.' },
        { name: 'Call of the Pack', icon: 'howl', kind: 'nova', radius: 7, cd: [80, -14], cost: [100, 0], ally: { aspd: 0.45, haste: 0.25, leech: 0.12, dur: 6 }, fx: 'howl', desc: 'A howl that makes every friendly hero near faster in every way, and heals them as they hit.' },
      ],
      build: ['stick', 'boots', 'thorn', 'hammer', 'heart', 'gloves'], first: 0,
    },
    bram: {
      name: 'Bram', title: 'the Boar Rider', race: 'dwarf', base: 'lumen', role: 'Fighter', about: 'Nobody has told the boar it is not a horse.', r: 16, speed: 107,
      hp: [715, 103], mp: [290, 34], ad: [66, 4.3], armor: [31, 3.9], ward: [27, 2.3], regen: [2.3, 0.28], mregen: [2.5, 0.22], w: { cd: 1.35, range: 1.05, fx: 'blade' },
      passive: { id: 'smash', name: 'Heavy Hammer', desc: 'Every fourth attack stuns for half a second.' },
      abilities: [
        { name: 'Boar Charge', icon: 'boar', kind: 'dash', range: 5.6, radius: 1.5, v: 640, cd: [11.5, -0.7], cost: [45, 4], hit: { dmg: [68, 35], ad: 0.5, type: 'phys', stun: 0.6 }, fx: 'rock', shake: 3, desc: 'Head down and tusks first. Stuns whoever is at the other end.' },
        { name: 'Dwarven Ale', icon: 'ale', kind: 'self', cd: [16, -0.9], cost: [50, 3], self: { hot: [75, 45], hotMissing: 0.08, aspd: 0.32, dur: 4 }, desc: 'Medicinal. Heals over 4 seconds and makes him swing faster.' },
        { name: 'Stampede', icon: 'stampede', kind: 'line', range: 13, width: 2.6, v: 430, stops: 'none', cd: [78, -14], cost: [100, 0], hit: { dmg: [180, 125], ad: 0.7, type: 'phys', stun: 0.9 }, fx: 'stampede', shake: 6, desc: 'Three wild boars thunder ahead and flatten everyone in their way.' },
      ],
      build: ['boots', 'bark', 'heart', 'hammer', 'cloak', 'heart'], first: 0,
    },
    sol: {
      name: 'Solwin', title: 'the Light Wizard', race: 'light', base: 'lumen', role: 'Mage', about: 'Rises at dawn. Expects you to as well.', r: 12, speed: 101,
      hp: [540, 79], mp: [410, 54], ad: [48, 2.5], armor: [19, 3.2], ward: [27, 1.9], regen: [1.4, 0.16], mregen: [4.3, 0.45], w: { cd: 1.4, range: 5.1, fx: 'light', proj: 680 },
      passive: { id: 'dazzle', name: 'Dazzle', desc: 'Whoever his abilities hit deals 15% less damage for 3 seconds.' },
      abilities: [
        { name: 'Sunbeam', icon: 'sunbeam', kind: 'line', range: 8.5, width: 0.7, v: 1100, stops: 'none', cd: [6, -0.4], cost: [50, 4], hit: { dmg: [74, 38], ap: 0.7, type: 'magic' }, fx: 'light', desc: 'A beam of light that shines straight through everyone.' },
        { name: 'Halo', icon: 'halo', kind: 'ally', range: 7, cd: [12, -0.7], cost: [60, 6], ally: { sh: [55, 30], heal: [38, 20], ap: 0.35, dur: 4 }, desc: 'Heals the most hurt hero nearby, or himself, and shields them for 4 seconds.' },
        { name: 'Judgement', icon: 'judgement', kind: 'zone', range: 9, radius: 3, delay: 0.9, cd: [76, -15], cost: [100, 0], hit: { dmg: [240, 150], ap: 0.9, type: 'magic', slow: [0.5, 2] }, fx: 'light', shake: 6, desc: 'The sun itself comes down on a circle, burning bright and slowing everyone in it.' },
      ],
      build: ['rune', 'boots', 'crown', 'fan', 'crown', 'cloak'], first: 0,
    },
    nyx: {
      name: 'Nyx', title: 'the Shadow Mage', race: 'shadow', base: 'mycel', role: 'Mage', about: 'Not evil. Just very, very tired of the light wizard.', r: 12, speed: 102,
      hp: [560, 82], mp: [390, 50], ad: [50, 2.6], armor: [20, 3.2], ward: [26, 1.8], regen: [1.4, 0.16], mregen: [4, 0.42], w: { cd: 1.4, range: 4.9, fx: 'dark', proj: 580 },
      passive: { id: 'harvest', name: 'Soul Harvest', desc: 'When an enemy falls near her she regains mana and health, much more for a hero.' },
      abilities: [
        { name: 'Shadow Bolt', icon: 'shadowbolt', kind: 'line', range: 7.8, width: 0.65, v: 560, cd: [5.5, -0.4], cost: [48, 4], hit: { dmg: [88, 45], ap: 0.8, type: 'magic', drain: 0.3 }, fx: 'dark', desc: 'A bolt of darkness that heals her for part of the damage.' },
        { name: 'Pool of Night', icon: 'nightpool', kind: 'zone', range: 7, radius: 2.1, delay: 0.4, dur: 3, every: 0.5, cd: [12, -0.7], cost: [60, 5], hit: { dmg: [16, 9], ap: 0.13, type: 'magic', slow: [0.4, 0.8] }, fx: 'dark', desc: 'Hands reach out of a dark pool for 3 seconds, hurting and slowing everyone in it.' },
        { name: 'Eclipse', icon: 'eclipse', kind: 'zone', follow: true, radius: 3.6, delay: 0, dur: 4, every: 0.5, cd: [80, -15], cost: [100, 0], hit: { dmg: [42, 28], ap: 0.18, type: 'magic', drain: 0.35 }, self: { haste: 0.2, dur: 4 }, fx: 'dark', shake: 4, desc: 'Night falls round her for 4 seconds and drains the life of everyone near.' },
      ],
      build: ['rune', 'boots', 'crown', 'heart', 'crown', 'fan'], first: 0,
    },
    blight: {
      name: 'Blight', title: 'the Plague Dragon', race: 'plague', base: 'mycel', living: true, role: 'Mage', about: 'Has terrible breath and knows it.', r: 16, speed: 103,
      hp: [560, 80], mp: [340, 43], ad: [50, 2.7], armor: [25, 3.4], ward: [26, 2], regen: [1.8, 0.2], mregen: [3.5, 0.36], w: { cd: 1.4, range: 4, fx: 'venom', proj: 540 },
      passive: { id: 'venom', name: 'Venom', desc: 'Attacks poison for 4 seconds. Poison adds up: five doses at most.' },
      abilities: [
        { name: 'Foul Breath', icon: 'breath', kind: 'cone', range: 4.8, arc: 0.95, cd: [7.5, -0.45], cost: [48, 4], hit: { dmg: [32, 16], ap: 0.3, type: 'magic', poison: [6.5, 4, 2] }, fx: 'venom', desc: 'Breathes over everyone in front: some damage now, two doses of poison after.' },
        { name: 'Toxic Pool', icon: 'toxic', kind: 'zone', range: 6.8, radius: 2.1, delay: 0.4, dur: 3, every: 1, cd: [13, -0.7], cost: [60, 5], hit: { dmg: [12, 7], ap: 0.1, type: 'magic', slow: [0.25, 1.1], poison: [6.5, 4, 1] }, fx: 'venom', desc: 'A bubbling pool for 3 seconds. Every second in it is another dose.' },
        { name: 'Plague Flight', icon: 'plague', kind: 'dash', range: 7.5, radius: 3.2, v: 560, cd: [78, -15], cost: [100, 0], hit: { dmg: [120, 85], ap: 0.5, type: 'magic', slow: [0.35, 2], poison: [12, 5, 3] }, fx: 'venom', shake: 6, desc: 'Takes to the air, crashes down and gives everyone near three strong doses.' },
      ],
      build: ['rune', 'boots', 'crown', 'heart', 'fan', 'crown'], first: 0,
    },
  };
  // Where the face is in each portrait: middle and size, as shares of its width.
  const FACES = { grumble: [0.49, 0.41, 0.38], runa: [0.517, 0.38, 0.42], shard: [0.83, 0.75, 0.42], oak: [0.535, 0.58, 0.5], weaver: [0.578, 0.37, 0.36], petal: [0.52, 0.55, 0.68], slugger: [0.51, 0.28, 0.42], toasty: [0.5, 0.535, 0.54], patch: [0.485, 0.37, 0.44], ronin: [0.66, 0.317, 0.42], lyra: [0.47, 0.265, 0.5], skarn: [0.478, 0.308, 0.44], bram: [0.65, 0.35, 0.46], sol: [0.54, 0.58, 0.46], nyx: [0.584, 0.496, 0.42], blight: [0.58, 0.3, 0.34] };
  for (const [id, h] of Object.entries(K.HEROES)) { h.face = FACES[id]; h.id = h.art = id; h.hero = true; h.base = h.base || h.race; // base: whose buildings that side gets
    h.sight = 9; h.tags = []; for (const a of h.abilities) if (a.stops === undefined) a.stops = 'any'; }

  // ---- bases ----
  // One set per race. Towers stand in rows: 0 is the outermost.
  K.RACES = {
    lumen: { name: 'Golems', core: 'sanctum', barracks: 'hall', tower: 'obelisk', rival: 'mycel' },
    mycel: { name: 'Treants', core: 'heart', barracks: 'den', tower: 'lasher', rival: 'vanguard' },
    vanguard: { name: 'Robots', core: 'core', barracks: 'barracks', tower: 'howitzer', rival: 'lumen' },
  };
  const TOWER = { role: 'tower', w: 2, h: 2, hp: 2100, armor: 40, ward: 40, sight: 9 }, CORE = { role: 'core', w: 4, h: 3, hp: 3400, armor: 45, ward: 45, sight: 11 }, BARRACKS = { role: 'barracks', w: 3, h: 3, hp: 1900, armor: 35, ward: 35, sight: 8 };
  K.BUILDINGS = {
    obelisk: { ...TOWER, name: 'Storm Obelisk', w1: { fx: 'arc' }, z: 62 }, lasher: { ...TOWER, name: 'Bramble Lasher', living: true, w1: { fx: 'spit', proj: 760 }, z: 46 }, howitzer: { ...TOWER, name: 'Big Bertha', w1: { fx: 'shell', proj: 760 }, z: 34 },
    hall: { ...BARRACKS, name: 'Stone Circle' }, den: { ...BARRACKS, name: 'Hollow Trunk', living: true }, barracks: { ...BARRACKS, name: 'Bot Assembler' },
    sanctum: { ...CORE, name: 'Mountain Hall', w1: { fx: 'bolt', proj: 760 }, z: 60 }, heart: { ...CORE, name: 'Elder Tree', living: true, w1: { fx: 'spit', proj: 760 }, z: 60 }, core: { ...CORE, name: 'Mainframe', w1: { fx: 'bolt', proj: 760 }, z: 50 },
  };
  for (const [race, r] of Object.entries(K.RACES)) for (const k of ['core', 'barracks', 'tower']) K.BUILDINGS[r[k]].race = race;
  for (const [id, d] of Object.entries(K.BUILDINGS)) { d.id = id; d.bld = true; d.tags = []; if (d.w1) Object.assign(d.w1, { dmg: d.role === 'core' ? 170 : 125, cd: 1.05, range: 6.4 }); }
  for (const [id, d] of Object.entries(K.UNITS)) { d.id = id; d.unit = true; d.art = id; }
  // Which minions march in a wave. A Siegebot joins every third one.
  K.WAVE = ['mote', 'nipper', 'mote', 'rigger', 'rigger'];

  // ---- items ----
  // ad attack, ap magic, aspd attack speed, leech healing from attacks, cdr faster abilities.
  K.ITEMS = {
    boots: { name: 'Springy Boots', cost: 300, icon: 'boots', one: true, st: { speed: 16 }, desc: 'Walk 15% faster' },
    stick: { name: 'Sharp Stick', cost: 350, icon: 'stick', st: { ad: 13 }, desc: '+13 attack' },
    rune: { name: 'Glowing Rune', cost: 400, icon: 'bolt', st: { ap: 26, mregen: 1 }, desc: '+26 magic, +1 mana a second' },
    bark: { name: 'Bark Vest', cost: 450, icon: 'shield', st: { armor: 28, hp: 80 }, desc: '+28 armor, +80 health' },
    cloak: { name: 'Rune Cloak', cost: 450, icon: 'cloak', st: { ward: 32, hp: 80 }, desc: '+32 magic armor, +80 health' },
    battery: { name: 'Spare Battery', cost: 400, icon: 'battery', st: { mp: 220, mregen: 2.5 }, desc: '+220 mana, +2.5 mana a second' },
    gloves: { name: 'Quick Gloves', cost: 850, icon: 'claws', st: { aspd: 0.32, ad: 8 }, desc: '32% faster attacks, +8 attack' },
    fan: { name: 'Cooling Fan', cost: 900, icon: 'fan', st: { cdr: 0.2, ap: 22, mp: 100 }, desc: 'Abilities ready 20% sooner, +22 magic, +100 mana' },
    thorn: { name: 'Thirsty Thorn', cost: 1000, icon: 'thorn', st: { ad: 20, leech: 0.12 }, desc: '+20 attack, attacks heal you for 12%' },
    heart: { name: 'Mountain Heart', cost: 1100, icon: 'heart', st: { hp: 420, regen: 5 }, desc: '+420 health, +5 health a second' },
    hammer: { name: 'Big Hammer', cost: 1150, icon: 'slam', st: { ad: 42 }, desc: '+42 attack' },
    crown: { name: 'Crystal Crown', cost: 1250, icon: 'crown', st: { ap: 80 }, desc: '+80 magic' },
  };
  for (const [id, d] of Object.entries(K.ITEMS)) d.id = id;

  // think: seconds between decisions. aim: how far off, in tiles. nerve: how readily it fights. last: how often it waits for the finishing blow.
  K.LEVELS = {
    easy: { name: 'Easygoing', think: 0.7, aim: 1.5, skill: 0.35, nerve: 0.75, last: 0.2, gold: 0.8, note: 'Slow to react and often misses.' },
    normal: { name: 'Fair Fight', think: 0.4, aim: 0.75, skill: 0.7, nerve: 1, last: 0.6, gold: 1, note: 'Knows the game. Plays by the same rules as you.' },
    hard: { name: 'Merciless', think: 0.2, aim: 0.25, skill: 1, nerve: 0.95, last: 0.6, gold: 1.25, note: 'Quick, accurate, and earns a quarter more gold.' },
  };
})(globalThis.K = globalThis.K || {});
