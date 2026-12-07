// The arena simulation: worms, food, power-up orbs, treasures, collisions, modes, particles
import { CFG, rnd, rint, pick, clamp, TAU, BOT_NAMES, LOVE_NOTES } from '../config.js';
import { Grid } from '../core/grid.js';
import { Worm } from './worm.js';
import { botThink, betuThink, DIFF } from '../ai/bot.js';
import { FOOD, ITEM_KINDS, HER_FOODS, ORB_COLORS } from '../art/food.js';
import { BOT_SKINS, SKIN } from '../art/skins.js';
import { cosItem, trailParticle } from '../art/cosmetics.js';

export const PU = {
  magnet: { ico: '🧲', name: 'Magnet', dur: 20, inv: true }, speed: { ico: '⚡', name: 'Speed', dur: 15, inv: true },
  zoom: { ico: '🔍', name: 'Zoom', dur: 30, inv: true }, shield: { ico: '🛡️', name: 'Hug Shield', dur: 10 },
  double: { ico: '💘', name: "Cupid's Double", dur: 20 }, rain: { ico: '🌧️', name: 'Heart Rain', dur: 0 },
  ghost: { ico: '👻', name: 'Ghost Kiss', dur: 8 },
};
const PU_TYPES = Object.keys(PU);

export class World {
  constructor({ mode = 'endless', diff = 'normal', skin = 'baba', cos = null, demo = false, onEvent = () => {} }) {
    this.cos = cos; this.mode = mode; this.diff = diff; this.demo = demo; this.emit = onEvent;
    this.R = CFG.WORLD_R; this.chill = mode === 'chill'; this.t = 0; this.shake = 0;
    this.worms = []; this.food = []; this.orbs = []; this.treasures = []; this.fx = [];
    this.fgrid = new Grid(this.R, 128, 6000); this.sgrid = new Grid(this.R, 96, 8000);
    this.stats = { eaten: 0, kills: 0, notes: 0, photos: 0, coins: 0, treasure: 0, maxW: CFG.START_W, items: 0, her: 0, hugs: 0, power: 0, kinds: new Set() };
    this.timeLeft = mode === 'timed' ? CFG.TIMED_SECS : 0; this.over = false; this.hugCd = 0;
    this.respawnQ = []; this.gw = []; this.betuT = 0; this.usedNames = new Set();
    if (demo) { for (let i = 0; i < 420; i++) { const p = this.randPt(1500); this.spawnFood(p.x, p.y, Math.random() < 0.7 ? null : pick(ITEM_KINDS)); } return; }
    this.player = this.addWorm({ name: 'Baba', skin, cos, kind: 'player', w: CFG.START_W, ...this.safeSpot(0, this.R * 0.5) });
    const n = CFG.BOTS[diff] || CFG.BOTS.normal;
    for (let i = 0; i < n; i++) this.spawnBot(true);
    this.betu = this.addWorm({ name: 'Betu', skin: 'betu', kind: 'betu', w: 60, ...this.near(this.player, 250, 400) });
    for (let i = 0; i < CFG.FOOD_TARGET; i++) this.spawnFood();
    for (let i = 0; i < CFG.ORBS; i++) this.spawnOrb();
    if (mode === 'treasure') for (let i = 0; i < CFG.TREASURES; i++) { const p = this.randPt(this.R * 0.92); this.treasures.push({ x: p.x, y: p.y, ph: rnd(TAU) }); }
  }
  addWorm(o) { const w = new Worm({ ...o, a: o.a ?? rnd(TAU) }); this.worms.push(w); return w; }
  randPt(maxR, minR = 0) { const a = rnd(TAU), d = Math.sqrt(rnd(minR * minR / (maxR * maxR), 1)) * maxR; return { x: Math.cos(a) * d, y: Math.sin(a) * d }; }
  near(o, a, b) { for (let i = 0; i < 20; i++) { const ang = rnd(TAU), d = rnd(a, b), x = o.x + Math.cos(ang) * d, y = o.y + Math.sin(ang) * d; if (x * x + y * y < (this.R * 0.9) ** 2) return { x, y }; } return this.randPt(this.R * 0.8); }
  safeSpot(minR = 0, maxR = this.R * 0.85, around = null) {
    let best = null, bd = -1;
    for (let i = 0; i < 30; i++) {
      const p = around ? this.near(around, minR, maxR) : this.randPt(maxR, minR);
      let d = 1e9; for (const w of this.worms) if (w.alive) for (let s = 0; s < w.nseg; s += 3) { const dx = w.segs[s * 2] - p.x, dy = w.segs[s * 2 + 1] - p.y; d = Math.min(d, dx * dx + dy * dy); }
      if (d > 350 * 350) return p; if (d > bd) { bd = d; best = p; }
    }
    return best;
  }
  spawnBot(initial) {
    let name; for (let i = 0; i < 30; i++) { name = pick(BOT_NAMES); if (!this.usedNames.has(name)) break; } this.usedNames.add(name);
    const k = (DIFF[this.diff] || DIFF.normal).size, w = initial ? 20 + Math.pow(Math.random(), 2.6) * 3000 * k : 20 + Math.pow(Math.random(), 4) * 700 * k;
    const p = this.player && this.player.alive && Math.random() < 0.6 ? this.safeSpot(900, 2000, this.player) : this.safeSpot(initial ? 600 : 0);
    const b = this.addWorm({ name, skin: pick(BOT_SKINS), kind: 'bot', w, ...p });
    if (this.player && Math.hypot(b.x - this.player.x, b.y - this.player.y) < 500) { const p2 = this.safeSpot(700, 1600, this.player); b.x = p2.x; b.y = p2.y; }
    return b;
  }
  // ---- food
  spawnFood(x, y, kind) {
    if (x === undefined) {
      const p = this.player && this.player.alive && Math.random() < 0.35 ? this.near(this.player, 300, 1400) : this.randPt(this.R * 0.97); x = p.x; y = p.y;
      const r = Math.random();
      kind = r < 0.68 ? null : r < 0.80 ? pick(HER_FOODS) : r < 0.955 ? pick(ITEM_KINDS) : r < 0.97 ? 'note' : r < 0.985 ? 'coin' : 'photo' + rint(0, 2);
    }
    const F = kind ? FOOD[kind] : null, v = F ? F.v : rint(1, 2);
    const f = { x, y, kind, v, r: F ? F.r : 5 + v * 1.6, col: F ? F.g : pick(ORB_COLORS), ph: rnd(TAU), life: Infinity, max: Infinity, death: false, gone: false, born: this.t };
    if (this.food.length < CFG.FOOD_MAX) this.food.push(f); return f;
  }
  dropFood(x, y, v, col, life = 60) {
    const f = this.spawnFood(x + rnd(-6, 6), y + rnd(-6, 6), null); f.v = v; f.r = Math.min(20, 5 + Math.sqrt(v) * 3.2); f.col = col || f.col; f.life = f.max = life; f.death = true; return f;
  }
  burst(w) {
    let total = w.w * 0.5; const n = Math.min(w.nseg * 1.3, 260) | 0, each = total / n;
    for (let i = 0; i < n; i++) {
      const s = Math.min(w.nseg - 1, (i / 1.3) | 0), x = w.segs[s * 2] + rnd(-w.r, w.r) * 0.8, y = w.segs[s * 2 + 1] + rnd(-w.r, w.r) * 0.8;
      if (x * x + y * y < this.R * this.R) this.dropFood(x, y, each * rnd(0.6, 1.4), w.colors[s % w.colors.length] === '#ffffff' ? w.glow : w.colors[s % w.colors.length], 90);
    }
  }
  spawnOrb(type) { const p = this.randPt(this.R * 0.9); this.orbs.push({ x: p.x, y: p.y, type: type || pick(PU_TYPES), ph: rnd(TAU) }); }
  // ---- effects
  fxHearts(x, y, n = 10, spd = 160, cols = ['#ff2d6f', '#ff5fa2', '#ff8ad8', '#ffffff']) {
    for (let i = 0; i < n && this.fx.length < 500; i++) { const a = rnd(TAU), s = rnd(0.3, 1) * spd; this.fx.push({ t: 'heart', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: rnd(0.7, 1.4), max: 1.4, col: pick(cols), size: rnd(10, 22) }); }
  }
  fxSparks(x, y, col, n = 8, spd = 220) {
    for (let i = 0; i < n && this.fx.length < 500; i++) { const a = rnd(TAU), s = rnd(0.3, 1) * spd; this.fx.push({ t: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rnd(0.3, 0.7), max: 0.7, col, size: rnd(14, 30) }); }
  }
  fxText(x, y, text, col = '#fff', size = 22) { this.fx.push({ t: 'text', x, y, vx: 0, vy: -60, life: 1.3, max: 1.3, col, size, text }); }
  // ---- power-ups
  activate(type) {
    const p = this.player; if (!p || !p.alive) return false; const P = PU[type];
    if (type === 'rain') { for (let i = 0; i < 60; i++) { const q = this.near(p, 60, 520); const f = this.spawnFood(q.x, q.y, Math.random() < 0.7 ? 'heart' : pick(HER_FOODS)); f.life = f.max = 45; } this.fxHearts(p.x, p.y, 30, 300); }
    else p.pu[type] = P.dur;
    this.stats.power++; this.emit('power', { type }); return true;
  }
  kill(w, killer) {
    if (!w.alive) return; w.alive = false; this.burst(w);
    if (w.kind === 'bot') { this.usedNames.delete(w.name); this.respawnQ.push(rnd(1.5, 4)); }
    if (w.kind === 'betu') this.betuT = 4;
    if (killer) {
      killer.kills++;
      if (killer.isPlayer) { this.stats.kills++; this.fxText(w.x, w.y, '💥 +1 kill', '#ffe36e', 26); this.fxHearts(w.x, w.y, 18, 260); this.shake = 0.35; }
      this.emit('kill', { killer, victim: w });
    } else this.emit('kill', { killer: null, victim: w });
    if (w.isPlayer) { this.shake = 0.6; this.deathBy = killer ? killer.name : null; this.emit('death', { killer }); }
    const near = this.player && Math.hypot(w.x - this.player.x, w.y - this.player.y) < 900;
    if (near) this.fxSparks(w.x, w.y, w.glow, 16, 320);
  }
  revive() {
    const p = this.player, w = Math.max(CFG.START_W, p.deadW || p.w);
    const s = this.safeSpot(0, 600, { x: p.x, y: p.y }) || this.randPt(this.R * 0.6);
    const n = new Worm({ name: 'Baba', skin: p.skin, cos: p.cos, kind: 'player', w, x: s.x, y: s.y, a: Math.atan2(-s.y, -s.x) });
    n.kills = p.kills; n.spawnT = 3; this.worms[this.worms.indexOf(p)] = n; this.player = n; this.fxHearts(n.x, n.y, 30, 300);
  }

