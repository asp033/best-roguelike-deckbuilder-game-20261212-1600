// The climb: a branching map of rooms up the Lantern Archive, ending
// at the Ashen Curator's reading room. Floors 0..7, boss on floor 8.

export const NODE_TYPES = {
  battle: { icon: '⚔', label: 'Battle', color: '#c0392b' },
  elite: { icon: '♛', label: 'Elite', color: '#7d3c98' },
  shop: { icon: '◉', label: 'Shop', color: '#b7950b' },
  rest: { icon: '☾', label: 'Rest', color: '#229954' },
  event: { icon: '?', label: 'Mystery', color: '#2471a3' },
  boss: { icon: '☠', label: 'The Ashen Curator', color: '#922b21' },
  start: { icon: '⌂', label: 'Entrance', color: '#7e5109' },
};

const FLOORS = 8;
const LANES = 4;

export function generateMap(rng) {
  const nodes = [];
  const byId = {};
  let serial = 0;
  const add = (floor, lane, type) => {
    const node = {
      id: 'n' + serial++, floor, lane, type,
      x: 0, y: 0, next: [], visited: false,
    };
    nodes.push(node);
    byId[node.id] = node;
    return node;
  };

  const start = add(-1, 1.5, 'start');
  start.visited = true;
  const rows = [];
  for (let floor = 0; floor < FLOORS; floor++) {
    const row = [];
    const lanes = rng.shuffle([0, 1, 2, 3]).slice(0, floor === 0 ? 3 : rng.int(3, 4));
    lanes.sort((a, b) => a - b);
    for (const lane of lanes) {
      row.push(add(floor, lane, rollType(rng, floor)));
    }
    rows.push(row);
  }
  const boss = add(FLOORS, 1.5, 'boss');

  // Guarantee the run breathes: one shop, two rests, two elites.
  forceType(rng, rows, 'shop', [2, 3, 4, 5]);
  forceType(rng, rows, 'rest', [3, 4, 5, 6]);
  forceType(rng, rows, 'rest', [5, 6, 7]);
  forceType(rng, rows, 'elite', [3, 4, 5]);
  forceType(rng, rows, 'elite', [5, 6, 7]);

  // Wire paths: each node links to the nearest one or two above.
  const link = (from, rowAbove) => {
    const sorted = rowAbove.slice().sort(
      (a, b) => Math.abs(a.lane - from.lane) - Math.abs(b.lane - from.lane));
    from.next.push(sorted[0].id);
    if (sorted[1] && rng.chance(0.55) &&
        Math.abs(sorted[1].lane - from.lane) <= 1.6) {
      from.next.push(sorted[1].id);
    }
  };
  for (const node of rows[0]) start.next.push(node.id);
  for (let floor = 0; floor < FLOORS - 1; floor++) {
    for (const node of rows[floor]) link(node, rows[floor + 1]);
    // No orphan rooms: every node above has a way in.
    for (const above of rows[floor + 1]) {
      const hasIn = rows[floor].some((n) => n.next.includes(above.id));
      if (!hasIn) {
        const nearest = rows[floor].slice().sort(
          (a, b) => Math.abs(a.lane - above.lane) - Math.abs(b.lane - above.lane))[0];
        nearest.next.push(above.id);
      }
    }
  }
  for (const node of rows[FLOORS - 1]) node.next.push(boss.id);

  // Layout inside a 1000x560 map panel (boss at the top).
  for (const node of nodes) {
    node.x = 150 + node.lane * 235 + (node.floor % 2 ? 18 : -18);
    node.y = 520 - (node.floor + 1) * 56;
  }
  boss.x = 500;
  boss.y = 44;
  start.x = 500;
  start.y = 552;

  return { nodes, byId, startId: start.id, bossId: boss.id, floors: FLOORS };
}

function rollType(rng, floor) {
  if (floor === 0) return 'battle';
  if (floor === FLOORS - 1) return rng.weighted([[55, 'battle'], [25, 'elite'], [20, 'rest']]);
  return rng.weighted([
    [52, 'battle'], [8, 'elite'], [13, 'event'], [12, 'rest'], [15, 'shop'],
  ]);
}

function forceType(rng, rows, type, floors) {
  const candidates = [];
  for (const floor of floors) {
    for (const node of rows[floor]) {
      if (node.type === 'battle' || node.type === 'event') candidates.push(node);
    }
  }
  if (candidates.length) rng.pick(candidates).type = type;
}

export function reachableFrom(map, nodeId) {
  return map.byId[nodeId].next.map((id) => map.byId[id]);
}
