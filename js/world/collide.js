// VA CHẠM 2D. Vật cản là vòng tròn hoặc hộp xoay, tra bằng lưới băm 4 m. Địa hình (vách đá, nước sâu, mép bản đồ) dùng trường khoảng cách
// có dấu nên trượt dọc bờ và vách rất mượt. API: docs/CONTRACT.md §4.
//  Vật cản h = {x, z, r | hx, hz, yaw, box, top, kind, ref, open}; top: chiều cao tính từ mặt đất (m).
import { signedField, blur } from './gen/grid.js';
const CELL = 4, NONE = Object.freeze({}), EPS = 1e-4;
export const EDGE = .3; // tâm nhân vật phải cách mép vùng cấm ít nhất chừng này
let PX = 0, PZ = 0, GX = 0, GZ = 0; // kết quả phụ của pen() và Field.at()

/** Trường khoảng cách tới vùng cấm đi, mỗi đỉnh một giá trị; nội suy hai chiều kèm hướng đẩy ra.
 *  mode: 0 đi bộ (không vách, không nước sâu), 1 bơi được (thêm nước sâu, trừ dung nham), 2 leo được (thêm cả vách đá). Mặt cầu luôn đi được. */
const ASH = 'ash';
function mask(L, mode, i0, j0, i1, j1) {
  const n = L.n, b = L.bounds, w = i1 - i0 + 1, m = new Uint8Array(w * (j1 - j0 + 1)), bi0 = Math.ceil(b.x0 - L.x0), bi1 = Math.floor(b.x1 - L.x0), bj0 = Math.ceil(b.z0 - L.z0), bj1 = Math.floor(b.z1 - L.z0), ash = L.bio && L.biomeAt ? ASH : null;
  for (let j = Math.max(j0, bj0); j <= Math.min(j1, bj1); j++) for (let i = Math.max(i0, bi0); i <= Math.min(i1, bi1); i++) {
    const k = j * n + i, x = i + L.x0, z = j + L.z0, deck = L.dk && L.deckAt(x, z) > -1e9, wet = L.h[k] <= -.85 && !deck; let ok;
    if (mode === 0) ok = !L.solid[k] && !wet; else ok = (mode === 2 || !L.solid[k] || deck) && !(wet && ash && L.biomeAt(x, z) === ash); if (ok) m[(j - j0) * w + (i - i0)] = 1;
  }
  return m;
}
class Field {
  constructor(L, mode) {
    const n = this.n = L.n; this.x0 = L.x0; this.z0 = L.z0; this.L = L; this.mode = mode; const m = mask(L, mode, 0, 0, n - 1, n - 1), f = this.f = signedField(m, n, n, 8), s = blur(f.slice(), n, n, 1);
    for (let k = 0; k < f.length; k++) f[k] = m[k] ? Math.max(.06, s[k]) : Math.min(-.12, s[k]); // làm mịn nhưng giữ nguyên bên trong / bên ngoài
  }
  /** Tính lại một vùng (sau khi bắc hoặc dỡ cầu). Trường chỉ nhìn xa 8 m nên tính trong khung rộng hơn rồi chép phần giữa. */
  patch(x0, z0, x1, z1) {
    const n = this.n, P = 20, Q = 10, cl = (v) => (v < 0 ? 0 : v > n - 1 ? n - 1 : v), i0 = cl(Math.floor(x0 - this.x0) - P), i1 = cl(Math.ceil(x1 - this.x0) + P), j0 = cl(Math.floor(z0 - this.z0) - P), j1 = cl(Math.ceil(z1 - this.z0) + P), w = i1 - i0 + 1, d = j1 - j0 + 1;
    const m = mask(this.L, this.mode, i0, j0, i1, j1), f = signedField(m, w, d, 8), s = blur(f.slice(), w, d, 1), a0 = cl(Math.floor(x0 - this.x0) - Q), a1 = cl(Math.ceil(x1 - this.x0) + Q), b0 = cl(Math.floor(z0 - this.z0) - Q), b1 = cl(Math.ceil(z1 - this.z0) + Q);
    for (let j = b0; j <= b1; j++) for (let i = a0; i <= a1; i++) { const q = (j - j0) * w + (i - i0); this.f[j * n + i] = m[q] ? Math.max(.06, s[q]) : Math.min(-.12, s[q]); }
  }
  at(x, z) {
    const n = this.n, m = n - 1.001, f = this.f; let u = x - this.x0, v = z - this.z0; u = u < 0 ? 0 : u > m ? m : u; v = v < 0 ? 0 : v > m ? m : v;
    const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * n + i, p = f[k], q = f[k + 1], r = f[k + n], s = f[k + n + 1];
    GX = (q - p) * (1 - b) + (s - r) * b; GZ = (r - p) * (1 - a) + (s - q) * a; return (p * (1 - a) + q * a) * (1 - b) + (r * (1 - a) + s * a) * b;
  }
}
/** Độ lún của vòng tròn (x, z, r) vào h; hướng đẩy ra đã nhân độ lún nằm ở PX, PZ. */
function pen(h, x, z, r) {
  const dx = x - h.x, dz = z - h.z;
  if (!h.box) { const m = r + h.r, d2 = dx * dx + dz * dz; if (d2 >= m * m) return 0; const d = Math.sqrt(d2); if (d < EPS) { PX = m; PZ = 0; return m; } const p = m - d; PX = dx / d * p; PZ = dz / d * p; return p; }
  const { c, s, hx, hz } = h, lx = dx * c - dz * s, lz = dx * s + dz * c, ax = Math.abs(lx), az = Math.abs(lz); if (ax >= hx + r || az >= hz + r) return 0;
  let px = 0, pz = 0, p;
  if (ax <= hx && az <= hz) { const ox = hx + r - ax, oz = hz + r - az; if (ox < oz) { p = ox; px = lx < 0 ? -ox : ox; } else { p = oz; pz = lz < 0 ? -oz : oz; } }
  else { const qx = ax > hx ? lx - Math.sign(lx) * hx : 0, qz = az > hz ? lz - Math.sign(lz) * hz : 0, d2 = qx * qx + qz * qz; if (d2 >= r * r) return 0; const d = Math.sqrt(d2); p = r - d; if (d < EPS) { if (ax > hx) px = Math.sign(lx) * p; else pz = Math.sign(lz) * p; } else { px = qx / d * p; pz = qz / d * p; } }
  PX = px * c + pz * s; PZ = -px * s + pz * c; return p;
}

