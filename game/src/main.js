// The Lantern Archive — a roguelike deckbuilder.
// You are the Archivist. Climb eight floors of a burning library,
// build a deck from the pages you salvage, and face the Ashen Curator.
// State machine + input live here; combat.js fights, ui.js draws.

import { makeRng, seedFromString } from './rng.js';
import { STARTER_DECK, cardById, cardNeedsTarget, rollRewardCards } from './cards.js';
import { ENCOUNTERS } from './enemies.js';
import { generateMap } from './mapgen.js';
import { RELICS, EVENTS, rollRelic } from './relics.js';
import {
  startCombat, playCard, endTurn, canPlay, combatGold,
} from './combat.js';
import { backdropArt, heroArt } from './art.js';
import { cardHtml, topbarHtml, heroHtml, enemyHtml, mapHtml, deckOverlayHtml, esc } from './ui.js';
import { sfx, setMuted } from './audio.js';

const stage = document.getElementById('stage');
const backdropEl = document.getElementById('backdrop');
const topbarEl = document.getElementById('topbar');
const screenEl = document.getElementById('screen');
const overlayEl = document.getElementById('overlay');
const toastEl = document.getElementById('toast');

let screen = 'title';
let run = null;
let combat = null;
let selectedCard = -1;
let reward = null;
let shop = null;
let currentEvent = null;
let overlayMode = null; // null | 'deck' | 'remove' | 'upgrade' | 'pile'
let toastTimer = null;

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stage.style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();

function toast(text) {
  toastEl.textContent = text;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
}

function newRun(seed) {
  const rng = makeRng(seed);
  run = {
    seed, rng,
    hp: 72, maxHp: 72, gold: 99,
    deck: STARTER_DECK.slice(),
    relics: ['brass_lantern'],
    map: generateMap(rng),
    nodeId: null, floor: 0,
    kills: 0, cardsPlayed: 0, muted: false,
  };
  run.nodeId = run.map.startId;
  combat = null;
  selectedCard = -1;
}

function render() {
  const variant = screen === 'combat' && combat && combat.enemies.some((e) => e.boss)
    ? 'boss' : screen === 'shop' ? 'shop' : screen === 'rest' ? 'rest' : 'normal';
  backdropEl.innerHTML = backdropArt(variant);
  topbarEl.innerHTML = topbarHtml(run, screen);
  const views = {
    title: titleView, map: mapView, combat: combatView, reward: rewardView,
    shop: shopView, rest: restView, event: eventView,
    victory: () => endView(true), defeat: () => endView(false),
  };
  screenEl.innerHTML = views[screen]();
  renderOverlay();
}

function renderOverlay() {
  if (!overlayMode || !run) {
    overlayEl.innerHTML = '';
    return;
  }
  if (overlayMode === 'deck') {
    overlayEl.innerHTML = deckOverlayHtml('Your Deck', run.deck, false);
  } else if (overlayMode === 'remove') {
    overlayEl.innerHTML = deckOverlayHtml('Remove a card from your deck', run.deck, true);
  } else if (overlayMode === 'upgrade') {
    overlayEl.innerHTML = deckOverlayHtml('Upgrade a card', run.deck, true);
  } else if (overlayMode === 'draw' && combat) {
    overlayEl.innerHTML = deckOverlayHtml('Draw Pile', combat.drawPile, false);
  } else if (overlayMode === 'discard' && combat) {
    overlayEl.innerHTML = deckOverlayHtml('Discard Pile', combat.discardPile, false);
  }
}

/* ---------------- title ---------------- */

