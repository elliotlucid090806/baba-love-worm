// Cosmetics: head accessories, eye styles (plain-face skins) and boost trails — all drawn in code
import { makeCanvas, heartPath, circle, ellipse, shine, ball, lighten, darken } from './util.js';
import { glowSprite } from './skins.js';
import { heartSprite } from './food.js';

export const ACCS = [
  { id: 'none', name: 'No accessory', ico: '🚫', price: 0 },
  { id: 'clip', name: 'Heart Clip', ico: '💗', price: 60 },
  { id: 'bow', name: 'Ribbon Bow', ico: '🎀', price: 80 },
  { id: 'flower', name: 'Hibiscus', ico: '🌺', price: 90 },
  { id: 'cat', name: 'Kitty Ears', ico: '🐱', price: 140, back: true },
  { id: 'bunny', name: 'Bunny Ears', ico: '🐰', price: 140, back: true },
  { id: 'halo', name: 'Angel Halo', ico: '😇', price: 180, back: true },
  { id: 'tiara', name: 'Princess Tiara', ico: '👑', price: 220 },
  { id: 'rosecrown', name: 'Rose Crown', ico: '🌹', price: 0, excl: true },
];
export const EYES = [
  { id: 'cute', name: 'Cute', ico: '🥺', price: 0 },
  { id: 'happy', name: 'Happy ^^', ico: '😊', price: 60 },
  { id: 'wink', name: 'Wink', ico: '😉', price: 60 },
  { id: 'sparkle', name: 'Sparkly', ico: '✨', price: 80 },
  { id: 'hearts', name: 'Heart Eyes', ico: '😍', price: 100 },
  { id: 'starry', name: 'Starry', ico: '🤩', price: 110 },
];
export const TRAILS = [
  { id: 'none', name: 'No trail', ico: '🚫', price: 0 },
  { id: 'bubbles', name: 'Bubbles', ico: '🫧', price: 80, t: 'bubble', cols: ['#bfe6ff', '#ffd1e3', '#ffffff'] },
  { id: 'sparkles', name: 'Sparkles', ico: '✨', price: 90, t: 'spark', cols: ['#ffffff', '#ffe36e', '#ff8ad8'] },
  { id: 'hearts', name: 'Hearts', ico: '💕', price: 100, t: 'heart', cols: ['#ff2d6f', '#ff5fa2', '#ff8ad8'] },
  { id: 'petals', name: 'Rose Petals', ico: '🌸', price: 120, t: 'petal', cols: ['#ff4f8b', '#ff8ab8', '#ffc2d6'] },
  { id: 'stars', name: 'Shooting Stars', ico: '⭐', price: 130, t: 'star', cols: ['#ffe36e', '#fff3b0', '#ffcf4a'] },
  { id: 'golden', name: 'Golden Love', ico: '💛', price: 0, excl: true, t: 'heart', cols: ['#ffcf4a', '#ffe36e', '#fff3b0'] },
];
export const COS = { acc: ACCS, eyes: EYES, trail: TRAILS };
export const COS_LABEL = { acc: 'Accessory', eyes: 'Eyes', trail: 'Boost trail' };
export const cosItem = (type, id) => COS[type].find(i => i.id === id) || COS[type][0];

