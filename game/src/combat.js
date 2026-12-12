// Combat engine: turns, energy, block, statuses and enemy intents.
// Pure logic — ui.js renders the state, main.js feeds it input.
// Every mutation appends to `events` so the UI can animate floaters.

import { cardById, cardNeedsTarget } from './cards.js';
import { ENEMIES } from './enemies.js';

export function startCombat(run, enemyIds, rng) {
  const enemies = enemyIds.map((id, i) => {
    const def = ENEMIES[id];
    const hp = rng.int(def.hp[0], def.hp[1]);
    return {
      uid: 'e' + i, defId: id, name: def.name, art: def.art, tint: def.tint,
      hp, maxHp: hp, block: 0, strength: 0,
      poison: 0, weak: 0, vulnerable: 0,
      pattern: def.pattern, step: rng.int(0, def.pattern.length - 1),
      intent: null, elite: !!def.elite, boss: !!def.boss, dead: false,
    };
  });
  const combat = {
    rng,
    turn: 0,
    energy: 0,
    maxEnergy: 3,
    playerBlock: 0,
    strength: 0,
    dexterity: 0,
    weak: 0,
    vulnerable: 0,
    powerDraw: 0,
    powerEnergy: 0,
    firstAttackUsed: false,
    enemies,
    drawPile: rng.shuffle(run.deck.slice()),
    hand: [],
    discardPile: [],
    exhaustPile: [],
    events: [],
    over: false,
    won: false,
  };
  if (run.relics.includes('iron_bookmark')) combat.playerBlock += 6;
  if (run.relics.includes('lens_of_weakness')) {
    for (const e of enemies) e.vulnerable += 1;
  }
  beginPlayerTurn(run, combat, true);
  return combat;
}

export function beginPlayerTurn(run, combat, first = false) {
  combat.turn += 1;
  combat.firstAttackUsed = false;
  if (!first) combat.playerBlock = 0;
  combat.maxEnergy = 3 + combat.powerEnergy;
  combat.energy = combat.maxEnergy;
  if (first && run.relics.includes('brass_lantern')) combat.energy += 1;
  let draw = 5 + combat.powerDraw;
  if (first && run.relics.includes('pocket_index')) draw += 1;
  drawCards(combat, draw);
  for (const e of combat.enemies) {
    if (!e.dead) e.intent = e.pattern[e.step % e.pattern.length];
  }
  combat.events.push({ kind: 'turn', text: `Turn ${combat.turn}` });
}

export function drawCards(combat, count) {
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= 10) return;
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) return;
      combat.drawPile = combat.rng.shuffle(combat.discardPile);
      combat.discardPile = [];
      combat.events.push({ kind: 'shuffle', text: 'Discard shuffled into deck' });
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

export function canPlay(combat, handIndex) {
  const card = cardById(combat.hand[handIndex]);
  return !combat.over && card && card.cost <= combat.energy;
}

export function playCard(run, combat, handIndex, targetUid) {
  const cardId = combat.hand[handIndex];
  const card = cardById(cardId);
  if (!card || card.cost > combat.energy || combat.over) return false;
  let target = combat.enemies.find((e) => e.uid === targetUid && !e.dead);
  if (cardNeedsTarget(card) && !target) {
    target = combat.enemies.find((e) => !e.dead);
  }
  combat.energy -= card.cost;
  combat.hand.splice(handIndex, 1);
  combat.events.push({ kind: 'play', text: `Played ${card.name}`, card: cardId });
  let exhaust = card.type === 'power';
  for (const fx of card.fx) {
    if (fx.exhaustSelf) exhaust = true;
    applyFx(run, combat, card, fx, target);
  }
  if (card.type === 'attack') combat.firstAttackUsed = true;
  if (exhaust) combat.exhaustPile.push(cardId);
  else combat.discardPile.push(cardId);
  checkEnd(run, combat);
  return true;
}

function applyFx(run, combat, card, fx, target) {
  if (fx.dmg !== undefined && target) {
    const hits = fx.hits || 1;
    for (let h = 0; h < hits && !target.dead; h++) {
      let amount = fx.dmg + combat.strength;
      if (card.type === 'attack' && !combat.firstAttackUsed &&
          run.relics.includes('quill_of_embers')) amount += 3;
      if (combat.weak > 0) amount = Math.floor(amount * 0.75);
      if (target.vulnerable > 0) amount = Math.floor(amount * 1.5);
      damageEnemy(combat, target, amount);
    }
  }
  if (fx.dmgAll !== undefined) {
    for (const e of combat.enemies) {
      if (e.dead) continue;
      let amount = fx.dmgAll + combat.strength;
      if (combat.weak > 0) amount = Math.floor(amount * 0.75);
      if (e.vulnerable > 0) amount = Math.floor(amount * 1.5);
      damageEnemy(combat, e, amount);
    }
  }
  if (fx.block !== undefined) {
    const gained = fx.block + combat.dexterity;
    combat.playerBlock += gained;
    combat.events.push({ kind: 'block', who: 'player', amount: gained, text: `+${gained} Block` });
  }
  if (fx.draw !== undefined) drawCards(combat, fx.draw);
  if (fx.energy !== undefined) {
    combat.energy += fx.energy;
    combat.events.push({ kind: 'energy', text: `+${fx.energy} Energy` });
  }
  if (fx.poison !== undefined && target) addStatus(combat, target, 'poison', fx.poison);
  if (fx.weak !== undefined && target) addStatus(combat, target, 'weak', fx.weak);
  if (fx.vulnerable !== undefined && target) addStatus(combat, target, 'vulnerable', fx.vulnerable);
  if (fx.vulnerableAll !== undefined) {
    for (const e of combat.enemies) if (!e.dead) addStatus(combat, e, 'vulnerable', fx.vulnerableAll);
  }
  if (fx.strength !== undefined) {
    combat.strength += fx.strength;
    combat.events.push({ kind: 'buff', who: 'player', text: `+${fx.strength} Strength` });
  }
  if (fx.dexterity !== undefined) {
    combat.dexterity += fx.dexterity;
    combat.events.push({ kind: 'buff', who: 'player', text: `+${fx.dexterity} Dexterity` });
  }
  if (fx.heal !== undefined) {
    run.hp = Math.min(run.maxHp, run.hp + fx.heal);
    combat.events.push({ kind: 'heal', who: 'player', amount: fx.heal, text: `+${fx.heal} HP` });
  }
  if (fx.powerDraw !== undefined) combat.powerDraw += fx.powerDraw;
  if (fx.powerEnergy !== undefined) combat.powerEnergy += fx.powerEnergy;
}