function titleView() {
  return `<div class="title-screen">
    <div>
      <h1 class="title">The Lantern Archive</h1>
      <p class="subtitle">The library is burning from the top down. Climb, salvage pages,<br>
      and put out the Ashen Curator before the last story is ash.</p>
    </div>
    <div class="title-hero">${heroArt()}</div>
    <div class="howto">
      <div class="chip"><b>🃏 Build a deck</b>Win fights, draft 1 of 3 cards, cut the weak pages at shops.</div>
      <div class="chip"><b>⚡ Spend energy</b>3 Energy a turn. Watch enemy intents before you commit.</div>
      <div class="chip"><b>🗼 Choose your road</b>Elites, shops, rests and mysteries — the boss waits at the top.</div>
    </div>
    <button class="bigbtn" data-action="start">🏮 Begin the Climb</button>
    <div class="subtitle" style="font-size:14.5px">Mouse or keys 1–9 to play cards · E ends turn · D views deck · M views map</div>
  </div>`;
}

/* ---------------- map ---------------- */

function mapView() {
  return `<div class="map-screen">
    <h2>🗼 The Climb — Floor ${run.floor + 1} of 9</h2>
    <div class="map-hint">Choose a glowing room. Every road ends at the Ashen Curator's reading room.</div>
    ${mapHtml(run.map, run.nodeId)}
  </div>`;
}

function enterNode(nodeId) {
  const node = run.map.byId[nodeId];
  run.nodeId = nodeId;
  node.visited = true;
  run.floor = Math.max(0, node.floor);
  sfx.click();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    const table = ENCOUNTERS[node.type === 'boss' ? 'boss' : node.type];
    const encounter = run.rng.pick(table);
    combat = startCombat(run, encounter, run.rng);
    combat.nodeType = node.type;
    selectedCard = -1;
    screen = 'combat';
    drainEvents();
  } else if (node.type === 'shop') {
    openShop();
    screen = 'shop';
  } else if (node.type === 'rest') {
    screen = 'rest';
  } else if (node.type === 'event') {
    currentEvent = run.rng.pick(EVENTS);
    screen = 'event';
  }
  render();
}

/* ---------------- combat ---------------- */

function enemyLeft(index, count) {
  const span = 560;
  const startX = 1280 - 180 - span;
  if (count === 1) return startX + span / 2 - 60;
  return startX + (span / (count - 1)) * index - 60;
}

function combatView() {
  const enemies = combat.enemies.map((e, i) =>
    enemyHtml(e, enemyLeft(i, combat.enemies.length), selectedCard >= 0 && !e.dead)).join('');
  const log = combat.log.slice(-6).map((line) => `<div>${esc(line)}</div>`).join('');
  const hand = combat.hand.map((id, i) => {
    const card = cardById(id);
    const mid = (combat.hand.length - 1) / 2;
    const rot = (i - mid) * 4.2;
    const lift = Math.abs(i - mid) * 7;
    return cardHtml(id, {
      data: i,
      hotkey: i < 9 ? String(i + 1) : '',
      unplayable: card.cost > combat.energy,
      selected: i === selectedCard,
      style: `transform: rotate(${rot}deg) translateY(${lift}px); z-index:${i + 1}`,
    });
  }).join('');
  const hint = selectedCard >= 0
    ? 'Choose a target — click an enemy (or press Esc to cancel)'
    : 'Click a card to play it · keys 1–9 · E ends turn';
  return `<div class="combat-screen">
    <div class="turn-banner">— Turn ${combat.turn} — ${combat.nodeType === 'boss' ? '☠ The Ashen Curator ☠' : combat.nodeType === 'elite' ? '♛ Elite ♛' : ''}</div>
    <div class="combat-log">${log}</div>
    <div class="arena">${heroHtml(run, combat)}${enemies}</div>
    <div class="hand-zone">
      <div class="energy-orb" title="Energy: spend it to play cards">
        <div class="energy-num">${combat.energy}/${combat.maxEnergy}</div>
        <div class="energy-word">Energy</div>
      </div>
      <div class="pile draw-pile" data-action="pile-draw" title="Draw pile">
        <div class="pile-stack">🂠</div>Draw · ${combat.drawPile.length}
      </div>
      <div class="hand">${hand}</div>
      <div class="pile discard-pile" data-action="pile-discard" title="Discard pile">
        <div class="pile-stack">🗑</div>Discard · ${combat.discardPile.length}
      </div>
      <button class="end-turn" data-action="end-turn">End Turn<small>${hint}</small></button>
    </div>
  </div>`;
}