// ---------- accessory sprites: 256px canvas centred on the head, head radius U, forward = up
const AP = 256, U = 80, AK = AP / U; // sprite size in head radii
const accCache = new Map();
const vgrad = (x, y0, y1, ...stops) => { const g = x.createLinearGradient(0, y0, 0, y1); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); return g; };
function petalRing(x, cx, cy, r, n, col) {
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2; x.save(); x.translate(cx + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.55); x.rotate(a + Math.PI / 2);
    const g = x.createRadialGradient(0, r * 0.3, 0, 0, 0, r * 0.75); g.addColorStop(0, darken(col, 0.25)); g.addColorStop(1, lighten(col, 0.25));
    ellipse(x, 0, 0, r * 0.48, r * 0.62, 0, g); x.restore();
  }
}
function rose(x, cx, cy, r) {
  ball(x, cx, cy, r, '#e0114f');
  x.lineCap = 'round'; x.strokeStyle = 'rgba(110,0,35,.55)'; x.lineWidth = r * 0.16;
  x.beginPath(); x.arc(cx, cy, r * 0.55, 0.3, 4.2); x.stroke(); x.beginPath(); x.arc(cx + r * 0.08, cy - r * 0.05, r * 0.25, 2, 6.6); x.stroke();
  shine(x, cx - r * 0.35, cy - r * 0.4, r * 0.28, r * 0.14, 0.5);
}
function leaf(x, cx, cy, r, a) { x.save(); x.translate(cx, cy); x.rotate(a); ellipse(x, 0, -r * 0.6, r * 0.32, r * 0.7, 0, vgrad(x, -r * 1.3, 0, '#9be37a', '#3f9a3a')); x.restore(); }
const ACC_DRAW = {
  clip(x) {
    x.save(); x.translate(-U * 0.6, -U * 0.66); x.rotate(-0.45);
    x.fillStyle = vgrad(x, -5, 5, '#fff3b0', '#d99a00'); x.beginPath(); x.roundRect(-U * 0.42, -4, U * 0.62, 8, 4); x.fill();
    x.shadowColor = 'rgba(90,0,30,.45)'; x.shadowBlur = 6; x.shadowOffsetY = 3;
    heartPath(x, 0, 0, U * 0.27); x.fillStyle = vgrad(x, -U * 0.35, U * 0.27, '#ff8ab8', '#ff2d6f', '#b3093f'); x.fill();
    x.shadowColor = 'transparent'; shine(x, -U * 0.12, -U * 0.14, U * 0.1, U * 0.05, 0.7); x.restore();
  },
  bow(x) {
    x.save(); x.translate(-U * 0.58, -U * 0.72); x.rotate(-0.45);
    x.shadowColor = 'rgba(90,0,30,.45)'; x.shadowBlur = 8; x.shadowOffsetY = 4;
    const g = vgrad(x, -U * 0.4, U * 0.4, '#ffb3cf', '#ff4f8b', '#c2185b');
    for (const s of [-1, 1]) { // tails then loops
      x.beginPath(); x.moveTo(0, 0); x.lineTo(s * U * 0.22, U * 0.52); x.lineTo(s * U * 0.08, U * 0.44); x.lineTo(s * U * 0.02, U * 0.56); x.closePath(); x.fillStyle = darken('#ff4f8b', 0.15); x.fill();
    }
    for (const s of [-1, 1]) {
      x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(s * U * 0.3, -U * 0.5, s * U * 0.62, -U * 0.18, s * U * 0.5, U * 0.04);
      x.bezierCurveTo(s * U * 0.42, U * 0.26, s * U * 0.18, U * 0.12, 0, 0); x.fillStyle = g; x.fill();
      x.lineWidth = 3; x.strokeStyle = 'rgba(255,255,255,.35)'; x.stroke();
    }
    x.shadowColor = 'transparent';
    ball(x, 0, 0, U * 0.13, '#ff2d6f'); shine(x, -U * 0.3, -U * 0.12, U * 0.1, U * 0.04, 0.55); shine(x, U * 0.22, -U * 0.16, U * 0.08, U * 0.035, 0.45);
    // polka dots
    x.fillStyle = 'rgba(255,255,255,.75)'; for (const [a, b] of [[-0.36, -0.08], [0.4, -0.02], [-0.22, 0.08], [0.26, 0.1]]) { x.beginPath(); x.arc(a * U, b * U, U * 0.035, 0, 7); x.fill(); }
    x.restore();
  },
  flower(x) {
    x.save(); x.translate(-U * 0.6, -U * 0.66); x.rotate(-0.3);
    x.shadowColor = 'rgba(90,0,30,.4)'; x.shadowBlur = 8; x.shadowOffsetY = 4;
    leaf(x, -U * 0.12, U * 0.1, U * 0.36, -2.3); leaf(x, U * 0.16, U * 0.12, U * 0.3, 2.4);
    petalRing(x, 0, 0, U * 0.5, 5, '#ff4f8b'); x.shadowColor = 'transparent';
    ball(x, 0, 0, U * 0.12, '#ffe36e');
    x.strokeStyle = '#ffcf4a'; x.lineWidth = 2.5; x.lineCap = 'round';
    for (let i = 0; i < 5; i++) { const a = -1.2 + i * 0.35; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * U * 0.3, Math.sin(a) * U * 0.3 - U * 0.05); x.stroke(); circle(x, Math.cos(a) * U * 0.3, Math.sin(a) * U * 0.3 - U * 0.05, 3, '#fff3b0'); }
    x.restore();
  },
  cat(x) {
    for (const s of [-1, 1]) {
      x.save(); x.translate(s * U * 0.62, -U * 0.66); x.rotate(s * 0.55);
      x.beginPath(); x.moveTo(-U * 0.34, U * 0.2); x.quadraticCurveTo(-U * 0.1, -U * 0.62, 0, -U * 0.6); x.quadraticCurveTo(U * 0.1, -U * 0.62, U * 0.34, U * 0.2); x.closePath();
      x.fillStyle = vgrad(x, -U * 0.6, U * 0.2, '#fff4f8', '#ffd1e3'); x.fill(); x.lineWidth = 3; x.strokeStyle = 'rgba(160,40,90,.5)'; x.stroke();
      x.beginPath(); x.moveTo(-U * 0.2, U * 0.12); x.quadraticCurveTo(0, -U * 0.42, U * 0.2, U * 0.12); x.closePath(); x.fillStyle = vgrad(x, -U * 0.4, U * 0.1, '#ff8ab8', '#ffb3cf'); x.fill();
      x.restore();
    }
  },
  bunny(x) {
    for (const s of [-1, 1]) {
      x.save(); x.translate(s * U * 0.36, -U * 0.86); x.rotate(s * 0.22);
      ellipse(x, 0, -U * 0.42, U * 0.22, U * 0.62, 0, vgrad(x, -U * 1.05, U * 0.2, '#ffffff', '#ffe3ee'));
      x.lineWidth = 3; x.strokeStyle = 'rgba(160,40,90,.35)'; x.stroke();
      ellipse(x, 0, -U * 0.4, U * 0.11, U * 0.46, 0, vgrad(x, -U * 0.85, U * 0.05, '#ff8ab8', '#ffc2d6'));
      x.restore();
    }
  },
  halo(x) {
    x.save(); x.translate(0, -U * 1.18);
    x.globalCompositeOperation = 'lighter'; x.drawImage(glowSprite('#ffe36e', 64), -U * 0.9, -U * 0.5, U * 1.8, U * 1.0); x.globalCompositeOperation = 'source-over';
    x.beginPath(); x.ellipse(0, 0, U * 0.58, U * 0.2, 0, 0, Math.PI * 2); x.lineWidth = U * 0.13;
    const g = x.createLinearGradient(-U * 0.6, 0, U * 0.6, 0); g.addColorStop(0, '#ffb02e'); g.addColorStop(0.5, '#fff7c2'); g.addColorStop(1, '#ffb02e');
    x.strokeStyle = g; x.stroke(); x.lineWidth = 2; x.strokeStyle = 'rgba(255,255,255,.8)'; x.beginPath(); x.ellipse(0, -U * 0.03, U * 0.52, U * 0.14, 0, Math.PI * 1.1, Math.PI * 1.9); x.stroke();
    x.restore();
  },
  tiara(x) {
    x.save(); x.translate(0, -U * 0.86);
    x.shadowColor = 'rgba(90,40,0,.45)'; x.shadowBlur = 6; x.shadowOffsetY = 3;
    x.beginPath(); x.moveTo(-U * 0.62, U * 0.16);
    const pk = [[-0.62, 0.16], [-0.5, -0.12], [-0.3, 0.02], [-0.16, -0.26], [0, -0.48], [0.16, -0.26], [0.3, 0.02], [0.5, -0.12], [0.62, 0.16]];
    for (const [a, b] of pk) x.lineTo(a * U, b * U);
    x.quadraticCurveTo(0, U * 0.02, -U * 0.62, U * 0.16); x.closePath();
    x.fillStyle = vgrad(x, -U * 0.5, U * 0.18, '#fff7c2', '#ffcf4a', '#d98a00'); x.fill(); x.shadowColor = 'transparent';
    x.lineWidth = 2; x.strokeStyle = '#a86400'; x.stroke();
    ball(x, 0, -U * 0.16, U * 0.1, '#ff2d6f'); ball(x, -U * 0.36, -U * 0.0, U * 0.06, '#7fd8ff'); ball(x, U * 0.36, -U * 0.0, U * 0.06, '#7fd8ff');
    for (const [a, b] of [[-0.5, -0.14], [0, -0.5], [0.5, -0.14]]) ball(x, a * U, b * U, U * 0.05, '#fff');
    x.restore();
  },
  rosecrown(x) {
    for (let i = 0; i < 7; i++) { const a = -Math.PI * 0.9 + i * Math.PI * 0.8 / 6; leaf(x, Math.cos(a + 0.12) * U * 0.9, Math.sin(a + 0.12) * U * 0.9, U * 0.26, a + Math.PI / 2 + 0.9); }
    for (let i = 0; i < 6; i++) { const a = -Math.PI * 0.86 + i * Math.PI * 0.72 / 5; x.shadowColor = 'rgba(90,0,30,.45)'; x.shadowBlur = 6; x.shadowOffsetY = 3; rose(x, Math.cos(a) * U * 0.9, Math.sin(a) * U * 0.9, U * (i % 2 ? 0.17 : 0.21)); }
    x.shadowColor = 'transparent';
  },
};
export function accSprite(id) {
  let c = accCache.get(id); if (c !== undefined) return c;
  c = null;
  if (ACC_DRAW[id]) { c = makeCanvas(AP); const x = c.getContext('2d'); x.translate(AP / 2, AP / 2); ACC_DRAW[id](x); }
  accCache.set(id, c); return c;
}
// draw in the head's local frame (already translated + rotated); hr = head radius in world units
export function drawAcc(c, id, hr, back) {
  const it = ACCS.find(a => a.id === id); if (!it || !!it.back !== back) return;
  const s = accSprite(id); if (!s) return; const z = hr * AK; c.drawImage(s, -z / 2, -z / 2, z, z);
}

