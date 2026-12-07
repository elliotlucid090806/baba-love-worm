// Arena backgrounds: seamless 512-unit tiles drawn procedurally
import { makeCanvas, heartPath, circle, ellipse, rng, rgba, lighten } from './util.js';
export const TILE = 512;

// draw fn at (x,y) and its wrapped copies so tiles stay seamless
function wrap(S, x, y, r, fn) {
  for (const ox of [0, -S, S]) for (const oy of [0, -S, S]) {
    if (x + ox + r < 0 || x + ox - r > S || y + oy + r < 0 || y + oy - r > S) continue;
    fn(x + ox, y + oy);
  }
}
function flower(x, cx, cy, r, petal, center, n = 5, notch = false) {
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2;
    x.save(); x.translate(cx, cy); x.rotate(a);
    x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-r * 0.6, -r * 0.4, -r * 0.5, -r * 1.05, notch ? -r * 0.15 : 0, -r);
    if (notch) x.lineTo(0, -r * 0.85), x.lineTo(r * 0.15, -r);
    x.bezierCurveTo(r * 0.5, -r * 1.05, r * 0.6, -r * 0.4, 0, 0); x.fillStyle = petal; x.fill(); x.restore();
  }
  circle(x, cx, cy, r * 0.28, center);
}
function stars(x, S, R, n, maxR, cols = ['#ffffff']) {
  for (let i = 0; i < n; i++) {
    const sx = R() * S, sy = R() * S, r = 0.6 + R() * maxR, a = 0.35 + R() * 0.65;
    x.globalAlpha = a; circle(x, sx, sy, r, cols[i % cols.length]); x.globalAlpha = 1;
  }
}
function sparkle(x, cx, cy, s, col) {
  x.beginPath(); x.moveTo(cx, cy - s); x.quadraticCurveTo(cx, cy, cx + s, cy); x.quadraticCurveTo(cx, cy, cx, cy + s); x.quadraticCurveTo(cx, cy, cx - s, cy); x.quadraticCurveTo(cx, cy, cx, cy - s);
  x.fillStyle = col; x.fill();
}
function softBlob(x, S, cx, cy, r, col, a) {
  wrap(S, cx, cy, r, (X, Y) => { const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); x.fillStyle = g; x.fillRect(X - r, Y - r, r * 2, r * 2); });
}

