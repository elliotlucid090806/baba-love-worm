// Worm skins: segment sprites + vector faces (Baba, Betu, cute eyes)
import { makeCanvas, lighten, darken, circle, ellipse, heartPath, rgba } from './util.js';

// colors: repeating stripe pattern along the body (one entry per segment)
export const SKINS = [
  { id: 'baba', name: "Baba's Stripes", face: 'baba', colors: ['#ffffff', '#ffffff', '#ffffff', '#ff6fa6'], glow: '#ff6fa6', price: 0 },
  { id: 'betu', name: 'Betu', face: 'betu', colors: ['#7cc4ff', '#7cc4ff', '#e3f3ff', '#5aa8ef'], glow: '#8fd3ff', price: 0 },
  { id: 'rose', name: 'Rose', colors: ['#ff2d6f', '#ff2d6f', '#ff6f9f', '#ff6f9f'], glow: '#ff2d6f', price: 0 },
  { id: 'sakura', name: 'Sakura', colors: ['#ffd1e3', '#ffd1e3', '#ffb0cc', '#ffffff'], glow: '#ffb0cc', price: 0 },
  { id: 'strawmilk', name: 'Strawberry Milk', colors: ['#ffc2d6', '#ffc2d6', '#ffffff', '#ffffff'], glow: '#ffc2d6', price: 40 },
  { id: 'candycane', name: 'Candy Cane', colors: ['#ffffff', '#ffffff', '#ff2d55', '#ff2d55'], glow: '#ff2d55', price: 40 },
  { id: 'bubblegum', name: 'Bubblegum', colors: ['#ff8ad8', '#ff8ad8', '#b388ff', '#b388ff'], glow: '#ff8ad8', price: 60 },
  { id: 'peach', name: 'Peachy', colors: ['#ffb38a', '#ffb38a', '#ffd9bf', '#ffd9bf'], glow: '#ffb38a', price: 60 },
  { id: 'lavender', name: 'Lavender', colors: ['#c8a2ff', '#c8a2ff', '#eadcff', '#eadcff'], glow: '#c8a2ff', price: 60 },
  { id: 'mint', name: 'Mint Choco', colors: ['#7de3c3', '#7de3c3', '#6b3b2a'], glow: '#7de3c3', price: 80 },
  { id: 'sunset', name: 'Sunset', colors: ['#ff5e62', '#ff5e62', '#ff9966', '#ff9966', '#ffd36e', '#ffd36e'], glow: '#ff9966', price: 80 },
  { id: 'ocean', name: 'Ocean', colors: ['#3fb6ff', '#3fb6ff', '#a8ecff', '#a8ecff'], glow: '#3fb6ff', price: 80 },
  { id: 'lemon', name: 'Lemonade', colors: ['#ffe36e', '#ffe36e', '#fff7c2', '#ff8ab8'], glow: '#ffe36e', price: 80 },
  { id: 'cherry', name: 'Cherry Wine', colors: ['#c2185b', '#c2185b', '#7a0f45', '#7a0f45'], glow: '#ff2d6f', price: 100 },
  { id: 'panda', name: 'Panda', colors: ['#ffffff', '#ffffff', '#ffffff', '#2b2b2b', '#2b2b2b'], glow: '#ffffff', price: 100 },
  { id: 'tiger', name: 'Tiger Cub', colors: ['#ff9800', '#ff9800', '#ff9800', '#2b1a10'], glow: '#ff9800', price: 100 },
  { id: 'matcha', name: 'Matcha Latte', colors: ['#9ccc65', '#9ccc65', '#e6f3c8', '#e6f3c8'], glow: '#9ccc65', price: 100 },
  { id: 'cocoa', name: 'Hot Cocoa', colors: ['#8d5a3b', '#8d5a3b', '#d8a47f', '#fff1e6'], glow: '#d8a47f', price: 100 },
  { id: 'galaxy', name: 'Galaxy', colors: ['#3b1c6e', '#5a2ca8', '#7b3fe4', '#ff6ec7', '#7b3fe4', '#5a2ca8'], glow: '#b06cff', price: 150 },
  { id: 'rainbow', name: 'Rainbow', colors: ['#ff4d6d', '#ff9f43', '#ffe36e', '#7bed9f', '#5ac8fa', '#a78bfa', '#ff8ad8'], glow: '#ffffff', price: 200 },
  { id: 'golden', name: 'Golden Love', face: 'crown', colors: ['#ffcf4a', '#ffcf4a', '#ffe9a8', '#ffb02e'], glow: '#ffcf4a', price: 300 },
  { id: 'forever', name: 'Forever Ours', colors: ['#ff2d6f', '#ff2d6f', '#ffd1e3', '#ffcf4a', '#ffd1e3'], glow: '#ff5fa2', price: 0, excl: true },
];
export const SKIN = Object.fromEntries(SKINS.map(s => [s.id, s]));
export const BOT_SKINS = SKINS.filter(s => !s.excl && (!s.face || s.face === 'crown')).map(s => s.id);

