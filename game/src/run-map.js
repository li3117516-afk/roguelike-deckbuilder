// run-map.js — the branching river chart. Nine reaches (rows) of rooms;
// the ferry starts at the south bank, chooses a connected room each step,
// and the last reach is the River God's shrine. Pure data + layout helpers.

export const NODE_TYPES = {
  battle: { icon: '⚔', label: 'Battle',   color: '#e07a5f' },
  elite:  { icon: '☠', label: 'Elite',    color: '#c77dff' },
  rest:   { icon: '🍵', label: 'Rest',     color: '#81b29a' },
  shop:   { icon: '🏮', label: 'Shop',     color: '#f2cc8f' },
  event:  { icon: '?', label: 'Event',    color: '#7fd4c1' },
  boss:   { icon: '神', label: 'River God', color: '#ef476f' },
};

export const MAP_ROWS = 9;

// Build a chart: rows 0..7 are choices, row 8 is the single boss room.
// Each node links to 1–2 nodes in the next row; every next-row node is
// reachable from at least one node below it, so no room is stranded.
export function generateMap(rng) {
  const rows = [];
  for (let r = 0; r < MAP_ROWS - 1; r++) {
    const count = r === 0 ? 3 : 3 + Math.floor(rng() * 2); // 3–4 rooms
    const row = [];
    for (let i = 0; i < count; i++) {
      row.push({ id: `r${r}n${i}`, row: r, col: i, type: pickType(rng, r), next: [], done: false });
    }
    rows.push(row);
  }
  rows.push([{ id: 'boss', row: MAP_ROWS - 1, col: 0, type: 'boss', next: [], done: false }]);

  for (let r = 0; r < MAP_ROWS - 1; r++) {
    const cur = rows[r], nxt = rows[r + 1];
    for (const node of cur) {
      // link to the nearest column(s) above, with a little wander
      const centre = nxt.length === 1 ? 0 : Math.round(node.col * (nxt.length - 1) / Math.max(1, cur.length - 1));
      const targets = new Set([centre]);
      if (rng() < 0.55) targets.add(clamp(centre + (rng() < 0.5 ? -1 : 1), 0, nxt.length - 1));
      node.next = [...targets].sort((a, b) => a - b).map(i => nxt[i].id);
    }
    // guarantee every room above has an incoming ferry route
    for (const target of nxt) {
      if (!cur.some(n => n.next.includes(target.id))) {
        const donor = cur[Math.floor(rng() * cur.length)];
        donor.next = [...new Set([...donor.next, target.id])];
      }
    }
  }
  return rows;
}

function pickType(rng, row) {
  if (row === 0) return 'battle';               // first reach is always a fight
  if (row === MAP_ROWS - 2) return 'rest';      // a breath before the shrine
  const roll = rng();
  if (roll < 0.38) return 'battle';
  if (roll < 0.52) return 'event';
  if (roll < 0.63) return 'elite';
  if (roll < 0.82) return 'rest';
  return 'shop';
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

export function findNode(rows, id) {
  for (const row of rows) for (const node of row) if (node.id === id) return node;
  return null;
}

// Which rooms the player may sail to next: row 0 at the start, then the
// current room's outgoing routes.
export function reachableIds(rows, currentId) {
  if (!currentId) return rows[0].map(n => n.id);
  const cur = findNode(rows, currentId);
  return cur ? cur.next.slice() : [];
}

// Pixel position of a node inside the chart box (boss centred at the top).
export function nodeXY(node, rows, width, height) {
  const rowCount = rows[node.row].length;
  const x = rowCount === 1 ? width / 2 : (node.col + 0.5) * (width / rowCount);
  const y = height - (node.row + 0.5) * (height / MAP_ROWS);
  return { x, y };
}
