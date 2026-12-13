// events.js — the strange encounters between reaches. Each event offers
// choices; apply(run, rng) mutates the run and returns result text.

import { REWARD_POOL, cardDef } from './data-cards.js';
import { CURIOS } from './data-enemies.js';

function randomCard(rng) {
  return REWARD_POOL[Math.floor(rng() * REWARD_POOL.length)];
}
function randomCurio(run, rng) {
  const left = Object.keys(CURIOS).filter(id => !run.curios.includes(id));
  return left.length ? left[Math.floor(rng() * left.length)] : null;
}
function gainCurio(run, rng) {
  const id = randomCurio(run, rng);
  if (!id) { run.gold += 60; return 'No curios remain unclaimed; the river pays 60 gold instead.'; }
  run.curios.push(id);
  if (id === 'wideSleeve') { run.maxHp += 10; run.hp = Math.min(run.maxHp, run.hp + 10); }
  return `You gain the curio ${CURIOS[id].icon} ${CURIOS[id].name} — ${CURIOS[id].text}`;
}

export const EVENTS = [
  {
    icon: '🪔', title: 'A Lantern With No Boat',
    text: 'A lit lantern bobs past, towing nothing. Inside the glass, a tiny figure waves at you with both arms, then points down at the black water.',
    choices: [
      { label: 'Fish it aboard', sub: 'Gain a random curio', apply: (run, rng) => `The tiny figure bows and vanishes. ${gainCurio(run, rng)}` },
      { label: 'Pour it a cup of tea', sub: 'Heal 12 HP', apply: (run) => { run.hp = Math.min(run.maxHp, run.hp + 12); return 'It drinks through the glass, somehow. Warmth spreads up your arms. Heal 12 HP.'; } },
      { label: 'Row on', sub: 'Nothing happens', apply: () => 'The lantern watches you go. You do not look back.' },
    ],
  },
  {
    icon: '🐢', title: 'The Toll Turtle',
    text: 'An ancient turtle surfaces beside the ferry, a brass toll-box strapped to its shell. "Fifty gold," it creaks, "or a story. I collect both."',
    choices: [
      { label: 'Pay 50 gold', sub: 'Gain a random rare card', disabledIf: run => run.gold < 50,
        apply: (run, rng) => { run.gold -= 50; const id = randomCard(rng); run.deck.push({ id, up: false }); return `The turtle stamps your ticket with a wet foot. You gain ${cardDef({ id }).name}.`; } },
      { label: 'Tell it your story', sub: 'Lose 6 HP, gain 80 gold', apply: (run) => { run.hp = Math.max(1, run.hp - 6); run.gold += 80; return 'It weeps at the sad parts and tips you extravagantly. Lose 6 HP, gain 80 gold.'; } },
      { label: 'Sneak past', sub: 'Nothing happens', apply: () => 'You hold your breath and drift. The turtle pretends not to notice.' },
    ],
  },
  {
    icon: '🌿', title: 'The Drowned Tea Garden',
    text: 'Rows of tea bushes grow straight out of the river, leaves glowing faintly. The harvest here is famous — and guarded by roots that remember hands.',
    choices: [
      { label: 'Harvest boldly', sub: 'Lose 8 HP, add 2 random cards', apply: (run, rng) => { run.hp = Math.max(1, run.hp - 8); const a = randomCard(rng), b = randomCard(rng); run.deck.push({ id: a, up: false }, { id: b, up: false }); return `Roots rake your sleeves, but your basket is full: ${cardDef({ id: a }).name} and ${cardDef({ id: b }).name}. Lose 8 HP.`; } },
      { label: 'Pick one leaf, politely', sub: 'Upgrade a random card', apply: (run, rng) => { const plain = run.deck.filter(e => !e.up); if (!plain.length) { run.gold += 40; return 'Every card already shines; the garden gives 40 gold instead.'; } const e = plain[Math.floor(rng() * plain.length)]; e.up = true; return `The leaf dissolves into your deck. ${cardDef(e).name} is upgraded.`; } },
      { label: 'Bow and pass', sub: 'Heal 6 HP', apply: (run) => { run.hp = Math.min(run.maxHp, run.hp + 6); return 'The garden exhales a green, kind mist. Heal 6 HP.'; } },
    ],
  },
  {
    icon: '🎲', title: 'Ghosts at Dice',
    text: 'Three translucent gamblers are playing dice on a floating door. "One throw, ferryman," they chorus. "Winner takes the pot."',
    choices: [
      { label: 'Throw the dice', sub: '50/50: gain 90 gold or lose 9 HP', apply: (run, rng) => rng() < 0.5
          ? (run.gold += 90, 'Sixes! The ghosts applaud with hands that pass through each other. Gain 90 gold.')
          : (run.hp = Math.max(1, run.hp - 9), 'Snake eyes. The pot — and a little of your warmth — slides away. Lose 9 HP.') },
      { label: 'Buy a round of tea instead', sub: 'Pay 30 gold, heal 15 HP', disabledIf: run => run.gold < 30,
        apply: (run) => { run.gold -= 30; run.hp = Math.min(run.maxHp, run.hp + 15); return 'Even ghosts soften over good tea. Pay 30 gold, heal 15 HP.'; } },
      { label: 'Decline', sub: 'Nothing happens', apply: () => '"Coward," they sing, fondly, as you drift away.' },
    ],
  },
  {
    icon: '🪞', title: 'Your Reflection, Older',
    text: 'In the still water your reflection is decades older, running this same ferry. It mouths something and holds up a card you almost recognise.',
    choices: [
      { label: 'Take the card', sub: 'Add a random card, upgraded', apply: (run, rng) => { const id = randomCard(rng); run.deck.push({ id, up: true }); return `Your older self nods once. You gain ${cardDef({ id, up: true }).name}+.`; } },
      { label: 'Ask how it ends', sub: '+8 Max HP', apply: (run) => { run.maxHp += 8; run.hp += 8; return 'It only smiles and points at the far bank. You feel sturdier. +8 Max HP.'; } },
    ],
  },
];

export function pickEvent(rng) {
  return EVENTS[Math.floor(rng() * EVENTS.length)];
}
