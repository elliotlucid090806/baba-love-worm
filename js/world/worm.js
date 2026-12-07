// Worm: head + body that follows the exact path the head travelled
import { CFG, radiusOf, segCountOf, turnRateOf, angDiff, clamp } from '../config.js';
import { SKIN } from '../art/skins.js';
const CAP = 8192;

export class Worm {
  constructor({ name, skin, x, y, a = 0, w = CFG.START_W, kind = 'bot', cos = null }) {
    this.name = name; this.setSkin(skin); this.kind = kind; this.cos = cos; this.trT = 0;
    this.x = x; this.y = y; this.a = a; this.ta = a; this.w = w; this.r = radiusOf(w);
    this.px = new Float32Array(CAP); this.py = new Float32Array(CAP); this.ph = 0; this.pn = 0;
    this.segs = new Float32Array(900); this.nseg = 0;
    this.alive = true; this.wantBoost = false; this.boosting = false; this.kills = 0;
    this.spawnT = kind === 'player' ? 2.5 : 1.2; this.think = 0; this.dropAcc = 0; this.age = 0;
    this.pu = { magnet: 0, speed: 0, zoom: 0, shield: 0, double: 0, ghost: 0 };
    const len = segCountOf(w) * this.spacing + 60, step = 3, n = Math.ceil(len / step);
    for (let i = n; i >= 0; i--) this.push(x - Math.cos(a) * i * step, y - Math.sin(a) * i * step);
    this.computeSegs();
  }
  setSkin(id) { this.skin = SKIN[id] ? id : 'rose'; this.colors = SKIN[this.skin].colors; this.glow = SKIN[this.skin].glow; }
  get spacing() { return this.r * 0.46; }
  get isPlayer() { return this.kind === 'player'; }
  push(x, y) { this.ph = (this.ph + 1) % CAP; this.px[this.ph] = x; this.py[this.ph] = y; if (this.pn < CAP) this.pn++; }
  computeSegs() {
    const want = segCountOf(this.w), sp = this.spacing, S = this.segs;
    let px = this.x, py = this.y, n = 1, need = sp, i = this.ph, left = this.pn;
    S[0] = px; S[1] = py;
    while (n < want && left > 0) {
      const cx = this.px[i], cy = this.py[i];
      let dx = cx - px, dy = cy - py, d = Math.sqrt(dx * dx + dy * dy);
      while (d >= need && n < want) {
        const t = need / d; px += dx * t; py += dy * t; S[n * 2] = px; S[n * 2 + 1] = py; n++;
        dx = cx - px; dy = cy - py; d -= need; need = sp;
      }
      need -= d; px = cx; py = cy; i = (i - 1 + CAP) % CAP; left--;
    }
    this.nseg = n;
  }
  get tailX() { return this.segs[(this.nseg - 1) * 2]; }
  get tailY() { return this.segs[(this.nseg - 1) * 2 + 1]; }

  update(dt, world) {
    this.age += dt; if (this.spawnT > 0) this.spawnT -= dt;
    for (const k in this.pu) if (this.pu[k] > 0) this.pu[k] = Math.max(0, this.pu[k] - dt);
    this.r += (radiusOf(this.w) - this.r) * Math.min(1, dt * 4);
    const can = this.wantBoost && (this.w > CFG.MIN_BOOST_W || this.pu.speed > 0);
    this.boosting = can;
    const da = angDiff(this.a, this.ta), tr = turnRateOf(this.r) * dt * (can ? 0.8 : 1);
    this.a += clamp(da, -tr, tr);
    const sp = CFG.BASE_SPEED * (can ? CFG.BOOST_MULT * (this.pu.speed > 0 ? 1.15 : 1) : 1);
    this.x += Math.cos(this.a) * sp * dt; this.y += Math.sin(this.a) * sp * dt;
    if (can && this.pu.speed <= 0) {
      const loss = (1.5 + this.w * 0.011) * dt; this.w = Math.max(CFG.MIN_BOOST_W * 0.95, this.w - loss); this.dropAcc += loss;
      if (this.dropAcc >= 1.4) { world.dropFood(this.tailX, this.tailY, this.dropAcc * 0.75, this.colors[(this.nseg) % this.colors.length]); this.dropAcc = 0; }
    }
    const lx = this.px[this.ph] - this.x, ly = this.py[this.ph] - this.y;
    if (lx * lx + ly * ly > 2.25) this.push(this.x, this.y);
    this.computeSegs();
  }
  // scripted motion (menu heart scene)
  moveTo(x, y) {
    const dx = x - this.x, dy = y - this.y; if (dx * dx + dy * dy > 0.01) this.a = Math.atan2(dy, dx);
    this.x = x; this.y = y; this.push(x, y); this.computeSegs();
  }
}