function drainEvents() {
  if (!combat.log) combat.log = [];
  const fresh = combat.events.splice(0, combat.events.length);
  for (const event of fresh) {
    if (event.kind === 'play' || event.kind === 'death' || event.kind === 'shuffle' ||
        event.kind === 'turn' || event.kind === 'status' || event.kind === 'buff') {
      combat.log.push(event.text);
    }
    if (event.kind === 'damage' && event.amount > 0) sfx.hit();
    if (event.kind === 'damage' && event.who === 'player' && event.amount > 0) sfx.hurt();
    if (event.kind === 'block') sfx.block();
    if (event.kind === 'heal') sfx.heal();
    if (event.kind === 'death') { sfx.death(); run.kills += 1; }
    if (['damage', 'block', 'heal', 'poison'].includes(event.kind)) {
      spawnFloater(event);
    }
  }
  if (combat.log.length > 40) combat.log = combat.log.slice(-40);
}

function spawnFloater(event) {
  const el = document.getElementById('fighter-' + event.who);
  if (!el) return;
  const x = el.offsetLeft + el.offsetWidth / 2;
  const y = el.offsetTop + 60;
  const div = document.createElement('div');
  div.className = 'floater ' + event.kind;
  div.style.left = x + 'px';
  div.style.top = y + 'px';
  div.textContent = event.text;
  screenEl.appendChild(div);
  if (event.kind === 'damage' && event.amount > 0) {
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
  }
  setTimeout(() => div.remove(), 1200);
}

function tryPlayCard(handIndex) {
  if (!combat || combat.over) return;
  const card = cardById(combat.hand[handIndex]);
  if (!card) return;
  if (card.cost > combat.energy) {
    toast(`Not enough Energy for ${card.name} (needs ${card.cost})`);
    return;
  }
  const alive = combat.enemies.filter((e) => !e.dead);
  if (cardNeedsTarget(card) && alive.length > 1) {
    selectedCard = handIndex;
    render();
    toast('Choose a target');
    return;
  }
  doPlay(handIndex, alive[0] && alive[0].uid);
}

function doPlay(handIndex, targetUid) {
  sfx.playCard();
  run.cardsPlayed += 1;
  selectedCard = -1;
  playCard(run, combat, handIndex, targetUid);
  render();
  drainEvents();
  afterCombatAction();
}

function afterCombatAction() {
  if (!combat.over) return;
  if (!combat.won) {
    sfx.defeat();
    setTimeout(() => { screen = 'defeat'; render(); }, 900);
    return;
  }
  sfx.victory();
  const gold = combatGold(run, combat, run.rng);
  run.gold += gold;
  if (run.relics.includes('vellum_heart')) {
    run.hp = Math.min(run.maxHp, run.hp + 4);
  }
  const elite = combat.nodeType === 'elite';
  const boss = combat.nodeType === 'boss';
  reward = {
    gold,
    cards: boss ? [] : rollRewardCards(run.rng, 3, elite),
    relic: elite || boss ? rollRelic(run.rng, run.relics) : null,
    boss,
    taken: false,
  };
  setTimeout(() => { screen = 'reward'; render(); }, 1000);
}

/* ---------------- reward ---------------- */

