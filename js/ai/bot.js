// Bot brains: avoid danger, hunt, scavenge, wander. Betu follows Baba lovingly.
import { pick } from '../config.js';
export const DIFF = {
  // react: seconds between thoughts · avoid: chance to dodge · aim: steering error (rad) · look: danger look-ahead · size: spawn weight scale
  easy: { react: 0.45, avoid: 0.4, aggro: 0.01, escapeBoost: false, greed: 0.1, targetPlayer: 0, aim: 0.5, look: 0.7, size: 0.6 },
  normal: { react: 0.28, avoid: 0.6, aggro: 0.06, escapeBoost: false, greed: 0.25, targetPlayer: 0.1, aim: 0.3, look: 0.8, size: 0.7 },
  hard: { react: 0.11, avoid: 0.93, aggro: 0.24, escapeBoost: true, greed: 0.55, targetPlayer: 0.45, aim: 0.08, look: 1, size: 1 },
};

function blocked(b, W, x, y) {
  if (x * x + y * y > (W.R - b.r * 1.5) ** 2 && !W.chill) return true;
  const g = W.sgrid, pass = b.kind === 'betu' ? W.player : null;
  return g.query(x, y, b.r + 60, k => {
    const o = W.gw[g.a[k]]; if (!o || o === b || !o.alive || o === pass || o.spawnT > 0) return false;
    const dx = g.x[k] - x, dy = g.y[k] - y, rr = b.r + o.r + 6; return dx * dx + dy * dy < rr * rr;
  });
}
function clearance(b, W, ang, look) {
  const c = Math.cos(ang), s = Math.sin(ang);
  for (const t of [0.25, 0.5, 0.75, 1]) if (blocked(b, W, b.x + c * look * t, b.y + s * look * t)) return look * t;
  return look;
}
function avoid(b, W, D) {
  const look = (b.r * 4 + 100 + (b.boosting ? 120 : 0)) * (D.look || 1);
  const ahead = clearance(b, W, b.a, look);
  if (ahead >= look || Math.random() > D.avoid) return false;
  let best = b.a + Math.PI, bestC = -1;
  for (const off of [-0.6, 0.6, -1.2, 1.2, -1.9, 1.9, 2.6, -2.6]) {
    const c = clearance(b, W, b.a + off, look); if (c > bestC + 1) { bestC = c; best = b.a + off; } if (c >= look) break;
  }
  b.ta = best; b.wantBoost = D.escapeBoost && bestC >= look && ahead < look * 0.35 && b.w > 40 && Math.random() < 0.5;
  return true;
}
function bestFood(b, W, rad) {
  let best = null, bs = 0; const g = W.fgrid;
  g.query(b.x, b.y, rad, k => {
    const f = W.food[g.a[k]]; if (!f || f.gone) return;
    const dx = f.x - b.x, dy = f.y - b.y, d = Math.sqrt(dx * dx + dy * dy); if (d > rad) return;
    const ang = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - b.a), Math.cos(Math.atan2(dy, dx) - b.a)));
    const sc = f.v / (d + 60) * (1.2 - ang * 0.25); if (sc > bs) { bs = sc; best = f; }
  });
  return best;
}

export function botThink(b, W, dt, diff) {
  const D = DIFF[diff] || DIFF.normal;
  // fast danger reflex between "thoughts"
  b.rfx = (b.rfx || 0) - dt;
  if (b.rfx <= 0) { b.rfx = D.react * 0.35; if (avoid(b, W, D)) { b.think = Math.max(b.think, 0.15); return; } }
  b.think -= dt; if (b.think > 0) return;
  b.think = D.react * (0.7 + Math.random() * 0.6);
  const dc = Math.hypot(b.x, b.y);
  if (dc > W.R - b.r * 6 - 220) { b.ta = Math.atan2(-b.y, -b.x) + (Math.random() - 0.5) * 0.9; b.wantBoost = false; return; }
  if (avoid(b, W, D)) return;
  // hunt smaller worms by cutting in front of their heads
  if (b.w > 50 && Math.random() < D.aggro) {
    let prey = null, pd = 420 + b.r * 4;
    for (const o of W.worms) {
      if (o === b || !o.alive || o.spawnT > 0 || o.w > b.w * 0.85 || o.kind === 'betu' || (o.isPlayer && o.age < 15)) continue;
      const d = Math.hypot(o.x - b.x, o.y - b.y);
      const bias = o.isPlayer ? (W.chill ? 0 : D.targetPlayer * 300) : 0;
      if (d - bias < pd) { pd = d - bias; prey = o; }
    }
    if (prey) {
      const lead = 80 + prey.r * 4, tx = prey.x + Math.cos(prey.a) * lead, ty = prey.y + Math.sin(prey.a) * lead;
      b.ta = Math.atan2(ty - b.y, tx - b.x) + (Math.random() - 0.5) * D.aim; b.wantBoost = b.w > 80 && Math.hypot(tx - b.x, ty - b.y) < 380; b.think *= 0.6; return;
    }
  }
  const f = bestFood(b, W, 320 + b.r * 3);
  if (f) { b.ta = Math.atan2(f.y - b.y, f.x - b.x) + (Math.random() - 0.5) * D.aim; b.wantBoost = f.death && f.v >= 4 && b.w > 60 && Math.random() < D.greed && clearance(b, W, b.ta, b.r * 6 + 260) >= b.r * 6 + 260; }
  else { b.ta = b.a + (Math.random() - 0.5) * 1.4; b.wantBoost = false; }
}

export function betuThink(b, W, dt) {
  b.heartT = (b.heartT || 0) - dt; b.orbit = (b.orbit || Math.random() * 6) + dt * 0.45;
  const p = W.player;
  if (p && p.alive && b.heartT <= 0 && Math.hypot(p.x - b.x, p.y - b.y) < 700) { b.heartT = 1.5; W.spawnFood(b.tailX, b.tailY, 'heart'); }
  b.think -= dt; if (b.think > 0) return; b.think = 0.12;
  if (avoid(b, W, DIFF.hard)) return;
  if (!p || !p.alive) { const f = bestFood(b, W, 400); if (f) b.ta = Math.atan2(f.y - b.y, f.x - b.x); b.wantBoost = false; return; }
  const d = Math.hypot(p.x - b.x, p.y - b.y);
  if (d > 650) { b.ta = Math.atan2(p.y - b.y, p.x - b.x); b.wantBoost = d > 1000 && b.w > 30; return; }
  b.wantBoost = false;
  const f = Math.random() < 0.35 ? bestFood(b, W, 260) : null;
  if (f) { b.ta = Math.atan2(f.y - b.y, f.x - b.x); return; }
  const rr = 200 + p.r * 5, tx = p.x + Math.cos(b.orbit) * rr, ty = p.y + Math.sin(b.orbit) * rr;
  b.ta = Math.atan2(ty - b.y, tx - b.x);
}
export const pickName = (used) => { for (let i = 0; i < 20; i++) { const n = pick(globalThis.__names); if (!used.has(n)) return n; } return pick(globalThis.__names); };