const segCache = new Map();
const SEG_PX = 112;
// glossy 3D body ball: key light top-left, soft core, rim light underneath, thin contact ring so overlapping segments read as scales
export function segSprite(color) {
  let c = segCache.get(color); if (c) return c;
  c = makeCanvas(SEG_PX); const x = c.getContext('2d'), r = SEG_PX / 2, R = r - 1.5;
  const g = x.createRadialGradient(r * 0.7, r * 0.6, r * 0.04, r * 1.02, r * 1.04, R);
  g.addColorStop(0, lighten(color, 0.7)); g.addColorStop(0.28, lighten(color, 0.22)); g.addColorStop(0.62, color); g.addColorStop(0.88, darken(color, 0.16)); g.addColorStop(1, darken(color, 0.38));
  circle(x, r, r, R, g);
  x.save(); x.beginPath(); x.arc(r, r, R, 0, Math.PI * 2); x.clip();
  const rim = x.createLinearGradient(0, r * 1.25, 0, r * 2); rim.addColorStop(0, 'rgba(255,255,255,0)'); rim.addColorStop(1, 'rgba(255,255,255,.28)');
  x.beginPath(); x.arc(r, r * 1.55, R * 0.82, 0, Math.PI * 2); x.lineWidth = R * 0.16; x.strokeStyle = rim; x.stroke();
  x.restore();
  ellipse(x, r * 0.66, r * 0.5, R * 0.3, R * 0.15, -0.55, 'rgba(255,255,255,.5)');
  circle(x, r * 0.56, r * 0.44, R * 0.07, 'rgba(255,255,255,.85)');
  x.beginPath(); x.arc(r, r, R - 0.8, 0, Math.PI * 2); x.lineWidth = 2.2; x.strokeStyle = 'rgba(40,0,20,.22)'; x.stroke();
  segCache.set(color, c); return c;
}
let shadowC = null;
export function shadowSprite() {
  if (shadowC) return shadowC;
  shadowC = makeCanvas(64); const x = shadowC.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(25,0,14,.55)'); g.addColorStop(0.55, 'rgba(25,0,14,.32)'); g.addColorStop(1, 'rgba(25,0,14,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); return shadowC;
}

const glowCache = new Map();
export function glowSprite(color, px = 64) {
  const key = color + px; let c = glowCache.get(key); if (c) return c;
  c = makeCanvas(px); const x = c.getContext('2d'), r = px / 2;
  const g = x.createRadialGradient(r, r, 0, r, r, r);
  g.addColorStop(0, rgba(color, 0.6)); g.addColorStop(0.35, rgba(color, 0.22)); g.addColorStop(1, rgba(color, 0));
  x.fillStyle = g; x.fillRect(0, 0, px, px); glowCache.set(key, c); return c;
}

// ---------- Faces (drawn facing UP = forward); sprite covers radius R = 1 head radius
const FACE_PX = 160; const faceCache = new Map();
export const FACE_SCALE = 1.22; // head drawn a bit bigger than body for cuteness

