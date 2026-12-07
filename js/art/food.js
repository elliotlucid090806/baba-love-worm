// Food sprites: glowing orbs + hand-drawn love foods + photo treats
import { makeCanvas, lighten, darken, circle, ellipse, heartPath, shine, ball, rgba } from './util.js';

export const ORB_COLORS = ['#ff2d6f', '#ff5fa2', '#ff8ad8', '#ffb38a', '#ffe36e', '#c8a2ff', '#7fd8ff', '#7de3c3', '#ffffff', '#ff4d4d'];
const PX = 72, R = 30;

const D = {
  heart(x) { heartPath(x, 0, 2, R * 0.85); const g = x.createLinearGradient(0, -R, 0, R); g.addColorStop(0, '#ff7aa8'); g.addColorStop(1, '#e0114f'); x.fillStyle = g; x.fill(); x.lineWidth = 2; x.strokeStyle = '#a3093a'; x.stroke(); shine(x, -R * 0.4, -R * 0.35, R * 0.22, R * 0.12); },
  kiss(x) {
    const red = '#e0115f';
    x.beginPath(); x.moveTo(-R * 0.95, 0); x.quadraticCurveTo(-R * 0.5, -R * 0.7, -R * 0.12, -R * 0.35); x.quadraticCurveTo(0, -R * 0.45, R * 0.12, -R * 0.35);
    x.quadraticCurveTo(R * 0.5, -R * 0.7, R * 0.95, 0); x.quadraticCurveTo(0, R * 0.15, -R * 0.95, 0); x.fillStyle = red; x.fill();
    x.beginPath(); x.moveTo(-R * 0.95, R * 0.05); x.quadraticCurveTo(0, R * 0.2, R * 0.95, R * 0.05); x.quadraticCurveTo(R * 0.4, R * 0.85, 0, R * 0.8); x.quadraticCurveTo(-R * 0.4, R * 0.85, -R * 0.95, R * 0.05);
    x.fillStyle = '#ff2d6f'; x.fill(); shine(x, R * 0.25, R * 0.45, R * 0.2, R * 0.08, 0.6);
  },
  rose(x) {
    for (const s of [-1, 1]) ellipse(x, s * R * 0.62, R * 0.55, R * 0.4, R * 0.18, s * 0.6, '#3fae5a');
    ball(x, 0, 0, R * 0.78, '#e0114f');
    x.strokeStyle = '#8c0b33'; x.lineWidth = 2.2; x.lineCap = 'round';
    for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(0, 0, R * (0.18 + i * 0.15), i * 1.7, i * 1.7 + 3.6); x.stroke(); }
  },
  petal(x) { x.beginPath(); x.moveTo(0, -R * 0.9); x.bezierCurveTo(R * 0.9, -R * 0.4, R * 0.6, R * 0.8, 0, R * 0.85); x.bezierCurveTo(-R * 0.6, R * 0.8, -R * 0.9, -R * 0.4, 0, -R * 0.9); const g = x.createLinearGradient(0, -R, 0, R); g.addColorStop(0, '#ffd1e3'); g.addColorStop(1, '#ff5fa2'); x.fillStyle = g; x.fill(); x.strokeStyle = 'rgba(200,30,90,.5)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(0, -R * 0.5); x.lineTo(0, R * 0.6); x.stroke(); },
  letter(x) {
    const w = R * 0.95, h = R * 0.66; x.fillStyle = '#fff6ea'; x.strokeStyle = '#d79a8a'; x.lineWidth = 2;
    x.beginPath(); x.roundRect(-w, -h, w * 2, h * 2, 4); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(-w, -h); x.lineTo(0, h * 0.25); x.lineTo(w, -h); x.stroke();
    heartPath(x, 0, h * 0.15, R * 0.28); x.fillStyle = '#e0114f'; x.fill();
  },
  ring(x) {
    x.beginPath(); x.arc(0, R * 0.25, R * 0.6, 0, Math.PI * 2); x.lineWidth = R * 0.2; const g = x.createLinearGradient(-R, 0, R, 0); g.addColorStop(0, '#ffe9a8'); g.addColorStop(0.5, '#ffb02e'); g.addColorStop(1, '#ffe9a8'); x.strokeStyle = g; x.stroke();
    x.beginPath(); x.moveTo(0, -R * 0.95); x.lineTo(R * 0.38, -R * 0.55); x.lineTo(0, -R * 0.2); x.lineTo(-R * 0.38, -R * 0.55); x.closePath();
    const d = x.createLinearGradient(-R * 0.4, -R, R * 0.4, -R * 0.2); d.addColorStop(0, '#ffffff'); d.addColorStop(0.5, '#bfefff'); d.addColorStop(1, '#ff9ac2'); x.fillStyle = d; x.fill(); x.lineWidth = 1.5; x.strokeStyle = '#7fb8d8'; x.stroke();
  },
  teddy(x) {
    const b = '#b07850';
    for (const s of [-1, 1]) { ball(x, s * R * 0.6, -R * 0.6, R * 0.3, b); circle(x, s * R * 0.6, -R * 0.6, R * 0.15, '#f2c7a5'); }
    ball(x, 0, 0, R * 0.8, b); ellipse(x, 0, R * 0.28, R * 0.38, R * 0.28, 0, '#f2c7a5');
    circle(x, -R * 0.3, -R * 0.12, R * 0.09, '#2a1410'); circle(x, R * 0.3, -R * 0.12, R * 0.09, '#2a1410');
    ellipse(x, 0, R * 0.18, R * 0.12, R * 0.08, 0, '#2a1410');
    heartPath(x, R * 0.5, R * 0.45, R * 0.18); x.fillStyle = '#ff2d6f'; x.fill();
  },
  balloon(x) {
    x.beginPath(); x.moveTo(0, R * 0.55); x.quadraticCurveTo(R * 0.15, R * 0.75, -R * 0.05, R * 0.98); x.strokeStyle = '#fff'; x.lineWidth = 1.5; x.stroke();
    heartPath(x, 0, -R * 0.2, R * 0.75); const g = x.createRadialGradient(-R * 0.3, -R * 0.5, 2, 0, -R * 0.2, R); g.addColorStop(0, '#ff9ac2'); g.addColorStop(1, '#e0114f'); x.fillStyle = g; x.fill();
    shine(x, -R * 0.35, -R * 0.5, R * 0.16, R * 0.08, 0.7);
  },
  gift(x) {
    const w = R * 0.8; x.fillStyle = '#ff5fa2'; x.fillRect(-w, -R * 0.35, w * 2, R * 1.15); x.fillStyle = '#ff8ab8'; x.fillRect(-w - 3, -R * 0.6, w * 2 + 6, R * 0.32);
    x.fillStyle = '#ffd34a'; x.fillRect(-R * 0.14, -R * 0.6, R * 0.28, R * 1.4);
    for (const s of [-1, 1]) { ellipse(x, s * R * 0.32, -R * 0.78, R * 0.32, R * 0.18, s * 0.5, '#ffd34a'); }
    circle(x, 0, -R * 0.68, R * 0.14, '#ffb02e');
  },
  choco(x) { heartPath(x, 0, 2, R * 0.85); x.fillStyle = '#6b3b2a'; x.fill(); heartPath(x, 0, 0, R * 0.68); x.fillStyle = '#8d5a3b'; x.fill(); x.strokeStyle = '#ffd1e3'; x.lineWidth = 2.5; x.beginPath(); for (let i = -2; i <= 2; i++) { x.moveTo(-R * 0.5, i * R * 0.17); x.quadraticCurveTo(0, i * R * 0.17 - 8, R * 0.5, i * R * 0.17); } x.stroke(); },
  cupcake(x) {
    x.beginPath(); x.moveTo(-R * 0.62, 0); x.lineTo(R * 0.62, 0); x.lineTo(R * 0.45, R * 0.9); x.lineTo(-R * 0.45, R * 0.9); x.closePath(); x.fillStyle = '#7fd8ff'; x.fill();
    x.strokeStyle = '#4fb0e0'; x.lineWidth = 1.5; for (let i = -2; i <= 2; i++) { x.beginPath(); x.moveTo(i * R * 0.22, 0); x.lineTo(i * R * 0.17, R * 0.9); x.stroke(); }
    for (const [a, b, r] of [[-0.42, -0.05, 0.38], [0.42, -0.05, 0.38], [0, -0.3, 0.45], [0, -0.62, 0.28]]) ball(x, a * R, b * R, r * R, '#ff8ab8');
    ball(x, 0, -R * 0.88, R * 0.16, '#e0114f');
  },
  macaron(x) { const c = ['#c8a2ff', '#ff9ac2', '#7de3c3'][Math.floor(Math.random() * 3)]; ellipse(x, 0, R * 0.32, R * 0.85, R * 0.32, 0, darken(c, 0.1)); ellipse(x, 0, 0, R * 0.78, R * 0.15, 0, '#fff6ea'); ellipse(x, 0, -R * 0.3, R * 0.85, R * 0.35, 0, c); shine(x, -R * 0.35, -R * 0.42, R * 0.25, R * 0.08); },
  strawberry(x) {
    x.beginPath(); x.moveTo(0, R * 0.95); x.bezierCurveTo(-R * 0.95, R * 0.3, -R * 0.85, -R * 0.65, 0, -R * 0.55); x.bezierCurveTo(R * 0.85, -R * 0.65, R * 0.95, R * 0.3, 0, R * 0.95);
    const g = x.createRadialGradient(-R * 0.2, -R * 0.2, 2, 0, 0, R); g.addColorStop(0, '#ff6b7a'); g.addColorStop(1, '#d10f3a'); x.fillStyle = g; x.fill();
    x.fillStyle = '#ffe36e'; for (const [a, b] of [[-0.35, -0.15], [0.3, -0.2], [0, 0.1], [-0.25, 0.4], [0.25, 0.4], [0, 0.65], [-0.5, 0.15], [0.5, 0.1]]) { x.beginPath(); x.ellipse(a * R, b * R, 1.6, 2.4, 0, 0, 7); x.fill(); }
    x.fillStyle = '#3fae5a'; for (let i = 0; i < 5; i++) { x.save(); x.translate(0, -R * 0.6); x.rotate(-1.2 + i * 0.6); x.beginPath(); x.ellipse(0, -R * 0.15, R * 0.1, R * 0.25, 0, 0, 7); x.fill(); x.restore(); }
  },
  donut(x) {
    ball(x, 0, 0, R * 0.88, '#e3a65f');
    x.beginPath(); for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI * 2, rr = R * (0.78 + (i % 2) * 0.06); x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.closePath(); x.fillStyle = '#ff8ab8'; x.fill();
    const cs = ['#fff', '#ffe36e', '#7fd8ff', '#7de3c3', '#c8a2ff']; for (let i = 0; i < 14; i++) { const a = i * 2.39, d = R * (0.42 + (i % 3) * 0.12); x.save(); x.translate(Math.cos(a) * d, Math.sin(a) * d); x.rotate(a * 3); x.fillStyle = cs[i % 5]; x.fillRect(-3, -1, 6, 2.2); x.restore(); }
    circle(x, 0, 0, R * 0.26, 'rgba(0,0,0,0)'); x.globalCompositeOperation = 'destination-out'; circle(x, 0, 0, R * 0.26, '#000'); x.globalCompositeOperation = 'source-over';
  },
  lollipop(x) {
    x.fillStyle = '#fff6ea'; x.fillRect(-2, R * 0.2, 4, R * 0.8);
    circle(x, 0, -R * 0.15, R * 0.68, '#ff5fa2'); x.lineWidth = R * 0.14; x.strokeStyle = '#fff';
    x.beginPath(); for (let t = 0; t < 14; t += 0.2) { const r = t * R * 0.045; x.lineTo(Math.cos(t) * r, -R * 0.15 + Math.sin(t) * r); } x.stroke();
    shine(x, -R * 0.3, -R * 0.45, R * 0.16, R * 0.08);
  },
  cake(x) {
    x.beginPath(); x.moveTo(-R * 0.9, R * 0.75); x.lineTo(R * 0.9, R * 0.75); x.lineTo(R * 0.9, -R * 0.05); x.lineTo(-R * 0.9, -R * 0.55); x.closePath(); x.fillStyle = '#ffe9c7'; x.fill();
    x.fillStyle = '#ff8ab8'; x.fillRect(-R * 0.9, R * 0.15, R * 1.8, R * 0.14); x.fillRect(-R * 0.9, R * 0.45, R * 1.8, R * 0.1);
    x.beginPath(); x.moveTo(-R * 0.95, -R * 0.6); x.lineTo(R * 0.95, -R * 0.1); x.lineTo(R * 0.95, R * 0.05); x.lineTo(-R * 0.95, -R * 0.42); x.closePath(); x.fillStyle = '#fff'; x.fill();
    ball(x, R * 0.25, -R * 0.45, R * 0.24, '#e0114f');
  },
  pork(x) {
    x.beginPath(); x.moveTo(-R * 0.9, -R * 0.2); x.bezierCurveTo(-R * 0.9, -R * 0.9, R * 0.5, -R * 0.95, R * 0.85, -R * 0.2); x.bezierCurveTo(R * 1.0, R * 0.5, R * 0.1, R * 0.95, -R * 0.4, R * 0.7); x.bezierCurveTo(-R * 0.9, R * 0.5, -R * 0.95, R * 0.2, -R * 0.9, -R * 0.2);
    x.fillStyle = '#fff1e0'; x.fill(); x.save(); x.scale(0.82, 0.8); x.fillStyle = '#d9776a'; x.fill(); x.restore();
    ellipse(x, -R * 0.1, -R * 0.05, R * 0.4, R * 0.25, 0.3, '#e99586'); x.strokeStyle = '#b5503f'; x.lineWidth = 2; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(-R * 0.4 + i * R * 0.3, -R * 0.45); x.lineTo(-R * 0.2 + i * R * 0.3, R * 0.35); x.stroke(); }
    circle(x, R * 0.55, R * 0.3, R * 0.14, '#fff6ea', '#d8c0a8', 1.5);
  },
  beef(x) {
    x.beginPath(); x.moveTo(-R * 0.85, -R * 0.4); x.bezierCurveTo(-R * 0.4, -R * 0.95, R * 0.7, -R * 0.8, R * 0.85, -R * 0.1); x.bezierCurveTo(R * 0.95, R * 0.6, -R * 0.2, R * 0.95, -R * 0.75, R * 0.45); x.closePath();
    x.fillStyle = '#7a2b22'; x.fill(); x.save(); x.scale(0.85, 0.85); x.fillStyle = '#b3473a'; x.fill(); x.restore();
    x.strokeStyle = 'rgba(255,230,220,.7)'; x.lineWidth = 1.6; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(-R * 0.5, -R * 0.4 + i * R * 0.25); x.quadraticCurveTo(0, -R * 0.2 + i * R * 0.2, R * 0.5, -R * 0.35 + i * R * 0.25); x.stroke(); }
    x.strokeStyle = '#4a1510'; x.lineWidth = 2.5; for (let i = -1; i <= 1; i++) { x.beginPath(); x.moveTo(-R * 0.5 + i * 8, -R * 0.5); x.lineTo(R * 0.3 + i * 8, R * 0.5); x.stroke(); }
  },
  chicken(x) {
    x.save(); x.rotate(-0.7);
    x.fillStyle = '#fff6ea'; x.fillRect(-R * 0.1, R * 0.25, R * 0.2, R * 0.55); circle(x, -R * 0.13, R * 0.85, R * 0.13, '#fff6ea'); circle(x, R * 0.13, R * 0.85, R * 0.13, '#fff6ea');
    x.beginPath(); x.ellipse(0, -R * 0.2, R * 0.5, R * 0.62, 0, 0, 7); const g = x.createRadialGradient(-R * 0.2, -R * 0.4, 2, 0, -R * 0.2, R * 0.7); g.addColorStop(0, '#ffcf6e'); g.addColorStop(1, '#c46b1f'); x.fillStyle = g; x.fill();
    shine(x, -R * 0.18, -R * 0.45, R * 0.15, R * 0.08, 0.5); x.restore();
  },
  rice(x) {
    ellipse(x, 0, -R * 0.1, R * 0.8, R * 0.55, 0, '#fffdf7'); for (let i = 0; i < 16; i++) ellipse(x, Math.cos(i) * R * 0.5 * (i % 3) / 2, -R * 0.2 + Math.sin(i * 2) * R * 0.25, 2.5, 1.4, i, '#efe8da');
    x.beginPath(); x.moveTo(-R * 0.95, 0); x.lineTo(R * 0.95, 0); x.quadraticCurveTo(R * 0.85, R * 0.9, 0, R * 0.9); x.quadraticCurveTo(-R * 0.85, R * 0.9, -R * 0.95, 0);
    const g = x.createLinearGradient(0, 0, 0, R); g.addColorStop(0, '#ff8ab8'); g.addColorStop(1, '#d4145a'); x.fillStyle = g; x.fill();
    heartPath(x, 0, R * 0.42, R * 0.17); x.fillStyle = '#fff'; x.fill();
    x.strokeStyle = '#8d5a3b'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(R * 0.2, -R * 0.2); x.lineTo(R * 0.95, -R * 0.9); x.moveTo(R * 0.35, -R * 0.1); x.lineTo(R * 1.0, -R * 0.7); x.stroke();
  },
  curry(x) {
    ellipse(x, 0, 0, R * 0.95, R * 0.72, 0, '#fff6ea'); ellipse(x, 0, 0, R * 0.95, R * 0.72, 0, 'rgba(0,0,0,0)');
    x.strokeStyle = '#e0c9a6'; x.lineWidth = 2; x.beginPath(); x.ellipse(0, 0, R * 0.95, R * 0.72, 0, 0, 7); x.stroke();
    ellipse(x, -R * 0.2, 0, R * 0.62, R * 0.48, 0, '#e8891f'); ellipse(x, R * 0.45, R * 0.05, R * 0.35, R * 0.3, 0, '#fffdf7');
    for (const [a, b, c] of [[-0.4, -0.1, '#c9601a'], [-0.05, 0.15, '#f2b84b'], [-0.3, 0.25, '#c9601a'], [0, -0.2, '#5fb85a']]) circle(x, a * R, b * R, R * 0.11, c);
  },
  apple(x) {
    x.beginPath(); x.moveTo(0, -R * 0.5); x.bezierCurveTo(-R * 0.5, -R * 0.85, -R * 1.05, -R * 0.4, -R * 0.8, R * 0.3); x.bezierCurveTo(-R * 0.6, R * 0.95, -R * 0.15, R * 0.9, 0, R * 0.78);
    x.bezierCurveTo(R * 0.15, R * 0.9, R * 0.6, R * 0.95, R * 0.8, R * 0.3); x.bezierCurveTo(R * 1.05, -R * 0.4, R * 0.5, -R * 0.85, 0, -R * 0.5);
    const g = x.createRadialGradient(-R * 0.3, -R * 0.2, 2, 0, R * 0.1, R); g.addColorStop(0, '#ff6b6b'); g.addColorStop(1, '#c0102a'); x.fillStyle = g; x.fill();
    x.strokeStyle = '#6b3b2a'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, -R * 0.45); x.lineTo(R * 0.05, -R * 0.85); x.stroke();
    ellipse(x, R * 0.3, -R * 0.75, R * 0.25, R * 0.12, -0.4, '#3fae5a'); shine(x, -R * 0.4, -R * 0.15, R * 0.12, R * 0.22, 0.5);
  },
  banana(x) {
    x.beginPath(); x.moveTo(-R * 0.75, -R * 0.65); x.quadraticCurveTo(-R * 0.6, R * 0.75, R * 0.85, R * 0.45); x.quadraticCurveTo(R * 0.3, R * 0.25, -R * 0.45, -R * 0.65); x.closePath();
    const g = x.createLinearGradient(-R, 0, R, R); g.addColorStop(0, '#fff07a'); g.addColorStop(1, '#f2b705'); x.fillStyle = g; x.fill(); x.strokeStyle = '#c98f00'; x.lineWidth = 1.5; x.stroke();
    circle(x, -R * 0.6, -R * 0.68, R * 0.09, '#6b3b2a'); circle(x, R * 0.85, R * 0.45, R * 0.06, '#6b3b2a');
  },
  note(x) {
    x.save(); x.rotate(-0.15); x.fillStyle = '#ffe1ec'; x.strokeStyle = '#ff5fa2'; x.lineWidth = 2;
    x.beginPath(); x.roundRect(-R * 0.8, -R * 0.75, R * 1.6, R * 1.5, 5); x.fill(); x.stroke();
    x.strokeStyle = 'rgba(255,95,162,.5)'; x.lineWidth = 1.5; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(-R * 0.55, -R * 0.2 + i * R * 0.25); x.lineTo(R * 0.55, -R * 0.2 + i * R * 0.25); x.stroke(); }
    heartPath(x, 0, -R * 0.48, R * 0.2); x.fillStyle = '#e0114f'; x.fill(); x.restore();
  },
  coin(x) {
    const g = x.createRadialGradient(-R * 0.3, -R * 0.35, 2, 0, 0, R * 0.85); g.addColorStop(0, '#fff7c2'); g.addColorStop(0.5, '#ffcf4a'); g.addColorStop(1, '#d98a00');
    circle(x, 0, 0, R * 0.8, g, '#b86e00', 2); circle(x, 0, 0, R * 0.6, null, 'rgba(184,110,0,.6)', 2);
    heartPath(x, 0, R * 0.02, R * 0.32); x.fillStyle = '#e0114f'; x.fill();
  },
};

