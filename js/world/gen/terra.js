// BỘ SINH ĐẢO, phần 1: dáng bờ biển, vùng đất, độ cao gốc, sông hồ. Mọi thứ tính theo mét, gốc ở giữa đảo.
//  Bố cục gốc vẽ trong "khung đảo" (u đông, v bắc, 1 đơn vị = 200 m), rồi lật gương + xoay nhẹ theo seed nên phương bắc luôn lạnh.
import { RNG } from '../../core/rng.js';
import { Noise } from '../../core/noise.js';
import { BIOME_LIST } from '../../data/biomes.js';
import { clamp, lerp, smooth, TAU } from '../../core/util.js';
import { bil, blur, edt, signedField } from './grid.js';
export const B = Object.fromEntries(BIOME_LIST.map((b, i) => [b, i]));
export const UNIT = 200, CG = 4; // CG: ô lưới thô (m)
export const LAND = ['forest', 'meadow', 'autumn', 'swamp', 'snow', 'ash', 'grave', 'dunes'];
// tâm các vùng: [u, v, sức lấn]
const SITES = {
  forest: [[0, -.72, 1.18], [-.30, -.55, 1], [.14, -.44, .95]], meadow: [[.55, -.58, 1.08], [.44, -.27, .92]], autumn: [[-.66, -.26, 1.08], [-.40, -.14, .9], [-.68, -.52, .8]], dunes: [[.80, -.08, 1.08], [.60, .12, .9]],
  grave: [[.03, .02, 1.02], [.02, .22, .85]], swamp: [[-.76, .24, 1.08], [-.48, .26, .92], [-.62, .48, .85]], snow: [[-.12, .66, 1.16], [.14, .55, .95], [-.38, .74, .95], [-.04, .88, 1]], ash: [[.66, .58, 1.12], [.50, .42, .9], [.40, .78, .92]],
};
// bề rộng bãi cát, đất vào nhanh hay chậm (m), bậc thang vách đá (độ dốc riêng của từng vùng)
const COAST = { forest: [13, 15], meadow: [14, 15], autumn: [6, 9], dunes: [15, 15], grave: [7, 10], swamp: [2, 12], snow: [2, 7], ash: [1, 7] };
const TERR = { forest: -.16, meadow: -.42, autumn: .10, dunes: -.5, grave: -.02, swamp: -1, snow: .30, ash: .08 };
const RIVERS = [
  { w: [4.6, 7.6], p: [[-.20, .47], [-.17, .30], [-.27, .10], [-.17, -.12], [-.25, -.34], [-.17, -.55], [-.33, -.80], [-.42, -1.12]] },
  { w: [4.2, 7], p: [[.20, .40], [.27, .20], [.33, .02], [.27, -.16], [.33, -.38], [.55, -.42], [.70, -.62], [.86, -.92]] },
];
const LAKES = [ // [vùng, u, v, bán kính, sâu]
  ['forest', .19, -.66, 15, 1.7], ['meadow', .62, -.44, 11, 1.5], ['autumn', -.55, -.34, 12, 1.6], ['dunes', .74, .03, 9.5, 1.3], ['snow', -.02, .50, 15, 1.5], ['snow', -.34, .60, 12, 1.4], ['grave', .16, .16, 9, 1.4], ['swamp', -.62, .30, 13, 1.25],
];
export const STEP = 2.4; // chiều cao một bậc vách

