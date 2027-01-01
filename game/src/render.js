// render.js — canvas drawing: ice, house rings, hog line, stones, trajectory, landing marker.
// No game logic; it only paints the world it is given.
import { SHEET } from './config.js';

export function drawSheet(ctx, W, H, world, aim, opts) {
  // Fit the sheet between the top HUD (~70px) and bottom controls (~80px).
  const availH = H - 150;
  const sx = W / SHEET.width, sy = availH / SHEET.height;
  const s = Math.min(sx, sy);
  const ox = (W - SHEET.width * s) / 2, oy = 70 + (availH - SHEET.height * s) / 2;
  ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);
  // ice
  const g = ctx.createLinearGradient(0, 0, 0, SHEET.height);
  g.addColorStop(0, '#cfe8f5'); g.addColorStop(0.5, '#e8f4fa'); g.addColorStop(1, '#bcd9ea');
  ctx.fillStyle = g; ctx.fillRect(0, 0, SHEET.width, SHEET.height);
  // sheet side lines
  ctx.strokeStyle = 'rgba(20,60,90,0.25)'; ctx.lineWidth = 3;
  ctx.strokeRect(14, 10, SHEET.width - 28, SHEET.height - 20);
  // hog line
  ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(20, SHEET.hogY); ctx.lineTo(SHEET.width - 20, SHEET.hogY); ctx.stroke();
  ctx.fillStyle = '#c0392b'; ctx.font = 'bold 20px sans-serif';
  ctx.fillText('HOG', 28, SHEET.hogY - 10);
  // house rings (12ft blue, 8ft white, 4ft red, button)
  const cx = SHEET.width / 2, cy = SHEET.teeY;
  const rings = [
    [SHEET.houseR, '#2e6fb0'], [SHEET.houseR * 0.66, '#ffffff'],
    [SHEET.houseR * 0.36, '#d64541'], [SHEET.buttonR, '#ffffff'],
  ];
  for (const [r, col] of rings) {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 2; ctx.stroke();
  }
  // centre line
  ctx.strokeStyle = 'rgba(20,60,90,0.35)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, 10); ctx.lineTo(cx, SHEET.height - 10); ctx.stroke();
  // hack
  ctx.fillStyle = '#334155';
  ctx.fillRect(cx - 34, SHEET.hackY - 8, 68, 16);
  // trajectory preview + landing marker
  if (aim && aim.show) {
    ctx.setLineDash([10, 8]); ctx.strokeStyle = 'rgba(30,80,140,0.7)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, SHEET.hackY);
    ctx.quadraticCurveTo(aim.x, (SHEET.hackY + SHEET.teeY) / 2 + (aim.spin || 0) * 40, aim.x, SHEET.teeY);
    ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(aim.x, SHEET.teeY, 26, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(30,80,140,0.85)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = 'rgba(30,80,140,0.9)'; ctx.font = 'bold 18px sans-serif';
    ctx.fillText(`${aim.distM.toFixed(2)} m`, aim.x + 32, SHEET.teeY + 6);
  }
  // stones
  for (const st of world.stones) {
    if (st.burned || st.out) continue;
    const col = st.team === 'red' ? '#d63031' : '#f5c542';
    const edge = st.team === 'red' ? '#8e1f1f' : '#a67c00';
    ctx.beginPath(); ctx.arc(st.x, st.y, SHEET.stoneR, 0, Math.PI * 2);
    ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = edge; ctx.stroke();
    ctx.beginPath(); ctx.arc(st.x, st.y, 9, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill();
    ctx.beginPath(); ctx.arc(st.x, st.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = edge; ctx.fill();
    if (st === world.active && st.moving) {
      ctx.beginPath(); ctx.arc(st.x, st.y, SHEET.stoneR + 7, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
    }
  }
  ctx.restore();
  return { s, ox, oy };
}
export function drawPower(ctx, W, H, power) {
  const w = Math.min(420, W * 0.6), x = (W - w) / 2, y = H - 118, h = 16;
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x - 4, y - 4, w + 8, h + 8);
  ctx.fillStyle = '#1e293b'; ctx.fillRect(x, y, w, h);
  const col = power < 0.5 ? '#22c55e' : power < 0.8 ? '#f59e0b' : '#ef4444';
  ctx.fillStyle = col; ctx.fillRect(x, y, w * power, h);
}
