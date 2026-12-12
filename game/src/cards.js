// The card library of the Lantern Archive. Cards are data: combat.js
// interprets the `fx` list, so a new card is one entry here.
// fx verbs: dmg, dmgAll, hits, block, draw, energy, poison, weak,
// vulnerable, strength, dexterity, heal, gold, exhaustSelf, retainBlock.

export const CARD_TYPES = {
  attack: { label: 'Attack', hue: '#c0392b' },
  skill: { label: 'Skill', hue: '#2471a3' },
  power: { label: 'Power', hue: '#7d3c98' },
};

export const CARDS = {
  // --- starter deck ---
  ember_strike: {
    name: 'Ember Strike', type: 'attack', cost: 1, rarity: 'starter', icon: 'flame',
    text: 'Deal 6 damage.', fx: [{ dmg: 6 }],
  },
  warding_page: {
    name: 'Warding Page', type: 'skill', cost: 1, rarity: 'starter', icon: 'page',
    text: 'Gain 5 Block.', fx: [{ block: 5 }],
  },
  lantern_swing: {
    name: 'Lantern Swing', type: 'attack', cost: 2, rarity: 'starter', icon: 'lantern',
    text: 'Deal 9 damage. Apply 1 Vulnerable.', fx: [{ dmg: 9 }, { vulnerable: 1 }],
  },
  // --- commons ---
  cinder_jab: {
    name: 'Cinder Jab', type: 'attack', cost: 0, rarity: 'common', icon: 'spark',
    text: 'Deal 4 damage.', fx: [{ dmg: 4 }],
  },
  twin_sparks: {
    name: 'Twin Sparks', type: 'attack', cost: 1, rarity: 'common', icon: 'sparks',
    text: 'Deal 4 damage twice.', fx: [{ dmg: 4, hits: 2 }],
  },
  ash_guard: {
    name: 'Ash Guard', type: 'skill', cost: 1, rarity: 'common', icon: 'shield',
    text: 'Gain 8 Block.', fx: [{ block: 8 }],
  },
  quick_index: {
    name: 'Quick Index', type: 'skill', cost: 1, rarity: 'common', icon: 'index',
    text: 'Draw 2 cards.', fx: [{ draw: 2 }],
  },
  soot_bomb: {
    name: 'Soot Bomb', type: 'attack', cost: 1, rarity: 'common', icon: 'bomb',
    text: 'Deal 5 damage to ALL enemies.', fx: [{ dmgAll: 5 }],
  },
  ink_splash: {
    name: 'Ink Splash', type: 'skill', cost: 1, rarity: 'common', icon: 'ink',
    text: 'Apply 2 Weak.', fx: [{ weak: 2 }],
  },
  marginalia: {
    name: 'Marginalia', type: 'skill', cost: 0, rarity: 'common', icon: 'quill',
    text: 'Gain 3 Block. Draw 1 card.', fx: [{ block: 3 }, { draw: 1 }],
  },
  kindling: {
    name: 'Kindling', type: 'skill', cost: 0, rarity: 'common', icon: 'twig',
    text: 'Gain 1 Energy. Exhaust.', fx: [{ energy: 1 }, { exhaustSelf: true }],
  },
  // --- uncommons ---
  venom_footnote: {
    name: 'Venom Footnote', type: 'skill', cost: 1, rarity: 'uncommon', icon: 'venom',
    text: 'Apply 5 Poison.', fx: [{ poison: 5 }],
  },
  heavy_tome: {
    name: 'Heavy Tome', type: 'attack', cost: 2, rarity: 'uncommon', icon: 'tome',
    text: 'Deal 14 damage.', fx: [{ dmg: 14 }],
  },
  glass_chapter: {
    name: 'Glass Chapter', type: 'skill', cost: 1, rarity: 'uncommon', icon: 'glass',
    text: 'Gain 11 Block. Exhaust.', fx: [{ block: 11 }, { exhaustSelf: true }],
  },
  expose_binding: {
    name: 'Expose Binding', type: 'skill', cost: 1, rarity: 'uncommon', icon: 'binding',
    text: 'Apply 2 Vulnerable. Draw 1 card.', fx: [{ vulnerable: 2 }, { draw: 1 }],
  },
  reckless_catalog: {
    name: 'Reckless Catalog', type: 'attack', cost: 1, rarity: 'uncommon', icon: 'catalog',
    text: 'Deal 8 damage. Draw 1 card.', fx: [{ dmg: 8 }, { draw: 1 }],
  },
  second_wick: {
    name: 'Second Wick', type: 'skill', cost: 1, rarity: 'uncommon', icon: 'wick',
    text: 'Gain 2 Energy. Exhaust.', fx: [{ energy: 2 }, { exhaustSelf: true }],
  },
  siphon_ink: {
    name: 'Siphon Ink', type: 'attack', cost: 1, rarity: 'uncommon', icon: 'siphon',
    text: 'Deal 7 damage. Heal 3 HP.', fx: [{ dmg: 7 }, { heal: 3 }],
  },
  // --- rares ---
  pyre_of_verses: {
    name: 'Pyre of Verses', type: 'attack', cost: 3, rarity: 'rare', icon: 'pyre',
    text: 'Deal 11 damage to ALL enemies. Apply 2 Vulnerable to ALL.',
    fx: [{ dmgAll: 11 }, { vulnerableAll: 2 }],
  },
  storm_of_pages: {
    name: 'Storm of Pages', type: 'attack', cost: 2, rarity: 'rare', icon: 'storm',
    text: 'Deal 3 damage 4 times.', fx: [{ dmg: 3, hits: 4 }],
  },
  archivists_oath: {
    name: "Archivist's Oath", type: 'skill', cost: 2, rarity: 'rare', icon: 'oath',
    text: 'Gain 14 Block. Draw 2 cards.', fx: [{ block: 14 }, { draw: 2 }],
  },
  // --- powers ---
  steady_flame: {
    name: 'Steady Flame', type: 'power', cost: 1, rarity: 'uncommon', icon: 'steady',
    text: 'Gain 2 Strength.', fx: [{ strength: 2 }],
  },
  wax_seal: {
    name: 'Wax Seal', type: 'power', cost: 1, rarity: 'uncommon', icon: 'seal',
    text: 'Gain 2 Dexterity.', fx: [{ dexterity: 2 }],
  },
  everburning_index: {
    name: 'Everburning Index', type: 'power', cost: 2, rarity: 'rare', icon: 'everburn',
    text: 'At the start of your turn, draw 1 extra card.', fx: [{ powerDraw: 1 }],
  },
  heart_of_coals: {
    name: 'Heart of Coals', type: 'power', cost: 2, rarity: 'rare', icon: 'heart',
    text: 'Gain 1 extra Energy each turn.', fx: [{ powerEnergy: 1 }],
  },
  // --- curse-ish ---
  damp_page: {
    name: 'Damp Page', type: 'skill', cost: 1, rarity: 'curse', icon: 'damp',
    text: 'Gain 2 Block. It smells of mildew.', fx: [{ block: 2 }],
  },
};

