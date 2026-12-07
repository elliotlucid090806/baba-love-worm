// Canvas2D renderer: arena, food, worms, faces, labels, particles, minimap
import { TAU, clamp } from '../config.js';
import { segSprite, shadowSprite, glowSprite, faceSprite, FACE_SCALE, drawCrown } from '../art/skins.js';
import { foodSprite, orbSprite, heartSprite } from '../art/food.js';
import { arenaTile, ARENA, TILE } from '../art/arenas.js';
import { makeCanvas } from '../art/util.js';
import { drawAcc, fxSprite } from '../art/cosmetics.js';
import { PU } from '../world/world.js';
const FACE_K = FACE_SCALE * 2 * (80 / 76);
const puCache = {};
function puSprite(type) {
  if (puCache[type]) return puCache[type];
  const c = makeCanvas(96), x = c.getContext('2d');
  const g = x.createRadialGradient(38, 34, 4, 48, 48, 44); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.5, 'rgba(255,170,215,.55)'); g.addColorStop(1, 'rgba(255,45,111,.85)');
  x.beginPath(); x.arc(48, 48, 42, 0, TAU); x.fillStyle = g; x.fill(); x.lineWidth = 4; x.strokeStyle = '#fff'; x.stroke();
  x.font = '44px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(PU[type].ico, 48, 51);
  x.beginPath(); x.ellipse(34, 28, 13, 7, -0.6, 0, TAU); x.fillStyle = 'rgba(255,255,255,.6)'; x.fill();
  return (puCache[type] = c);
}

export class Renderer {
  constructor(canvas, mini) {
    this.cv = canvas; this.c = canvas.getContext('2d', { alpha: false }); this.mini = mini; this.mc = mini.getContext('2d');
    this.q = 'high'; this.dpr = 1; this.arena = null; this.cam = { x: 0, y: 0, viewH: 700 };
    this.resize();
  }
  setQuality(q) { this.q = q; this.resize(); this.arena && this.setArena(this.arena, true); }
  resize() {
    const cap = { low: 1, med: 1.5, high: 2 }[this.q] || 1.5;
    this.dpr = Math.min(window.devicePixelRatio || 1, cap);
    this.W = innerWidth; this.H = innerHeight;
    this.cv.width = Math.round(this.W * this.dpr); this.cv.height = Math.round(this.H * this.dpr);
  }
  setArena(id, force) {
    if (this.arena === id && !force) return; this.arena = id;
    const q = this.q === 'low' ? 0.5 : this.q === 'med' ? 0.75 : 1;
    this.tileQ = q; this.pattern = this.c.createPattern(arenaTile(id, q), 'repeat'); this.A = ARENA[id];
  }
  // world -> CSS px
  toScreen(x, y) { const s = this.H / this.cam.viewH; return [(x - this.cam.x) * s + this.W / 2, (y - this.cam.y) * s + this.H / 2]; }