function rewardView() {
  const cards = reward.cards.map((id, i) =>
    `<div>${cardHtml(id, { pickable: true, data: i })}</div>`).join('');
  const relic = reward.relic ? `<div class="relic-banner panel">
      <span class="relic-icon">${RELICS[reward.relic].icon}</span>
      <span>Relic claimed: <b>${esc(RELICS[reward.relic].name)}</b><br>
      <span style="font-size:15px">${esc(RELICS[reward.relic].text)}</span></span>
    </div>` : '';
  return `<div class="center-screen">
    <h2>${reward.boss ? '☠ The Curator Falls ☠' : '⚔ Victory ⚔'}</h2>
    <div class="lede">You salvage <b style="color:#f5c86b">🪙 ${reward.gold} gold</b> from the ashes.
      ${reward.boss ? 'The Archive breathes again.' : 'Add one page to your deck — or leave them all to burn.'}</div>
    ${relic}
    ${reward.cards.length ? `<div class="card-row">${cards}</div>` : ''}
    <button class="ghostbtn" data-action="skip-reward">${reward.boss ? 'Read the last page →' : 'Skip — take no card'}</button>
  </div>`;
}

function claimReward(cardId) {
  if (reward.relic && !run.relics.includes(reward.relic)) {
    run.relics.push(reward.relic);
    if (reward.relic === 'wax_crown') {
      run.maxHp += 10;
      run.hp = Math.min(run.maxHp, run.hp + 10);
    }
  }
  if (cardId) {
    run.deck.push(cardId);
    toast(`Added ${cardById(cardId).name} to your deck`);
  }
  sfx.coin();
  if (reward.boss) {
    screen = 'victory';
  } else {
    screen = 'map';
  }
  reward = null;
  combat = null;
  render();
}

/* ---------------- shop ---------------- */

function openShop() {
  const cards = rollRewardCards(run.rng, 3, false);
  shop = {
    cards: cards.map((id) => ({
      id,
      price: cardById(id).rarity === 'rare' ? 150
        : cardById(id).rarity === 'uncommon' ? 95 : 55,
      sold: false,
    })),
    relic: rollRelic(run.rng, run.relics),
    relicPrice: 160,
    removePrice: 75,
    removed: false,
  };
}

function shopView() {
  const cards = shop.cards.map((item, i) => `<div>
      ${cardHtml(item.id, { pickable: !item.sold, static: item.sold, data: item.sold ? undefined : 'shop' + i })}
      <div class="price-tag${run.gold < item.price ? ' cant' : ''}">${item.sold ? 'Sold' : `🪙 ${item.price} gold`}</div>
    </div>`).join('');
  const relicBtn = shop.relic ? `<button class="service-btn" data-action="buy-relic"
      ${run.gold < shop.relicPrice ? 'disabled' : ''}>
      <b>${RELICS[shop.relic].icon} ${esc(RELICS[shop.relic].name)} — 🪙 ${shop.relicPrice}</b>
      <span>${esc(RELICS[shop.relic].text)}</span></button>` : '';
  return `<div class="center-screen">
    <h2>◉ The Margin Merchant</h2>
    <div class="lede">"Pages for coin, coin for pages. Mind the margins, dear reader." — You carry 🪙 ${run.gold} gold.</div>
    <div class="shop-grid">
      <div class="card-row">${cards}</div>
      <div class="shop-services">
        ${relicBtn}
        <button class="service-btn" data-action="buy-remove"
          ${shop.removed || run.gold < shop.removePrice ? 'disabled' : ''}>
          <b>✂️ Card Removal — 🪙 ${shop.removePrice}</b>
          <span>${shop.removed ? 'Already used this visit.' : 'Tear one page from your deck forever.'}</span>
        </button>
        <button class="service-btn" data-action="leave-shop">
          <b>🚪 Leave the shop</b><span>Back to the climb.</span>
        </button>
      </div>
    </div>
  </div>`;
}

/* ---------------- rest & event ---------------- */

function restView() {
  const heal = Math.floor(run.maxHp * 0.3);
  return `<div class="center-screen">
    <h2>☾ A Quiet Alcove</h2>
    <div class="lede">Dust motes drift in the lantern-light. For a moment, nothing in the
      Archive is trying to kill you. HP ${run.hp}/${run.maxHp}.</div>
    <div class="choice-list">
      <button class="choice-btn" data-action="rest-heal">
        <b>😴 Rest</b><span>Heal ${heal} HP</span></button>
      <button class="choice-btn" data-action="rest-upgrade">
        <b>🖋️ Annotate</b><span>Upgrade a card in your deck</span></button>
      <button class="choice-btn" data-action="rest-leave">
        <b>🚶 Press on</b><span>No rest for the reader</span></button>
    </div>
  </div>`;
}