export const STARTER_DECK = [
  'ember_strike', 'ember_strike', 'ember_strike', 'ember_strike',
  'warding_page', 'warding_page', 'warding_page', 'warding_page',
  'lantern_swing', 'quick_index',
];

export function rewardPool() {
  return Object.keys(CARDS).filter((id) => {
    const r = CARDS[id].rarity;
    return r === 'common' || r === 'uncommon' || r === 'rare';
  });
}

export function rollRewardCards(rng, count, elite) {
  const pool = rewardPool();
  const picks = [];
  let guard = 0;
  while (picks.length < count && guard++ < 200) {
    const rarity = rng.weighted(elite
      ? [[45, 'common'], [40, 'uncommon'], [15, 'rare']]
      : [[62, 'common'], [30, 'uncommon'], [8, 'rare']]);
    const ofRarity = pool.filter((id) => CARDS[id].rarity === rarity);
    const id = rng.pick(ofRarity);
    if (!picks.includes(id)) picks.push(id);
  }
  return picks;
}

export function cardNeedsTarget(card) {
  return card.fx.some((f) =>
    f.dmg !== undefined || f.poison !== undefined ||
    f.weak !== undefined || f.vulnerable !== undefined);
}

export function upgradedCard(id) {
  // Upgrades are derived, never stored: +damage, +block, or -cost.
  const base = CARDS[id];
  if (!base || id.endsWith('+')) return null;
  const fx = base.fx.map((f) => {
    const out = { ...f };
    if (out.dmg !== undefined) out.dmg += 3;
    if (out.dmgAll !== undefined) out.dmgAll += 3;
    if (out.block !== undefined) out.block += 3;
    if (out.poison !== undefined) out.poison += 2;
    return out;
  });
  let cost = base.cost;
  if (cost >= 2 && !base.fx.some((f) => f.dmg || f.block)) cost -= 1;
  return { ...base, name: base.name + '+', cost, fx, upgraded: true };
}

export function cardById(id) {
  if (id.endsWith('+')) {
    const up = upgradedCard(id.slice(0, -1));
    if (up) return up;
  }
  return CARDS[id];
}

export function cardText(card) {
  if (!card.upgraded) return card.text;
  const parts = [];
  for (const f of card.fx) {
    if (f.dmg !== undefined) parts.push(`Deal ${f.dmg} damage${f.hits > 1 ? ` ${f.hits} times` : ''}.`);
    if (f.dmgAll !== undefined) parts.push(`Deal ${f.dmgAll} damage to ALL enemies.`);
    if (f.block !== undefined) parts.push(`Gain ${f.block} Block.`);
    if (f.draw !== undefined) parts.push(`Draw ${f.draw} card${f.draw > 1 ? 's' : ''}.`);
    if (f.energy !== undefined) parts.push(`Gain ${f.energy} Energy.`);
    if (f.poison !== undefined) parts.push(`Apply ${f.poison} Poison.`);
    if (f.weak !== undefined) parts.push(`Apply ${f.weak} Weak.`);
    if (f.vulnerable !== undefined) parts.push(`Apply ${f.vulnerable} Vulnerable.`);
    if (f.vulnerableAll !== undefined) parts.push(`Apply ${f.vulnerableAll} Vulnerable to ALL.`);
    if (f.strength !== undefined) parts.push(`Gain ${f.strength} Strength.`);
    if (f.dexterity !== undefined) parts.push(`Gain ${f.dexterity} Dexterity.`);
    if (f.heal !== undefined) parts.push(`Heal ${f.heal} HP.`);
    if (f.powerDraw !== undefined) parts.push('At the start of your turn, draw 1 extra card.');
    if (f.powerEnergy !== undefined) parts.push('Gain 1 extra Energy each turn.');
    if (f.exhaustSelf) parts.push('Exhaust.');
  }
  return parts.join(' ');
}
