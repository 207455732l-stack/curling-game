// main.js — game state machine, turns, CPU, scoring, HUD. Core version:
// Vs Computer + Two Players, drag aim, spin, hold-to-charge power, sweep,
// collisions, hog line, coach tips, S/A/B ratings, bilingual, sound.
// Tournament / challenge modes were cut for the Round 2 deadline.
import { SHEET, DIFFS, t } from './config.js';
import { mulberry32, pickIce, clamp, pxToM } from './random.js';
import { makeWorld, launch, step, anyMoving, scoreEnd, distanceToButton, rateShot, winRateEstimate } from './world.js';
import { makeInput, bindInput, toSheet } from './input.js';
import { drawSheet, drawPower } from './render.js';
import { sfx, setSound, isSound } from './sound.js';
import { coachSuggest, presetDraw } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const hud = document.getElementById('hud');
const overlay = document.getElementById('overlay');
const statusEl = document.getElementById('status');
let lang = 'en';
let rng = mulberry32((Date.now() % 100000) + 7);
const input = makeInput();

const G = {
  screen: 'menu', mode: 'cpu', diff: 'normal', endsTotal: 4, stonesPerEnd: 4,
  end: 1, score: { red: 0, yellow: 0 }, turn: 'red', thrown: 0,
  world: makeWorld(), ice: { key: 'normal', frictionMul: 1, labelKey: 'normalIce' },
  tipsLeft: 3, lastRating: '', message: '', paused: false,
  stats: { s: 0, a: 0, b: 0, c: 0 }, trail: [],
};
function teamName(team) {
  if (G.mode === 'cpu') return team === 'red' ? t(lang, 'you') : t(lang, 'cpu');
  return team === 'red' ? t(lang, 'p1') : t(lang, 'p2');
}
function say(msg) { G.message = msg; if (statusEl) statusEl.textContent = msg; }
function resize() {
  canvas.width = window.innerWidth; canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize); resize();
bindInput(canvas, input, null);

// --- menu ---
function menuHTML() {
  return `<div class="card">
    <h1>${t(lang, 'title')}</h1><p class="sub">${t(lang, 'sub')}</p>
    <div class="row"><button id="mCpu" class="big">${t(lang, 'vsCpu')}</button>
    <button id="m2p" class="big">${t(lang, 'twoPlayer')}</button></div>
    <label>${t(lang, 'difficulty')} <select id="mDiff">
      <option value="easy">Easy</option><option value="normal" selected>Normal</option>
      <option value="hard">Hard</option><option value="legend">Legend</option></select></label>
    <label>${t(lang, 'ends')} <select id="mEnds"><option value="2">2</option><option value="4" selected>4</option><option value="6">6</option></select></label>
    <label>${t(lang, 'stones')} <select id="mStones"><option value="2">2</option><option value="4" selected>4</option><option value="6">6</option></select></label>
    <div class="row"><button id="mStart" class="primary">${t(lang, 'start')}</button>
    <button id="mHow">${t(lang, 'how')}</button>
    <button id="mLang">${t(lang, 'lang')}</button>
    <button id="mSound">${t(lang, 'sound')}: ${isSound() ? 'ON' : 'OFF'}</button></div>
    <p class="how" id="mHowText" hidden>${t(lang, 'howText')}</p>
  </div>`;
}
function showMenu() {
  G.screen = 'menu'; overlay.innerHTML = menuHTML(); overlay.hidden = false;
  document.getElementById('mCpu').onclick = () => { G.mode = 'cpu'; showMenu(); };
  document.getElementById('m2p').onclick = () => { G.mode = 'twoPlayer'; showMenu(); };
  document.getElementById('mStart').onclick = startMatch;
  document.getElementById('mHow').onclick = () => { const e = document.getElementById('mHowText'); e.hidden = !e.hidden; };
  document.getElementById('mLang').onclick = () => { lang = lang === 'en' ? 'zh' : 'en'; showMenu(); };
  document.getElementById('mSound').onclick = (e) => { setSound(!isSound()); e.target.textContent = `${t(lang, 'sound')}: ${isSound() ? 'ON' : 'OFF'}`; };
  document.querySelectorAll('#mCpu,#m2p').forEach(b => b.classList.remove('sel'));
  document.getElementById(G.mode === 'cpu' ? 'mCpu' : 'm2p').classList.add('sel');
}
function startMatch() {
  G.diff = document.getElementById('mDiff').value;
  G.endsTotal = parseInt(document.getElementById('mEnds').value, 10);
  G.stonesPerEnd = parseInt(document.getElementById('mStones').value, 10);
  G.end = 1; G.score = { red: 0, yellow: 0 }; G.tipsLeft = 3; G.stats = { s: 0, a: 0, b: 0, c: 0 };
  G.screen = 'play'; overlay.hidden = true; startEnd();
}
function startEnd() {
  G.world = makeWorld(); G.thrown = 0; G.turn = 'red';
  G.ice = pickIce(rng);
  G.trail = [];
  say(`${t(lang, 'end')} ${G.end} · ${t(lang, 'ice')}: ${t(lang, G.ice.labelKey)}`);
  buildHUD(); maybeCpu();
}