function eventView() {
  const choices = currentEvent.choices.map((choice, i) =>
    `<button class="choice-btn" data-action="event-choice" data-choice="${i}">
       <b>${esc(choice.label)}</b><span>${esc(choice.detail)}</span></button>`).join('');
  return `<div class="center-screen">
    <h2>? ${esc(currentEvent.title)} ?</h2>
    <div class="lede">${esc(currentEvent.body)}</div>
    <div class="choice-list">${choices}</div>
  </div>`;
}

function applyEventFx(fx) {
  if (fx === 'gainCard') {
    const id = rollRewardCards(run.rng, 1, false)[0];
    run.deck.push(id);
    toast(`Gained ${cardById(id).name}`);
  } else if (fx === 'heal10') { run.hp = Math.min(run.maxHp, run.hp + 10); sfx.heal(); }
  else if (fx === 'heal14') { run.hp = Math.min(run.maxHp, run.hp + 14); sfx.heal(); }
  else if (fx === 'goldForHp') { run.gold += 60; run.hp = Math.max(1, run.hp - 6); sfx.coin(); }
  else if (fx === 'gold25') { run.gold += 25; sfx.coin(); }
  else if (fx === 'relicForHp') {
    const id = rollRelic(run.rng, run.relics);
    if (id) { run.relics.push(id); toast(`Gained relic: ${RELICS[id].name}`); }
    run.hp = Math.max(1, run.hp - 5);
  } else if (fx === 'upgradeRandom') {
    const idxs = run.deck.map((id, i) => (id.endsWith('+') ? -1 : i)).filter((i) => i >= 0);
    if (idxs.length) {
      const i = run.rng.pick(idxs);
      run.deck[i] += '+';
      toast(`Upgraded ${cardById(run.deck[i]).name}`);
    }
  }
  if (fx === 'removeCard') {
    overlayMode = 'remove';
    screen = 'map';
    render();
    return;
  }
  screen = 'map';
  render();
}

/* ---------------- end ---------------- */

function endView(won) {
  return `<div class="end-screen">
    <h1 class="title" style="font-size:54px">${won ? '📖 The Archive Endures' : '🔥 Ashes and Marginalia'}</h1>
    <p class="subtitle">${won
      ? 'The Ashen Curator crumbles. Somewhere below, a reader turns a page in peace.'
      : 'Your lantern gutters out on floor ' + (run.floor + 1) + '. The Archive keeps your deck.'}</p>
    <div class="end-stats">
      <div class="chip"><b>${run.floor + 1}</b>Floor reached</div>
      <div class="chip"><b>${run.deck.length}</b>Cards in deck</div>
      <div class="chip"><b>${run.kills}</b>Foes unbound</div>
      <div class="chip"><b>${run.cardsPlayed}</b>Cards played</div>
      <div class="chip"><b>🪙 ${run.gold}</b>Gold carried</div>
    </div>
    <button class="bigbtn" data-action="start">🏮 Climb Again</button>
  </div>`;
}

/* ---------------- input ---------------- */

