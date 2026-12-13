// data-enemies.js — river spirits of the night crossing, and the curios
// (relics) the ferryman can earn. Enemy behaviour is a weighted intent
// pattern: each turn the enemy telegraphs one intent, then acts on it.
// Intent kinds: attack n (x hits), defend n, buff (gain strength),
// debuff weak/vulnerable, heal n, summon (boss only).

export const ENEMIES = {
  drownedLantern: { name: 'Drowned Lantern', cn: '溺灯', glyph: '灯', hue: 42, hp: [26, 32], tier: 'normal',
    moves: [ { k: 'attack', n: 7, w: 3 }, { k: 'attack', n: 4, hits: 2, w: 2 }, { k: 'buff', n: 2, w: 1 } ] },
  reedWraith:     { name: 'Reed Wraith', cn: '芦魅', glyph: '芦', hue: 120, hp: [24, 30], tier: 'normal',
    moves: [ { k: 'attack', n: 6, w: 3 }, { k: 'debuff', status: 'weak', n: 1, w: 2 }, { k: 'defend', n: 8, w: 1 } ] },
  siltTurtle:     { name: 'Silt Turtle', cn: '淤龟', glyph: '龟', hue: 90, hp: [38, 46], tier: 'normal',
    moves: [ { k: 'defend', n: 12, w: 2 }, { k: 'attack', n: 9, w: 3 }, { k: 'heal', n: 6, w: 1 } ] },
  paperBoatGhost: { name: 'Paper-Boat Ghost', cn: '纸船鬼', glyph: '船', hue: 210, hp: [20, 26], tier: 'normal',
    moves: [ { k: 'attack', n: 5, hits: 2, w: 3 }, { k: 'attack', n: 8, w: 2 } ] },
  teaThief:       { name: 'Tea Thief Imp', cn: '偷茶鬼', glyph: '偷', hue: 280, hp: [28, 34], tier: 'normal',
    moves: [ { k: 'attack', n: 7, w: 3 }, { k: 'debuff', status: 'vulnerable', n: 1, w: 2 }, { k: 'buff', n: 3, w: 1 } ] },
  bellKeeper:     { name: 'Sunken Bell Keeper', cn: '沉钟人', glyph: '钟', hue: 190, hp: [44, 52], tier: 'normal',
    moves: [ { k: 'attack', n: 11, w: 3 }, { k: 'defend', n: 10, w: 2 }, { k: 'attack', n: 6, hits: 2, w: 2 } ] },
  mirrorCarp:     { name: 'Mirror Carp', cn: '镜鲤', glyph: '鲤', hue: 330, hp: [30, 38], tier: 'normal',
    moves: [ { k: 'attack', n: 8, w: 3 }, { k: 'defend', n: 9, w: 2 }, { k: 'buff', n: 2, w: 1 } ] },

  // elites — tougher, always drop a curio
  ferrymanShade:  { name: 'The Previous Ferryman', cn: '前任摆渡人', glyph: '渡', hue: 260, hp: [64, 72], tier: 'elite',
    moves: [ { k: 'attack', n: 12, w: 3 }, { k: 'attack', n: 6, hits: 3, w: 2 }, { k: 'buff', n: 3, w: 1 }, { k: 'defend', n: 14, w: 1 } ] },
  nineTailMist:   { name: 'Nine-Tailed Mist', cn: '九尾雾', glyph: '雾', hue: 300, hp: [58, 66], tier: 'elite',
    moves: [ { k: 'attack', n: 9, hits: 2, w: 3 }, { k: 'debuff', status: 'weak', n: 2, w: 1 }, { k: 'attack', n: 15, w: 2 } ] },

  // the end of the crossing
  riverGod:       { name: 'The River God, Unpaid', cn: '河神', glyph: '神', hue: 200, hp: [132, 132], tier: 'boss',
    moves: [ { k: 'attack', n: 12, w: 3 }, { k: 'attack', n: 7, hits: 3, w: 2 }, { k: 'summon', w: 1 },
             { k: 'buff', n: 3, w: 1 }, { k: 'debuff', status: 'vulnerable', n: 2, w: 1 }, { k: 'defend', n: 18, w: 1 } ] },
};

export const NORMAL_POOL = Object.keys(ENEMIES).filter(id => ENEMIES[id].tier === 'normal');
export const ELITE_POOL = Object.keys(ENEMIES).filter(id => ENEMIES[id].tier === 'elite');

// Curios: passive relics. `hook` names are read by combat.js / main.js.
export const CURIOS = {
  chippedCup:   { name: 'Chipped Cup', icon: '🍵', text: 'Start each combat with 6 Block.' },
  emberStone:   { name: 'Ember Stone', icon: '🔥', text: 'Start each combat with 1 Heat.' },
  paperUmbrella:{ name: 'Paper Umbrella', icon: '☂', text: 'The first attack against you each combat deals half damage.' },
  luckyCoin:    { name: 'Lucky Ferry Coin', icon: '🪙', text: 'Gain 25% more gold from battles.' },
  deepKettle:   { name: 'Deep Kettle', icon: '🫖', text: 'Draw 6 cards on the first turn of each combat.' },
  jadePendant:  { name: 'Jade Pendant', icon: '💚', text: 'Heal 3 HP after each battle.' },
  steamValve:   { name: 'Steam Valve', icon: '♨', text: 'Gain 1 Steam on the first turn of each combat.' },
  thornBranch:  { name: 'Thorn Branch', icon: '🌿', text: 'Start each combat with 2 Thorns.' },
  wideSleeve:   { name: 'Wide Sleeve', icon: '👘', text: '+10 Max HP. Heal 10 HP now.' },
  bellCharm:    { name: 'Bell Charm', icon: '🔔', text: 'Enemies start combat with 1 Weak.' },
};

export function intentLabel(move, strength) {
  if (!move) return '';
  switch (move.k) {
    case 'attack': {
      const per = move.n + (strength || 0);
      return move.hits > 1 ? `⚔ ${per}×${move.hits}` : `⚔ ${per}`;
    }
    case 'defend': return `🛡 ${move.n}`;
    case 'buff': return '⬆ Strength';
    case 'debuff': return move.status === 'weak' ? '☁ Weak' : '◎ Vulnerable';
    case 'heal': return `✚ ${move.n}`;
    case 'summon': return '✦ Summon';
    default: return '?';
  }
}

export function intentText(move, strength) {
  if (!move) return '';
  switch (move.k) {
    case 'attack': {
      const per = move.n + (strength || 0);
      return move.hits > 1 ? `Intends to attack for ${per} damage ${move.hits} times.` : `Intends to attack for ${per} damage.`;
    }
    case 'defend': return `Intends to gain ${move.n} Block.`;
    case 'buff': return `Intends to gain ${move.n} Strength.`;
    case 'debuff': return `Intends to apply ${move.n} ${move.status === 'weak' ? 'Weak' : 'Vulnerable'} to you.`;
    case 'heal': return `Intends to heal ${move.n} HP.`;
    case 'summon': return 'Intends to summon a river spirit.';
    default: return '';
  }
}