function addStatus(combat, enemy, status, amount) {
  enemy[status] += amount;
  combat.events.push({
    kind: 'status', who: enemy.uid, status, amount,
    text: `${enemy.name}: +${amount} ${status}`,
  });
}

export function damageEnemy(combat, enemy, amount) {
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  combat.events.push({
    kind: 'damage', who: enemy.uid, amount: dealt, blocked,
    text: dealt > 0 ? `-${dealt}` : 'Blocked',
  });
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.hp = 0;
    enemy.dead = true;
    combat.events.push({ kind: 'death', who: enemy.uid, text: `${enemy.name} crumbles to ash` });
  }
}

export function damagePlayer(run, combat, amount) {
  const blocked = Math.min(combat.playerBlock, amount);
  combat.playerBlock -= blocked;
  const dealt = amount - blocked;
  run.hp -= dealt;
  combat.events.push({
    kind: 'damage', who: 'player', amount: dealt, blocked,
    text: dealt > 0 ? `-${dealt}` : 'Blocked',
  });
  if (run.hp <= 0) {
    run.hp = 0;
    combat.over = true;
    combat.won = false;
  }
}

// End turn: discard hand, poison ticks, enemies act on their intents,
// statuses decay, then a fresh player turn begins.
export function endTurn(run, combat) {
  if (combat.over) return;
  combat.discardPile.push(...combat.hand);
  combat.hand = [];
  for (const e of combat.enemies) {
    if (e.dead) continue;
    if (e.poison > 0) {
      e.hp -= e.poison;
      combat.events.push({ kind: 'poison', who: e.uid, amount: e.poison, text: `☠ -${e.poison}` });
      e.poison = Math.max(0, e.poison - 1);
      if (e.hp <= 0) {
        e.hp = 0;
        e.dead = true;
        combat.events.push({ kind: 'death', who: e.uid, text: `${e.name} dissolves in venom ink` });
      }
    }
  }
  if (checkEnd(run, combat)) return;
  for (const e of combat.enemies) {
    if (e.dead || combat.over) continue;
    e.block = 0;
    const intent = e.intent;
    e.step += 1;
    if (!intent) continue;
    if (intent.kind === 'attack' || intent.kind === 'multi') {
      const hits = intent.hits || 1;
      for (let h = 0; h < hits && !combat.over; h++) {
        let amount = intent.amount + e.strength;
        if (e.weak > 0) amount = Math.floor(amount * 0.75);
        if (combat.vulnerable > 0) amount = Math.floor(amount * 1.5);
        damagePlayer(run, combat, amount);
      }
    } else if (intent.kind === 'block') {
      e.block += intent.amount;
      combat.events.push({ kind: 'block', who: e.uid, amount: intent.amount, text: `+${intent.amount} Block` });
    } else if (intent.kind === 'buff') {
      e.strength += intent.amount;
      combat.events.push({ kind: 'buff', who: e.uid, text: `${e.name} +${intent.amount} Strength` });
    } else if (intent.kind === 'debuff') {
      if (intent.status === 'poison') {
        // Serpent venom bites immediately and lingers as Weak next turn.
        damagePlayer(run, combat, intent.amount);
        combat.weak += 1;
        combat.events.push({ kind: 'status', who: 'player', text: 'You are Weakened' });
      } else {
        combat[intent.status] += intent.amount;
        combat.events.push({
          kind: 'status', who: 'player',
          text: `You gain ${intent.amount} ${intent.status}`,
        });
      }
    }
  }
  if (combat.over) return;
  if (combat.weak > 0) combat.weak -= 1;
  if (combat.vulnerable > 0) combat.vulnerable -= 1;
  for (const e of combat.enemies) {
    if (e.weak > 0) e.weak -= 1;
    if (e.vulnerable > 0) e.vulnerable -= 1;
  }
  beginPlayerTurn(run, combat);
}

export function checkEnd(run, combat) {
  if (combat.enemies.every((e) => e.dead)) {
    combat.over = true;
    combat.won = true;
    combat.events.push({ kind: 'victory', text: 'Victory' });
    return true;
  }
  if (run.hp <= 0) {
    combat.over = true;
    combat.won = false;
    return true;
  }
  return false;
}

export function combatGold(run, combat, rng) {
  let gold = 0;
  for (const e of combat.enemies) {
    gold += e.boss ? 120 : e.elite ? rng.int(35, 55) : rng.int(12, 24);
  }
  if (run.relics.includes('coin_purse')) gold = Math.floor(gold * 1.25);
  return gold;
}