// kind table: value, radius in world units, glow color
export const FOOD = {
  heart: { v: 3, r: 13, g: '#ff2d6f' }, kiss: { v: 3, r: 13, g: '#ff2d6f' }, rose: { v: 4, r: 14, g: '#ff2d6f' }, petal: { v: 2, r: 10, g: '#ff8ab8' },
  letter: { v: 4, r: 14, g: '#ffd1e3' }, ring: { v: 6, r: 14, g: '#ffe36e' }, teddy: { v: 5, r: 15, g: '#ffb38a' }, balloon: { v: 4, r: 15, g: '#ff2d6f' },
  gift: { v: 5, r: 15, g: '#ff8ab8' }, choco: { v: 4, r: 14, g: '#d8a47f' }, cupcake: { v: 4, r: 15, g: '#ff8ab8' }, macaron: { v: 3, r: 13, g: '#c8a2ff' },
  strawberry: { v: 3, r: 13, g: '#ff4d6d' }, donut: { v: 4, r: 14, g: '#ff8ab8' }, lollipop: { v: 3, r: 14, g: '#ff5fa2' }, cake: { v: 5, r: 15, g: '#ffd1e3' },
  pork: { v: 5, r: 15, g: '#ffb38a' }, beef: { v: 5, r: 15, g: '#ff6b6b' }, chicken: { v: 5, r: 15, g: '#ffcf6e' }, rice: { v: 4, r: 15, g: '#ffffff' },
  curry: { v: 5, r: 15, g: '#ffb02e' }, apple: { v: 3, r: 13, g: '#ff4d4d' }, banana: { v: 3, r: 14, g: '#ffe36e' },
  note: { v: 3, r: 15, g: '#ff8ad8', special: 'note' }, coin: { v: 1, r: 12, g: '#ffcf4a', special: 'coin' },
  photo0: { v: 8, r: 19, g: '#ff5fa2', special: 'photo' }, photo1: { v: 8, r: 19, g: '#ff5fa2', special: 'photo' }, photo2: { v: 8, r: 19, g: '#ff5fa2', special: 'photo' },
};
export const ITEM_KINDS = Object.keys(D).filter(k => k !== 'note' && k !== 'coin');
export const HER_FOODS = ['pork', 'beef', 'chicken', 'rice', 'curry', 'apple', 'banana', 'cake'];

