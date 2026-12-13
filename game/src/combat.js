// combat.js — the turn engine. Pure state transitions, no DOM: main.js
// renders the state and feeds player actions in; every mutation appends to
// a log and a list of floating-text events the renderer animates.

import { cardDef } from './data-cards.js';
import { ENEMIES, NORMAL_POOL, ELITE_POOL } from './data-enemies.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function rng() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function shuffle(rng, arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function spawnEnemy(rng, id, layer) {
  const def = ENEMIES[id];
  const base = def.hp[0] + Math.floor(rng() * (def.hp[1] - def.hp[0] + 1));
  const scaled = Math.round(base * (1 + layer * 0.035)); // spirits thicken with depth
  return {
    uid: Math.random().toString(36).slice(2, 9), id, def,
    hp: scaled, maxHp: scaled, block: 0, strength: 0,
    vulnerable: 0, weak: 0, steep: 0, intent: null, lastMove: null,
  };
}

// How many and which spirits guard a room, by kind and depth (layer 0–8).
export function encounterFor(rng, kind, layer) {
  if (kind === 'boss') return [spawnEnemy(rng, 'riverGod', 0)];
  if (kind === 'elite') {
    const id = ELITE_POOL[Math.floor(rng() * ELITE_POOL.length)];
    return [spawnEnemy(rng, id, layer)];
  }
  const count = layer === 0 ? 1 : (rng() < 0.45 ? 2 : 1) + (layer >= 5 && rng() < 0.3 ? 1 : 0);
  const out = [];
  for (let i = 0; i < count; i++) {
    out.push(spawnEnemy(rng, NORMAL_POOL[Math.floor(rng() * NORMAL_POOL.length)], layer));
  }
  return out;
}

export function startCombat(run, kind, layer) {
  const rng = run.rng;
  const c = {
    kind, layer, turn: 0, over: false, won: false,
    enemies: encounterFor(rng, kind, layer),
    drawPile: shuffle(rng, run.deck.map(e => ({ ...e }))),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 0, maxEnergy: 3, block: 0, strength: 0, thorns: 0,
    vulnerable: 0, weak: 0, drawPower: 0, energyPower: 0,
    firstHitHalved: run.curios.includes('paperUmbrella'),
    log: [], floats: [],
  };
  if (run.curios.includes('chippedCup')) c.block += 6;
  if (run.curios.includes('emberStone')) c.strength += 1;
  if (run.curios.includes('thornBranch')) c.thorns += 2;
  if (run.curios.includes('bellCharm')) for (const e of c.enemies) e.weak += 1;
  for (const e of c.enemies) rollIntent(rng, e);
  beginPlayerTurn(run, c, true);
  return c;
}

export function rollIntent(rng, enemy) {
  const moves = enemy.def.moves;
  let total = 0;
  for (const m of moves) total += m.w * (m === enemy.lastMove ? 0.35 : 1);
  let roll = rng() * total;
  for (const m of moves) {
    roll -= m.w * (m === enemy.lastMove ? 0.35 : 1);
    if (roll <= 0) { enemy.intent = m; enemy.lastMove = m; return; }
  }
  enemy.intent = moves[0]; enemy.lastMove = moves[0];
}

export function beginPlayerTurn(run, c, first = false) {
  c.turn++;
  c.block = first ? c.block : 0;                    // block fades each turn
  c.energy = c.maxEnergy + c.energyPower + (first && run.curios.includes('steamValve') ? 1 : 0);
  const drawCount = 5 + c.drawPower + (first && run.curios.includes('deepKettle') ? 1 : 0);
  drawCards(run, c, drawCount);
  if (c.vulnerable > 0) c.vulnerable--;
  if (c.weak > 0) c.weak--;
}

export function drawCards(run, c, n) {
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (c.drawPile.length === 0) {
      if (c.discardPile.length === 0) return;
      c.drawPile = shuffle(run.rng, c.discardPile);
      c.discardPile = [];
      c.log.push('Discard pile reshuffled into the draw pile.');
    }
    c.hand.push(c.drawPile.pop());
  }
}

