// audio.js — tiny WebAudio synth: chimes, buzzes and fanfares, no sound files.
let ctx = null;
let enabled = true;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type, gain) {
  if (!enabled || !ensureContext()) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  const t = ctx.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function setSoundOn(on) { enabled = on; if (on) ensureContext(); }
export function isSoundOn() { return enabled; }
export function playFind(streak) {
  const base = 660 + Math.min(streak, 8) * 45;
  tone(base, 0, 0.16, "sine", 0.16);
  tone(base * 1.5, 0.07, 0.22, "sine", 0.14);
  tone(base * 2, 0.14, 0.3, "triangle", 0.1);
}
export function playMiss() { tone(160, 0, 0.22, "sawtooth", 0.07); tone(118, 0.05, 0.26, "sawtooth", 0.06); }
export function playHint() { tone(880, 0, 0.14, "triangle", 0.1); tone(1174, 0.1, 0.2, "triangle", 0.09); }
export function playTick() { tone(1050, 0, 0.05, "square", 0.035); }
export function playWin() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.12, 0.42, "triangle", 0.13)); }
export function playLose() { [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.4, "triangle", 0.11)); }
export function playClick() { tone(720, 0, 0.06, "triangle", 0.06); }