document.addEventListener('click', (event) => {
  const cardEl = event.target.closest('[data-card]');
  const enemyEl = event.target.closest('[data-enemy]');
  const nodeEl = event.target.closest('[data-node]');
  const actionEl = event.target.closest('[data-action]');

  if (overlayMode) {
    if (cardEl && (overlayMode === 'remove' || overlayMode === 'upgrade')) {
      const sorted = run.deck.slice().sort((a, b) =>
        cardById(a).name.localeCompare(cardById(b).name));
      const picked = sorted[Number(cardEl.dataset.card)];
      if (overlayMode === 'remove') {
        const at = run.deck.indexOf(picked);
        run.deck.splice(at, 1);
        toast(`Removed ${cardById(picked).name} from your deck`);
        if (screen === 'shop') shop.removed = true;
      } else if (!picked.endsWith('+')) {
        const at = run.deck.indexOf(picked);
        run.deck[at] = picked + '+';
        toast(`Upgraded ${cardById(picked + '+').name}`);
        if (screen === 'rest') screen = 'map';
      }
      overlayMode = null;
      render();
      return;
    }
    if (actionEl && actionEl.dataset.action === 'close-overlay' &&
        !event.target.closest('[data-stop]')) {
      overlayMode = null;
      render();
      return;
    }
    if (actionEl && actionEl.dataset.action === 'close-overlay' &&
        event.target.closest('.modal-close')) {
      overlayMode = null;
      render();
      return;
    }
    return;
  }

  if (screen === 'combat' && enemyEl && selectedCard >= 0) {
    doPlay(selectedCard, enemyEl.dataset.enemy);
    return;
  }
  if (screen === 'combat' && cardEl) {
    tryPlayCard(Number(cardEl.dataset.card));
    return;
  }
  if (screen === 'reward' && cardEl) {
    claimReward(reward.cards[Number(cardEl.dataset.card)]);
    return;
  }
  if (screen === 'shop' && cardEl && String(cardEl.dataset.card).startsWith('shop')) {
    const item = shop.cards[Number(String(cardEl.dataset.card).slice(4))];
    if (!item.sold && run.gold >= item.price) {
      run.gold -= item.price;
      item.sold = true;
      run.deck.push(item.id);
      sfx.coin();
      toast(`Bought ${cardById(item.id).name}`);
      render();
    } else if (!item.sold) {
      toast('Not enough gold');
    }
    return;
  }
  if (screen === 'map' && nodeEl) {
    const current = run.map.byId[run.nodeId];
    if (current.next.includes(nodeEl.dataset.node)) {
      enterNode(nodeEl.dataset.node);
    }
    return;
  }
  if (!actionEl) return;
  const action = actionEl.dataset.action;
  if (action === 'start') {
    newRun(seedFromString(String(performance.now())));
    screen = 'map';
    sfx.turn();
    render();
  } else if (action === 'deck') {
    overlayMode = 'deck';
    render();
  } else if (action === 'sound') {
    if (run) run.muted = !run.muted;
    setMuted(run ? run.muted : false);
    render();
  } else if (action === 'end-turn' && screen === 'combat') {
    selectedCard = -1;
    sfx.turn();
    endTurn(run, combat);
    render();
    drainEvents();
    afterCombatAction();
  } else if (action === 'pile-draw') {
    overlayMode = 'draw';
    render();
  } else if (action === 'pile-discard') {
    overlayMode = 'discard';
    render();
  } else if (action === 'skip-reward') {
    claimReward(null);
  } else if (action === 'buy-relic' && shop.relic && run.gold >= shop.relicPrice) {
    run.gold -= shop.relicPrice;
    run.relics.push(shop.relic);
    if (shop.relic === 'wax_crown') {
      run.maxHp += 10;
      run.hp = Math.min(run.maxHp, run.hp + 10);
    }
    toast(`Bought ${RELICS[shop.relic].name}`);
    shop.relic = null;
    sfx.coin();
    render();
  } else if (action === 'buy-remove' && !shop.removed && run.gold >= shop.removePrice) {
    run.gold -= shop.removePrice;
    overlayMode = 'remove';
    render();
  } else if (action === 'leave-shop') {
    screen = 'map';
    render();
  } else if (action === 'rest-heal') {
    run.hp = Math.min(run.maxHp, run.hp + Math.floor(run.maxHp * 0.3));
    sfx.heal();
    screen = 'map';
    render();
  } else if (action === 'rest-upgrade') {
    overlayMode = 'upgrade';
    render();
  } else if (action === 'rest-leave') {
    screen = 'map';
    render();
  } else if (action === 'event-choice') {
    applyEventFx(currentEvent.choices[Number(actionEl.dataset.choice)].fx);
  }
});

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'escape') {
    if (overlayMode) { overlayMode = null; render(); }
    else if (selectedCard >= 0) { selectedCard = -1; render(); }
    return;
  }
  if (overlayMode) return;
  if (key === 'd' && run && screen !== 'title') {
    overlayMode = 'deck';
    render();
    return;
  }
  if (key === 'm' && run && (screen === 'shop' || screen === 'rest' || screen === 'event')) {
    toast('Finish this room first — the map waits');
    return;
  }
  if (screen === 'combat') {
    if (key === 'e') {
      selectedCard = -1;
      sfx.turn();
      endTurn(run, combat);
      render();
      drainEvents();
      afterCombatAction();
    } else if (/^[1-9]$/.test(key)) {
      const index = Number(key) - 1;
      if (index < combat.hand.length) tryPlayCard(index);
    }
  }
  if (screen === 'title' && (key === 'enter' || key === ' ')) {
    newRun(seedFromString(String(performance.now())));
    screen = 'map';
    render();
  }
});

