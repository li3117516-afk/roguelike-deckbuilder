// main.js — controller: run state, screen flow, input. Rendering lives in
// render.js, combat rules in combat.js, data in data-*.js.

import { STARTER_DECK, REWARD_POOL, CARDS, cardDef, cardPrice } from './data-cards.js';
import { CURIOS } from './data-enemies.js';
import { generateMap, findNode } from './run-map.js';
import { makeRng, shuffle, startCombat, playCard, endTurn } from './combat.js';
import { pickEvent } from './events.js';
import { renderApp } from './render.js';
import { sfx, toggleMute, isMuted, unlockAudio } from './audio.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);

const state = {
  screen: 'title', run: null, combat: null,
  selectedCard: null, reward: null, shop: null, event: null, picker: null,
  showDeck: false, showHelp: false, muted: false, won: false, floats: [],
};

function newRun(seed) {
  const rng = makeRng(seed ?? (Date.now() % 2147483647));
  state.run = {
    rng, hp: 80, maxHp: 80, gold: 99, // a ferryman starts sturdy, nearly broke
    deck: STARTER_DECK.map(id => ({ id, up: false })),
    curios: [], map: generateMap(rng),
    currentNodeId: null, layer: 0, battlesWon: 0,
  };
  state.combat = null; state.selectedCard = null; state.won = false;
  state.screen = 'map';
  draw();
}

function draw() {
  state.muted = isMuted();
  app.innerHTML = renderApp(state);
}

// Floating combat text: combat.js queues {target,text,cls}; position them
// over the player panel (left) or the enemy row (right) and fade out.
function flushFloats() {
  if (!state.combat) return;
  const queued = state.combat.floats.splice(0);
  queued.forEach((f, i) => {
    const enemyIdx = state.combat.enemies.findIndex(e => e.uid === f.target);
    const x = f.target === 'player' ? 14 : 48 + Math.max(0, enemyIdx) * 17;
    state.floats.push({ ...f, x: x + (i % 3) * 2, y: 30 + (i % 4) * 5 });
  });
  if (queued.length) {
    draw();
    setTimeout(() => { state.floats = []; if (state.screen === 'combat') draw(); }, 1100);
  }
}

function enterNode(id) {
  const run = state.run;
  const node = findNode(run.map, id);
  if (!node) return;
  node.done = true;
  run.currentNodeId = id;
  run.layer = node.row;
  sfx.select();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    state.combat = startCombat(run, node.type, node.row);
    state.selectedCard = null;
    state.screen = 'combat';
    draw(); flushFloats();
  } else if (node.type === 'shop') {
    state.shop = makeShop(run);
    state.screen = 'shop'; draw();
  } else if (node.type === 'rest') {
    state.screen = 'rest'; draw();
  } else if (node.type === 'event') {
    const ev = pickEvent(run.rng);
    state.event = { ...ev, result: null, choices: ev.choices.map(ch => ({ ...ch, disabled: ch.disabledIf ? ch.disabledIf(run) : false })) };
    state.screen = 'event'; draw();
  }
}

function draftChoices(run, elite) {
  const picks = [];
  const pool = shuffle(run.rng, REWARD_POOL);
  for (const id of pool) {
    if (picks.length >= 3) break;
    const rarity = CARDS[id].rarity;
    const roll = run.rng();
    const wanted = elite ? roll < 0.75 : rarity === 'common' || (rarity === 'uncommon' && roll < 0.55) || (rarity === 'rare' && roll < 0.22);
    if (wanted && !picks.some(p => p.id === id)) picks.push({ id, up: false });
  }
  while (picks.length < 3) {
    const id = pool[picks.length];
    if (!picks.some(p => p.id === id)) picks.push({ id, up: false });
  }
  return picks;
}

function randomCurioId(run) {
  const left = Object.keys(CURIOS).filter(id => !run.curios.includes(id));
  return left.length ? left[Math.floor(run.rng() * left.length)] : null;
}

function grantCurio(run, id) {
  run.curios.push(id);
  if (id === 'wideSleeve') { run.maxHp += 10; run.hp = Math.min(run.maxHp, run.hp + 10); }
}

function combatWon() {
  const run = state.run, c = state.combat;
  run.battlesWon++;
  if (run.curios.includes('jadePendant')) run.hp = Math.min(run.maxHp, run.hp + 3);
  if (c.kind === 'boss') {
    state.won = true; state.screen = 'end'; sfx.victory(); draw(); return;
  }
  let gold = c.kind === 'elite' ? 55 + Math.floor(run.rng() * 30) : 18 + Math.floor(run.rng() * 18) + c.layer * 2;
  if (run.curios.includes('luckyCoin')) gold = Math.round(gold * 1.25);
  run.gold += gold;
  let curio = null;
  if (c.kind === 'elite') {
    curio = randomCurioId(run);
    if (curio) grantCurio(run, curio);
  }
  state.reward = {
    title: c.kind === 'elite' ? '☠ Elite defeated!' : '⚔ Victory on the river',
    gold, curio, choices: draftChoices(run, c.kind === 'elite'),
  };
  state.screen = 'reward';
  sfx.victory(); sfx.gold();
  draw();
}

function afterCombatCheck() {
  flushFloats();
  if (!state.combat || !state.combat.over) { draw(); return; }
  if (state.combat.won) setTimeout(combatWon, 650);
  else setTimeout(() => { state.won = false; state.screen = 'end'; sfx.defeat(); draw(); }, 650);
  draw();
}

