// Touch (floating joystick / follow-finger), mouse and keyboard steering
import { save } from './save.js';

export const input = {
  mouse: { x: 0, y: 0, on: false, down: false },
  joy: null,          // { id, bx, by, dx, dy }
  follow: null,       // { id, x, y }
  extraTouches: new Set(),
  btnBoost: false, keyBoost: false, keyTurn: 0,
  lastAngle: null, enabled: false,
  onAction: null,     // callback(name)
  get boost() { return this.btnBoost || this.keyBoost || this.mouse.down || this.extraTouches.size > 0; },
  // Returns desired heading given head's screen position (CSS px), or null to keep going straight
  steer(hx, hy, curA) {
    if (this.keyTurn) return curA + this.keyTurn * 1.2;
    if (this.joy) {
      const { dx, dy } = this.joy;
      if (dx * dx + dy * dy > 36) this.lastAngle = Math.atan2(dy, dx);
      return this.lastAngle;
    }
    if (this.follow) {
      const dx = this.follow.x - hx, dy = this.follow.y - hy;
      if (dx * dx + dy * dy > 100) this.lastAngle = Math.atan2(dy, dx);
      return this.lastAngle;
    }
    if (this.mouse.on) {
      const dx = this.mouse.x - hx, dy = this.mouse.y - hy;
      if (dx * dx + dy * dy > 64) this.lastAngle = Math.atan2(dy, dx);
      return this.lastAngle;
    }
    return this.lastAngle;
  },
  reset() { this.joy = null; this.follow = null; this.extraTouches.clear(); this.btnBoost = this.keyBoost = this.mouse.down = false; this.keyTurn = 0; this.lastAngle = null; hideJoy(); },
};

let joyEl, knobEl;
function hideJoy() { joyEl && joyEl.classList.add('hidden'); }

export function initInput(canvas) {
  joyEl = document.getElementById('joy'); knobEl = document.getElementById('joy-knob');
  const boostBtn = document.getElementById('boost-btn');

  canvas.addEventListener('pointerdown', e => {
    if (!input.enabled) return;
    if (e.pointerType === 'mouse') { input.mouse.on = true; input.mouse.x = e.clientX; input.mouse.y = e.clientY; if (e.button === 0 || e.button === 2) input.mouse.down = true; return; }
    const mode = save.settings.controls;
    if (mode === 'joystick' && !input.joy) {
      input.joy = { id: e.pointerId, bx: e.clientX, by: e.clientY, dx: 0, dy: 0 };
      joyEl.style.left = e.clientX + 'px'; joyEl.style.top = e.clientY + 'px'; knobEl.style.transform = ''; joyEl.classList.remove('hidden');
    } else if (mode === 'follow' && !input.follow) {
      input.follow = { id: e.pointerId, x: e.clientX, y: e.clientY };
    } else input.extraTouches.add(e.pointerId); // second finger = boost
  });
  addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') { input.mouse.x = e.clientX; input.mouse.y = e.clientY; input.mouse.on = true; return; }
    if (input.joy && e.pointerId === input.joy.id) {
      let dx = e.clientX - input.joy.bx, dy = e.clientY - input.joy.by; const L = Math.hypot(dx, dy), M = 48;
      input.joy.dx = dx; input.joy.dy = dy;
      if (L > M) { dx *= M / L; dy *= M / L; }
      knobEl.style.transform = `translate(${dx}px,${dy}px)`;
    } else if (input.follow && e.pointerId === input.follow.id) { input.follow.x = e.clientX; input.follow.y = e.clientY; }
  });
  const up = e => {
    if (e.pointerType === 'mouse') { input.mouse.down = false; return; }
    if (input.joy && e.pointerId === input.joy.id) { input.joy = null; hideJoy(); }
    else if (input.follow && e.pointerId === input.follow.id) input.follow = null;
    input.extraTouches.delete(e.pointerId);
  };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  canvas.addEventListener('contextmenu', e => e.preventDefault());

  const bOn = e => { e.preventDefault(); e.stopPropagation(); input.btnBoost = true; boostBtn.classList.add('on'); };
  const bOff = e => { input.btnBoost = false; boostBtn.classList.remove('on'); };
  boostBtn.addEventListener('pointerdown', bOn); boostBtn.addEventListener('pointerup', bOff);
  boostBtn.addEventListener('pointercancel', bOff); boostBtn.addEventListener('pointerleave', bOff);

  const keys = {};
  addEventListener('keydown', e => {
    if (e.repeat) return; keys[e.code] = true;
    if (e.code === 'Space' || e.code.startsWith('Shift')) input.keyBoost = true;
    if (e.code === 'Digit1') input.onAction?.('magnet');
    if (e.code === 'Digit2') input.onAction?.('speed');
    if (e.code === 'Digit3') input.onAction?.('zoom');
    if (e.code === 'Escape' || e.code === 'KeyP') input.onAction?.('pause');
    turn(); if (e.code === 'Space') e.preventDefault();
  });
  addEventListener('keyup', e => {
    keys[e.code] = false;
    if (e.code === 'Space' || e.code.startsWith('Shift')) input.keyBoost = false;
    turn();
  });
  function turn() { input.keyTurn = ((keys.ArrowRight || keys.KeyD) ? 1 : 0) - ((keys.ArrowLeft || keys.KeyA) ? 1 : 0); }
  addEventListener('blur', () => input.reset());
}