/* ---------------- screenshot hooks ---------------- */
// ?shot=map|combat|reward|boss&seed=N stages a deterministic scene so
// screenshots are real renders of this code at a known state.

function stageShot(kind, seed) {
  newRun(seed);
  if (kind === 'map') {
    // Walk a few floors so the road behind is lit.
    let node = run.map.byId[run.nodeId];
    for (let step = 0; step < 3; step++) {
      const nextId = node.next[Math.floor(node.next.length / 2)];
      node = run.map.byId[nextId];
      node.visited = true;
      run.nodeId = node.id;
      run.floor = Math.max(0, node.floor);
    }
    run.hp = 58;
    run.gold = 164;
    run.deck.push('venom_footnote', 'twin_sparks', 'steady_flame');
    run.relics.push('iron_bookmark');
    screen = 'map';
  } else if (kind === 'combat') {
    run.deck.push('venom_footnote', 'twin_sparks', 'ash_guard', 'steady_flame');
    run.relics.push('iron_bookmark');
    run.hp = 61;
    run.floor = 3;
    combat = startCombat(run, ['candle_wraith', 'ink_imp'], run.rng);
    combat.nodeType = 'battle';
    combat.log = ['Turn 1', 'Played Lantern Swing', 'Candle Wraith: +1 Vulnerable'];
    combat.enemies[0].vulnerable = 1;
    combat.enemies[0].hp -= 9;
    combat.playerBlock = 5;
    screen = 'combat';
  } else if (kind === 'reward') {
    run.deck.push('twin_sparks', 'ash_guard');
    run.hp = 54;
    run.gold = 187;
    run.floor = 4;
    reward = {
      gold: 46,
      cards: ['pyre_of_verses', 'venom_footnote', 'archivists_oath'],
      relic: 'quill_of_embers',
      boss: false,
    };
    screen = 'reward';
  } else if (kind === 'boss') {
    run.deck.push('pyre_of_verses', 'venom_footnote', 'steady_flame', 'wax_seal', 'storm_of_pages');
    run.relics.push('iron_bookmark', 'quill_of_embers', 'vellum_heart');
    run.hp = 66;
    run.gold = 243;
    run.floor = 8;
    combat = startCombat(run, ['the_ashen_curator'], run.rng);
    combat.nodeType = 'boss';
    combat.turn = 3;
    combat.log = ['Turn 3', 'Played Venom Footnote', 'The Ashen Curator: +5 Poison'];
    combat.enemies[0].poison = 5;
    combat.enemies[0].hp -= 22;
    combat.strength = 2;
    screen = 'combat';
  }
  render();
}

const params = new URLSearchParams(location.search);
if (params.has('shot')) {
  stageShot(params.get('shot'), Number(params.get('seed') || 7));
} else {
  render();
}