function glasses(x, R, cy, col = '#2a1f25') {
  const gx = R * 0.34, gr = R * 0.25;
  for (const s of [-1, 1]) {
    circle(x, s * gx, cy, gr, 'rgba(220,240,255,.28)');
    x.beginPath(); x.arc(s * gx, cy, gr, 0, Math.PI * 2); x.lineWidth = R * 0.075; x.strokeStyle = col; x.stroke();
    ellipse(x, s * gx - gr * 0.35, cy - gr * 0.4, gr * 0.28, gr * 0.14, -0.6, 'rgba(255,255,255,.75)');
  }
  x.beginPath(); x.moveTo(-gx + gr, cy - gr * 0.15); x.quadraticCurveTo(0, cy - gr * 0.55, gx - gr, cy - gr * 0.15); x.lineWidth = R * 0.06; x.stroke();
}
function eyesDots(x, R, cy) {
  for (const s of [-1, 1]) {
    ellipse(x, s * R * 0.34, cy + R * 0.02, R * 0.085, R * 0.11, 0, '#2a1410');
    circle(x, s * R * 0.34 - R * 0.03, cy - R * 0.04, R * 0.035, '#fff');
  }
}
function smile(x, R, cy, w = 0.2, open = true) {
  x.beginPath(); x.moveTo(-R * w, cy); x.quadraticCurveTo(0, cy + R * w * 1.2, R * w, cy);
  if (open) { x.closePath(); x.fillStyle = '#b3134f'; x.fill(); ellipse(x, 0, cy + R * w * 0.45, R * w * 0.45, R * w * 0.22, 0, '#ff7aa8'); }
  else { x.lineWidth = R * 0.06; x.lineCap = 'round'; x.strokeStyle = '#8a1a3c'; x.stroke(); }
}
function blush(x, R, cy) { for (const s of [-1, 1]) ellipse(x, s * R * 0.56, cy, R * 0.15, R * 0.09, 0, 'rgba(255,90,140,.55)'); }