// ---------- trail particle sprites (heart + spark reuse existing sprites)
const fxCache = new Map();
export function fxSprite(t, col) {
  if (t === 'heart') return heartSprite(col);
  if (t === 'spark') return glowSprite(col, 64);
  const k = t + col; let c = fxCache.get(k); if (c) return c;
  c = makeCanvas(48); const x = c.getContext('2d'); x.translate(24, 24);
  if (t === 'petal') {
    x.beginPath(); x.moveTo(0, 18); x.bezierCurveTo(-18, 4, -12, -16, 0, -20); x.bezierCurveTo(12, -16, 18, 4, 0, 18);
    const g = x.createLinearGradient(0, -20, 0, 18); g.addColorStop(0, lighten(col, 0.35)); g.addColorStop(1, darken(col, 0.15)); x.fillStyle = g; x.fill();
    x.beginPath(); x.moveTo(0, 14); x.quadraticCurveTo(2, -2, 0, -14); x.lineWidth = 1.5; x.strokeStyle = 'rgba(255,255,255,.45)'; x.stroke();
  } else if (t === 'star') {
    x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 8 : 20, a = i * Math.PI / 5 - Math.PI / 2; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath();
    const g = x.createRadialGradient(-4, -5, 1, 0, 0, 20); g.addColorStop(0, '#fff'); g.addColorStop(0.5, col); g.addColorStop(1, darken(col, 0.2)); x.fillStyle = g; x.fill();
    x.lineWidth = 1.5; x.strokeStyle = 'rgba(255,255,255,.8)'; x.stroke();
  } else if (t === 'bubble') {
    const g = x.createRadialGradient(-5, -6, 2, 0, 0, 20); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(0.7, 'rgba(255,255,255,.08)'); g.addColorStop(1, col);
    circle(x, 0, 0, 19, g, 'rgba(255,255,255,.85)', 2); shine(x, -7, -8, 5, 2.6, 0.9);
  }
  fxCache.set(k, c); return c;
}
// one trail particle: world-space fx object {t, x, y, vx, vy, life, max, col, size, rot, vr}
export function trailParticle(def, x, y, a) {
  const sp = 30 + Math.random() * 50, ang = a + Math.PI + (Math.random() - 0.5) * 1.6;
  return { t: def.t, x: x + (Math.random() - 0.5) * 14, y: y + (Math.random() - 0.5) * 14, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - (def.t === 'bubble' ? 30 : 0),
    life: 0.7 + Math.random() * 0.6, max: 1.3, col: def.cols[(Math.random() * def.cols.length) | 0], size: (def.t === 'spark' ? 18 : 10) + Math.random() * 8, rot: Math.random() * 6.3, vr: (Math.random() - 0.5) * 6 };
}
