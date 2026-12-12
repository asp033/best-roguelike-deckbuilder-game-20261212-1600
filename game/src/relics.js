// Relics: small permanent rules the archivist carries up the spire.
// Hooks are read by combat.js and main.js by id.

export const RELICS = {
  brass_lantern: {
    name: 'Brass Lantern', icon: '🏮',
    text: 'Start each combat with 1 extra Energy on turn 1.',
  },
  iron_bookmark: {
    name: 'Iron Bookmark', icon: '🔖',
    text: 'Start each combat with 6 Block.',
  },
  quill_of_embers: {
    name: 'Quill of Embers', icon: '🪶',
    text: 'Your first Attack each turn deals 3 more damage.',
  },
  coin_purse: {
    name: 'Coin Purse', icon: '👛',
    text: 'Enemies drop 25% more gold.',
  },
  vellum_heart: {
    name: 'Vellum Heart', icon: '💛',
    text: 'Heal 4 HP after each combat.',
  },
  lens_of_weakness: {
    name: 'Lens of Weakness', icon: '🔍',
    text: 'Enemies start combat with 1 Vulnerable.',
  },
  pocket_index: {
    name: 'Pocket Index', icon: '🗂',
    text: 'Draw 1 extra card on turn 1.',
  },
  wax_crown: {
    name: 'Wax Crown', icon: '👑',
    text: 'Gain 10 max HP. Heal 10 HP.',
  },
};

export function rollRelic(rng, owned) {
  const pool = Object.keys(RELICS).filter((id) => !owned.includes(id));
  return pool.length ? rng.pick(pool) : null;
}

// Mystery-room events: choices with outcomes applied by main.js.
export const EVENTS = [
  {
    id: 'singing_shelf',
    title: 'The Singing Shelf',
    body: 'A shelf hums a lullaby in a language of dust. One book leans toward you, warm as a held hand.',
    choices: [
      { label: 'Take the warm book', detail: 'Gain a random card', fx: 'gainCard' },
      { label: 'Listen a while', detail: 'Heal 10 HP', fx: 'heal10' },
      { label: 'Walk away', detail: 'Nothing happens', fx: 'none' },
    ],
  },
  {
    id: 'flooded_vault',
    title: 'The Flooded Vault',
    body: 'Ink-black water laps at a vault door. Coins glint below the surface, and something glints back.',
    choices: [
      { label: 'Wade in', detail: 'Gain 60 gold, lose 6 HP', fx: 'goldForHp' },
      { label: 'Skim the surface', detail: 'Gain 25 gold', fx: 'gold25' },
      { label: 'Leave it', detail: 'Nothing happens', fx: 'none' },
    ],
  },
  {
    id: 'mirror_reader',
    title: 'The Mirror Reader',
    body: 'Your reflection reads a book you have never opened. It offers to trade a page of yours for one of its own.',
    choices: [
      { label: 'Trade a page', detail: 'Remove a card from your deck', fx: 'removeCard' },
      { label: 'Ask for a blessing', detail: 'Upgrade a random card', fx: 'upgradeRandom' },
      { label: 'Close the mirror', detail: 'Nothing happens', fx: 'none' },
    ],
  },
  {
    id: 'candle_shrine',
    title: 'Shrine of a Thousand Candles',
    body: 'Every candle here was lit for a reader who never came back. One flame bends toward your lantern.',
    choices: [
      { label: 'Share your flame', detail: 'Gain a relic, lose 5 HP', fx: 'relicForHp' },
      { label: 'Warm your hands', detail: 'Heal 14 HP', fx: 'heal14' },
      { label: 'Bow and go', detail: 'Nothing happens', fx: 'none' },
    ],
  },
];