  draw(W, now) {
    const c = this.c, cam = this.cam, s = this.H / cam.viewH, k = s * this.dpr, hi = this.q !== 'low';
    let sx = 0, sy = 0; if (W.shake > 0) { const m = W.shake * 14; sx = (Math.random() - 0.5) * m; sy = (Math.random() - 0.5) * m; }
    const ox = this.W / 2 - cam.x * s + sx, oy = this.H / 2 - cam.y * s + sy;
    c.setTransform(k, 0, 0, k, ox * this.dpr, oy * this.dpr);
    const hw = this.W / 2 / s + 60, hh = this.H / 2 / s + 60, x0 = cam.x - hw, x1 = cam.x + hw, y0 = cam.y - hh, y1 = cam.y + hh;
    const inView = (x, y, m) => x > x0 - m && x < x1 + m && y > y0 - m && y < y1 + m;
    // background
    this.pattern.setTransform(new DOMMatrix([1 / this.tileQ, 0, 0, 1 / this.tileQ, 0, 0]));
    c.fillStyle = this.pattern; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    const R = W.R;
    c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.arc(0, 0, R, 0, TAU, true); c.fillStyle = this.A.dark ? 'rgba(10,0,20,.62)' : 'rgba(70,0,35,.45)'; c.fill();
    c.beginPath(); c.arc(0, 0, R, 0, TAU);
    c.lineWidth = 26; c.strokeStyle = this.A.border + '44'; c.stroke(); c.lineWidth = 9; c.strokeStyle = this.A.border; c.stroke();
    c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
    if (hi) { // soft pulsing neon rim around the world edge
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.32 + 0.14 * Math.sin(W.t * 2.2);
      c.lineWidth = 70; c.strokeStyle = this.A.border + '30'; c.stroke(); c.lineWidth = 30; c.strokeStyle = this.A.border + '55'; c.stroke();
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      this.drawBokeh(W.t, s); c.setTransform(k, 0, 0, k, ox * this.dpr, oy * this.dpr);
    }
    // food glow (additive) then sprites
    const t = W.t, F = W.food, vis = [];
    for (let i = 0; i < F.length; i++) { const f = F[i]; if (!f.gone && inView(f.x, f.y, 40)) vis.push(f); }
    if (hi) {
      c.globalCompositeOperation = 'lighter';
      for (const f of vis) { const a = f.life < 5 ? f.life / 5 : 1, rr = f.r * (f.kind ? 2.3 : 2.8) * (1 + 0.15 * Math.sin(f.ph * 3)); c.globalAlpha = a * (f.kind ? 0.4 : 0.55); c.drawImage(glowSprite(f.col, 64), f.x - rr, f.y - rr, rr * 2, rr * 2); }
      c.globalCompositeOperation = 'source-over';
    }
    for (const f of vis) {
      const a = f.life < 5 ? Math.max(0, f.life / 5) * (0.6 + 0.4 * Math.sin(f.life * 12)) : 1; c.globalAlpha = a;
      const grow = Math.min(1, (t - f.born) * 3 + 0.2);
      if (f.kind) {
        const img = foodSprite(f.kind); if (!img) continue;
        const rr = f.r * 1.15 * grow * (1 + 0.06 * Math.sin(f.ph * 2.5)); c.save(); c.translate(f.x, f.y); c.rotate(Math.sin(f.ph * 1.7) * 0.15); c.drawImage(img, -rr, -rr, rr * 2, rr * 2); c.restore();
      } else { const rr = f.r * grow * (1 + 0.1 * Math.sin(f.ph * 4)); c.drawImage(orbSprite(f.col), f.x - rr, f.y - rr, rr * 2, rr * 2); }
    }
    c.globalAlpha = 1;
    // treasures + power-up orbs
    for (const o of W.treasures) if (inView(o.x, o.y, 80)) {
      const p = 1 + 0.12 * Math.sin(t * 4 + o.ph), rr = 34 * p;
      c.globalCompositeOperation = 'lighter'; c.drawImage(glowSprite('#ffcf4a', 64), o.x - rr * 2.2, o.y - rr * 2.2, rr * 4.4, rr * 4.4); c.globalCompositeOperation = 'source-over';
      c.drawImage(heartSprite('#ffcf4a'), o.x - rr, o.y - rr, rr * 2, rr * 2);
    }
    for (const o of W.orbs) if (inView(o.x, o.y, 60)) {
      const rr = 26 * (1 + 0.1 * Math.sin(t * 3 + o.ph)), yy = o.y + Math.sin(t * 2 + o.ph) * 5;
      if (hi) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.5; c.drawImage(glowSprite('#ff8ad8', 64), o.x - rr * 2, yy - rr * 2, rr * 4, rr * 4); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
      c.drawImage(puSprite(o.type), o.x - rr, yy - rr, rr * 2, rr * 2);
    }
    // worms: smaller first, player on top
    const ws = W.worms.filter(w => w.alive && inView(w.x, w.y, w.r * 3 + w.nseg * w.spacing)).sort((a, b) => (a.isPlayer - b.isPlayer) || (a.w - b.w));
    for (const w of ws) this.drawWorm(w, t, inView, hi);
    // labels + crown
    const top = W.demo ? null : W.ranking()[0];
    c.textAlign = 'center'; c.textBaseline = 'bottom';
    for (const w of ws) {
      if (!inView(w.x, w.y, 40)) continue;
      const fs = clamp(13 / s, 11, 40); c.font = `800 ${fs}px system-ui,sans-serif`;
      const ly = w.y - w.r * 1.5 - 4 / s;
      if (w === top) drawCrown(c, w.x, ly - (w.name ? fs + 6 / s : 0) - 10 / s, Math.max(14 / s, w.r * 0.8));
      if (!w.name) continue;
      c.lineWidth = 3.5 / s; c.strokeStyle = 'rgba(60,0,30,.75)'; c.strokeText(w.name, w.x, ly);
      c.fillStyle = w.isPlayer ? '#ffe36e' : w.kind === 'betu' ? '#bfe6ff' : '#fff'; c.fillText(w.name, w.x, ly);
    }
    // particles
    for (const p of W.fx) {
      if (!inView(p.x, p.y, 60)) continue; const a = clamp(p.life / p.max * 1.6, 0, 1); c.globalAlpha = a;
      if (p.t === 'heart') { const z = p.size * (0.6 + 0.4 * a); c.drawImage(heartSprite(p.col), p.x - z, p.y - z, z * 2, z * 2); }
      else if (p.t === 'spark') { c.globalCompositeOperation = 'lighter'; const z = p.size * a; c.drawImage(glowSprite(p.col, 64), p.x - z, p.y - z, z * 2, z * 2); c.globalCompositeOperation = 'source-over'; }
      else if (p.t !== 'text') { const z = p.size * (0.7 + 0.3 * a); c.save(); c.translate(p.x, p.y); c.rotate(p.rot || 0); c.drawImage(fxSprite(p.t, p.col), -z, -z, z * 2, z * 2); c.restore(); }
      else { const fs = p.size / s * 0.9; c.font = `900 ${fs}px system-ui,sans-serif`; c.lineWidth = 4 / s; c.strokeStyle = 'rgba(80,0,40,.8)'; c.strokeText(p.text, p.x, p.y); c.fillStyle = p.col; c.fillText(p.text, p.x, p.y); }
    }
    c.globalAlpha = 1;
    // vignette
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    if (!this.vig || this.vig.w !== this.W || this.vig.h !== this.H) {
      const g = c.createRadialGradient(this.W / 2, this.H / 2, Math.min(this.W, this.H) * 0.45, this.W / 2, this.H / 2, Math.max(this.W, this.H) * 0.75);
      g.addColorStop(0, 'rgba(60,0,30,0)'); g.addColorStop(1, 'rgba(60,0,30,.35)'); this.vig = { g, w: this.W, h: this.H };
    }
    c.fillStyle = this.vig.g; c.fillRect(0, 0, this.W, this.H);
    if (this.mv) this.drawAmbient(now);
  }
  // dreamy parallax bokeh: big soft light orbs drifting slower than the ground (screen space)
  drawBokeh(t, s) {
    const c = this.c, W = this.W, H = this.H, A = this.bok || (this.bok = Array.from({ length: 16 }, (_, i) => ({
      x: Math.random(), y: Math.random(), z: 0.25 + Math.random() * 0.5, r: 40 + Math.random() * 110, ph: Math.random() * 6, sp: 0.4 + Math.random() * 0.8,
      col: ['#ffffff', '#ffd1e3', '#ffcf4a', '#ff8ad8'][i % 4] })));
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.globalCompositeOperation = 'lighter';
    const bw = W + 300, bh = H + 300, col = this.A.dark ? 1 : 0.7;
    for (const b of A) {
      const px = (((b.x * bw - this.cam.x * s * b.z + Math.sin(t * 0.1 * b.sp + b.ph) * 40) % bw) + bw) % bw - 150;
      const py = (((b.y * bh - this.cam.y * s * b.z - t * 6 * b.sp) % bh) + bh) % bh - 150;
      c.globalAlpha = (0.1 + 0.07 * Math.sin(t * b.sp + b.ph)) * col;
      c.drawImage(glowSprite(b.col, 128), px - b.r, py - b.r, b.r * 2, b.r * 2);
    }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  }
  // monthversary: soft petals + hearts drifting down over the screen
  drawAmbient(now) {
    const c = this.c, W = this.W, H = this.H, dt = Math.min(0.1, (now - (this.ambT || now)) / 1000); this.ambT = now;
    const n = this.q === 'low' ? 8 : 18, A = this.amb || (this.amb = []);
    while (A.length < n) A.push({ x: Math.random() * W, y: Math.random() * H - H, vx: -10 + Math.random() * 20, vy: 30 + Math.random() * 40, rot: Math.random() * 6, vr: Math.random() * 2 - 1, ph: Math.random() * 6,
      t: Math.random() < 0.65 ? 'petal' : 'heart', col: ['#ff4f8b', '#ff8ab8', '#ffc2d6', '#ffcf4a'][(Math.random() * 4) | 0], z: 7 + Math.random() * 7 });
    A.length = n; c.globalAlpha = 0.55;
    for (const p of A) {
      p.ph += dt; p.x += (p.vx + Math.sin(p.ph * 1.3) * 18) * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.y > H + 20) { p.y = -20; p.x = Math.random() * W; }
      c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.drawImage(fxSprite(p.t, p.col), -p.z, -p.z, p.z * 2, p.z * 2); c.restore();
    }
    c.globalAlpha = 1;
  }
  drawWorm(w, t, inView, hi) {
    const c = this.c, S = w.segs, n = w.nseg, r = w.r, cols = w.colors, L = cols.length;
    let alpha = 1; if (w.spawnT > 0) alpha = 0.55 + 0.45 * Math.sin(t * 18); if (w.pu.ghost > 0) alpha = 0.45;
    c.globalAlpha = alpha;
    if (hi) { // soft contact shadow under the body for depth
      const sh = shadowSprite(), sr = r * 1.45, ox = r * 0.22, oy = r * 0.42; c.globalAlpha = alpha * 0.55;
      for (let i = n - 1; i >= 0; i -= 2) { const x = S[i * 2] + ox, y = S[i * 2 + 1] + oy; if (inView(x, y, sr)) c.drawImage(sh, x - sr, y - sr, sr * 2, sr * 2); }
      c.globalAlpha = alpha;
    }
    if (w.boosting && hi) {
      c.globalCompositeOperation = 'lighter'; const g = glowSprite(w.glow, 64), rr = r * 2 * (1 + 0.08 * Math.sin(t * 20)); c.globalAlpha = alpha * 0.7;
      for (let i = n - 1; i >= 0; i -= 2) { const x = S[i * 2], y = S[i * 2 + 1]; if (inView(x, y, rr)) c.drawImage(g, x - rr, y - rr, rr * 2, rr * 2); }
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = alpha;
    } else if (hi && (w.isPlayer || w.kind === 'betu')) {
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = alpha * 0.25; const g = glowSprite(w.glow, 64), rr = r * 1.7;
      for (let i = n - 1; i >= 0; i -= 3) { const x = S[i * 2], y = S[i * 2 + 1]; if (inView(x, y, rr)) c.drawImage(g, x - rr, y - rr, rr * 2, rr * 2); }
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = alpha;
    }
    for (let i = n - 1; i >= 1; i--) {
      const x = S[i * 2], y = S[i * 2 + 1], tail = n - 1 - i, rr = r * (tail < 4 ? 0.62 + tail * 0.095 : 1);
      if (!inView(x, y, rr)) continue;
      c.drawImage(segSprite(cols[i % L]), x - rr, y - rr, rr * 2, rr * 2);
    }
    // head
    const fs = r * FACE_K;
    const cs = w.cos, acc = cs && cs.acc !== 'none' ? cs.acc : null, hr = r * FACE_SCALE;
    c.save(); c.translate(w.x, w.y); c.rotate(w.a + Math.PI / 2);
    if (acc) drawAcc(c, acc, hr, true);
    c.drawImage(faceSprite(w.skin, cs ? cs.eyes : 'cute'), -fs / 2, -fs / 2, fs, fs);
    if (acc) drawAcc(c, acc, hr, false);
    c.restore();
    if (w.pu.shield > 0) { c.beginPath(); c.arc(w.x, w.y, r * 1.9, 0, TAU); c.lineWidth = 3; c.strokeStyle = `rgba(255,227,110,${0.5 + 0.3 * Math.sin(t * 8)})`; c.stroke(); c.fillStyle = 'rgba(255,227,110,.12)'; c.fill(); }
    if (w.pu.magnet > 0) { c.beginPath(); c.arc(w.x, w.y, r * 2 + 20 + (t * 60 % 40), 0, TAU); c.lineWidth = 2; c.strokeStyle = 'rgba(127,216,255,.45)'; c.stroke(); }
    c.globalAlpha = 1;
  }

  drawMinimap(W) {
    const m = this.mc, Z = this.mini.width, h = Z / 2, sc = (h - 4) / W.R;
    m.clearRect(0, 0, Z, Z);
    m.beginPath(); m.arc(h, h, h - 2, 0, TAU); m.fillStyle = 'rgba(80,0,40,.35)'; m.fill(); m.lineWidth = 2; m.strokeStyle = 'rgba(255,255,255,.7)'; m.stroke();
    for (const w of W.worms) {
      if (!w.alive || w.isPlayer || w.kind === 'betu') continue;
      const z = 1.2 + Math.min(3, w.r / 12); m.fillStyle = 'rgba(255,255,255,.55)'; m.fillRect(h + w.x * sc - z / 2, h + w.y * sc - z / 2, z, z);
    }
    m.font = '13px sans-serif'; m.textAlign = 'center'; m.textBaseline = 'middle';
    for (const o of W.treasures) m.fillText('💛', h + o.x * sc, h + o.y * sc);
    const B = W.betu; if (B && B.alive) { m.beginPath(); m.arc(h + B.x * sc, h + B.y * sc, 4, 0, TAU); m.fillStyle = '#5ac8fa'; m.fill(); }
    const P = W.player; if (P && P.alive) {
      const vw = this.W / (this.H / this.cam.viewH) * sc, vh = this.cam.viewH * sc;
      m.strokeStyle = 'rgba(255,255,255,.5)'; m.lineWidth = 1; m.strokeRect(h + this.cam.x * sc - vw / 2, h + this.cam.y * sc - vh / 2, vw, vh);
      m.beginPath(); m.arc(h + P.x * sc, h + P.y * sc, 5, 0, TAU); m.fillStyle = '#ff2d6f'; m.fill(); m.lineWidth = 2; m.strokeStyle = '#fff'; m.stroke();
    }
  }
}
