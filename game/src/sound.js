// sound.js — tiny WebAudio synth, no audio files, no network.
let actx = null, enabled = true;
export function setSound(v) { enabled = v; }
export function isSound() { return enabled; }
function ac() {
  if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (actx && actx.state === 'suspended') actx.resume();
  return actx;
}
function tone(freq, dur, type = 'sine', vol = 0.12) {
  if (!enabled) return;
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
  o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + dur);
}
export const sfx = {
  throw() { tone(220, 0.18, 'triangle', 0.15); },
  slide() { tone(140, 0.3, 'sine', 0.05); },
  hit() { tone(180, 0.12, 'square', 0.12); tone(90, 0.15, 'triangle', 0.12); },
  good() { tone(523, 0.15, 'sine', 0.14); setTimeout(() => tone(659, 0.2, 'sine', 0.14), 110); },
  great() { tone(523, 0.12, 'sine', 0.14); setTimeout(() => tone(659, 0.12, 'sine', 0.14), 100); setTimeout(() => tone(784, 0.25, 'sine', 0.16), 200); },
  miss() { tone(196, 0.25, 'sawtooth', 0.06); },
  end() { tone(392, 0.2, 'sine', 0.14); setTimeout(() => tone(523, 0.3, 'sine', 0.14), 160); },
};
