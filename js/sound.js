// Small sound effects made with Web Audio, so there are no audio files to load.

let ctx = null;
let enabled = true;

export function configure(opts) {
  enabled = !!opts.enabled;
}

function audio() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ctx = new C();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(c, freq, t0, dur, type = 'sine', vol = 0.15) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

export function play(name) {
  if (!enabled) return;
  const c = audio();
  if (!c) return;
  const t = c.currentTime;
  switch (name) {
    case 'tap': tone(c, 660, t, 0.07, 'triangle', 0.07); break;
    case 'correct': [523, 659, 784].forEach((fq, i) => tone(c, fq, t + i * 0.09, 0.2, 'sine', 0.16)); break;
    case 'wrong': tone(c, 330, t, 0.18, 'sine', 0.1); tone(c, 262, t + 0.15, 0.25, 'sine', 0.1); break;
    case 'finish': [523, 659, 784, 1047].forEach((fq, i) => tone(c, fq, t + i * 0.12, 0.3, 'triangle', 0.14)); break;
    default: break;
  }
}