export class Terra {
  constructor(L, seed) {
    this.L = L; this.n = L.n; this.seed = seed; const r = this.r = new RNG(seed).fork('đảo'); this.N = new Noise(seed ^ 0x51ed); this.M = new Noise(seed ^ 0x9e37);
    this.mir = r.chance(.5) ? -1 : 1; this.rot = r.range(-.44, .44); this.ca = Math.cos(this.rot); this.sa = Math.sin(this.rot);
    this.sites = []; for (const b of LAND) for (const [u, v, k] of SITES[b]) { const [x, z] = this.pt(u + r.range(-.05, .05), v + r.range(-.05, .05)); this.sites.push({ b: B[b], x, z, k: k * r.range(.93, 1.07) }); }
    this.windA = r.range(-.5, .5) + (r.chance(.5) ? 0 : 1.2);
  }
  /** Khung đảo → thế giới. */
  pt(u, v) { u *= this.mir; return [(u * this.ca - v * this.sa) * UNIT, -(u * this.sa + v * this.ca) * UNIT]; }
  /** Thế giới → khung đảo. */
  uv(x, z) { const X = x / UNIT, Y = -z / UNIT; return [(X * this.ca + Y * this.sa) * this.mir, -X * this.sa + Y * this.ca]; }
  // ---------- bờ biển ----------
  /** Khoảng cách gần đúng tới bờ (m), dương là đất liền. */
  landF(x, z) {
    const { N, M } = this, wx = x + 16 * N.s2(x * .009, z * .009) + 5 * N.s2(x * .03, z * .03 + 50), wz = z + 16 * N.s2(x * .009 + 70, z * .009) + 5 * N.s2(x * .03 - 50, z * .03), r = Math.hypot(wx, wz) + 1e-3, ux = wx / r, uz = wz / r, a = Math.abs(wx), b = Math.abs(wz), rs = Math.pow(a ** 2.7 + b ** 2.7, 1 / 2.7);
    let f = 197 + 15 * M.s2(ux * 1.2 + 7, uz * 1.2) + 9 * M.s2(ux * 2.6, uz * 2.6 + 9) - rs + 9 * M.s2(x * .024, z * .024) + 3.6 * M.s2(x * .062, z * .062) + 1.4 * M.s2(x * .15, z * .15);
    for (const c of this.capes) { const d = c.r - Math.hypot(wx - c.x, wz - c.z); f = smax(f, d, 14); }
    for (const c of this.bays) { const d = Math.hypot((wx - c.x) * c.cx + (wz - c.z) * c.sx, ((wz - c.z) * c.cx - (wx - c.x) * c.sx) * c.sq) - c.r; f = smin(f, d, 12); }
    f = smin(f, 222 + 5 * M.s2(x * .03, z * .03 + 9) - Math.max(Math.abs(x), Math.abs(z)), 8);
    for (const c of this.isles) { const d = c.r - Math.hypot(x - c.x, (z - c.z) * c.sq) + 2.6 * M.s2(x * .09, z * .09) + 1.2 * M.s2(x * .2, z * .2); if (d > f) f = d; }
    return f;
  }
  coast() { // chọn vịnh, mũi đất, đảo nhỏ theo góc quanh đảo
    const r = this.r, [sx, sz] = this.pt(0, -1), sA = Math.atan2(sz, sx), used = []; this.capes = []; this.bays = []; this.isles = [];
    const free = (a, g) => used.every((q) => Math.abs(Math.atan2(Math.sin(a - q), Math.cos(a - q))) > g), at = (a, d) => { const c = Math.cos(a), s = Math.sin(a), k = d / Math.pow(Math.abs(c) ** 2.7 + Math.abs(s) ** 2.7, 1 / 2.7); return [c * k, s * k]; };
    // vịnh khởi đầu lệch một bên chỗ tỉnh dậy, sau đó 3–4 vịnh nữa
    const bay = (a, rad, sq) => { used.push(a); const [x, z] = at(a, 199 + rad * .35); this.bays.push({ x, z, r: rad, cx: -Math.sin(a), sx: Math.cos(a), sq }); };
    this.side = r.chance(.5) ? 1 : -1; bay(sA + this.side * .30, r.range(24, 30), r.range(.8, 1.15)); used.push(sA);
    for (let i = 0, k = r.int(3, 4); i < 40 && k; i++) { const a = r.range(0, TAU); if (free(a, .62)) { bay(a, r.range(24, 38), r.range(.7, 1.3)); k--; } }
    for (let i = 0, k = r.int(3, 4); i < 40 && k; i++) { const a = r.range(0, TAU); if (free(a, .42)) { used.push(a); const [x, z] = at(a, r.range(188, 200)); this.capes.push({ x, z, r: r.range(20, 29) }); k--; } }
    for (let i = 0, k = r.int(4, 6); i < 200 && k; i++) { const a = r.range(0, TAU), rad = r.range(6, 11.5), [x, z] = at(a, r.range(212, 232)); if (Math.max(Math.abs(x), Math.abs(z)) > 230 - rad || this.isles.some((o) => Math.hypot(o.x - x, o.z - z) < 34)) continue; let gap = 0; for (let q = 0; q < 8; q++) gap = Math.max(gap, this.landF(x + Math.cos(q * .785) * (rad + 5), z + Math.sin(q * .785) * (rad + 5))); if (gap > -4) continue; this.isles.push({ x, z, r: rad, sq: r.range(.7, 1.3) }); k--; }
  }
  async shape(S) {
    this.coast(); const { n, L } = this, F = this.F = new Float32Array(n * n); await S.rows(n, (j) => { for (let i = 0; i < n; i++) F[j * n + i] = this.landF(i + L.x0, j + L.z0); });
    const m = new Uint8Array(n * n); for (let k = 0; k < m.length; k++) m[k] = F[k] > 0 ? 1 : 0; await S.tick();
    // bỏ vụn: hồ kẹt trong đất liền do nhiễu thì lấp, mảnh đất li ti thì xoá
    const dc = this.dc = signedField(m, n, n); await S.tick(); blur(dc, n, n, 2); await S.tick();
  }
  // ---------- vùng đất ----------
  regions() {
    const { L, N, sites } = this, w = this.cw = L.size / CG + 1, K = LAND.length, W = this.W = Array.from({ length: K }, () => new Float32Array(w * w)), D = new Float32Array(K), li = new Int8Array(16).fill(-1); LAND.forEach((b, i) => { li[B[b]] = i; }); this.li = li; this.gap = new Float32Array(w * w);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = i * CG + L.x0, z = j * CG + L.z0, px = x + 24 * N.s2(x * .0105 + 3, z * .0105) + 8 * N.s2(x * .031, z * .031 + 7), pz = z + 24 * N.s2(x * .0105, z * .0105 + 31) + 8 * N.s2(x * .031 + 21, z * .031); D.fill(1e9);
      for (const s of sites) { const d = Math.hypot(px - s.x, pz - s.z) / s.k - (s.k - 1) * 30, q = li[s.b]; if (d < D[q]) D[q] = d; }
      let lo = 1e9, lo2 = 1e9; for (let q = 0; q < K; q++) { if (D[q] < lo) { lo2 = lo; lo = D[q]; } else if (D[q] < lo2) lo2 = D[q]; } let sum = 0; for (let q = 0; q < K; q++) { const v = Math.exp(-(D[q] - lo) / 8); W[q][j * w + i] = v; sum += v; } for (let q = 0; q < K; q++) W[q][j * w + i] /= sum; this.gap[j * w + i] = lo2 - lo;
    }
  }
  /** Vùng đất tại điểm (chỉ số trong BIOME_LIST), chưa tính bãi cát và biển. */
  zone(x, z) { const { W, cw, L } = this, u = (x - L.x0) / CG, v = (z - L.z0) / CG; let b = 0, s = -1; for (let q = 0; q < W.length; q++) { const t = bil(W[q], cw, cw, u, v); if (t > s) { s = t; b = q; } } return B[LAND[b]]; }
  // ---------- độ cao gốc ----------
  relief(b, x, z) {
    const { N, M } = this;
    switch (b) {
      case 0: return 1.75 + 1.35 * N.s2(x * .017, z * .017) + .5 * N.s2(x * .041, z * .041) + 2.1 * smooth(.30, .62, M.s2(x * .021 + 5, z * .021)); // rừng: đồi thoải, vài gò đá
      case 1: return 1.95 + 1.55 * N.s2(x * .0125 + 9, z * .0125) + .4 * N.s2(x * .034, z * .034 + 4); // đồng hoa: đồi rộng
      case 2: return 3.3 + 2.3 * N.s2(x * .0165 - 7, z * .0165) + .55 * N.s2(x * .04, z * .04 - 8); // rừng thu: bậc thềm
      case 3: return .40 + .58 * N.s2(x * .046, z * .046 + 13) + .30 * N.s2(x * .11 + 3, z * .11); // đầm lầy: vũng nông xen gò
      case 4: { let m = 0; for (const s of this.sites) if (s.b === B.snow) { const d = ((x - s.x) ** 2 + (z - s.z) ** 2) / (62 * 62); if (d < 6) m = Math.max(m, Math.exp(-d * 1.25) * s.k); } return 2.9 + 7.4 * m + 2.0 * N.s2(x * .021 + 40, z * .021) + .5 * N.s2(x * .05, z * .05); } // khối núi
      case 5: return 3.1 + 1.7 * N.s2(x * .019, z * .019 + 60) + .5 * N.s2(x * .05 + 8, z * .05); // đất tro
      case 6: return 3.0 + 1.0 * N.s2(x * .021 + 77, z * .021) + .35 * N.s2(x * .055, z * .055); // nghĩa địa
      default: { // cồn cát: sống cồn bất đối xứng chạy vuông góc hướng gió
        const c = Math.cos(this.windA), s = Math.sin(this.windA), u = x * c + z * s, v = z * c - x * s, t = u * .046 + .62 * N.s2(v * .013, u * .011) + .16 * N.s2(v * .045, u * .03), f = t - Math.floor(t), w = f < .68 ? f / .68 : (1 - f) / .32, a = .45 + .55 * smooth(-.5, .5, M.s2(x * .014, z * .014)); return 1.55 + 2.5 * a * w * w * (3 - 2 * w) + .5 * N.s2(x * .015, z * .015); }
    }
  }
  async heights(S) {
    const { n, L, W, cw, dc, N, M } = this, h = L.h, E = new Float32Array(n * n), T = new Float32Array(n * n), K = LAND.length, w = new Float32Array(K), co = LAND.map((b) => COAST[b]), te = LAND.map((b) => TERR[b]); this.sand = new Float32Array(n * n);
    await S.rows(n, (j) => {
      for (let i = 0; i < n; i++) {
        const k = j * n + i, d = dc[k], x = i + L.x0, z = j + L.z0; if (d < -26) { E[k] = 0; T[k] = 0; this.sand[k] = 0; continue; } let e = 0, t = 0, bw = 0, fast = 0, sum = 0;
        for (let q = 0; q < K; q++) { w[q] = bil(W[q], cw, cw, i / CG, j / CG); if (w[q] < .025) w[q] = 0; sum += w[q]; }
        for (let q = 0; q < K; q++) if (w[q]) { const v = w[q] / sum; if (d > 0) e += v * this.relief(q, x, z); t += v * te[q]; bw += v * co[q][0]; fast += v * co[q][1]; }
        const wob = 1 + .45 * M.s2(x * .022 + 90, z * .022); this.sand[k] = bw * wob; T[k] = d > 0 ? smooth(.0, .24, t + .52 * M.s2(x * .0155, z * .0155 + 44)) * smooth(bw * wob * .6 + 4, bw * wob * .6 + fast + 6, d) : 0;
        E[k] = d > 0 ? lerp(.075 * d + .02, e, smooth(bw * wob * .55, bw * wob * .55 + fast, d)) : 0;
      }
    });
    // bậc thềm: đường đồng mức thành vách dựng rộng ~2 m, xen những đoạn dốc thoải đi được
    await S.rows(n, (j) => {
      for (let i = 0; i < n; i++) {
        const k = j * n + i, d = dc[k]; if (d <= 0) { h[k] = -(.115 * -d + .0052 * d * d * (d > -14 ? 1 : 0) + (d <= -14 ? 1.02 : 0)); if (h[k] < -4.6) h[k] = -4.6; continue; }
        let v = E[k]; if (T[k] > .02 && i > 1 && j > 1 && i < n - 2 && j < n - 2) { const gx = (E[k + 2] - E[k - 2]) / 4, gz = (E[k + 2 * n] - E[k - 2 * n]) / 4, g = Math.hypot(gx, gz) + .012, q = (v - 1.05) / STEP, c = Math.floor(q), s = smooth(-1.05, 1.05, (q - c - .5) * STEP / g); v = lerp(v, 1.05 + (c + s) * STEP, T[k]); }
        h[k] = v + smooth(2, 9, d) * (.10 * N.s2(i * .11, j * .11) + .045 * N.s2(i * .27, j * .27));
      }
    });
    this.T = T;
  }
  // ---------- sông, hồ ----------
  /** Đường cong mượt qua các điểm, lấy mẫu mỗi mét, thêm uốn khúc. */
  curve(pts, wig, seed) {
    const P = [pts[0], ...pts, pts[pts.length - 1]], o = []; for (let i = 1; i < P.length - 2; i++) { const [a, b, c, d] = [P[i - 1], P[i], P[i + 1], P[i + 2]], m = Math.max(4, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]))); for (let s = 0; s < m; s++) { const t = s / m, t2 = t * t, t3 = t2 * t, f = (A, B2, C, D) => .5 * (2 * B2 + (C - A) * t + (2 * A - 5 * B2 + 4 * C - D) * t2 + (3 * B2 - A - 3 * C + D) * t3); o.push([f(a[0], b[0], c[0], d[0]), f(a[1], b[1], c[1], d[1])]); } } o.push(P[P.length - 1]);
    const { M } = this, q = o.map((p) => [...p]); for (let i = 1; i < o.length - 1; i++) { const tx = o[i + 1][0] - o[i - 1][0], tz = o[i + 1][1] - o[i - 1][1], l = Math.hypot(tx, tz) || 1, e = Math.min(1, i / 25, (o.length - 1 - i) / 20) * (wig * M.s2(i * .019, seed) + wig * .3 * M.s2(i * .06, seed + 9)); q[i][0] = o[i][0] - tz / l * e; q[i][1] = o[i][1] + tx / l * e; } return q;
  }
  async water(S) {
    const { L, n, r, M } = this, h = L.h; L.rivers = []; L.lakes = []; this.wet = new Float32Array(n * n).fill(99); // wet: khoảng cách tới mép nước ngọt
    let id = 0; for (const R of RIVERS) {
      id++; const pts = R.p.map(([u, v], i) => this.pt(u + r.range(-.045, .045) * (i ? 1 : .5), v + r.range(-.03, .03))), c = this.curve(pts, 9, id * 31), len = c.length, best = new Map(); let end = len; for (let i = Math.floor(len * .6); i < len; i++) { const k = L.idx(c[i][0], c[i][1]); if (this.dc[k] < -9) { end = i; break; } } c.length = end; const fords = []; for (let s = r.range(18, 34); s < end - 14; s += r.range(36, 56)) fords.push(Math.round(s));
      const river = { pts: c, w: R.w, fords: [] }; for (const f of fords) river.fords.push({ x: c[f][0], z: c[f][1] });
      for (let s = 0; s < end; s++) { const [cx, cz] = c[s], half = lerp(R.w[0], R.w[1], s / len) / 2 * (1 + .22 * M.s2(s * .035, id * 7)), rad = 17; const i0 = Math.max(0, Math.floor(cx - L.x0 - rad)), i1 = Math.min(n - 1, Math.ceil(cx - L.x0 + rad)), j0 = Math.max(0, Math.floor(cz - L.z0 - rad)), j1 = Math.min(n - 1, Math.ceil(cz - L.z0 + rad)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = Math.hypot(i + L.x0 - cx, j + L.z0 - cz) - half; if (d > rad - half) continue; const k = j * n + i, o = best.get(k); if (!o || d < o[0]) best.set(k, [d, s, half]); } if ((s & 63) === 63) await S.tick(); }
      for (const [k, [d, s, half]] of best) {
        const x = k % n + L.x0, z = ((k / n) | 0) + L.z0; let fd = 99; for (const f of fords) fd = Math.min(fd, Math.abs(s - f)); const shallow = 1 - smooth(2.6, 7, fd), depth = lerp(1.12 + .3 * M.s2(s * .04, id * 5 + 3), .40, shallow) * smooth(-2, 14, s), e = -d / half;
        const slope = lerp(.62, .30, smooth(-.35, .25, M.s2(x * .035 + 8, z * .035))), bank = d < 0 ? -depth * (1 - (1 - e) ** 2) - .02 : d * slope * (1 + d * .03); h[k] = smin(h[k], bank, .28); if (d < this.wet[k]) this.wet[k] = d;
      }
      L.rivers.push(river); await S.tick();
    }
    for (const [b, u, v, rad, dep] of LAKES) {
      let [x, z] = this.pt(u + r.range(-.05, .05), v + r.range(-.04, .04)); const R = rad * r.range(.88, 1.15); let ok = false; for (let q = 0; q < 24 && !ok; q++) { ok = this.zone(x, z) === B[b] && this.dc[L.idx(x, z)] > R + 13; if (!ok) [x, z] = this.pt(u + r.range(-.12, .12), v + r.range(-.12, .12)); } if (!ok) continue; const sq = r.range(.7, 1.35), a = r.range(0, 3), ca = Math.cos(a), sa = Math.sin(a), lake = { x, z, r: R, biome: b }; L.lakes.push(lake); const o = R * 1.5 + 16, ice = b === 'snow';
      for (let j = Math.max(0, Math.floor(z - L.z0 - o)); j <= Math.min(n - 1, z - L.z0 + o); j++) for (let i = Math.max(0, Math.floor(x - L.x0 - o)); i <= Math.min(n - 1, x - L.x0 + o); i++) {
        const px = i + L.x0 - x, pz = j + L.z0 - z, X = (px * ca + pz * sa) * sq, Z = (pz * ca - px * sa) / sq, d = Math.hypot(X, Z) - R + R * .26 * M.s2(px * .055 + x, pz * .055) + 1.1 * M.s2(px * .17, pz * .17 + x), k = j * n + i; if (d > 15) continue;
        let v2 = d < 0 ? -dep * (1 - Math.exp(d / 3.4)) : d * lerp(.42, .24, smooth(-.4, .4, M.s2(px * .04, pz * .04 + 3))) * (1 + d * .035);
        if (ice && d < -1.2) { const fl = M.s2(px * .115 + 40, pz * .115), g = Math.abs(M.s2(px * .07, pz * .07 + 12)); if (fl > -.25 && g > .11) v2 = .085; } // mảng băng nổi, nứt thành từng tấm
        h[k] = smin(h[k], v2, d < 0 ? .02 : .3); if (d < this.wet[k]) this.wet[k] = d;
      } await S.tick();
    }
  }
  /** Khe dung nham trong Đất Tro. */
  lava() {
    const { L, n, W, cw, M, dc } = this, h = L.h, q = this.li[B.ash]; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const w = bil(W[q], cw, cw, i / CG, j / CG); if (w < .6) continue; const k = j * n + i; if (dc[k] < 12) continue; const x = i + L.x0, z = j + L.z0, c = Math.abs(M.s2(x * .0205 + 3, z * .0205)), m = smooth(.02, .30, M.s2(x * .017 + 60, z * .017)) * smooth(.6, .85, w), wd = .075 * m; if (wd <= .004) continue; const e = c / wd; h[k] = e < 1 ? smin(h[k], -1.25 * (1 - e * e) - .05, .2) : smin(h[k], (c - wd) * 34, .4); }
  }
}
export const smin = (a, b, k) => { const t = clamp(.5 + .5 * (b - a) / k); return lerp(b, a, t) - k * t * (1 - t); };
export const smax = (a, b, k) => -smin(-a, -b, k);
void edt;
