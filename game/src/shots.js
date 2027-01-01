// shots.js — shot presets and coach suggestions. Pure decisions, no rendering.
import { SHEET } from './config.js';
import { distanceToButton, houseStones } from './world.js';

// Presets return { targetX, power, spin, kind } for the current sheet state.
export function presetDraw() { return { targetX: SHEET.width / 2, power: 0.78, spin: 0, kind: 'draw' }; }
export function presetGuard() { return { targetX: SHEET.width / 2 - 70, power: 0.63, spin: 0, kind: 'guard' }; }
export function presetTakeout(target) {
  return { targetX: target ? target.x : SHEET.width / 2, power: 0.95, spin: 0, kind: 'takeout' };
}
export function presetFreeze(target) {
  return { targetX: target ? target.x : SHEET.width / 2, power: 0.78, spin: 0, kind: 'draw' };
}
// Coach: pick the best simple plan from the sheet. Returns { kind, key, targetX, power, spin }.
export function coachSuggest(world, team) {
  const mine = houseStones(world).filter((s) => s.team === team);
  const rival = houseStones(world).filter((s) => s.team !== team)
    .sort((a, b) => distanceToButton(a) - distanceToButton(b));
  if (rival.length > 0) {
    const r = rival[0];
    if (distanceToButton(r) < 45) return { kind: 'takeout', key: 'coachTakeout', ...presetTakeout(r) };
    return { kind: 'draw', key: 'coachFreeze', ...presetFreeze(r) };
  }
  if (mine.length === 0) return { kind: 'draw', key: 'coachDraw', ...presetDraw() };
  return { kind: 'guard', key: 'coachGuard', ...presetGuard() };
}
// CPU plan: same coach logic, with difficulty error applied in main.js.
export function cpuPlan(world, team, diff) {
  const plan = coachSuggest(world, team);
  const err = diff.aimErr || 20;
  // Deterministic-ish error: caller adds its own jitter; keep plan clean here.
  return { ...plan, aimErr: err };
}
