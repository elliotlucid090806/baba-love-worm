// Uniform spatial hash (linked lists in typed arrays), rebuilt every frame
export class Grid {
  constructor(R, cell, cap = 4096) {
    this.cell = cell; this.inv = 1 / cell; this.off = R + cell * 3;
    this.n = Math.ceil((2 * this.off) / cell); this.head = new Int32Array(this.n * this.n);
    this.alloc(cap); this.clear();
  }
  alloc(cap) {
    const o = this.cap ? this : null; this.cap = cap;
    const nx = new Float32Array(cap), ny = new Float32Array(cap), na = new Int32Array(cap), nb = new Int32Array(cap), nn = new Int32Array(cap);
    if (o && o.x) { nx.set(o.x); ny.set(o.y); na.set(o.a); nb.set(o.b); nn.set(o.next); }
    this.x = nx; this.y = ny; this.a = na; this.b = nb; this.next = nn;
  }
  clear() { this.head.fill(-1); this.count = 0; }
  cellOf(v) { const c = ((v + this.off) * this.inv) | 0; return c < 0 ? 0 : c >= this.n ? this.n - 1 : c; }
  add(x, y, a, b = 0) {
    if (this.count >= this.cap) this.alloc(this.cap * 2);
    const k = this.count++, c = this.cellOf(y) * this.n + this.cellOf(x);
    this.x[k] = x; this.y[k] = y; this.a[k] = a; this.b[k] = b; this.next[k] = this.head[c]; this.head[c] = k;
    return k;
  }
  // calls fn(k) for entries in cells overlapping the circle; fn returning true stops the query
  query(x, y, r, fn) {
    const x0 = this.cellOf(x - r), x1 = this.cellOf(x + r), y0 = this.cellOf(y - r), y1 = this.cellOf(y + r);
    for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++)
      for (let k = this.head[cy * this.n + cx]; k !== -1; k = this.next[k]) if (fn(k)) return true;
    return false;
  }
}
