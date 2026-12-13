// data-cards.js — every card in Night Ferry Teahouse, as plain data.
// A card definition: cost (steam), type, rarity, target, and an `fx` list of
// effects the combat engine resolves in order. `up` overrides fields when the
// card is upgraded at a rest stop. Effect kinds understood by combat.js:
//   dmg n (x hits), block n, draw n, energy n, heal n, gold n,
//   vulnerable n, weak n, steep n (poison), strength n, thorns n,
//   allDmg n, selfDmg n, exhaustHand, discardDraw n

export const CARD_TYPES = { attack: 'Attack', skill: 'Skill', power: 'Power' };
export const RARITY_COLORS = { starter: '#9db4a0', common: '#c8d6c5', uncommon: '#7fd4c1', rare: '#f2c14e' };

export const CARDS = {
  // ---- starter deck ----
  splash:      { name: 'Boiling Splash', cn: '沸水', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', icon: '♨',
                 text: 'Deal 6 damage.', fx: [{ k: 'dmg', n: 6 }], up: { text: 'Deal 9 damage.', fx: [{ k: 'dmg', n: 9 }] } },
  porcelain:   { name: 'Porcelain Guard', cn: '瓷盾', cost: 1, type: 'skill', rarity: 'starter', target: 'self', icon: '⬡',
                 text: 'Gain 5 Block.', fx: [{ k: 'block', n: 5 }], up: { text: 'Gain 8 Block.', fx: [{ k: 'block', n: 8 }] } },
  steepTea:    { name: 'Steep the Leaves', cn: '醒茶', cost: 0, type: 'skill', rarity: 'starter', target: 'self', icon: '🍃',
                 text: 'Draw 1 card.', fx: [{ k: 'draw', n: 1 }], up: { text: 'Draw 2 cards.', fx: [{ k: 'draw', n: 2 }] } },

  // ---- common attacks ----
  kettleSwing: { name: 'Kettle Swing', cn: '铜壶', cost: 2, type: 'attack', rarity: 'common', target: 'enemy', icon: '⚒',
                 text: 'Deal 13 damage.', fx: [{ k: 'dmg', n: 13 }], up: { text: 'Deal 17 damage.', fx: [{ k: 'dmg', n: 17 }] } },
  twinCups:    { name: 'Twin Cups', cn: '双盏', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: '⚔',
                 text: 'Deal 4 damage twice.', fx: [{ k: 'dmg', n: 4, hits: 2 }], up: { text: 'Deal 5 damage twice.', fx: [{ k: 'dmg', n: 5, hits: 2 }] } },
  scald:       { name: 'Scalding Pour', cn: '烫', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: '🔥',
                 text: 'Deal 5 damage. Apply 2 Steep.', fx: [{ k: 'dmg', n: 5 }, { k: 'steep', n: 2 }],
                 up: { text: 'Deal 7 damage. Apply 3 Steep.', fx: [{ k: 'dmg', n: 7 }, { k: 'steep', n: 3 }] } },
  waveSlap:    { name: 'Wave Slap', cn: '浪拍', cost: 1, type: 'attack', rarity: 'common', target: 'all', icon: '🌊',
                 text: 'Deal 5 damage to ALL enemies.', fx: [{ k: 'allDmg', n: 5 }],
                 up: { text: 'Deal 8 damage to ALL enemies.', fx: [{ k: 'allDmg', n: 8 }] } },
  bitterBrew:  { name: 'Bitter Brew', cn: '苦茶', cost: 0, type: 'attack', rarity: 'common', target: 'enemy', icon: '☕',
                 text: 'Deal 3 damage. Draw 1 card.', fx: [{ k: 'dmg', n: 3 }, { k: 'draw', n: 1 }],
                 up: { text: 'Deal 5 damage. Draw 1 card.', fx: [{ k: 'dmg', n: 5 }, { k: 'draw', n: 1 }] } },
  crackCup:    { name: 'Cracked Cup', cn: '碎盏', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: '✦',
                 text: 'Deal 7 damage. Apply 1 Vulnerable.', fx: [{ k: 'dmg', n: 7 }, { k: 'vulnerable', n: 1 }],
                 up: { text: 'Deal 9 damage. Apply 2 Vulnerable.', fx: [{ k: 'dmg', n: 9 }, { k: 'vulnerable', n: 2 }] } },
  reedCut:     { name: 'Reed Cut', cn: '芦刀', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: '🗡',
                 text: 'Deal 8 damage. Lose 2 HP.', fx: [{ k: 'dmg', n: 8 }, { k: 'selfDmg', n: 2 }],
                 up: { text: 'Deal 11 damage. Lose 2 HP.', fx: [{ k: 'dmg', n: 11 }, { k: 'selfDmg', n: 2 }] } },

  // ---- common skills ----
  bambooScreen:{ name: 'Bamboo Screen', cn: '竹帘', cost: 1, type: 'skill', rarity: 'common', target: 'self', icon: '🎋',
                 text: 'Gain 7 Block.', fx: [{ k: 'block', n: 7 }], up: { text: 'Gain 10 Block.', fx: [{ k: 'block', n: 10 }] } },
  warmHands:   { name: 'Warm Hands', cn: '暖手', cost: 0, type: 'skill', rarity: 'common', target: 'self', icon: '✋',
                 text: 'Gain 3 Block. Draw 1 card.', fx: [{ k: 'block', n: 3 }, { k: 'draw', n: 1 }],
                 up: { text: 'Gain 5 Block. Draw 1 card.', fx: [{ k: 'block', n: 5 }, { k: 'draw', n: 1 }] } },
  rinse:       { name: 'Rinse the Pot', cn: '洗壶', cost: 1, type: 'skill', rarity: 'common', target: 'self', icon: '💧',
                 text: 'Discard your hand, then draw that many cards.', fx: [{ k: 'discardDraw' }],
                 up: { cost: 0, text: 'Discard your hand, then draw that many cards.' } },
  mistVeil:    { name: 'Mist Veil', cn: '雾幕', cost: 1, type: 'skill', rarity: 'common', target: 'enemy', icon: '🌫',
                 text: 'Apply 2 Weak. Gain 4 Block.', fx: [{ k: 'weak', n: 2 }, { k: 'block', n: 4 }],
                 up: { text: 'Apply 3 Weak. Gain 6 Block.', fx: [{ k: 'weak', n: 3 }, { k: 'block', n: 6 }] } },
  sip:         { name: 'Quiet Sip', cn: '小啜', cost: 1, type: 'skill', rarity: 'common', target: 'self', icon: '🍵', exhaust: true,
                 text: 'Heal 4 HP. Exhaust.', fx: [{ k: 'heal', n: 4 }], up: { text: 'Heal 7 HP. Exhaust.', fx: [{ k: 'heal', n: 7 }] } },
  lanternOil:  { name: 'Lantern Oil', cn: '灯油', cost: 0, type: 'skill', rarity: 'common', target: 'self', icon: '🏮', exhaust: true,
                 text: 'Gain 1 Steam. Exhaust.', fx: [{ k: 'energy', n: 1 }],
                 up: { text: 'Gain 1 Steam. Draw 1 card. Exhaust.', fx: [{ k: 'energy', n: 1 }, { k: 'draw', n: 1 }] } },

  // ---- uncommon ----
  rollingBoil: { name: 'Rolling Boil', cn: '滚沸', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: '🌋',
                 text: 'Deal 6 damage 3 times.', fx: [{ k: 'dmg', n: 6, hits: 3 }],
                 up: { text: 'Deal 7 damage 3 times.', fx: [{ k: 'dmg', n: 7, hits: 3 }] } },
  dragonWell:  { name: 'Dragon Well', cn: '龙井', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: '🐉',
                 text: 'Deal 10 damage. If it kills, gain 15 gold.', fx: [{ k: 'dmg', n: 10 }, { k: 'goldOnKill', n: 15 }],
                 up: { text: 'Deal 13 damage. If it kills, gain 20 gold.', fx: [{ k: 'dmg', n: 13 }, { k: 'goldOnKill', n: 20 }] } },
  ironTeapot:  { name: 'Iron Teapot', cn: '铁壶', cost: 2, type: 'skill', rarity: 'uncommon', target: 'self', icon: '🛡',
                 text: 'Gain 14 Block.', fx: [{ k: 'block', n: 14 }], up: { text: 'Gain 18 Block.', fx: [{ k: 'block', n: 18 }] } },
  secondSteep: { name: 'Second Steep', cn: '二泡', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', icon: '♻',
                 text: 'Draw 3 cards.', fx: [{ k: 'draw', n: 3 }], up: { text: 'Draw 4 cards.', fx: [{ k: 'draw', n: 4 }] } },
  charcoalHeart:{ name: 'Charcoal Heart', cn: '炭心', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', icon: '❤',
                 text: 'Gain 2 Heat (attacks deal +2).', fx: [{ k: 'strength', n: 2 }],
                 up: { text: 'Gain 3 Heat (attacks deal +3).', fx: [{ k: 'strength', n: 3 }] } },
  thornHedge:  { name: 'Thorn Hedge', cn: '茶篱', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', icon: '🌵',
                 text: 'Gain 3 Thorns (attackers take 3).', fx: [{ k: 'thorns', n: 3 }],
                 up: { text: 'Gain 5 Thorns (attackers take 5).', fx: [{ k: 'thorns', n: 5 }] } },
  deepSteep:   { name: 'Deep Steep', cn: '浓泡', cost: 1, type: 'skill', rarity: 'uncommon', target: 'enemy', icon: '🫖',
                 text: 'Apply 6 Steep (takes damage each turn).', fx: [{ k: 'steep', n: 6 }],
                 up: { text: 'Apply 9 Steep (takes damage each turn).', fx: [{ k: 'steep', n: 9 }] } },
  expose:      { name: 'Lift the Lid', cn: '揭盖', cost: 0, type: 'skill', rarity: 'uncommon', target: 'enemy', icon: '👁', exhaust: true,
                 text: 'Apply 2 Vulnerable. Exhaust.', fx: [{ k: 'vulnerable', n: 2 }],
                 up: { text: 'Apply 3 Vulnerable. Exhaust.', fx: [{ k: 'vulnerable', n: 3 }] } },
  ferryBell:   { name: 'Ferry Bell', cn: '渡铃', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', icon: '🔔',
                 text: 'Gain 6 Block. Draw 2 cards.', fx: [{ k: 'block', n: 6 }, { k: 'draw', n: 2 }],
                 up: { text: 'Gain 8 Block. Draw 2 cards.', fx: [{ k: 'block', n: 8 }, { k: 'draw', n: 2 }] } },
  steamBurst:  { name: 'Steam Burst', cn: '汽爆', cost: 2, type: 'attack', rarity: 'uncommon', target: 'all', icon: '💨',
                 text: 'Deal 11 damage to ALL enemies. Apply 1 Weak to all.', fx: [{ k: 'allDmg', n: 11 }, { k: 'allWeak', n: 1 }],
                 up: { text: 'Deal 14 damage to ALL enemies. Apply 1 Weak to all.', fx: [{ k: 'allDmg', n: 14 }, { k: 'allWeak', n: 1 }] } },

  // ---- rare ----
  grandCeremony:{ name: 'Grand Ceremony', cn: '大典', cost: 3, type: 'attack', rarity: 'rare', target: 'enemy', icon: '👑',
                 text: 'Deal 26 damage.', fx: [{ k: 'dmg', n: 26 }], up: { text: 'Deal 34 damage.', fx: [{ k: 'dmg', n: 34 }] } },
  thousandLeaves:{ name: 'Thousand Leaves', cn: '千叶', cost: 2, type: 'attack', rarity: 'rare', target: 'all', icon: '🍂',
                 text: 'Deal 4 damage to ALL enemies 3 times.', fx: [{ k: 'allDmg', n: 4, hits: 3 }],
                 up: { text: 'Deal 5 damage to ALL enemies 3 times.', fx: [{ k: 'allDmg', n: 5, hits: 3 }] } },
  stillWater:  { name: 'Still Water Mind', cn: '止水', cost: 2, type: 'power', rarity: 'rare', target: 'self', icon: '🧘',
                 text: 'At the start of your turn, draw 1 extra card.', fx: [{ k: 'drawPower', n: 1 }],
                 up: { cost: 1, text: 'At the start of your turn, draw 1 extra card.' } },
  everfullPot: { name: 'Everfull Pot', cn: '不竭壶', cost: 2, type: 'power', rarity: 'rare', target: 'self', icon: '♾',
                 text: 'Gain 1 extra Steam each turn.', fx: [{ k: 'energyPower', n: 1 }],
                 up: { cost: 1, text: 'Gain 1 extra Steam each turn.' } },
  phoenixOolong:{ name: 'Phoenix Oolong', cn: '凤凰单丛', cost: 2, type: 'skill', rarity: 'rare', target: 'self', icon: '🦚', exhaust: true,
                 text: 'Heal 10 HP. Draw 2 cards. Exhaust.', fx: [{ k: 'heal', n: 10 }, { k: 'draw', n: 2 }],
                 up: { text: 'Heal 14 HP. Draw 2 cards. Exhaust.', fx: [{ k: 'heal', n: 14 }, { k: 'draw', n: 2 }] } },
  riverGodDebt:{ name: "River God's Debt", cn: '河神债', cost: 1, type: 'attack', rarity: 'rare', target: 'enemy', icon: '🌊',
                 text: 'Deal damage equal to twice the target\'s Steep.', fx: [{ k: 'steepDmg', mult: 2 }],
                 up: { text: 'Deal damage equal to 3× the target\'s Steep.', fx: [{ k: 'steepDmg', mult: 3 }] } },
};

export const STARTER_DECK = ['splash', 'splash', 'splash', 'splash', 'porcelain', 'porcelain', 'porcelain', 'porcelain', 'steepTea', 'steepTea'];

export const REWARD_POOL = Object.keys(CARDS).filter(id => CARDS[id].rarity !== 'starter');

// A deck entry is { id, up } — the same card can appear upgraded or not.
export function cardDef(entry) {
  const base = CARDS[entry.id];
  if (!entry.up || !base.up) return base;
  return { ...base, ...base.up };
}

export function cardPrice(id) {
  const r = CARDS[id].rarity;
  return r === 'rare' ? 150 : r === 'uncommon' ? 95 : 55;
}