  update(dt, control) {
    this.t += dt; if (this.shake > 0) this.shake = Math.max(0, this.shake - dt);
    const P = this.player;
    if (this.demo) { this.updateFx(dt); for (const f of this.food) f.ph += dt; return; }
    if (this.mode === 'timed' && !this.over && P.alive) { this.timeLeft -= dt; if (this.timeLeft <= 0) { this.timeLeft = 0; this.over = true; this.emit('timeup'); } }
    if (P.alive && control) { if (control.angle != null) P.ta = control.angle; P.wantBoost = control.boost; }
    // brains + motion
    for (const w of this.worms) {
      if (!w.alive) continue;
      if (w.kind === 'bot') botThink(w, this, dt, this.diff); else if (w.kind === 'betu') betuThink(w, this, dt);
      w.update(dt, this);
      if (w.cos && w.boosting) this.trail(w, dt);
      if (this.chill || w.spawnT > 0 || w.kind === 'betu' || (w.isPlayer && w.pu.shield > 0)) { const d = Math.hypot(w.x, w.y), lim = this.R - w.r; if (d > lim) { w.x *= lim / d; w.y *= lim / d; } }
    }
    if (P.alive) this.stats.maxW = Math.max(this.stats.maxW, P.w);
    this.buildGrids(); this.collide(dt); this.eat(dt); this.tickWorld(dt); this.updateFx(dt);
  }
  buildGrids() {
    const g = this.sgrid; g.clear(); this.gw = this.worms.slice();
    this.worms.forEach((w, wi) => { if (w.alive) for (let s = 0; s < w.nseg; s++) g.add(w.segs[s * 2], w.segs[s * 2 + 1], wi, s); });
    const fg = this.fgrid; fg.clear();
    this.food.forEach((f, i) => { if (!f.gone) fg.add(f.x, f.y, i, 0); });
  }
  collide(dt) {
    const g = this.sgrid, P = this.player, B = this.betu; this.hugCd -= dt;
    for (const w of this.worms) {
      if (!w.alive) continue;
      const d2 = w.x * w.x + w.y * w.y;
      if (d2 > (this.R - w.r * 0.4) ** 2 && !this.chill) { if (w.spawnT > 0 || w.kind === 'betu' || (w.isPlayer && w.pu.shield > 0)) continue; w.deadW = w.w; this.kill(w, null); continue; }
      if (w.spawnT > 0 || (w.isPlayer && w.pu.ghost > 0)) continue;
      let hit = null, swap = false;
      g.query(w.x, w.y, w.r + 70, k => {
        const o = this.gw[g.a[k]]; if (!o || o === w || !o.alive || o.spawnT > 0) return false;
        if ((w === P && o === B) || (w === B && o === P)) {
          if (w === P && this.hugCd <= 0) { const dx = g.x[k] - w.x, dy = g.y[k] - w.y; if (dx * dx + dy * dy < (w.r + o.r) ** 2) { this.hugCd = 1.2; this.stats.hugs++; this.fxHearts(w.x, w.y, 14, 200); this.emit('hug'); } }
          return false;
        }
        if (o.isPlayer && o.pu.ghost > 0) return false;
        const dx = g.x[k] - w.x, dy = g.y[k] - w.y, rr = (w.r + o.r) * (w.isPlayer || o.isPlayer ? 0.82 : 0.7);
        if (dx * dx + dy * dy < rr * rr) { hit = o; swap = g.b[k] === 0 && o.w < w.w; return true; }
        return false;
      });
      if (!hit) continue;
      const victim = swap ? hit : w, killer = swap ? w : hit;
      if (victim.isPlayer && (this.chill || victim.pu.shield > 0)) { victim.ta = victim.a + Math.PI * 0.6; continue; }
      if (victim === B && this.chill) continue;
      victim.deadW = victim.w; this.kill(victim, killer);
    }
  }
  eat(dt) {
    const fg = this.fgrid;
    for (const w of this.worms) {
      if (!w.alive) continue;
      const mag = w.isPlayer && w.pu.magnet > 0, sr = w.r * 1.9 + 18 + (mag ? 260 + w.r * 4 : 0), er = w.r * 0.85, mult = w.isPlayer && w.pu.double > 0 ? 2 : 1;
      fg.query(w.x, w.y, sr + 20, k => {
        const f = this.food[fg.a[k]]; if (f.gone) return false;
        const dx = w.x - f.x, dy = w.y - f.y, d2 = dx * dx + dy * dy;
        if (d2 > sr * sr) return false;
        if (d2 < (er + f.r * 0.4) ** 2) { f.gone = true; this.onEat(w, f, mult); return false; }
        const d = Math.sqrt(d2), pull = Math.min(d, (260 + (mag ? 500 : 0)) * dt * (1 + (sr - d) / sr * 2));
        f.x += dx / d * pull; f.y += dy / d * pull; return false;
      });
      // power-up orbs + treasures (player only)
      if (w.isPlayer) {
        for (let i = this.orbs.length - 1; i >= 0; i--) { const o = this.orbs[i]; if (Math.hypot(o.x - w.x, o.y - w.y) < w.r + 30) { this.orbs.splice(i, 1); this.emit('orb', { type: o.type }); this.fxSparks(o.x, o.y, '#ffe36e', 14, 260); setTimeout(() => this.spawnOrb(), 8000); } }
        for (let i = this.treasures.length - 1; i >= 0; i--) { const o = this.treasures[i]; if (Math.hypot(o.x - w.x, o.y - w.y) < w.r + 34) { this.treasures.splice(i, 1); this.stats.treasure++; this.fxHearts(o.x, o.y, 30, 320, ['#ffcf4a', '#ffe36e', '#fff']); this.emit('treasure', { left: this.treasures.length }); } }
      }
    }
  }
  onEat(w, f, mult) {
    w.w += f.v * mult;
    if (!w.isPlayer) return;
    const s = this.stats; s.eaten++;
    const F = f.kind && FOOD[f.kind];
    if (F) {
      s.items++; s.kinds.add(f.kind); if (HER_FOODS.includes(f.kind)) s.her++;
      if (F.special === 'note') { s.notes++; this.fxHearts(w.x, w.y, 12, 200); this.emit('note', { text: pick(LOVE_NOTES) }); }
      else if (F.special === 'coin') { s.coins++; this.fxText(f.x, f.y, '+1 🪙', '#ffe36e', 18); this.emit('coin'); }
      else if (F.special === 'photo') { s.photos++; this.fxHearts(w.x, w.y, 16, 240); this.emit('photo'); }
      else this.emit('eat', { item: true, v: f.v });
    } else this.emit('eat', { item: false, v: f.v, death: f.death });
  }
  tickWorld(dt) {
    // fade dropped food, compact array
    let j = 0, live = 0; const F = this.food;
    for (let i = 0; i < F.length; i++) { const f = F[i]; f.ph += dt; if (f.life !== Infinity) { f.life -= dt; if (f.life <= 0) f.gone = true; } if (!f.gone) { F[j++] = f; if (!f.death) live++; } }
    F.length = j;
    let need = CFG.FOOD_TARGET - live; for (let i = 0; i < Math.min(need, 25); i++) this.spawnFood();
    // respawns
    for (let i = this.respawnQ.length - 1; i >= 0; i--) { this.respawnQ[i] -= dt; if (this.respawnQ[i] <= 0) { this.respawnQ.splice(i, 1); this.spawnBot(false); } }
    const dead = this.worms.filter(w => !w.alive && w.kind === 'bot'); if (dead.length > 40) this.worms = this.worms.filter(w => w.alive || w.kind !== 'bot');
    if (this.betu && !this.betu.alive) {
      this.betuT -= dt;
      if (this.betuT <= 0 && this.player.alive) {
        const p = this.safeSpot(250, 450, this.player), b = new Worm({ name: 'Betu', skin: 'betu', kind: 'betu', w: 60, ...p, a: Math.atan2(this.player.y - p.y, this.player.x - p.x) });
        this.worms[this.worms.indexOf(this.betu)] = b; this.betu = b; this.fxHearts(b.x, b.y, 20, 220, ['#5ac8fa', '#9fd8ff', '#fff']); this.emit('betuback');
      }
    }
  }
  trail(w, dt) {
    const def = cosItem('trail', w.cos.trail); if (!def.t) return;
    w.trT -= dt; if (w.trT > 0) return; w.trT = 0.028;
    if (this.fx.length >= 600 || !this.player || Math.hypot(w.x - this.player.x, w.y - this.player.y) > 1400) return;
    // spawn across the last third of the body so the trail reads as a stream, sized to the worm
    const k = Math.max(1, w.r / 16), n = w.nseg - 1, seg = n - ((Math.random() * n * 0.33) | 0);
    const p = trailParticle(def, w.segs[seg * 2] + (Math.random() - 0.5) * w.r, w.segs[seg * 2 + 1] + (Math.random() - 0.5) * w.r, w.a);
    p.size *= k; p.vx *= k; p.vy *= k; this.fx.push(p);
  }
  updateFx(dt) {
    let j = 0; const X = this.fx;
    for (let i = 0; i < X.length; i++) { const p = X[i]; p.life -= dt; if (p.life <= 0) continue; p.x += p.vx * dt; p.y += p.vy * dt; if (p.vr) p.rot += p.vr * dt; p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; X[j++] = p; }
    X.length = j;
  }
  ranking() { return this.worms.filter(w => w.alive).sort((a, b) => b.w - a.w); }
}