// --- HUD + throw ---
function buildHUD() {
  const endsLeft = G.endsTotal - G.end;
  const wr = winRateEstimate(G.score.red, G.score.yellow, endsLeft, G.turn === 'red');
  hud.innerHTML = `<div class="hudbar">
    <span>🔴 ${teamName('red')} ${G.score.red} · 🟡 ${teamName('yellow')} ${G.score.yellow}</span>
    <span>${t(lang, 'end')} ${G.end}/${G.endsTotal} · ${t(lang, 'ice')}: ${t(lang, G.ice.labelKey)}</span>
    <span>${t(lang, 'winRate')}: ${Math.round(wr * 100)}%</span>
    <span>${t(lang, 'hammer')}: ${teamName(G.thrown % 2 === 0 ? 'yellow' : 'red')}</span>
    <button id="hCoach">${t(lang, 'coach')} (${G.tipsLeft})</button>
    <button id="hPause">${t(lang, 'pause')}</button>
    <button id="hLang">${t(lang, 'lang')}</button>
  </div>
  <div class="msg">${G.message} ${G.lastRating ? '· ' + G.lastRating : ''}</div>
  <div class="controls">
    <button id="spinL">⟲ -1</button><button id="spin0">0</button><button id="spinR">+1 ⟳</button>
    <span>${t(lang, 'aim')}</span>
    <button id="throwBtn">${t(lang, 'throw')}</button>
    <button id="sweepBtn" disabled>${t(lang, 'sweep')}</button>
  </div>`;
  document.getElementById('hCoach').onclick = useCoach;
  document.getElementById('hPause').onclick = () => { G.paused = !G.paused; say(G.paused ? t(lang, 'pause') : t(lang, 'resume')); };
  document.getElementById('hLang').onclick = () => { lang = lang === 'en' ? 'zh' : 'en'; buildHUD(); };
  document.getElementById('spinL').onclick = () => { input.spin = -1; };
  document.getElementById('spin0').onclick = () => { input.spin = 0; };
  document.getElementById('spinR').onclick = () => { input.spin = 1; };
  const tb = document.getElementById('throwBtn');
  tb.addEventListener('pointerdown', (e) => { e.preventDefault(); input.charging = true; input.power = 0; });
  tb.addEventListener('pointerup', () => { if (input.charging) { input.charging = false; doThrow(input.power, input.spin); } });
  const sb = document.getElementById('sweepBtn');
  sb.addEventListener('pointerdown', () => { input.sweeping = true; });
  sb.addEventListener('pointerup', () => { input.sweeping = false; });
  sb.addEventListener('pointerleave', () => { input.sweeping = false; });
}
function useCoach() {
  if (G.tipsLeft <= 0 || G.screen !== 'play') return;
  G.tipsLeft--;
  const plan = coachSuggest(G.world, G.turn);
  input.aimX = plan.targetX; input.spin = plan.spin || 0;
  say(`${t(lang, 'coach')}: ${t(lang, plan.key)}`);
  sfx.good(); buildHUD();
}
function isHumanTurn() { return G.mode === 'twoPlayer' || G.turn === 'red'; }
function doThrow(power, spin) {
  if (G.screen !== 'play' || G.paused || !isHumanTurn() || anyMoving(G.world)) return;
  power = Math.max(0.15, Math.min(1, power || 0.6));
  launch(G.world, G.turn, input.aimX, power, spin, G.ice);
  input.power = 0;
  sfx.throw();
  document.getElementById('sweepBtn').disabled = false;
  G.trail.push({ x: G.world.active.x, y: G.world.active.y });
}
function maybeCpu() {
  if (G.mode !== 'cpu' || G.turn !== 'yellow' || G.screen !== 'play') return;
  const diff = DIFFS[G.diff];
  setTimeout(() => {
    if (G.screen !== 'play' || G.turn !== 'yellow') return;
    const plan = coachSuggest(G.world, 'yellow');
    const jitter = (rng() - 0.5) * 2 * diff.aimErr;
    const power = clamp(plan.power + (rng() - 0.5) * 2 * diff.powerErr, 0.2, 1);
    launch(G.world, 'yellow', plan.targetX + jitter, power, 0, G.ice);
    sfx.throw();
    const sb = document.getElementById('sweepBtn'); if (sb) sb.disabled = false;
  }, diff.thinkMs);
}
// --- settling, scoring, ends ---
function onSettled() {
  const sb = document.getElementById('sweepBtn'); if (sb) sb.disabled = true;
  input.sweeping = false;
  const st = G.world.active;
  if (st) {
    const dM = pxToM(distanceToButton(st));
    if (st.burned) { say(t(lang, 'burned')); sfx.miss(); }
    else if (st.out) { say(t(lang, 'out')); sfx.miss(); }
    else {
      const r = rateShot(dM);
      G.lastRating = r;
      if (G.turn === 'red') G.stats[r.toLowerCase()] = (G.stats[r.toLowerCase()] || 0) + 1;
      say(`${r === 'S' ? t(lang, 'great') : r === 'A' ? t(lang, 'good') : t(lang, 'ok')} · ${dM.toFixed(2)} m`);
      if (r === 'S') sfx.great(); else if (r === 'A') sfx.good(); else sfx.hit();
    }
  }
  G.thrown++;
  G.turn = G.turn === 'red' ? 'yellow' : 'red';
  const total = G.stonesPerEnd * 2;
  if (G.thrown >= total) { finishEnd(); return; }
  buildHUD(); maybeCpu();
}
function finishEnd() {
  const r = scoreEnd(G.world);
  if (r.winner) G.score[r.winner] += r.points;
  say(`${t(lang, 'endScore')}: ${r.winner ? teamName(r.winner) + ' +' + r.points : '0-0'}`);
  sfx.end(); buildHUD();
  G.screen = 'end';
  overlay.hidden = false;
  const done = G.end >= G.endsTotal;
  overlay.innerHTML = `<div class="card"><h2>${t(lang, 'endScore')}</h2>
    <p>🔴 ${G.score.red} — ${G.score.yellow} 🟡</p>
    <p>${r.winner ? teamName(r.winner) + ' +' + r.points : t(lang, 'drawGame')}</p>
    <button id="eNext" class="primary">${done ? t(lang, 'final') : t(lang, 'next')}</button>
    <button id="eMenu">${t(lang, 'menu')}</button></div>`;
  document.getElementById('eMenu').onclick = () => { overlay.hidden = true; showMenu(); };
  document.getElementById('eNext').onclick = () => {
    overlay.hidden = true;
    if (done) { showFinal(); return; }
    G.end++; G.screen = 'play'; startEnd();
  };
}
function showFinal() {
  G.screen = 'final';
  const win = G.score.red > G.score.yellow, draw = G.score.red === G.score.yellow;
  overlay.hidden = false;
  overlay.innerHTML = `<div class="card"><h2>${draw ? t(lang, 'drawGame') : win ? t(lang, 'win') : t(lang, 'lose')}</h2>
    <p>🔴 ${G.score.red} — ${G.score.yellow} 🟡</p>
    <p>S ${G.stats.s || 0} · A ${G.stats.a || 0} · B ${G.stats.b || 0}</p>
    <button id="fAgain" class="primary">${t(lang, 'again')}</button>
    <button id="fMenu">${t(lang, 'menu')}</button></div>`;
  document.getElementById('fAgain').onclick = () => { overlay.hidden = true; startMatch(); };
  document.getElementById('fMenu').onclick = () => { overlay.hidden = true; showMenu(); };
}
// --- render loop ---
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!G.paused && G.screen === 'play') {
    if (input.charging) input.power = Math.min(1, input.power + dt * 0.9);
    const wasMoving = anyMoving(G.world);
    if (wasMoving) {
      const settled = step(G.world, dt, input.sweeping, G.ice);
      if (settled) onSettled();
    }
    const aimDist = pxToM(Math.abs(input.aimX - SHEET.width / 2));
    drawSheet(ctx, canvas.width, canvas.height, G.world,
      { show: !anyMoving(G.world) && isHumanTurn(), x: input.aimX, spin: input.spin, distM: aimDist }, {});
    drawPower(ctx, canvas.width, canvas.height, input.power);
  } else if (G.screen !== 'menu') {
    drawSheet(ctx, canvas.width, canvas.height, G.world, null, {});
  }
  requestAnimationFrame(loop);
}
showMenu();
requestAnimationFrame(loop);