function tryPlayCard(index) {
  const c = state.combat;
  if (!c || c.over) return;
  const entry = c.hand[index];
  if (!entry) return;
  const def = cardDef(entry);
  if (def.cost > c.energy) { sfx.select(); return; }
  if (def.target === 'enemy' && c.enemies.filter(e => e.hp > 0).length > 1) {
    state.selectedCard = state.selectedCard === index ? null : index;
    sfx.select(); draw(); return;
  }
  const target = c.enemies.find(e => e.hp > 0);
  if (playCard(state.run, c, index, target && target.uid)) {
    state.selectedCard = null;
    sfx.play(); if (def.type === 'attack') sfx.hit(); if (def.type === 'skill') sfx.block();
  }
  afterCombatCheck();
}

function makeShop(run) {
  const ids = shuffle(run.rng, REWARD_POOL).slice(0, 4);
  const curioId = randomCurioId(run);
  return {
    cards: ids.map(id => ({ entry: { id, up: false }, price: cardPrice(id) + Math.floor(run.rng() * 16) - 8, sold: false })),
    curio: curioId ? { id: curioId, price: 145, sold: false } : null,
    removeUsed: false,
  };
}

const actions = {
  'new-run': () => { unlockAudio(); newRun(params.has('seed') ? Number(params.get('seed')) : undefined); },
  'to-title': () => { state.screen = 'title'; draw(); },
  'enter-node': el => enterNode(el.dataset.id),
  'play-card': el => tryPlayCard(Number(el.dataset.index)),
  'target-enemy': el => {
    if (state.selectedCard === null || !state.combat) return;
    const idx = state.selectedCard;
    if (playCard(state.run, state.combat, idx, el.dataset.id)) { sfx.play(); sfx.hit(); }
    state.selectedCard = null;
    afterCombatCheck();
  },
  'end-turn': () => {
    if (!state.combat || state.combat.over) return;
    state.selectedCard = null;
    const hpBefore = state.run.hp;
    endTurn(state.run, state.combat);
    sfx.endTurn();
    if (state.run.hp < hpBefore) sfx.hurt();
    afterCombatCheck();
  },
  'take-card': el => {
    state.run.deck.push(state.reward.choices[Number(el.dataset.index)]);
    sfx.gold(); state.screen = 'map'; draw();
  },
  'skip-card': () => { state.screen = 'map'; draw(); },
  'buy-card': el => {
    const item = state.shop.cards[Number(el.dataset.index)];
    if (item.sold || state.run.gold < item.price) return;
    state.run.gold -= item.price; item.sold = true;
    state.run.deck.push(item.entry); sfx.gold(); draw();
  },
  'buy-curio': () => {
    const item = state.shop.curio;
    if (!item || item.sold || state.run.gold < item.price) return;
    state.run.gold -= item.price; item.sold = true;
    grantCurio(state.run, item.id); sfx.gold(); draw();
  },
  'remove-card': () => { state.picker = { mode: 'remove', back: 'shop' }; state.screen = 'picker'; draw(); },
  'rest-heal': () => {
    const heal = Math.floor(state.run.maxHp * 0.3);
    state.run.hp = Math.min(state.run.maxHp, state.run.hp + heal);
    sfx.heal(); state.screen = 'map'; draw();
  },
  'rest-upgrade': () => { state.picker = { mode: 'upgrade', back: 'rest' }; state.screen = 'picker'; draw(); },
  'pick-card': el => {
    const i = Number(el.dataset.index);
    if (state.picker.mode === 'remove') {
      state.run.deck.splice(i, 1);
      state.run.gold -= 75;
      state.shop.removeUsed = true;
      state.screen = 'shop';
    } else {
      state.run.deck[i].up = true;
      state.screen = 'map';
    }
    state.picker = null; sfx.gold(); draw();
  },
  'cancel-picker': () => { state.screen = state.picker.back; state.picker = null; draw(); },
  'event-choice': el => {
    const ch = state.event.choices[Number(el.dataset.index)];
    state.event.result = ch.apply(state.run, state.run.rng);
    sfx.select(); draw();
  },
  'leave-room': () => { state.screen = 'map'; draw(); },
  'show-deck': () => { state.showDeck = true; draw(); },
  'show-help': () => { state.showHelp = true; draw(); },
  'close-modal': () => { state.showDeck = false; state.showHelp = false; draw(); },
  'mute': () => { toggleMute(); draw(); },
};

app.addEventListener('click', ev => {
  unlockAudio();
  const el = ev.target.closest('[data-action]');
  if (!el || el.disabled) return;
  if (el.dataset.action === 'close-modal' && ev.target.closest('[data-stop]') && !ev.target.closest('button')) return;
  const fn = actions[el.dataset.action];
  if (fn) fn(el, ev);
});

document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape') {
    if (state.showDeck || state.showHelp) actions['close-modal']();
    else if (state.selectedCard !== null) { state.selectedCard = null; draw(); }
    return;
  }
  if (state.screen !== 'combat' || state.showDeck || state.showHelp) return;
  if (ev.key >= '1' && ev.key <= '9') tryPlayCard(Number(ev.key) - 1);
  else if (ev.key === 'e' || ev.key === 'E' || ev.key === 'Enter') actions['end-turn']();
});

// Test/screenshot hooks: deterministic seeds and direct screen jumps.
window.__ferry = {
  state, newRun, enterNode,
  goto(screen) { state.screen = screen; draw(); },
  startBoss() { state.combat = startCombat(state.run, 'boss', 8); state.screen = 'combat'; draw(); },
  startElite() { state.combat = startCombat(state.run, 'elite', 4); state.screen = 'combat'; draw(); },
  openShop() { state.shop = makeShop(state.run); state.screen = 'shop'; draw(); },
  openReward() {
    state.reward = { title: '⚔ Victory on the river', gold: 34, curio: null, choices: draftChoices(state.run, false) };
    state.screen = 'reward'; draw();
  },
};

if (params.has('autostart')) newRun(Number(params.get('seed') || 42));
else draw();
