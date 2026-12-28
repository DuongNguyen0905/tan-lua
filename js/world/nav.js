// DẪN ĐƯỜNG trên lưới 1 m: trường hướng quanh người chơi và quanh Lò Sưởi (tính dần từng lát mỏng), A* cho nhân vật có đích riêng. API: docs/CONTRACT.md §4.
//  Chi phí mỗi ô: 10 = bình thường, 255 = không đi được. Tường / cổng do người chơi xây có chi phí cao nhưng vẫn đi được, nên quái ưu tiên lối trống rồi mới phá tường.
import { G } from '../core/g.js';
import { Heap, label } from './gen/grid.js';
const TILE = 8, BLOCK = 255, WALL = 130, GATE = 90, BODY = .4, INF = 1e9, SLICE = 1.4, EVERY = .25;
const D8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, z]) => [x, z, Math.hypot(x, z)]);

class Flow {
  constructor(nav, R) { this.nav = nav; this.R = R; const S = this.S = 2 * R + 1; this.front = new Float32Array(S * S).fill(INF); this.back = new Float32Array(S * S); this.heap = new Heap(S * S); this.ok = false; this.run = false; this.stale = true; this.last = -9; this.cx = this.cz = this.bx = this.bz = 0; }
  begin(ci, cj) { const S = this.S; this.bx = ci - this.R; this.bz = cj - this.R; this.back.fill(INF); this.heap.clear(); const k = this.R * S + this.R; this.back[k] = 0; this.heap.push(0, k); this.run = true; this.stale = false; this.last = G.now; }
  /** Lan sóng (fast marching) trong ngân sách ms. */
  step(end) {
    const { nav, S, R, back: d, heap: h } = this; let c = 0;
    while (h.n) {
      if ((++c & 127) === 0 && performance.now() > end) return;
      const k = h.pop(), t = h.top; if (t > d[k] + 1e-6) continue; if (t > R * 6) break; const i = k % S, j = (k / S) | 0;
      for (let q = 0; q < 4; q++) {
        const ni = i + (q === 0 ? 1 : q === 1 ? -1 : 0), nj = j + (q === 2 ? 1 : q === 3 ? -1 : 0); if (ni < 0 || nj < 0 || ni >= S || nj >= S) continue; const co = nav.cost(this.bx + ni, this.bz + nj); if (co === BLOCK) continue; const f = co / 10, nk = nj * S + ni;
        const a = Math.min(ni > 0 ? d[nk - 1] : INF, ni < S - 1 ? d[nk + 1] : INF), b = Math.min(nj > 0 ? d[nk - S] : INF, nj < S - 1 ? d[nk + S] : INF), df = a - b, v = Math.abs(df) >= f ? Math.min(a, b) + f : (a + b + Math.sqrt(2 * f * f - df * df)) / 2; if (v < d[nk] - 1e-4) { d[nk] = v; h.push(v, nk); }
      }
    }
    const f = this.front; this.front = this.back; this.back = f; this.cx = this.bx; this.cz = this.bz; this.run = false; this.ok = true;
  }
  /** Hướng xuống dốc tại điểm liên tục (u, v) theo ô của nav. */
  dir(u, v, out) {
    const S = this.S, d = this.front, a = u - this.cx, b = v - this.cz; if (a < 1 || b < 1 || a > S - 2 || b > S - 2) return false; const i = Math.floor(a), j = Math.floor(b), f = a - i, g = b - j; let x = 0, z = 0, w = 0;
    for (let q = 0; q < 4; q++) {
      const ci = i + (q & 1), cj = j + (q >> 1), k = cj * S + ci, wt = ((q & 1) ? f : 1 - f) * ((q >> 1) ? g : 1 - g), t = d[k]; if (t >= INF || wt < 1e-3) continue;
      const l = ci > 0 ? d[k - 1] : INF, r = ci < S - 1 ? d[k + 1] : INF, up = cj > 0 ? d[k - S] : INF, dn = cj < S - 1 ? d[k + S] : INF, gx = Math.min(l, r) < t ? (l < r ? l - t : t - r) : 0, gz = Math.min(up, dn) < t ? (up < dn ? up - t : t - dn) : 0, m = Math.hypot(gx, gz); if (m > 1e-5) { x += gx / m * wt; z += gz / m * wt; w += wt; }
    }
    const m = Math.hypot(x, z); if (w && m > 1e-3) { out.x = x / m; out.z = z / m; return true; }
    // đang đứng trong ô cấm (sát gốc cây, vách): tìm ô tốt nhất lân cận
    let bt = INF, bi = 0, bj = 0; for (let q = -2; q <= 2; q++) for (let p = -2; p <= 2; p++) { const ci = Math.round(a) + p, cj = Math.round(b) + q; if (ci < 0 || cj < 0 || ci >= S || cj >= S) continue; const t = d[cj * S + ci] + Math.hypot(ci - a, cj - b) * 1.5; if (t < bt) { bt = t; bi = ci; bj = cj; } }
    if (bt >= INF) return false; x = bi - a; z = bj - b; const l = Math.hypot(x, z); if (l < .05) return false; out.x = x / l; out.z = z / l; return true;
  }
  at(u, v) { const i = Math.round(u - this.cx), j = Math.round(v - this.cz); return i < 0 || j < 0 || i >= this.S || j >= this.S ? INF : this.front[j * this.S + i]; }
}