const sprites = {};
export function foodSprite(kind) {
  if (sprites[kind]) return sprites[kind];
  if (!D[kind]) return null;
  const c = makeCanvas(PX), x = c.getContext('2d'); x.translate(PX / 2, PX / 2);
  x.shadowColor = 'rgba(60,0,30,.35)'; x.shadowBlur = 4; x.shadowOffsetY = 2;
  if (D[kind]) D[kind](x);
  return (sprites[kind] = c);
}
export function orbSprite(col) {
  const k = 'orb' + col; if (sprites[k]) return sprites[k];
  const c = makeCanvas(32), x = c.getContext('2d');
  const g = x.createRadialGradient(12, 11, 1, 16, 16, 15); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, lighten(col, 0.35)); g.addColorStop(0.85, col); g.addColorStop(1, darken(col, 0.3));
  circle(x, 16, 16, 14.5, g); return (sprites[k] = c);
}
// Photo food: round photo in a pink ring with a little heart badge
export function loadPhotos(urls) {
  urls.forEach((u, i) => {
    const img = new Image(); img.src = u;
    img.onload = () => {
      const S = 128, c = makeCanvas(S), x = c.getContext('2d'), r = S / 2 - 6;
      x.save(); x.beginPath(); x.arc(S / 2, S / 2, r, 0, 7); x.clip(); x.drawImage(img, S / 2 - r, S / 2 - r, r * 2, r * 2); x.restore();
      x.beginPath(); x.arc(S / 2, S / 2, r, 0, 7); x.lineWidth = 9; const g = x.createLinearGradient(0, 0, S, S); g.addColorStop(0, '#ffd1e3'); g.addColorStop(1, '#ff2d6f'); x.strokeStyle = g; x.stroke();
      heartPath(x, S * 0.82, S * 0.8, 14); x.fillStyle = '#ff2d6f'; x.fill(); x.lineWidth = 3; x.strokeStyle = '#fff'; x.stroke();
      sprites['photo' + i] = c;
    };
  });
}
// tinted heart particles
export function heartSprite(col) {
  const k = 'h' + col; if (sprites[k]) return sprites[k];
  const c = makeCanvas(32), x = c.getContext('2d'); heartPath(x, 16, 16, 12); x.fillStyle = col; x.fill(); shine(x, 11, 10, 3.5, 2, 0.6);
  return (sprites[k] = c);
}
