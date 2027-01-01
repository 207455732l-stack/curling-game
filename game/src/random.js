// random.js — small seeded RNG so matches are reproducible and ice can vary per end.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function pickIce(rng) {
  // Returns { key, frictionMul, labelKey } — ice speed changes every end.
  const r = rng();
  if (r < 0.3) return { key: 'slow', frictionMul: 1.22, labelKey: 'slow' };
  if (r < 0.75) return { key: 'normal', frictionMul: 1.0, labelKey: 'normalIce' };
  return { key: 'fast', frictionMul: 0.82, labelKey: 'fast' };
}
export function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
export function dist(x1, y1, x2, y2) { return Math.hypot(x2 - x1, y2 - y1); }
// Distance on the sheet in metres: 1 m ≈ 45 logical px (house radius 150px ≈ 3.3 m is generous for play).
export function pxToM(px) { return px / 45; }