export class Nav {
  constructor(level) {
    this.level = level; const b = level.bounds, hl = !!level.h; this.off = hl ? 0 : .5; this.x0 = (hl ? Math.floor(b.x0) : Math.floor(b.x0)) - 1 + this.off; this.z0 = Math.floor(b.z0) - 1 + this.off; this.w = Math.ceil(b.x1 - this.x0) + 2; this.d = Math.ceil(b.z1 - this.z0) + 2;
    this.c = new Uint8Array(this.w * this.d); this.tw = Math.ceil(this.w / TILE); this.td = Math.ceil(this.d / TILE); this.built = new Uint8Array(this.tw * this.td); this.P = new Flow(this, 30); this.H = null; this.t = -1; this.want = -9; this.wantH = -9; this.comp = null; this.heap = new Heap(4096);
  }
  // ---------- chi phí ----------
  cost(i, j) { if (i < 0 || j < 0 || i >= this.w || j >= this.d) return BLOCK; const t = (j >> 3) * this.tw + (i >> 3); if (!this.built[t]) this.tile(i >> 3, j >> 3); return this.c[j * this.w + i]; }
  ground(x, z) { // chi phí riêng của mặt đất
    const L = this.level; if (L.h) { const e = L.col.edge(x, z); if (e < BODY - .06 || L.lava(x, z)) return BLOCK; const h = L.height(x, z); let c = h < -.5 ? 19 : h < -.12 ? 15 : L.road(x, z) > .4 ? 9 : 10; if (e < 1) c += 3; return c; }
    if (!L.walkable(x, z) || !L.walkable(x - .36, z) || !L.walkable(x + .36, z) || !L.walkable(x, z - .36) || !L.walkable(x, z + .36) || L.lava?.(x, z)) return BLOCK; return L.waterDepth?.(x, z) > .1 ? 15 : 10;
  }
  tile(ti, tj) {
    this.built[tj * this.tw + ti] = 1; const { w, d, c, x0, z0 } = this, i0 = ti * TILE, j0 = tj * TILE, i1 = Math.min(w, i0 + TILE), j1 = Math.min(d, j0 + TILE); for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) c[j * w + i] = this.ground(x0 + i, z0 + j);
    const col = this.level.col; if (!col) return; const n = col.gather(x0 + i0 - 1, z0 + j0 - 1, x0 + i1, z0 + j1);
    for (let q = 0; q < n; q++) { const h = col.tmp[q]; if (h.kind === 'ent' || h.open) continue; const v = h.kind === 'gate' ? GATE : h.kind === 'build' ? WALL : BLOCK, a = Math.max(i0, Math.floor(h.x - h.r - BODY - x0)), b = Math.min(i1 - 1, Math.ceil(h.x + h.r + BODY - x0)), e = Math.max(j0, Math.floor(h.z - h.r - BODY - z0)), f = Math.min(j1 - 1, Math.ceil(h.z + h.r + BODY - z0)); for (let j = e; j <= f; j++) for (let i = a; i <= b; i++) { const k = j * w + i; if (c[k] >= v) continue; if (touch(h, x0 + i, z0 + j, BODY)) c[k] = v; } }
  }
  /** Báo vùng này vừa đổi (xây, phá, cây đổ). ColSpace tự gọi khi thêm hoặc bớt vật cản. */
  dirty(x, z, r = 1) {
    this.comp = null;
    const q = r + BODY + 1, cl = (v, m) => (v < 0 ? 0 : v > m ? m : v), i0 = cl(Math.floor((x - q - this.x0) / TILE), this.tw - 1), i1 = cl(Math.floor((x + q - this.x0) / TILE), this.tw - 1), j0 = cl(Math.floor((z - q - this.z0) / TILE), this.td - 1), j1 = cl(Math.floor((z + q - this.z0) / TILE), this.td - 1);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) this.built[j * this.tw + i] = 0;
    for (const f of [this.P, this.H]) if (f && Math.abs(x - this.x0 - f.cx - f.R) < f.R + q && Math.abs(z - this.z0 - f.cz - f.R) < f.R + q) f.stale = true;
  }
  /** Ô này đi được không (không tính tường do người chơi xây). */
  open(x, z) { return this.cost(Math.round(x - this.x0), Math.round(z - this.z0)) < BLOCK; }
  // ---------- trường hướng ----------
  goal(f, g) { // khởi động lại phép tính khi đích đổi ô hoặc bản đồ đổi
    const i = Math.round(g.x - this.x0), j = Math.round(g.z - this.z0); if (f.run || G.now - f.last < EVERY && f.ok) return; if (f.ok && !f.stale && i === f.cx + f.R && j === f.cz + f.R) return; f.begin(i, j);
  }
  /** Mỗi nhịp game chạy tối đa một lần, tổng cộng dưới 1,5 ms. */
  update() {
    if (this.t === G.now) return; this.t = G.now; const end = performance.now() + SLICE, P = G.player, h = G.build?.hearth;
    if (P && G.now - this.want < 1.5) { this.goal(this.P, P); if (this.P.run) this.P.step(end); }
    if (h && G.now - this.wantH < 4) { this.H ??= new Flow(this, 60); this.goal(this.H, h); if (this.H.run && performance.now() < end) this.H.step(end); }
  }
  /** Hướng đi (đơn vị) từ (x, z) tới goal: 'player' | 'hearth' | {x, z}. Trả false nếu không có hướng. */
  dir(goal, x, z, out) {
    let g = goal, f = null; if (goal === 'player') { g = G.player; f = this.P; this.want = G.now; } else if (goal === 'hearth') { g = G.build?.hearth; if (!g) { g = G.player; f = this.P; this.want = G.now; } else { this.H ??= new Flow(this, 60); f = this.H; this.wantH = G.now; } }
    if (!g) return false; const dx = g.x - x, dz = g.z - z, l = Math.hypot(dx, dz); if (l < 1e-3) return false; if (f) this.update();
    if (l < 1.3) { out.x = dx / l; out.z = dz / l; return true; }
    if (f?.ok && f.dir(x - this.x0, z - this.z0, out)) return true; return this.steer(x, z, dx / l, dz / l, l, out);
  }
  /** Khoảng cách đường đi (m) tới người chơi hoặc Lò Sưởi, Infinity nếu chưa biết. */
  far(goal, x, z) { const f = goal === 'hearth' ? this.H : this.P; if (!f?.ok) return Infinity; const v = f.at(x - this.x0, z - this.z0); return v >= INF ? Infinity : v; }
  /** Đi thẳng tới đích, tự lách vật cản gần: thử các hướng lệch dần, chọn hướng thoáng đầu tiên. */
  steer(x, z, ux, uz, l, out) {
    const look = Math.min(2.6, l); let bx = ux, bz = uz, bs = -9; for (let q = 0; q < 9; q++) { const a = (q + 1 >> 1) * .42 * (q & 1 ? 1 : -1), c = Math.cos(a), s = Math.sin(a), vx = ux * c + uz * s, vz = uz * c - ux * s; let clear = 0; for (let t = .8; t <= look; t += .8) { if (!this.open(x + vx * t, z + vz * t)) break; clear = t; } const sc = clear / look + c * .75; if (clear >= look - .81) { bx = vx; bz = vz; bs = 9; break; } if (sc > bs) { bs = sc; bx = vx; bz = vz; } }
    out.x = bx; out.z = bz; return true;
  }
  // ---------- A* ----------
  /** Đường đi đã nắn thẳng [{x, z}…] hoặc null. o.gates: mở được cổng, o.breach: chấp nhận phá tường. */
  path(ax, az, bx, bz, maxNodes = 6000, o = {}) {
    const w = this.w, N = w * this.d, s = this.near4(ax, az), e = this.near4(bx, bz); if (s < 0 || e < 0) return null; if (!this.g || this.g.length !== N) { this.g = new Float32Array(N); this.from = new Int32Array(N); this.seen = new Uint32Array(N); this.stamp = 0; }
    const st = ++this.stamp, { g, from, seen, heap } = this, ex = e % w, ez = (e / w) | 0; heap.clear(); g[s] = 0; from[s] = -1; seen[s] = st; const H = (k) => { const x = Math.abs(k % w - ex), z = Math.abs(((k / w) | 0) - ez); return Math.max(x, z) + .4142 * Math.min(x, z); }; heap.push(H(s) * .98, s); let n = 0, found = false;
    while (heap.n) {
      const k = heap.pop(), f = heap.top; if (k === e) { found = true; break; } if (f > g[k] + H(k) * .98 + 1e-3) continue; if (++n > maxNodes) break; const i = k % w, j = (k / w) | 0;
      for (const [dx, dz, dl] of D8) { const a = i + dx, b = j + dz; let c = this.cost(a, b); if (c === BLOCK) continue; if (c >= GATE && !o.breach) { if (c === GATE && o.gates !== false) c = 14; else continue; } if (dl > 1 && (this.cost(a, j) >= GATE || this.cost(i, b) >= GATE)) continue; const m = b * w + a, v = g[k] + dl * c / 10; if (seen[m] !== st || v < g[m] - 1e-4) { seen[m] = st; g[m] = v; from[m] = k; heap.push(v + H(m) * .98, m); } }
    }
    if (!found) return null; const cells = []; for (let k = e; k >= 0; k = from[k]) cells.push(k); cells.reverse(); const P = cells.map((k) => ({ x: this.x0 + k % w, z: this.z0 + ((k / w) | 0) })); P[0] = { x: ax, z: az }; if (this.open(bx, bz)) P[P.length - 1] = { x: bx, z: bz };
    const out = []; let i = 0; while (i < P.length - 1) { let j = Math.min(P.length - 1, i + 24); while (j > i + 1 && !this.clear(P[i], P[j])) j--; out.push(P[j]); i = j; } return out.length ? out : [{ x: bx, z: bz }];
  }
  clear(a, b) { const l = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(l * 2); for (let i = 1; i < n; i++) { const c = this.cost(Math.round(a.x + (b.x - a.x) * i / n - this.x0), Math.round(a.z + (b.z - a.z) * i / n - this.z0)); if (c > 16) return false; } return true; }
  near4(x, z) { const i = Math.round(x - this.x0), j = Math.round(z - this.z0); if (this.cost(i, j) < BLOCK) return j * this.w + i; let b = -1, bd = 1e9; for (let q = -3; q <= 3; q++) for (let p = -3; p <= 3; p++) if (this.cost(i + p, j + q) < BLOCK) { const d = p * p + q * q; if (d < bd) { bd = d; b = (j + q) * this.w + i + p; } } return b; }
  // ---------- điểm ngẫu nhiên tới được ----------
  labels() { const N = this.w * this.d, ok = new Uint8Array(N); for (let j = 0; j < this.d; j++) for (let i = 0; i < this.w; i++) ok[j * this.w + i] = this.ground(this.x0 + i, this.z0 + j) < BLOCK ? 1 : 0; this.comp = label(ok, this.w, this.d).id; return this.comp; }
  zone(x, z) { const k = this.near4(x, z); return k < 0 ? 0 : (this.comp ?? this.labels())[k]; }
  near(x, z, rMin, rMax, rng = Math.random) { const f = typeof rng === 'function' ? rng : () => rng.next(), id = this.zone(x, z); for (let q = 0; q < 28; q++) { const a = f() * 6.2832, d = Math.sqrt(rMin * rMin + f() * (rMax * rMax - rMin * rMin)), px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d, i = Math.round(px - this.x0), j = Math.round(pz - this.z0); if (this.cost(i, j) < 25 && (!id || this.comp[j * this.w + i] === id) && (!this.level.col || this.level.col.free(px, pz, .5))) return { x: px, z: pz }; } return null; }
}
function touch(h, x, z, r) { const dx = x - h.x, dz = z - h.z; if (!h.box) { const m = r + h.r; return dx * dx + dz * dz < m * m; } const lx = Math.abs(dx * h.c - dz * h.s) - h.hx, lz = Math.abs(dx * h.s + dz * h.c) - h.hz, a = lx > 0 ? lx : 0, b = lz > 0 ? lz : 0; return a * a + b * b < r * r; }
