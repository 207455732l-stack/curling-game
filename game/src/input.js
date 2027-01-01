// input.js — pointer input: drag to aim, spin buttons, hold-to-charge power, sweep.
// Owns only input state; main.js decides what a throw does.
export function makeInput() {
  return {
    aimX: 360, spin: 0, power: 0, charging: false,
    dragging: false, sweeping: false,
  };
}
// Convert a pointer event on the canvas to sheet coordinates.
export function toSheet(ev, canvas, sheetW, sheetH) {
  const r = canvas.getBoundingClientRect();
  const x = ((ev.clientX - r.left) / r.width) * sheetW;
  const y = ((ev.clientY - r.top) / r.height) * sheetH;
  return { x, y };
}
export function bindInput(canvas, input, onThrow) {
  canvas.addEventListener('pointerdown', (ev) => {
    input.dragging = true;
    const p = toSheet(ev, canvas, 720, 1180);
    input.aimX = Math.max(40, Math.min(680, p.x));
    canvas.setPointerCapture(ev.pointerId);
  });
  canvas.addEventListener('pointermove', (ev) => {
    if (!input.dragging) return;
    const p = toSheet(ev, canvas, 720, 1180);
    input.aimX = Math.max(40, Math.min(680, p.x));
  });
  canvas.addEventListener('pointerup', () => { input.dragging = false; });
  canvas.addEventListener('pointercancel', () => { input.dragging = false; });
  return { onThrow };
}
