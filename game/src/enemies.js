// The denizens of the Lantern Archive. Each enemy cycles a pattern of
// intents; the intent is always shown before it lands, so the player
// plans around it. Intent kinds: attack, multi, block, buff, debuff,
// summon. `art` names a drawing in art.js.

export const ENEMIES = {
  dust_moth: {
    name: 'Dust Moth', hp: [24, 30], art: 'moth', tint: '#b8a88a',
    pattern: [
      { kind: 'attack', amount: 6 },
      { kind: 'attack', amount: 6 },
      { kind: 'debuff', status: 'weak', amount: 1 },
    ],
  },
  ink_imp: {
    name: 'Ink Imp', hp: [26, 34], art: 'imp', tint: '#5d6d7e',
    pattern: [
      { kind: 'attack', amount: 7 },
      { kind: 'block', amount: 8 },
      { kind: 'attack', amount: 9 },
    ],
  },
  shelf_golem: {
    name: 'Shelf Golem', hp: [44, 54], art: 'golem', tint: '#8a6d4b',
    pattern: [
      { kind: 'block', amount: 10 },
      { kind: 'attack', amount: 11 },
      { kind: 'attack', amount: 11 },
      { kind: 'buff', status: 'strength', amount: 2 },
    ],
  },
  candle_wraith: {
    name: 'Candle Wraith', hp: [34, 42], art: 'wraith', tint: '#d4ac0d',
    pattern: [
      { kind: 'multi', amount: 3, hits: 3 },
      { kind: 'debuff', status: 'vulnerable', amount: 1 },
      { kind: 'attack', amount: 12 },
    ],
  },
  bookmark_serpent: {
    name: 'Bookmark Serpent', hp: [38, 46], art: 'serpent', tint: '#229954',
    pattern: [
      { kind: 'attack', amount: 8 },
      { kind: 'debuff', status: 'poison', amount: 3 },
      { kind: 'attack', amount: 8 },
    ],
  },
  // --- elites ---
  catalog_knight: {
    name: 'Catalog Knight', hp: [78, 88], art: 'knight', tint: '#a93226', elite: true,
    pattern: [
      { kind: 'attack', amount: 13 },
      { kind: 'block', amount: 14 },
      { kind: 'multi', amount: 5, hits: 3 },
      { kind: 'buff', status: 'strength', amount: 2 },
    ],
  },
  twin_librarians: {
    name: 'Twin Librarian', hp: [52, 60], art: 'librarian', tint: '#6c3483', elite: true,
    pattern: [
      { kind: 'attack', amount: 9 },
      { kind: 'debuff', status: 'weak', amount: 2 },
      { kind: 'attack', amount: 11 },
      { kind: 'block', amount: 12 },
    ],
  },
  // --- boss ---
  the_ashen_curator: {
    name: 'The Ashen Curator', hp: [150, 150], art: 'curator', tint: '#922b21', boss: true,
    pattern: [
      { kind: 'attack', amount: 14 },
      { kind: 'multi', amount: 4, hits: 4 },
      { kind: 'block', amount: 18 },
      { kind: 'debuff', status: 'vulnerable', amount: 2 },
      { kind: 'attack', amount: 18 },
      { kind: 'buff', status: 'strength', amount: 3 },
    ],
  },
};

export const ENCOUNTERS = {
  normal: [
    ['dust_moth', 'dust_moth'],
    ['ink_imp'],
    ['dust_moth', 'ink_imp'],
    ['shelf_golem'],
    ['candle_wraith'],
    ['bookmark_serpent'],
    ['ink_imp', 'ink_imp'],
    ['dust_moth', 'candle_wraith'],
    ['shelf_golem', 'dust_moth'],
    ['bookmark_serpent', 'ink_imp'],
  ],
  elite: [
    ['catalog_knight'],
    ['twin_librarians', 'twin_librarians'],
    ['catalog_knight', 'dust_moth'],
  ],
  boss: [['the_ashen_curator']],
};

export function intentLabel(intent) {
  switch (intent.kind) {
    case 'attack': return `⚔ ${intent.amount}`;
    case 'multi': return `⚔ ${intent.amount}×${intent.hits}`;
    case 'block': return `🛡 ${intent.amount}`;
    case 'buff': return `▲ +${intent.amount} Str`;
    case 'debuff': return `☠ ${intent.status} ${intent.amount}`;
    default: return '?';
  }
}

export function intentText(intent) {
  switch (intent.kind) {
    case 'attack': return `Intends to attack for ${intent.amount}`;
    case 'multi': return `Intends to attack ${intent.hits} times for ${intent.amount}`;
    case 'block': return `Intends to gain ${intent.amount} Block`;
    case 'buff': return `Intends to gain ${intent.amount} Strength`;
    case 'debuff': return `Intends to apply ${intent.amount} ${intent.status}`;
    default: return 'Intends something unknown';
  }
}