function drawBaba(x, R) {
  const hair = '#24140f', skin = '#fbd7c0';
  // bob hair (behind) — fuller at the sides/bottom like a bob cut
  x.beginPath(); x.ellipse(0, R * 0.02, R * 0.99, R * 0.98, 0, 0, Math.PI * 2);
  const hg = x.createRadialGradient(-R * 0.3, -R * 0.4, R * 0.1, 0, 0, R); hg.addColorStop(0, '#4a2c22'); hg.addColorStop(1, hair);
  x.fillStyle = hg; x.fill();
  // face
  const fg = x.createRadialGradient(-R * 0.2, R * 0.05, R * 0.1, 0, R * 0.15, R * 0.8); fg.addColorStop(0, '#fff0e6'); fg.addColorStop(1, skin);
  ellipse(x, 0, R * 0.16, R * 0.72, R * 0.74, 0, fg);
  // bangs: scalloped fringe across forehead
  x.beginPath(); x.moveTo(-R * 0.95, R * 0.05);
  x.quadraticCurveTo(-R * 0.95, -R * 0.95, 0, -R * 0.95); x.quadraticCurveTo(R * 0.95, -R * 0.95, R * 0.95, R * 0.05);
  x.lineTo(R * 0.74, -R * 0.08);
  const n = 5;
  for (let i = 0; i < n; i++) {
    const x0 = R * 0.74 - (i + 1) * (R * 1.48 / n), xm = x0 + R * 1.48 / n / 2;
    x.quadraticCurveTo(xm, -R * 0.02 + (i % 2) * R * 0.05, x0, -R * 0.16);
  }
  x.closePath(); x.fillStyle = hair; x.fill();
  // hair shine
  x.beginPath(); x.arc(0, -R * 0.1, R * 0.78, -2.5, -1.7); x.lineWidth = R * 0.08; x.lineCap = 'round'; x.strokeStyle = 'rgba(255,220,230,.35)'; x.stroke();
  eyesDots(x, R, R * 0.2);
  glasses(x, R, R * 0.2);
  blush(x, R, R * 0.46);
  smile(x, R, R * 0.55, 0.17);
  // tiny heart clip
  heartPath(x, R * 0.62, -R * 0.5, R * 0.13); x.fillStyle = '#ff2d6f'; x.fill();
}
function drawBetu(x, R) {
  const skin = '#e6b08c', hair = '#211a17';
  for (const s of [-1, 1]) ellipse(x, s * R * 0.9, R * 0.15, R * 0.16, R * 0.22, 0, darken(skin, 0.08));
  const fg = x.createRadialGradient(-R * 0.25, -R * 0.1, R * 0.1, 0, R * 0.05, R * 0.95); fg.addColorStop(0, '#f6cfb3'); fg.addColorStop(1, skin);
  ellipse(x, 0, R * 0.05, R * 0.88, R * 0.93, 0, fg);
  // buzz cut cap
  x.save(); x.beginPath(); x.ellipse(0, R * 0.05, R * 0.88, R * 0.93, 0, 0, Math.PI * 2); x.clip();
  x.beginPath(); x.moveTo(-R, R * 0.0); x.quadraticCurveTo(-R * 0.8, -R * 0.3, -R * 0.55, -R * 0.38);
  x.quadraticCurveTo(0, -R * 0.5, R * 0.55, -R * 0.38); x.quadraticCurveTo(R * 0.8, -R * 0.3, R, R * 0.0); x.lineTo(R, -R); x.lineTo(-R, -R); x.closePath();
  x.fillStyle = hair; x.fill();
  x.fillStyle = 'rgba(120,100,90,.35)';
  for (let i = 0; i < 70; i++) { const a = Math.random() * Math.PI, d = Math.random() * R * 0.9; x.fillRect(Math.cos(a + Math.PI) * d, -Math.sin(a) * d * 0.95 - R * 0.35, R * 0.03, R * 0.03); }
  x.restore();
  eyesDots(x, R, R * 0.12);
  glasses(x, R, R * 0.12, '#111');
  // eyebrows
  for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * R * 0.2, -R * 0.2); x.lineTo(s * R * 0.48, -R * 0.24); x.lineWidth = R * 0.06; x.lineCap = 'round'; x.strokeStyle = hair; x.stroke(); }
  // nose + smile
  x.beginPath(); x.moveTo(0, R * 0.3); x.quadraticCurveTo(R * 0.06, R * 0.38, 0, R * 0.42); x.lineWidth = R * 0.04; x.strokeStyle = darken(skin, 0.25); x.stroke();
  smile(x, R, R * 0.56, 0.2, true);
}
function star(x, cx, cy, ro, ri, fill) {
  x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? ri : ro, a = i * Math.PI / 5 - Math.PI / 2; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
  x.closePath(); x.fillStyle = fill; x.fill();
}
// plain face with an eye style: cute | happy | wink | sparkle | hearts | starry
function drawEyes(x, R, col, crown, style = 'cute') {
  const g = x.createRadialGradient(-R * 0.3, -R * 0.35, R * 0.1, 0, 0, R);
  g.addColorStop(0, lighten(col, 0.6)); g.addColorStop(0.55, col); g.addColorStop(1, darken(col, 0.35));
  circle(x, 0, 0, R * 0.98, g);
  const ey = -R * 0.18, ink = '#1b1020';
  for (const s of [-1, 1]) {
    const ex = s * R * 0.38;
    if (style === 'happy' || (style === 'wink' && s === 1)) {
      x.beginPath(); x.arc(ex, ey + R * 0.08, R * 0.2, Math.PI + 0.45, -0.45); x.lineWidth = R * 0.09; x.lineCap = 'round'; x.strokeStyle = ink; x.stroke(); continue;
    }
    circle(x, ex, ey, R * 0.32, '#fff', 'rgba(0,0,0,.25)', R * 0.04);
    if (style === 'hearts') {
      heartPath(x, ex, ey + R * 0.02, R * 0.125); const hg = x.createLinearGradient(0, ey - R * 0.16, 0, ey + R * 0.14); hg.addColorStop(0, '#ff6f9f'); hg.addColorStop(1, '#d4145a'); x.fillStyle = hg; x.fill();
      circle(x, ex - R * 0.07, ey - R * 0.07, R * 0.045, '#fff');
    } else if (style === 'starry') {
      circle(x, ex, ey - R * 0.03, R * 0.24, '#2a1240'); star(x, ex, ey - R * 0.03, R * 0.2, R * 0.085, '#ffe36e');
      circle(x, ex - R * 0.1, ey - R * 0.14, R * 0.05, '#fff');
    } else if (style === 'sparkle') {
      const ig = x.createRadialGradient(ex, ey + R * 0.1, R * 0.02, ex, ey - R * 0.02, R * 0.26); ig.addColorStop(0, '#ff8ad8'); ig.addColorStop(0.55, '#8a3cc2'); ig.addColorStop(1, '#2a0f45');
      circle(x, ex, ey - R * 0.02, R * 0.26, ig); circle(x, ex, ey - R * 0.02, R * 0.11, '#14061f');
      circle(x, ex - R * 0.09, ey - R * 0.13, R * 0.085, '#fff'); circle(x, ex + R * 0.09, ey + R * 0.08, R * 0.045, '#fff');
      star(x, ex + R * 0.1, ey - R * 0.14, R * 0.07, R * 0.025, '#fff');
    } else {
      circle(x, s * R * 0.36, -R * 0.3, R * 0.17, ink);
      circle(x, s * R * 0.31, -R * 0.37, R * 0.06, '#fff');
    }
  }
  blush(x, R, R * 0.2);
  if (style === 'happy' || style === 'starry') {
    x.beginPath(); x.moveTo(-R * 0.2, R * 0.2); x.quadraticCurveTo(0, R * 0.52, R * 0.2, R * 0.2); x.closePath(); x.fillStyle = '#8f0b3c'; x.fill();
    x.save(); x.clip(); ellipse(x, 0, R * 0.42, R * 0.13, R * 0.1, 0, '#ff6f9f'); x.restore();
  } else {
    x.beginPath(); x.arc(0, R * 0.22, R * 0.18, 0.25, Math.PI - 0.25); x.lineWidth = R * 0.07; x.lineCap = 'round'; x.strokeStyle = 'rgba(80,10,40,.7)'; x.stroke();
  }
  if (crown) drawCrown(x, 0, -R * 0.95, R * 0.55);
}
export function drawCrown(x, cx, cy, s) {
  x.beginPath(); x.moveTo(cx - s, cy + s * 0.45); x.lineTo(cx - s, cy - s * 0.35); x.lineTo(cx - s * 0.5, cy + s * 0.05); x.lineTo(cx, cy - s * 0.6);
  x.lineTo(cx + s * 0.5, cy + s * 0.05); x.lineTo(cx + s, cy - s * 0.35); x.lineTo(cx + s, cy + s * 0.45); x.closePath();
  const g = x.createLinearGradient(0, cy - s, 0, cy + s); g.addColorStop(0, '#fff3b0'); g.addColorStop(1, '#ffb02e');
  x.fillStyle = g; x.fill(); x.lineWidth = s * 0.1; x.strokeStyle = '#c77700'; x.stroke();
  heartPath(x, cx, cy + s * 0.12, s * 0.2); x.fillStyle = '#ff2d6f'; x.fill();
}

// eyes = eye style for plain-face skins (Baba/Betu faces keep their own look)
export const hasOwnFace = id => { const f = SKIN[id]?.face; return f === 'baba' || f === 'betu'; };
export function faceSprite(skinId, eyes = 'cute') {
  const key = skinId + '|' + eyes; let c = faceCache.get(key); if (c) return c;
  const s = SKIN[skinId] || SKINS[2];
  c = makeCanvas(FACE_PX); const x = c.getContext('2d'); const R = FACE_PX / 2 - 4;
  x.translate(FACE_PX / 2, FACE_PX / 2);
  // soft drop shadow ring
  circle(x, 0, R * 0.04, R * 1.0, 'rgba(0,0,0,.18)');
  if (s.face === 'baba') drawBaba(x, R);
  else if (s.face === 'betu') drawBetu(x, R);
  else drawEyes(x, R, s.colors[0], s.face === 'crown', eyes);
  faceCache.set(key, c); return c;
}
