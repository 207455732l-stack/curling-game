// world.js — the sheet: stones, sliding physics, collisions, hog line, scoring.
// Pure logic, no DOM, no canvas. main.js owns turns; this owns the physics.
import { SHEET, PHYSICS } from './config.js';
import { clamp, dist } from './random.js';

export function makeStone(team, x, y) {
  return { team, x, y, vx: 0, vy: 0, spin: 0, moving: false, burned: false, out: false };
}
export function makeWorld() {
  return { stones: [], active: null, settled: [] };
}
// Launch a stone from the hack toward a target, with power 0..1 and spin -1..1.
export function launch(world, team, targetX, power, spin, ice) {
  const s = makeStone(team, SHEET.width / 2, SHEET.hackY);
  const speed = PHYSICS.minSpeed + power * (PHYSICS.maxSpeed - PHYSICS.minSpeed);
  const dx = targetX - s.x, dy = SHEET.teeY - s.y;
  const len = Math.hypot(dx, dy) || 1;
  s.vx = (dx / len) * speed; s.vy = (dy / len) * speed;
  s.spin = spin; s.moving = true;
  world.stones.push(s); world.active = s;
  return s;
}
export function step(world, dt, sweeping, ice) {
  const a = world.active;
  if (!a || !a.moving) return false;
  const fr = (sweeping ? PHYSICS.sweepFriction : PHYSICS.friction) * (ice ? ice.frictionMul : 1);
  const speed = Math.hypot(a.vx, a.vy);
  if (speed > 1) {
    // friction opposite velocity
    const dec = fr * dt;
    const ns = Math.max(0, speed - dec);
    a.vx *= ns / speed; a.vy *= ns / speed;
    // spin curves the stone sideways while it still moves; sweeping straightens it
    const curve = PHYSICS.spinCurve * a.spin * (sweeping ? 0.35 : 1);
    a.vx += curve * dt * (a.vy < 0 ? 1 : -1);
  }
  a.x += a.vx * dt; a.y += a.vy * dt;
  // side walls: gentle bounce, keeps stones on the sheet
  if (a.x < SHEET.stoneR + 6) { a.x = SHEET.stoneR + 6; a.vx = Math.abs(a.vx) * 0.5; }
  if (a.x > SHEET.width - SHEET.stoneR - 6) { a.x = SHEET.width - SHEET.stoneR - 6; a.vx = -Math.abs(a.vx) * 0.5; }
  // collide with resting stones (elastic-ish circle collision)
  for (const o of world.stones) {
    if (o === a || o.moving) continue;
    const d = dist(a.x, a.y, o.x, o.y);
    const min = SHEET.stoneR * 2;
    if (d > 0 && d < min) {
      const nx = (o.x - a.x) / d, ny = (o.y - a.y) / d;
      const push = (min - d) / 2;
      o.x += nx * push; o.y += ny * push; a.x -= nx * push; a.y -= ny * push;
      // transfer momentum along the normal
      const rel = (a.vx - 0) * nx + (a.vy - 0) * ny;
      if (rel < 0) {
        const imp = -rel * (1 + PHYSICS.restitution) / 2;
        // resting stone takes most of the hit, thrower keeps a little
        o.vx = nx * imp * 1.4; o.vy = ny * imp * 1.4; o.moving = true;
        a.vx += nx * imp * 0.4; a.vy += ny * imp * 0.4;
      }
    }
  }
  // nudge any stones knocked loose, then stop them with friction too
  for (const o of world.stones) {
    if (o === a || !o.moving) continue;
    const sp = Math.hypot(o.vx, o.vy);
    if (sp <= 2) { o.vx = 0; o.vy = 0; o.moving = false; continue; }
    const dec = fr * dt; const ns = Math.max(0, sp - dec);
    o.vx *= ns / sp; o.vy *= ns / sp; o.x += o.vx * dt; o.y += o.vy * dt;
  }
  // back of the sheet / out the top: stone is out — and it has settled (turn advances)
  if (a.y < 20 || a.y > SHEET.height + 40 || a.x < -30 || a.x > SHEET.width + 30) {
    a.moving = false; a.out = true;
    return true; // settled (out)
  }
  if (Math.hypot(a.vx, a.vy) <= 2) {
    a.vx = 0; a.vy = 0; a.moving = false;
    // hog line: a stone that stops short of it is burned and removed
    if (a.y > SHEET.hogY) { a.burned = true; }
    return true; // settled
  }
  return false;
}
export function anyMoving(world) { return world.stones.some((s) => s.moving); }
export function houseStones(world) {
  return world.stones.filter((s) => !s.burned && !s.out &&
    dist(s.x, s.y, SHEET.width / 2, SHEET.teeY) <= SHEET.houseR + SHEET.stoneR);
}
export function distanceToButton(s) { return dist(s.x, s.y, SHEET.width / 2, SHEET.teeY); }
// Score an end: team with the closest stone in the house scores 1 per stone
// closer than the opponent's closest. Returns { winner: 'red'|'yellow'|null, points, counts }.
export function scoreEnd(world) {
  const inHouse = houseStones(world).sort((a, b) => distanceToButton(a) - distanceToButton(b));
  if (inHouse.length === 0) return { winner: null, points: 0, counts: { red: 0, yellow: 0 } };
  const best = inHouse[0];
  const opp = inHouse.find((s) => s.team !== best.team);
  const oppD = opp ? distanceToButton(opp) : Infinity;
  const scoring = inHouse.filter((s) => s.team === best.team && distanceToButton(s) < oppD);
  return {
    winner: best.team, points: scoring.length,
    counts: { red: inHouse.filter((s) => s.team === 'red').length, yellow: inHouse.filter((s) => s.team === 'yellow').length },
  };
}
export function rateShot(dM) {
  if (dM < 0.35) return 'S';
  if (dM < 0.9) return 'A';
  if (dM < 1.8) return 'B';
  return 'C';
}
export function winRateEstimate(scoreRed, scoreYellow, endsLeft, hammer) {
  // Simple live estimate: lead matters more late in the game.
  const lead = scoreRed - scoreYellow;
  let p = 0.5 + lead * 0.11 + (endsLeft <= 1 ? lead * 0.06 : 0) + (hammer ? 0.03 : -0.03);
  return clamp(p, 0.04, 0.96);
}
