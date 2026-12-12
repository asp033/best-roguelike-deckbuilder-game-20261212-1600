// Rendering: builds the DOM for every screen from game state.
// main.js owns state and input; this file only draws.

import { cardById, cardText, CARD_TYPES } from './cards.js';
import { intentLabel, intentText } from './enemies.js';
import { NODE_TYPES } from './mapgen.js';
import { RELICS } from './relics.js';
import { heroArt, enemyArt, cardArt } from './art.js';

export function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

export function cardHtml(cardId, opts = {}) {
  const card = cardById(cardId);
  const type = CARD_TYPES[card.type];
  const classes = ['card', 'rarity-' + card.rarity];
  if (opts.static) classes.push('static');
  if (opts.pickable) classes.push('pickable');
  if (opts.unplayable) classes.push('unplayable');
  if (opts.selected) classes.push('selected');
  const style = opts.style ? ` style="${opts.style}"` : '';
  const data = opts.data !== undefined ? ` data-card="${opts.data}"` : '';
  const hotkey = opts.hotkey ? `<span class="hotkey">${opts.hotkey}</span>` : '';
  return `<div class="${classes.join(' ')}"${style}${data} title="${esc(card.name)}">
    <div class="cost">${card.cost}</div>
    <div class="card-name">${esc(card.name)}</div>
    <div class="card-art">${cardArt(card.icon, type.hue)}</div>
    <div class="card-type" style="background:${type.hue}">${type.label} · ${card.rarity}</div>
    <div class="card-text">${esc(cardText(card))}</div>
    ${hotkey}
  </div>`;
}

export function topbarHtml(run, screen) {
  if (!run) {
    return `<span class="brand">🏮 The Lantern Archive</span><span class="spacer"></span>
      <span class="stat">A roguelike deckbuilder</span>`;
  }
  const hpPct = Math.max(0, Math.round((run.hp / run.maxHp) * 100));
  const relics = run.relics.map((id) =>
    `<span title="${esc(RELICS[id].name)}: ${esc(RELICS[id].text)}">${RELICS[id].icon}</span>`).join(' ');
  return `<span class="brand">🏮 The Lantern Archive</span>
    <span class="stat">❤️ <b>${run.hp}/${run.maxHp}</b>
      <span class="hpbar"><div style="width:${hpPct}%"></div></span></span>
    <span class="stat">🪙 <b>${run.gold}</b> gold</span>
    <span class="stat">🃏 Deck <b>${run.deck.length}</b></span>
    <span class="stat">🗼 Floor <b>${run.floor + 1}</b></span>
    <span class="stat">${relics}</span>
    <span class="spacer"></span>
    ${screen !== 'title' ? '<button class="topbtn" data-action="deck">View Deck (D)</button>' : ''}
    <button class="topbtn" data-action="sound">${run.muted ? '🔇 Sound Off' : '🔊 Sound On'}</button>`;
}

function statusChips(fighter) {
  const chips = [];
  if (fighter.poison > 0) chips.push(`<span class="status-chip poison">☠ Poison ${fighter.poison}</span>`);
  if (fighter.weak > 0) chips.push(`<span class="status-chip weak">Weak ${fighter.weak}</span>`);
  if (fighter.vulnerable > 0) chips.push(`<span class="status-chip vulnerable">Vulnerable ${fighter.vulnerable}</span>`);
  if (fighter.strength > 0) chips.push(`<span class="status-chip strength">▲ Strength ${fighter.strength}</span>`);
  if (fighter.dexterity > 0) chips.push(`<span class="status-chip dexterity">Dexterity ${fighter.dexterity}</span>`);
  return `<div class="status-row">${chips.join('')}</div>`;
}

export function heroHtml(run, combat) {
  const pct = Math.max(0, Math.round((run.hp / run.maxHp) * 100));
  const block = combat && combat.playerBlock > 0
    ? `<div class="block-badge" title="Block">🛡${combat.playerBlock}</div>` : '';
  const statuses = combat ? statusChips(combat) : '<div class="status-row"></div>';
  return `<div class="fighter hero" id="fighter-player">
    ${block}
    ${heroArt()}
    <div class="nameplate">
      <div class="fname">The Archivist</div>
      <div class="mini-hpbar"><div style="width:${pct}%"></div></div>
      <div class="hp-text">❤️ ${run.hp} / ${run.maxHp}${combat && combat.playerBlock > 0 ? ` · 🛡 ${combat.playerBlock} Block` : ''}</div>
    </div>
    ${statuses}
  </div>`;
}

