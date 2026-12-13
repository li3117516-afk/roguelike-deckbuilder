// audio.js — tiny WebAudio synth: no audio files, every sound is a few
// oscillators. A slow pentatonic pluck loop plays under the crossing.

let ctx = null;
let muted = false;
let musicTimer = null;
let step = 0;

function ensureCtx() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slideTo = null) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}

export const sfx = {
  play()    { tone(520, 0.12, 'triangle', 0.10); tone(780, 0.10, 'sine', 0.06, 0.04); },
  hit()     { tone(180, 0.16, 'sawtooth', 0.10, 0, 70); },
  block()   { tone(320, 0.14, 'square', 0.05); tone(480, 0.12, 'sine', 0.07, 0.03); },
  hurt()    { tone(220, 0.20, 'sawtooth', 0.10, 0, 110); },
  heal()    { tone(660, 0.25, 'sine', 0.08); tone(880, 0.30, 'sine', 0.07, 0.10); },
  gold()    { tone(1175, 0.12, 'square', 0.05); tone(1568, 0.18, 'square', 0.05, 0.07); },
  draw()    { tone(440, 0.07, 'triangle', 0.05); },
  endTurn() { tone(392, 0.16, 'triangle', 0.09); tone(330, 0.20, 'triangle', 0.09, 0.12); },
  victory() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 'triangle', 0.10, i * 0.13)); },
  defeat()  { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.45, 'sine', 0.10, i * 0.18)); },
  select()  { tone(700, 0.06, 'sine', 0.05); },
};

const SCALE = [262, 294, 330, 392, 440, 523, 587, 659]; // C major pentatonic-ish
export function startMusic() {
  if (musicTimer) return;
  musicTimer = setInterval(() => {
    if (muted || !ctx) return;
    const pattern = [0, 2, 4, 3, 5, 4, 2, 1, 0, 2, 4, 7, 5, 4, 2, 3];
    const note = SCALE[pattern[step % pattern.length]];
    tone(note, 0.9, 'triangle', 0.028);
    if (step % 8 === 0) tone(131, 1.8, 'sine', 0.035);
    step++;
  }, 620);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
export function isMuted() { return muted; }
export function unlockAudio() { ensureCtx(); startMusic(); }
