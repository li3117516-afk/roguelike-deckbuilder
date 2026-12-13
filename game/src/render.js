// render.js — every screen as HTML strings. main.js owns state and wires
// clicks through data-action attributes; this file only draws.

import { cardDef, RARITY_COLORS, CARD_TYPES } from './data-cards.js';
import { CURIOS, intentLabel, intentText } from './data-enemies.js';
import { NODE_TYPES, nodeXY, reachableIds, findNode } from './run-map.js';

export function esc(s) {
  return String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

export function cardHtml(entry, opts = {}) {
  const def = cardDef(entry);
  const color = RARITY_COLORS[def.rarity];
  const cls = ['card', `type-${def.type}`, opts.selected ? 'selected' : '', opts.disabled ? 'disabled' : '', opts.small ? 'small' : ''].join(' ');
  const attrs = opts.action ? `data-action="${opts.action}" data-index="${opts.index}"` : '';
  return `<button class="${cls}" ${attrs} style="--rarity:${color}" title="${esc(def.name)} — ${esc(def.text)}">
    <span class="card-cost">${def.cost}</span>
    <span class="card-name">${esc(def.name)}${entry.up ? '<span class="up">+</span>' : ''}</span>
    <span class="card-art">${def.icon}<span class="card-cn">${esc(def.cn)}</span></span>
    <span class="card-type">${CARD_TYPES[def.type]} · ${def.rarity}</span>
    <span class="card-text">${esc(def.text)}</span>
    ${opts.key ? `<span class="card-key">${opts.key}</span>` : ''}
  </button>`;
}

function hpBar(hp, maxHp, block) {
  const pct = Math.max(0, Math.min(100, hp / maxHp * 100));
  return `<div class="hpbar"><div class="hpfill" style="width:${pct}%"></div>
    <span class="hptext">${hp} / ${maxHp}${block ? ` · 🛡 ${block}` : ''}</span></div>`;
}

function statusPills(pairs) {
  const pills = pairs.filter(([, n]) => n > 0)
    .map(([label, n]) => `<span class="pill">${label} ${n}</span>`).join('');
  return pills ? `<div class="pills">${pills}</div>` : '';
}

export function topBar(state) {
  const r = state.run;
  if (!r) return '';
  const curios = r.curios.map(id => `<span class="curio" title="${esc(CURIOS[id].name)} — ${esc(CURIOS[id].text)}">${CURIOS[id].icon}</span>`).join('');
  return `<header class="topbar">
    <div class="brand">🍵 Night Ferry Teahouse <span class="cn">夜航茶寮</span></div>
    <div class="top-stats">
      <span class="stat hp">❤ ${r.hp}/${r.maxHp}</span>
      <span class="stat gold">🪙 ${r.gold}</span>
      <span class="stat">Reach ${Math.min(9, (r.layer ?? 0) + 1)}/9</span>
      <span class="curios">${curios}</span>
      <button class="mini" data-action="show-deck">Deck (${r.deck.length})</button>
      <button class="mini" data-action="show-help">How to play</button>
      <button class="mini" data-action="mute">${state.muted ? '🔇' : '🔊'}</button>
    </div>
  </header>`;
}

export function titleScreen(state) {
  return `<main class="screen title-screen">
    <div class="moon"></div>
    <div class="title-card">
      <div class="title-kicker">A ROGUELIKE DECKBUILDER</div>
      <h1>Night Ferry<br>Teahouse</h1>
      <div class="title-cn">夜 航 茶 寮</div>
      <p class="title-story">You brew tea on the last ferry across a haunted river.
      The spirits boarding tonight pay in trouble. Build your deck cup by cup,
      read their intents, choose your route through nine reaches — and settle
      the River God's unpaid tab.</p>
      <button class="big-btn" data-action="new-run">⛵ Begin the crossing</button>
      <button class="ghost-btn" data-action="show-help">How to play</button>
      <div class="title-features">
        <span>🃏 34 cards to draft</span><span>🗺 branching river chart</span>
        <span>☠ elites &amp; curios</span><span>神 one unpaid god</span>
      </div>
    </div>
    <div class="ferry">⛵</div>
  </main>`;
}

export function mapScreen(state) {
  const r = state.run;
  const W = 760, H = 516;
  const reachable = new Set(reachableIds(r.map, r.currentNodeId));
  let edges = '', nodes = '';
  for (const row of r.map) for (const node of row) {
    const a = nodeXY(node, r.map, W, H);
    for (const nextId of node.next) {
      const b = nodeXY(findNode(r.map, nextId), r.map, W, H);
      const hot = node.id === r.currentNodeId || (!r.currentNodeId && node.row === 0);
      edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="edge ${hot ? 'hot' : ''}"/>`;
    }
  }
  for (const row of r.map) for (const node of row) {
    const { x, y } = nodeXY(node, r.map, W, H);
    const t = NODE_TYPES[node.type];
    const cls = ['map-node', node.done ? 'done' : '', reachable.has(node.id) ? 'reachable' : '',
                 node.id === r.currentNodeId ? 'current' : '', node.type === 'boss' ? 'boss' : ''].join(' ');
    nodes += `<button class="${cls}" style="left:${x}px;top:${y}px;--node:${t.color}"
      ${reachable.has(node.id) ? `data-action="enter-node" data-id="${node.id}"` : 'disabled'}
      title="${t.label}">${node.done ? '✓' : t.icon}<span>${t.label}</span></button>`;
  }
  return `<main class="screen map-screen">
    <div class="map-side">
      <h2>The River Chart</h2>
      <p>${r.currentNodeId ? 'Choose the next room your ferry drifts to.' : 'The south bank fades behind you. Choose your first room.'}</p>
      <ul class="legend">${Object.values(NODE_TYPES).map(t => `<li><span style="color:${t.color}">${t.icon}</span> ${t.label}</li>`).join('')}</ul>
      <div class="map-deck-note">Deck: ${r.deck.length} cards · Curios: ${r.curios.length}<br>
      Elites drop curios. Rests heal or upgrade. The shrine waits at the top.</div>
    </div>
    <div class="map-chart" style="width:${W}px;height:${H}px">
      <svg width="${W}" height="${H}">${edges}</svg>${nodes}
      <div class="bank south">南岸 · south bank</div><div class="bank north">河神祠 · the shrine</div>
    </div>
  </main>`;
}

function enemyHtml(state, e) {
  const c = state.combat;
  const dead = e.hp <= 0;
  const targeted = state.selectedCard !== null && !dead;
  return `<div class="enemy ${dead ? 'dead' : ''} ${targeted ? 'targetable' : ''}" data-action="target-enemy" data-id="${e.uid}"
      title="${esc(intentText(e.intent, e.strength))}">
    <div class="intent ${e.intent && e.intent.k === 'attack' ? 'danger' : ''}">${dead ? '—' : intentLabel(e.intent, e.strength)}</div>
    <div class="enemy-body" style="--hue:${e.def.hue}"><span class="enemy-glyph">${e.def.glyph}</span></div>
    <div class="enemy-name">${esc(e.def.name)} <span class="cn">${esc(e.def.cn)}</span></div>
    ${hpBar(e.hp, e.maxHp, e.block)}
    ${statusPills([['◎ Vuln', e.vulnerable], ['☁ Weak', e.weak], ['🍃 Steep', e.steep], ['⬆ Str', e.strength]])}
  </div>`;
}

export function combatScreen(state) {
  const r = state.run, c = state.combat;
  const hand = c.hand.map((entry, i) => {
    const def = cardDef(entry);
    return cardHtml(entry, {
      action: 'play-card', index: i, key: i + 1,
      selected: state.selectedCard === i,
      disabled: def.cost > c.energy,
    });
  }).join('');
  const log = c.log.slice(-5).map(l => `<div>${esc(l)}</div>`).join('');
  return `<main class="screen combat-screen">
    <div class="combat-top">
      <div class="player-panel">
        <div class="player-body">🧑‍🍳<span class="player-lantern">🏮</span></div>
        <div class="player-name">The Tea Ferryman</div>
        ${hpBar(r.hp, r.maxHp, c.block)}
        ${statusPills([['🔥 Heat', c.strength], ['🌵 Thorns', c.thorns], ['◎ Vuln', c.vulnerable], ['☁ Weak', c.weak],
                       ['🧘 Draw', c.drawPower], ['♨ Steam+', c.energyPower]])}
      </div>
      <div class="enemies">${c.enemies.map(e => enemyHtml(state, e)).join('')}</div>
      <div class="combat-log">${log}</div>
    </div>
    <div class="combat-bottom">
      <div class="pile draw-pile" title="Draw pile">🂠<span>${c.drawPile.length}</span><label>Draw</label></div>
      <div class="energy" title="Steam (energy)">
        <div class="energy-orb">${c.energy}<small>/${c.maxEnergy + c.energyPower}</small></div>
        <label>♨ Steam</label>
      </div>
      <div class="hand">${hand || '<div class="empty-hand">No cards in hand</div>'}</div>
      <div class="turn-box">
        <div class="turn-label">Turn ${c.turn}</div>
        <button class="end-turn" data-action="end-turn">End Turn ⏎</button>
        <div class="hint">${state.selectedCard !== null ? 'Now click an enemy to target it.' : 'Click a card, or press 1–9. E ends turn.'}</div>
      </div>
      <div class="pile discard-pile" title="Discard pile">🂡<span>${c.discardPile.length}</span><label>Discard</label></div>
    </div>
    <div class="floats">${state.floats.map(f => `<span class="float ${f.cls}" style="left:${f.x}%;top:${f.y}%">${esc(f.text)}</span>`).join('')}</div>
  </main>`;
}

export function rewardScreen(state) {
  const rw = state.reward;
  return `<main class="screen reward-screen">
    <div class="panel">
      <h2>${rw.title}</h2>
      <p class="reward-gold">🪙 +${rw.gold} gold${rw.curio ? ` · Curio earned: ${CURIOS[rw.curio].icon} <b>${esc(CURIOS[rw.curio].name)}</b> — ${esc(CURIOS[rw.curio].text)}` : ''}</p>
      <p>Choose a card to add to your deck:</p>
      <div class="choice-row">${rw.choices.map((entry, i) => cardHtml(entry, { action: 'take-card', index: i })).join('')}</div>
      <button class="ghost-btn" data-action="skip-card">Skip — keep the deck lean</button>
    </div>
  </main>`;
}

export function shopScreen(state) {
  const s = state.shop, r = state.run;
  const cards = s.cards.map((item, i) => `<div class="shop-item ${item.sold ? 'sold' : ''}">
      ${cardHtml(item.entry, { action: item.sold ? '' : 'buy-card', index: i, disabled: r.gold < item.price })}
      <div class="price">${item.sold ? 'Sold' : `🪙 ${item.price}`}</div></div>`).join('');
  const curio = s.curio ? `<div class="shop-item ${s.curio.sold ? 'sold' : ''}">
      <button class="curio-card" ${s.curio.sold ? '' : 'data-action="buy-curio"'} ${r.gold < s.curio.price ? 'disabled' : ''}>
        <span class="curio-icon">${CURIOS[s.curio.id].icon}</span>
        <b>${esc(CURIOS[s.curio.id].name)}</b><span>${esc(CURIOS[s.curio.id].text)}</span></button>
      <div class="price">${s.curio.sold ? 'Sold' : `🪙 ${s.curio.price}`}</div></div>` : '';
  return `<main class="screen shop-screen">
    <div class="panel wide">
      <h2>🏮 The Lantern Shop</h2>
      <p>“Tea for the living, curios for the brave. You have 🪙 ${r.gold}.”</p>
      <div class="choice-row">${cards}${curio}</div>
      <div class="shop-actions">
        <button class="ghost-btn" data-action="remove-card" ${s.removeUsed || r.gold < 75 ? 'disabled' : ''}>
          ✂ Remove a card from your deck — 🪙 75${s.removeUsed ? ' (used)' : ''}</button>
        <button class="big-btn" data-action="leave-room">Sail on →</button>
      </div>
    </div>
  </main>`;
}

export function restScreen(state) {
  return `<main class="screen rest-screen">
    <div class="panel">
      <h2>🍵 A Quiet Reach</h2>
      <p>The ferry drifts. Steam curls off a fresh pot. Choose one:</p>
      <div class="rest-choices">
        <button class="rest-choice" data-action="rest-heal"><span>🛏</span><b>Rest</b>
          <small>Heal ${Math.floor(state.run.maxHp * 0.3)} HP (30% of max)</small></button>
        <button class="rest-choice" data-action="rest-upgrade"><span>🔨</span><b>Refine a card</b>
          <small>Upgrade one card in your deck, permanently</small></button>
      </div>
    </div>
  </main>`;
}

export function eventScreen(state) {
  const ev = state.event;
  return `<main class="screen event-screen">
    <div class="panel">
      <div class="event-icon">${ev.icon}</div>
      <h2>${esc(ev.title)}</h2>
      <p class="event-text">${esc(ev.text)}</p>
      ${ev.result ? `<p class="event-result">${esc(ev.result)}</p>
        <button class="big-btn" data-action="leave-room">Sail on →</button>`
      : `<div class="event-choices">${ev.choices.map((ch, i) =>
          `<button class="event-choice" data-action="event-choice" data-index="${i}" ${ch.disabled ? 'disabled' : ''}>
             <b>${esc(ch.label)}</b><small>${esc(ch.sub || '')}</small></button>`).join('')}</div>`}
    </div>
  </main>`;
}

export function pickCardScreen(state) {
  const p = state.picker;
  const items = state.run.deck.map((entry, i) => {
    const usable = p.mode === 'remove' || !entry.up;
    return cardHtml(entry, { action: usable ? 'pick-card' : '', index: i, small: true, disabled: !usable });
  }).join('');
  return `<main class="screen picker-screen">
    <div class="panel wide">
      <h2>${p.mode === 'remove' ? '✂ Choose a card to remove' : '🔨 Choose a card to upgrade'}</h2>
      <div class="deck-grid">${items}</div>
      <button class="ghost-btn" data-action="cancel-picker">Cancel</button>
    </div>
  </main>`;
}

export function endScreen(state) {
  const r = state.run, won = state.won;
  return `<main class="screen end-screen ${won ? 'won' : 'lost'}">
    <div class="panel">
      <div class="end-icon">${won ? '🌅' : '🌑'}</div>
      <h2>${won ? 'Dawn on the Far Bank' : 'The River Keeps You'}</h2>
      <p>${won
        ? 'The River God sips, sighs, and stamps your ledger PAID. The ferry touches the far bank as the sky turns gold. Every spirit aboard applauds with wet hands.'
        : 'Your lantern gutters out mid-river. Somewhere below, a new spirit is learning to brew tea…'}</p>
      <div class="end-stats">
        <span>Reach reached: <b>${Math.min(9, (r.layer ?? 0) + 1)}/9</b></span>
        <span>Deck: <b>${r.deck.length} cards</b></span>
        <span>Curios: <b>${r.curios.length}</b></span>
        <span>Gold: <b>🪙 ${r.gold}</b></span>
        <span>Battles won: <b>${r.battlesWon}</b></span>
      </div>
      <button class="big-btn" data-action="new-run">⛵ Cross again (new run)</button>
      <button class="ghost-btn" data-action="to-title">Title screen</button>
    </div>
  </main>`;
}

export function deckModal(state) {
  const counts = new Map();
  for (const e of state.run.deck) {
    const key = e.id + (e.up ? '+' : '');
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  const items = [...counts.entries()].map(([key, n]) => {
    const entry = { id: key.replace(/\+$/, ''), up: key.endsWith('+') };
    return `<div class="deck-item">${cardHtml(entry, { small: true })}<span class="count">×${n}</span></div>`;
  }).join('');
  return `<div class="modal-backdrop" data-action="close-modal"><div class="modal" data-stop="1">
    <h2>Your Deck (${state.run.deck.length})</h2>
    <div class="deck-grid">${items}</div>
    <button class="big-btn" data-action="close-modal">Close</button>
  </div></div>`;
}

export function helpModal() {
  return `<div class="modal-backdrop" data-action="close-modal"><div class="modal help" data-stop="1">
    <h2>How to play</h2>
    <ul>
      <li><b>Goal:</b> cross nine reaches of the river chart and defeat the River God at the shrine.</li>
      <li><b>Combat:</b> each turn you draw 5 cards and gain 3 ♨ Steam. Click a card to play it;
        attacks then ask you to click an enemy. Keys 1–9 play cards, E ends the turn.</li>
      <li><b>Intents:</b> the badge above each spirit shows exactly what it will do next — plan around it.</li>
      <li><b>Block 🛡</b> absorbs damage but fades at the start of your turn.
        <b>Vulnerable ◎</b> takes +50% damage, <b>Weak ☁</b> deals 25% less,
        <b>Steep 🍃</b> burns its bearer every turn, <b>Heat 🔥</b> strengthens your attacks.</li>
      <li><b>Deckbuilding:</b> after each battle, draft 1 of 3 cards (or skip). Shops sell cards and curios
        and can remove a card; rests heal or upgrade; elites always drop a curio.</li>
      <li><b>Route:</b> the chart branches — greed for elites and shops, or play safe through rests.
        Every run shuffles the chart, the spirits and the draft.</li>
    </ul>
    <button class="big-btn" data-action="close-modal">Back to the ferry</button>
  </div></div>`;
}

export function renderApp(state) {
  let body = '';
  switch (state.screen) {
    case 'title': body = titleScreen(state); break;
    case 'map': body = mapScreen(state); break;
    case 'combat': body = combatScreen(state); break;
    case 'reward': body = rewardScreen(state); break;
    case 'shop': body = shopScreen(state); break;
    case 'rest': body = restScreen(state); break;
    case 'event': body = eventScreen(state); break;
    case 'picker': body = pickCardScreen(state); break;
    case 'end': body = endScreen(state); break;
  }
  const modal = state.showDeck ? deckModal(state) : state.showHelp ? helpModal() : '';
  return `${state.screen === 'title' ? '' : topBar(state)}${body}${modal}`;
}