export const ARENAS = [
  { id: 'hearts', name: 'Heart Tiles', border: '#ff2d6f', dark: false, tile(x, S, R) {
      const n = 8, c = S / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        x.fillStyle = (i + j) % 2 ? '#ff97bb' : '#ff85ae'; x.fillRect(i * c, j * c, c, c);
        x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(i * c + 3, j * c + 3, c - 6, c - 6);
        heartPath(x, i * c + c / 2, j * c + c / 2, c * 0.2); x.fillStyle = (i + j) % 2 ? 'rgba(255,255,255,.28)' : 'rgba(214,20,90,.18)'; x.fill();
      }
    } },
  { id: 'starry', name: 'Starry Night', border: '#ff8ad8', dark: true, tile(x, S, R) {
      const g = x.createLinearGradient(0, 0, S, S); g.addColorStop(0, '#1d0b35'); g.addColorStop(0.5, '#2a0d3f'); g.addColorStop(1, '#1d0b35'); x.fillStyle = g; x.fillRect(0, 0, S, S);
      softBlob(x, S, S * 0.3, S * 0.6, 200, '#7b2c8f', 0.25); softBlob(x, S, S * 0.8, S * 0.2, 160, '#ff2d6f', 0.12);
      stars(x, S, R, 140, 1.6, ['#ffffff', '#ffe9f2', '#cfe6ff']);
      for (let i = 0; i < 6; i++) { const cx = R() * S, cy = R() * S; wrap(S, cx, cy, 12, (X, Y) => sparkle(x, X, Y, 6 + R() * 6, '#fff6fb')); }
      for (let i = 0; i < 2; i++) { const cx = 60 + R() * (S - 120), cy = 60 + R() * (S - 120); x.globalAlpha = 0.5; heartPath(x, cx, cy, 16); x.strokeStyle = '#ffb3cf'; x.lineWidth = 1; x.setLineDash([2, 5]); x.stroke(); x.setLineDash([]); x.globalAlpha = 1; }
    } },
  { id: 'garden', name: 'Flower Garden', border: '#ff2d6f', dark: false, tile(x, S, R) {
      x.fillStyle = '#76c76f'; x.fillRect(0, 0, S, S);
      for (let i = 0; i < 40; i++) softBlob(x, S, R() * S, R() * S, 30 + R() * 50, i % 2 ? '#a5e39b' : '#4fa64e', 0.35);
      x.strokeStyle = 'rgba(40,110,50,.35)'; x.lineWidth = 2; x.lineCap = 'round';
      for (let i = 0; i < 160; i++) { const gx = R() * S, gy = R() * S; x.beginPath(); x.moveTo(gx, gy); x.lineTo(gx + (R() - 0.5) * 6, gy - 6 - R() * 6); x.stroke(); }
      const pcs = ['#ffffff', '#ffd1e3', '#ff8ab8', '#ffe36e', '#c8a2ff'];
      for (let i = 0; i < 28; i++) { const cx = R() * S, cy = R() * S, r = 6 + R() * 8, p = pcs[i % 5]; wrap(S, cx, cy, r, (X, Y) => flower(x, X, Y, r, p, '#ffcf4a')); }
    } },
  { id: 'sunset', name: 'Clouds & Sunset', border: '#ff5e62', dark: false, tile(x, S, R) {
      const g = x.createLinearGradient(0, 0, 0, S); g.addColorStop(0, '#ff9a8b'); g.addColorStop(0.5, '#ffb38f'); g.addColorStop(1, '#ff9a8b'); x.fillStyle = g; x.fillRect(0, 0, S, S);
      softBlob(x, S, S * 0.5, S * 0.5, 240, '#ffd36e', 0.25);
      for (let i = 0; i < 9; i++) {
        const cx = R() * S, cy = R() * S, s = 20 + R() * 26, col = i % 3 ? '#fff4f0' : '#ffd1e3';
        wrap(S, cx, cy, s * 3, (X, Y) => { x.globalAlpha = 0.75; for (const [a, b, r] of [[0, 0, 1], [-1.1, 0.25, 0.75], [1.1, 0.25, 0.8], [-0.5, -0.4, 0.8], [0.6, -0.35, 0.7]]) circle(x, X + a * s, Y + b * s, r * s, col); x.globalAlpha = 1; });
      }
      x.strokeStyle = 'rgba(122,15,69,.35)'; x.lineWidth = 2; for (let i = 0; i < 5; i++) { const bx = R() * S, by = R() * S; x.beginPath(); x.moveTo(bx - 7, by); x.quadraticCurveTo(bx - 3, by - 5, bx, by); x.quadraticCurveTo(bx + 3, by - 5, bx + 7, by); x.stroke(); }
    } },
  { id: 'blossom', name: 'Cherry Blossom', border: '#d4145a', dark: false, tile(x, S, R) {
      x.fillStyle = '#f4b6cc'; x.fillRect(0, 0, S, S);
      for (let i = 0; i < 18; i++) softBlob(x, S, R() * S, R() * S, 50 + R() * 60, i % 2 ? '#ffe1ec' : '#e893b2', 0.35);
      x.strokeStyle = 'rgba(110,50,50,.45)'; x.lineWidth = 6; x.lineCap = 'round';
      for (let b = 0; b < 2; b++) { const y0 = R() * S; x.beginPath(); x.moveTo(-10, y0); for (let k = 1; k <= 4; k++) x.lineTo(k * S / 4, y0 + (k % 2 ? 30 : -10)); x.stroke(); }
      for (let i = 0; i < 34; i++) { const cx = R() * S, cy = R() * S, r = 7 + R() * 7; wrap(S, cx, cy, r, (X, Y) => flower(x, X, Y, r, i % 3 ? '#fff0f5' : '#ffc4d8', '#ff5fa2', 5, true)); }
    } },
  { id: 'lantern', name: 'Lantern Festival', border: '#ffb02e', dark: true, tile(x, S, R) {
      x.fillStyle = '#2a0a26'; x.fillRect(0, 0, S, S);
      softBlob(x, S, S * 0.2, S * 0.3, 220, '#8f1d4a', 0.35); stars(x, S, R, 60, 1.2, ['#ffe9c7']);
      for (let i = 0; i < 9; i++) {
        const cx = R() * S, cy = R() * S, s = 11 + R() * 9, col = ['#ff7a3d', '#ff3d5e', '#ffb02e'][i % 3];
        softBlob(x, S, cx, cy, s * 4, col, 0.35);
        wrap(S, cx, cy, s * 2, (X, Y) => {
          x.fillStyle = '#5a1a10'; x.fillRect(X - s * 0.5, Y - s * 1.3, s, s * 0.25); x.fillRect(X - s * 0.5, Y + s * 1.05, s, s * 0.25);
          ellipse(x, X, Y, s, s * 1.15, 0, col); ellipse(x, X, Y, s * 0.55, s * 1.1, 0, lighten(col, 0.35)); ellipse(x, X - s * 0.3, Y - s * 0.3, s * 0.15, s * 0.35, 0, 'rgba(255,255,255,.45)');
        });
      }
    } },
  { id: 'lake', name: 'Rose-Petal Lake', border: '#e0114f', dark: false, tile(x, S, R) {
      x.fillStyle = '#4fa9c4'; x.fillRect(0, 0, S, S);
      for (let i = 0; i < 16; i++) softBlob(x, S, R() * S, R() * S, 60 + R() * 70, i % 2 ? '#7fd0e3' : '#3a8fb0', 0.4);
      x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 2;
      for (let i = 0; i < 12; i++) { const cx = R() * S, cy = R() * S; wrap(S, cx, cy, 40, (X, Y) => { for (let k = 1; k <= 3; k++) { x.beginPath(); x.ellipse(X, Y, k * 11, k * 5, 0, 0, 7); x.stroke(); } }); }
      for (let i = 0; i < 30; i++) {
        const cx = R() * S, cy = R() * S, r = 6 + R() * 6, a = R() * 6, col = ['#e0114f', '#ff5fa2', '#ff8ab8'][i % 3];
        wrap(S, cx, cy, r, (X, Y) => { x.save(); x.translate(X, Y); x.rotate(a); x.beginPath(); x.moveTo(0, -r); x.bezierCurveTo(r, -r * 0.3, r * 0.6, r, 0, r); x.bezierCurveTo(-r * 0.6, r, -r, -r * 0.3, 0, -r); x.fillStyle = col; x.fill(); x.restore(); });
      }
    } },
  { id: 'bedroom', name: 'Fairy-Light Bedroom', border: '#ffcf4a', dark: true, tile(x, S, R) {
      x.fillStyle = '#4a2a35'; x.fillRect(0, 0, S, S);
      for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? 'rgba(255,200,170,.06)' : 'rgba(0,0,0,.08)'; x.fillRect(0, i * S / 8, S, S / 8); x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(0, i * S / 8, S, 2); x.fillRect(((i * 197) % S), i * S / 8, 2, S / 8); }
      for (let w = 0; w < 3; w++) {
        const y0 = (w + 0.5) * S / 3, amp = 26, cols = ['#ffe36e', '#ff8ab8', '#7fd8ff', '#ffb38a'];
        x.strokeStyle = 'rgba(30,20,20,.6)'; x.lineWidth = 1.5; x.beginPath();
        for (let t = 0; t <= S; t += 8) x.lineTo(t, y0 + Math.sin(t / S * Math.PI * 4) * amp); x.stroke();
        for (let k = 0; k < 16; k++) { const t = (k + 0.5) * S / 16, ly = y0 + Math.sin(t / S * Math.PI * 4) * amp + 6, c = cols[k % 4]; softBlob(x, S, t, ly, 22, c, 0.5); circle(x, t, ly, 4, lighten(c, 0.4)); }
      }
    } },
  { id: 'candy', name: 'Candy & Chocolate', border: '#ff5fa2', dark: false, tile(x, S, R) {
      const n = 4, c = S / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        x.fillStyle = '#6b3b2a'; x.fillRect(i * c, j * c, c, c);
        const g = x.createLinearGradient(i * c, j * c, i * c + c, j * c + c); g.addColorStop(0, '#a36a48'); g.addColorStop(1, '#7b4a32');
        x.fillStyle = g; x.beginPath(); x.roundRect(i * c + 8, j * c + 8, c - 16, c - 16, 14); x.fill();
        x.fillStyle = 'rgba(255,255,255,.12)'; x.beginPath(); x.roundRect(i * c + 14, j * c + 12, c - 28, 10, 5); x.fill();
      }
      const cs = ['#ff8ab8', '#ffe36e', '#7fd8ff', '#7de3c3', '#ffffff', '#c8a2ff'];
      for (let i = 0; i < 110; i++) { x.save(); x.translate(R() * S, R() * S); x.rotate(R() * 6); x.fillStyle = cs[i % 6]; x.beginPath(); x.roundRect(-5, -1.6, 10, 3.2, 1.6); x.fill(); x.restore(); }
    } },
  { id: 'galaxy', name: 'Cotton-Candy Galaxy', border: '#ff8ad8', dark: true, tile(x, S, R) {
      x.fillStyle = '#1b0f3a'; x.fillRect(0, 0, S, S);
      const cs = ['#ff6ec7', '#7b3fe4', '#3fb6ff', '#ff9ac2'];
      for (let i = 0; i < 14; i++) softBlob(x, S, R() * S, R() * S, 90 + R() * 120, cs[i % 4], 0.22);
      stars(x, S, R, 160, 1.5, ['#ffffff', '#ffd1f0', '#c7e8ff']);
      for (let i = 0; i < 8; i++) { const cx = R() * S, cy = R() * S; wrap(S, cx, cy, 10, (X, Y) => sparkle(x, X, Y, 5 + R() * 5, '#ffffff')); }
    } },
  { id: 'paper', name: 'Love-Letter Paper', border: '#e0114f', dark: false, tile(x, S, R) {
      x.fillStyle = '#fff1e6'; x.fillRect(0, 0, S, S);
      x.strokeStyle = 'rgba(120,160,230,.35)'; x.lineWidth = 1.5; for (let y = 16; y < S; y += 32) { x.beginPath(); x.moveTo(0, y); x.lineTo(S, y); x.stroke(); }
      x.strokeStyle = 'rgba(230,60,100,.35)'; x.beginPath(); x.moveTo(64, 0); x.lineTo(64, S); x.stroke();
      x.font = 'bold 22px cursive'; x.textAlign = 'center';
      const words = ['xoxo', 'love u', 'B+B', '♡', 'mwah', 'my baby'];
      for (let i = 0; i < 7; i++) { const cx = 90 + R() * (S - 140), cy = 40 + R() * (S - 80); x.save(); x.translate(cx, cy); x.rotate((R() - 0.5) * 0.5); x.fillStyle = i % 2 ? 'rgba(224,17,79,.45)' : 'rgba(180,60,140,.4)'; x.fillText(words[i % words.length], 0, 0); x.restore(); }
      for (let i = 0; i < 8; i++) { const cx = R() * S, cy = R() * S; wrap(S, cx, cy, 14, (X, Y) => { heartPath(x, X, Y, 9); x.strokeStyle = 'rgba(224,17,79,.5)'; x.lineWidth = 2; x.stroke(); }); }
    } },
  { id: 'sea', name: 'Under the Sea', border: '#ff8ad8', dark: true, tile(x, S, R) {
      x.fillStyle = '#1f6fa5'; x.fillRect(0, 0, S, S);
      for (let i = 0; i < 18; i++) softBlob(x, S, R() * S, R() * S, 50 + R() * 80, i % 2 ? '#5ac8fa' : '#1a5a8a', 0.3);
      x.strokeStyle = 'rgba(200,240,255,.18)'; x.lineWidth = 3;
      for (let i = 0; i < 14; i++) { const cx = R() * S, cy = R() * S; wrap(S, cx, cy, 30, (X, Y) => { x.beginPath(); x.moveTo(X - 25, Y); x.bezierCurveTo(X - 10, Y - 12, X + 5, Y + 12, X + 25, Y - 2); x.stroke(); }); }
      for (let i = 0; i < 26; i++) { const cx = R() * S, cy = R() * S, r = 2 + R() * 6; wrap(S, cx, cy, r, (X, Y) => { circle(x, X, Y, r, 'rgba(220,245,255,.12)', 'rgba(220,245,255,.5)', 1.2); circle(x, X - r * 0.35, Y - r * 0.35, r * 0.25, 'rgba(255,255,255,.7)'); }); }
      for (let i = 0; i < 5; i++) { const cx = R() * S, cy = R() * S; wrap(S, cx, cy, 14, (X, Y) => { x.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 - Math.PI / 2, r = k % 2 ? 5 : 12; x.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r); } x.closePath(); x.fillStyle = i % 2 ? '#ff8ab8' : '#ffb38a'; x.fill(); }); }
    } },
];
export const ARENA = Object.fromEntries(ARENAS.map(a => [a.id, a]));

const cache = new Map();
export function arenaTile(id, q = 1) {
  const key = id + q; if (cache.has(key)) return cache.get(key);
  const a = ARENA[id] || ARENAS[0], c = makeCanvas(TILE * q), x = c.getContext('2d');
  x.scale(q, q); a.tile(x, TILE, rng(id.length * 7919 + id.charCodeAt(0) * 31));
  cache.set(key, c); return c;
}