function float(c, target, text, cls) { c.floats.push({ target, text, cls }); }

// Damage to an enemy, honouring Vulnerable (+50%) and Block.
export function damageEnemy(run, c, enemy, amount, source = 'card') {
  if (enemy.hp <= 0) return 0;
  let dmg = amount;
  if (source === 'card') {
    dmg += c.strength;
    if (c.weak > 0) dmg = Math.floor(dmg * 0.75);
  }
  if (enemy.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  float(c, enemy.uid, dealt > 0 ? `-${dealt}` : 'Blocked', dealt > 0 ? 'hurt' : 'block');
  if (enemy.hp <= 0) { enemy.hp = 0; c.log.push(`${enemy.def.name} dissolves into mist.`); }
  checkEnd(run, c);
  return dealt;
}

export function damagePlayer(run, c, amount, attacker) {
  let dmg = amount;
  if (attacker && attacker.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (c.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
  if (c.firstHitHalved && dmg > 0) { dmg = Math.floor(dmg / 2); c.firstHitHalved = false; c.log.push('The Paper Umbrella halves the blow.'); }
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked;
  const dealt = dmg - blocked;
  run.hp -= dealt;
  float(c, 'player', dealt > 0 ? `-${dealt}` : 'Blocked', dealt > 0 ? 'hurt' : 'block');
  if (attacker && c.thorns > 0 && attacker.hp > 0) {
    attacker.hp -= c.thorns;
    float(c, attacker.uid, `🌵-${c.thorns}`, 'hurt');
    if (attacker.hp <= 0) { attacker.hp = 0; c.log.push(`${attacker.def.name} is torn by thorns.`); }
  }
  checkEnd(run, c);
  return dealt;
}

export function checkEnd(run, c) {
  if (c.over) return;
  if (run.hp <= 0) { run.hp = 0; c.over = true; c.won = false; }
  else if (c.enemies.every(e => e.hp <= 0)) { c.over = true; c.won = true; }
}

// Play hand[index] at targetUid (for enemy-target cards). Returns true if played.
export function playCard(run, c, index, targetUid) {
  if (c.over) return false;
  const entry = c.hand[index];
  if (!entry) return false;
  const def = cardDef(entry);
  if (def.cost > c.energy) return false;
  const target = def.target === 'enemy'
    ? c.enemies.find(e => e.uid === targetUid && e.hp > 0) || c.enemies.find(e => e.hp > 0)
    : null;
  if (def.target === 'enemy' && !target) return false;

  c.energy -= def.cost;
  c.hand.splice(index, 1);
  c.log.push(`You play ${def.name}${target ? ` on ${target.def.name}` : ''}.`);
  let killed = false;

  for (const fx of def.fx) {
    switch (fx.k) {
      case 'dmg': for (let h = 0; h < (fx.hits || 1); h++) damageEnemy(run, c, target, fx.n); break;
      case 'allDmg': for (let h = 0; h < (fx.hits || 1); h++) for (const e of c.enemies) if (e.hp > 0) damageEnemy(run, c, e, fx.n); break;
      case 'steepDmg': damageEnemy(run, c, target, target.steep * fx.mult, 'steep'); break;
      case 'block': c.block += fx.n; float(c, 'player', `🛡+${fx.n}`, 'block'); break;
      case 'draw': drawCards(run, c, fx.n); break;
      case 'energy': c.energy += fx.n; float(c, 'player', `♨+${fx.n}`, 'energy'); break;
      case 'heal': run.hp = Math.min(run.maxHp, run.hp + fx.n); float(c, 'player', `✚${fx.n}`, 'heal'); break;
      case 'vulnerable': target.vulnerable += fx.n; float(c, target.uid, '◎ Vulnerable', 'debuff'); break;
      case 'weak': target.weak += fx.n; float(c, target.uid, '☁ Weak', 'debuff'); break;
      case 'allWeak': for (const e of c.enemies) if (e.hp > 0) { e.weak += fx.n; float(c, e.uid, '☁ Weak', 'debuff'); } break;
      case 'steep': target.steep += fx.n; float(c, target.uid, `🍃 Steep ${target.steep}`, 'debuff'); break;
      case 'strength': c.strength += fx.n; float(c, 'player', `🔥 Heat +${fx.n}`, 'buff'); break;
      case 'thorns': c.thorns += fx.n; float(c, 'player', `🌵 Thorns +${fx.n}`, 'buff'); break;
      case 'drawPower': c.drawPower += fx.n; float(c, 'player', '🧘 Draw +1/turn', 'buff'); break;
      case 'energyPower': c.energyPower += fx.n; float(c, 'player', '♨ Steam +1/turn', 'buff'); break;
      case 'selfDmg': run.hp -= fx.n; float(c, 'player', `-${fx.n}`, 'hurt'); checkEnd(run, c); break;
      case 'discardDraw': {
        const n = c.hand.length;
        c.discardPile.push(...c.hand); c.hand = [];
        drawCards(run, c, n);
        break;
      }
      case 'goldOnKill': killed = target.hp <= 0; if (killed) { run.gold += fx.n; float(c, 'player', `🪙+${fx.n}`, 'gold'); } break;
    }
    if (c.over) break;
  }

  if (def.type === 'power' || def.exhaust) c.exhaustPile.push(entry);
  else c.discardPile.push(entry);
  checkEnd(run, c);
  return true;
}

// End the player turn: enemies act on their intents, Steep ticks, new turn.
export function endTurn(run, c) {
  if (c.over) return;
  c.discardPile.push(...c.hand);
  c.hand = [];
  for (const e of c.enemies) {
    if (c.over) break;
    if (e.hp <= 0) continue;
    e.block = 0;
    if (e.steep > 0) {
      e.hp -= e.steep;
      float(c, e.uid, `🍃-${e.steep}`, 'hurt');
      c.log.push(`Steep burns ${e.def.name} for ${e.steep}.`);
      e.steep = Math.max(0, e.steep - 1);
      if (e.hp <= 0) { e.hp = 0; c.log.push(`${e.def.name} steeps away to nothing.`); checkEnd(run, c); continue; }
    }
    const move = e.intent;
    if (!move) continue;
    switch (move.k) {
      case 'attack':
        for (let h = 0; h < (move.hits || 1); h++) {
          if (c.over || e.hp <= 0) break;
          damagePlayer(run, c, move.n + e.strength, e);
        }
        c.log.push(`${e.def.name} attacks.`);
        break;
      case 'defend': e.block += move.n; float(c, e.uid, `🛡+${move.n}`, 'block'); break;
      case 'buff': e.strength += move.n; float(c, e.uid, `⬆ +${move.n}`, 'buff'); break;
      case 'debuff':
        if (move.status === 'weak') { c.weak += move.n; float(c, 'player', '☁ Weak', 'debuff'); }
        else { c.vulnerable += move.n; float(c, 'player', '◎ Vulnerable', 'debuff'); }
        break;
      case 'heal': e.hp = Math.min(e.maxHp, e.hp + move.n); float(c, e.uid, `✚${move.n}`, 'heal'); break;
      case 'summon': {
        const alive = c.enemies.filter(x => x.hp > 0).length;
        if (alive < 3) {
          const extra = spawnEnemy(run.rng, NORMAL_POOL[Math.floor(run.rng() * NORMAL_POOL.length)], 4);
          rollIntent(run.rng, extra);
          c.enemies.push(extra);
          c.log.push(`${e.def.name} calls a spirit from the river.`);
        } else { e.strength += 2; float(c, e.uid, '⬆ +2', 'buff'); }
        break;
      }
    }
    if (e.vulnerable > 0) e.vulnerable--;
    if (e.weak > 0) e.weak--;
    rollIntent(run.rng, e);
  }
  if (!c.over) beginPlayerTurn(run, c);
}