export function enemyHtml(enemy, left, targeted) {
  const pct = Math.max(0, Math.round((enemy.hp / enemy.maxHp) * 100));
  const calm = enemy.intent && (enemy.intent.kind === 'block' || enemy.intent.kind === 'buff');
  const intent = enemy.dead || !enemy.intent ? '' :
    `<div class="intent${calm ? ' calm' : ''}" title="${esc(intentText(enemy.intent))}">
       <span class="intent-word">Intent</span> ${intentLabel(enemy.intent)}
     </div>`;
  const block = enemy.block > 0 && !enemy.dead
    ? `<div class="block-badge" title="Block">🛡${enemy.block}</div>` : '';
  return `<div class="fighter enemy${enemy.dead ? ' dead' : ''}${targeted ? ' targeted' : ''}"
      id="fighter-${enemy.uid}" data-enemy="${enemy.uid}" style="left:${left}px">
    ${intent}${block}
    ${enemyArt(enemy.art, enemy.tint)}
    <div class="nameplate">
      <div class="fname">${esc(enemy.name)}${enemy.elite ? ' ♛' : ''}${enemy.boss ? ' ☠' : ''}</div>
      <div class="mini-hpbar"><div style="width:${pct}%"></div></div>
      <div class="hp-text">❤️ ${enemy.hp} / ${enemy.maxHp}${enemy.block > 0 ? ` · 🛡 ${enemy.block}` : ''}</div>
    </div>
    ${statusChips(enemy)}
  </div>`;
}

export function mapHtml(map, currentId) {
  const current = map.byId[currentId];
  const reachable = new Set(current.next);
  const edges = [];
  for (const node of map.nodes) {
    for (const nextId of node.next) {
      const to = map.byId[nextId];
      const hot = node.id === currentId;
      const walked = node.visited && to.visited;
      edges.push(`<line x1="${node.x}" y1="${node.y}" x2="${to.x}" y2="${to.y}"
        stroke="${hot ? '#f5c86b' : walked ? '#a67c2e' : '#5d4a26'}"
        stroke-width="${hot ? 4 : 2.5}" stroke-dasharray="${hot || walked ? '' : '7 7'}"
        opacity="${hot ? 1 : 0.75}"/>`);
    }
  }
  const nodes = map.nodes.map((node) => {
    const def = NODE_TYPES[node.type];
    const classes = ['map-node'];
    if (node.type === 'boss') classes.push('boss');
    if (node.visited) classes.push('visited');
    if (node.id === currentId) classes.push('current');
    if (reachable.has(node.id)) classes.push('reachable');
    const label = node.type === 'boss' || reachable.has(node.id) || node.id === currentId
      ? `<span class="node-label">${def.label}</span>` : '';
    return `<div class="${classes.join(' ')}" data-node="${node.id}"
      style="left:${node.x}px; top:${node.y}px; color:${reachable.has(node.id) || node.id === currentId ? '#ffe9a8' : def.color}"
      title="${def.label}">${def.icon}${label}</div>`;
  }).join('');
  return `<div class="map-wrap">
    <svg class="map-svg" viewBox="0 0 1000 596" width="1000" height="596">${edges.join('')}</svg>
    ${nodes}
  </div>`;
}

export function deckOverlayHtml(title, cardIds, pickable) {
  const sorted = cardIds.slice().sort((a, b) =>
    cardById(a).name.localeCompare(cardById(b).name));
  const cards = sorted.map((id, i) =>
    cardHtml(id, { static: !pickable, pickable, data: pickable ? i : undefined })).join('');
  return `<div class="modal-backdrop" data-action="close-overlay">
    <div class="panel deck-modal" data-stop="1">
      <button class="ghostbtn modal-close" data-action="close-overlay">Close ✕</button>
      <h3>${esc(title)}</h3>
      <div>${cardIds.length} cards${pickable ? ' — click one' : ''}</div>
      <div class="deck-grid">${cards}</div>
    </div>
  </div>`;
}

export function floaterHtml(event, x, y) {
  const kind = ['damage', 'block', 'heal', 'poison', 'status'].includes(event.kind)
    ? event.kind : 'status';
  return `<div class="floater ${kind}" style="left:${x}px; top:${y}px">${esc(event.text)}</div>`;
}