export class ColSpace {
  constructor(level) {
    this.level = level; const b = level.bounds ?? { x0: -256, z0: -256, x1: 256, z1: 256 }; this.x0 = Math.floor(b.x0 / CELL) * CELL - CELL * 2; this.z0 = Math.floor(b.z0 / CELL) * CELL - CELL * 2;
    this.w = Math.ceil((b.x1 - this.x0) / CELL) + 3; this.d = Math.ceil((b.z1 - this.z0) / CELL) + 3; this.cells = new Array(this.w * this.d).fill(null); this.count = 0; this.mark = 0; this.tmp = []; this.f = this.fs = null; this.tall = 0;
  }
  // ---------- đăng ký vật cản ----------
  addCircle(x, z, r, o) { return this.insert({ x, z, r, box: false, top: 3, kind: 'prop', ref: null, open: false, m: 0, ...o }); }
  addBox(x, z, hx, hz, yaw = 0, o) { return this.insert({ x, z, r: Math.hypot(hx, hz), hx, hz, yaw, c: Math.cos(yaw), s: Math.sin(yaw), box: true, top: 3, kind: 'build', ref: null, open: false, m: 0, ...o }); }
  insert(h) {
    let ex = h.r, ez = h.r; if (h.box) { const c = Math.abs(h.c), s = Math.abs(h.s); ex = h.hx * c + h.hz * s; ez = h.hx * s + h.hz * c; }
    const w = this.w, d = this.d, cl = (v, m) => (v < 0 ? 0 : v > m ? m : v); h.i0 = cl(Math.floor((h.x - ex - this.x0) / CELL), w - 1); h.i1 = cl(Math.floor((h.x + ex - this.x0) / CELL), w - 1); h.j0 = cl(Math.floor((h.z - ez - this.z0) / CELL), d - 1); h.j1 = cl(Math.floor((h.z + ez - this.z0) / CELL), d - 1);
    for (let j = h.j0; j <= h.j1; j++) for (let i = h.i0; i <= h.i1; i++) (this.cells[j * w + i] ??= []).push(h);
    h.live = true; h.y0 = undefined; this.count++; if (h.kind !== 'ent') this.level.nav?.dirty(h.x, h.z, h.r); return h;
  }
  pull(h) { for (let j = h.j0; j <= h.j1; j++) for (let i = h.i0; i <= h.i1; i++) { const a = this.cells[j * this.w + i], k = a ? a.indexOf(h) : -1; if (k >= 0) { a[k] = a[a.length - 1]; a.pop(); } } this.count--; h.live = false; }
  remove(h) { if (!h?.live) return; this.pull(h); if (h.kind !== 'ent') this.level.nav?.dirty(h.x, h.z, h.r); }
  set(h, o) {
    if (!h?.live) return h; const geo = 'x' in o || 'z' in o || 'r' in o || 'hx' in o || 'hz' in o || 'yaw' in o;
    if (geo) { const k = h.kind; if (k !== 'ent') this.level.nav?.dirty(h.x, h.z, h.r); this.pull(h); Object.assign(h, o); if (h.box) { h.c = Math.cos(h.yaw); h.s = Math.sin(h.yaw); h.r = Math.hypot(h.hx, h.hz); } return this.insert(h); }
    Object.assign(h, o); if (h.kind !== 'ent') this.level.nav?.dirty(h.x, h.z, h.r); return h;
  }
  /** Gom vật cản có hộp bao chạm khung chữ nhật vào this.tmp, trả về số lượng. */
  gather(x0, z0, x1, z1) {
    const w = this.w, d = this.d, t = this.tmp, st = ++this.mark, cl = (v, m) => (v < 0 ? 0 : v > m ? m : v); let n = 0;
    const i0 = cl(Math.floor((x0 - this.x0) / CELL), w - 1), i1 = cl(Math.floor((x1 - this.x0) / CELL), w - 1), j0 = cl(Math.floor((z0 - this.z0) / CELL), d - 1), j1 = cl(Math.floor((z1 - this.z0) / CELL), d - 1);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const a = this.cells[j * w + i]; if (a) for (let k = 0; k < a.length; k++) { const h = a[k]; if (h.m !== st) { h.m = st; if (h.x + h.r > x0 && h.x - h.r < x1 && h.z + h.r > z0 && h.z - h.r < z1) t[n++] = h; } } }
    t.length = n; return n;
  }
  // ---------- địa hình ----------
  /** Tính lại trường địa hình sau khi độ cao / vách đá thay đổi. */
  bake() { this.f = this.fs = this.fc = null; if (this.level.h) { this.f = new Field(this.level, 0); this.fs = new Field(this.level, 1); } return this; }
  /** Trường cho chế độ: 0 đi bộ, 1 bơi, 2 leo (tính khi cần lần đầu). */
  field(mode) { if (!this.f) this.bake(); return mode === 2 ? (this.fc ??= new Field(this.level, 2)) : mode === 1 ? this.fs : this.f; }
  /** Mặt cầu vừa đổi trong khung này: tính lại các trường quanh đó và báo dẫn đường. */
  reshape(x0, z0, x1, z1) { if (this.level.h && this.f) for (const F of [this.f, this.fs, this.fc]) F?.patch(x0, z0, x1, z1); this.level.nav?.dirty((x0 + x1) / 2, (z0 + z1) / 2, Math.hypot(x1 - x0, z1 - z0) / 2 + 1); }
  /** Khoảng cách (m) tới vùng cấm đi gần nhất; âm = đang ở trong vùng cấm. Màn không có lưới độ cao thì chỉ trả ±1. */
  edge(x, z, mode = 0) { if (this.level.h) return this.field(mode === true ? 1 : mode).at(x, z); return this.level.walkable(x, z) ? 1 : -1; }
  box4(x, z, q) { const L = this.level; return L.walkable(x - q, z - q) && L.walkable(x + q, z - q) && L.walkable(x - q, z + q) && L.walkable(x + q, z + q); }
  // ---------- di chuyển ----------
  /** Đi từ (x, z) thêm (dx, dz), trượt theo vật cản. o: fly bay qua địa hình và vật thấp, phase xuyên vật cản, swim bơi được, climb leo được vách, gates mở được cổng. */
  move(x, z, r, dx, dz, o = NONE, out = {}) {
    out.hit = false; out.ref = null; out.h = null; const L = this.level, hl = !!L.h, fly = !!o.fly, air = o.air ?? 0, footY = (o.y ?? (hl ? L.height(x, z) : 0)) + air, len = Math.hypot(dx, dz), st = Math.min(.25, Math.max(.08, r * .6)), n = Math.min(400, Math.max(1, Math.ceil(len / st - EPS))), q = Math.min(r, .45) * .9;
    const F = hl && !fly ? this.field(o.climb ? 2 : o.swim ? 1 : 0) : null, F2 = hl && !fly && air > .12 && !o.climb ? this.field(2) : null; let c = 0; const t = this.tmp;
    if (!o.phase) { c = this.gather(Math.min(x, x + dx) - r - .5, Math.min(z, z + dz) - r - .5, Math.max(x, x + dx) + r + .5, Math.max(z, z + dz) + r + .5); let k = 0; for (let i = 0; i < c; i++) { const h = t[i]; if (h.open || h.ref === o.self && o.self || (o.gates && h.kind === 'gate') || (fly && h.top < (o.y ?? 2.3)) || (air > .12 && h.top <= air + .35)) continue; t[k++] = h; } c = k; }
    dx /= n; dz /= n; const b = L.bounds;
    for (let i = 0; i < n; i++) {
      let nx = x + dx, nz = z + dz, bad = false;
      if (!hl && !fly && !this.box4(nx, nz, q) && this.box4(x, z, q)) { if (this.box4(nx, z, q)) nz = z; else if (this.box4(x, nz, q)) nx = x; else { nx = x; nz = z; } out.hit = true; }
      for (let it = 0; it < 6; it++) {
        bad = false;
        if (F) { const hop = F2 && L.height(nx, nz) <= footY + .25 && F2.at(nx, nz) >= EDGE - .002; const d = hop ? EDGE : F.at(nx, nz); if (d < EDGE - .002) { const g = Math.hypot(GX, GZ); bad = true; out.hit = true; if (g > .05) { const p = Math.min(.3, (EDGE - d) / g + .001) / g; nx += GX * p; nz += GZ * p; } } }
        for (let k = 0; k < c; k++) { const h = t[k]; if (pen(h, nx, nz, r) > .0015) { nx += PX; nz += PZ; bad = true; out.hit = true; out.ref = h.ref; out.h = h; } }
        if (!bad) break;
      }
      if (bad) { const v = this.viol(nx, nz, r, F, c); if (v > .03 && v >= this.viol(x, z, r, F, c) - EPS) break; } // kẹt giữa nhiều vật: đứng yên thay vì rung
      if (!hl && !fly && !L.walkable(nx, nz) && L.walkable(x, z)) break;
      x = nx; z = nz;
    }
    if (fly) { if (x < b.x0) x = b.x0; else if (x > b.x1) x = b.x1; if (z < b.z0) z = b.z0; else if (z > b.z1) z = b.z1; }
    out.x = x; out.z = z; return out;
  }
  viol(x, z, r, F, c) { let v = F ? EDGE - F.at(x, z) : 0; for (let k = 0; k < c; k++) { const p = pen(this.tmp[k], x, z, r); if (p > v) v = p; } return v; }
  // ---------- truy vấn ----------
  /** Vật cản chạm vòng tròn. */
  query(x, z, r, out = []) { const c = this.gather(x - r, z - r, x + r, z + r); let n = 0; for (let i = 0; i < c; i++) { const h = this.tmp[i]; if (pen(h, x, z, r) > 0) out[n++] = h; } out.length = n; return n; }
  /** Đứng được ở đây không (địa hình đi được, không chạm vật cản). */
  free(x, z, r = .4) { if (!this.level.walkable(x, z) || (this.level.h && this.edge(x, z) < Math.min(r * .6, EDGE))) return false; const c = this.gather(x - r, z - r, x + r, z + r); for (let i = 0; i < c; i++) { const h = this.tmp[i]; if (!h.open && h.kind !== 'ent' && pen(h, x, z, r) > .01) return false; } return true; }
  /** Tia từ a tới b. o: r nửa bề dày, y cao bao nhiêu mét so với mặt đất ở hai đầu (hoặc ya, yb cao độ tuyệt đối), ignore ref bỏ qua, skip(h) → true để bỏ qua. */
  ray(ax, az, bx, bz, o = NONE) {
    const L = this.level, r = o.r ?? .1, up = o.y ?? 1, dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz), ya = o.ya ?? L.height(ax, az) + up, yb = o.yb ?? L.height(bx, bz) + up; let best = 2, hit = null;
    const c = this.gather(Math.min(ax, bx) - r, Math.min(az, bz) - r, Math.max(ax, bx) + r, Math.max(az, bz) + r);
    for (let i = 0; i < c; i++) {
      const h = this.tmp[i]; if (h.open || (o.ignore != null && (h.ref === o.ignore || h === o.ignore)) || o.skip?.(h)) continue; let t;
      if (!h.box) { const ex = ax - h.x, ez = az - h.z, m = h.r + r, B = ex * dx + ez * dz, C = ex * ex + ez * ez - m * m; if (C <= 0) { t = B < 0 ? 0 : 2; } else { const A = dx * dx + dz * dz, D = B * B - A * C; if (D < 0 || A < 1e-9) continue; t = (-B - Math.sqrt(D)) / A; } }
      else { const ex = ax - h.x, ez = az - h.z, lx = ex * h.c - ez * h.s, lz = ex * h.s + ez * h.c, vx = dx * h.c - dz * h.s, vz = dx * h.s + dz * h.c, mx = h.hx + r, mz = h.hz + r; let t0 = 0, t1 = 1; if (Math.abs(vx) < 1e-9) { if (Math.abs(lx) > mx) continue; } else { let a = (-mx - lx) / vx, b = (mx - lx) / vx; if (a > b) [a, b] = [b, a]; if (a > t0) t0 = a; if (b < t1) t1 = b; } if (Math.abs(vz) < 1e-9) { if (Math.abs(lz) > mz) continue; } else { let a = (-mz - lz) / vz, b = (mz - lz) / vz; if (a > b) [a, b] = [b, a]; if (a > t0) t0 = a; if (b < t1) t1 = b; } if (t0 > t1) continue; t = t0; }
      if (t < 0 || t > 1 || t >= best) continue; h.y0 ??= L.height(h.x, h.z); if (ya + (yb - ya) * t > h.y0 + h.top) continue; best = t; hit = h;
    }
    // địa hình nhô cao hơn đường bay, hoặc tường của màn trong nhà
    const wall = L.blocksSight ? (x, z) => L.blocksSight(x, z) : L.indoor ? (x, z) => !L.walkable(x, z) : null; if (o.terrain !== false && (L.h || wall)) { const n = Math.max(1, Math.ceil(len / .7)), m = Math.min(best, 1); for (let i = 1; i <= n; i++) { const t = i / n, x = ax + dx * t, z = az + dz * t; if (t - 1 / n >= m) break; if (wall ? wall(x, z) : L.height(x, z) > ya + (yb - ya) * t + .02) { let lo = (i - 1) / n, hi = t; for (let k = 0; k < 5; k++) { const q = (lo + hi) / 2, X = ax + dx * q, Z = az + dz * q; if (wall ? wall(X, Z) : L.height(X, Z) > ya + (yb - ya) * q + .02) hi = q; else lo = q; } if (lo < best) { best = lo; hit = null; return { t: lo, x: ax + dx * lo, z: az + dz * lo, ref: null, h: null }; } break; } } }
    return best <= 1 ? { t: best, x: ax + dx * best, z: az + dz * best, ref: hit.ref, h: hit } : null;
  }
  /** Nhìn thấy nhau: tường, cổng đóng, đá lớn và sườn đồi che khuất; thân cây nhỏ thì không. */
  los(ax, az, bx, bz, y = 1.3) { return !this.ray(ax, az, bx, bz, { y, r: .02, skip: thin }); }
}
const thin = (h) => h.kind === 'ent' || (h.kind === 'prop' && h.r < .95);
