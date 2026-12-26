// BỘ ĐỒ NGHỀ TỔNG HỢP ÂM: thuần toán, không đụng WebAudio nên chạy được trong Worker, luồng chính và Node.
// Mỗi âm là một Snd: xếp chồng các lớp (nhiễu lọc, dao động, cộng hưởng, dây gảy, giọng) rồi finish() để chuẩn hoá độ lớn.
export const TAU = Math.PI * 2;
const B = 16; // số mẫu mỗi nhịp điều khiển (đường bao, tần số lọc)
export const mtof = (m) => 440 * 2 ** ((m - 69) / 12);
export const db = (d) => 10 ** (d / 20);

export class Rng {
  constructor(s) { this.s = (s >>> 0) || 1; }
  u() { let t = (this.s = (this.s + 0x6D2B79F5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  r(a, b) { return a + (b - a) * this.u(); }
  i(a, b) { return a + Math.floor(this.u() * (b - a + 1)); }
  b() { return this.u() * 2 - 1; }
  g() { return (this.u() + this.u() + this.u() + this.u() - 2) * 1.73; }
  p(k) { return this.u() < k; }
  pick(a) { return a[Math.floor(this.u() * a.length)]; }
  /** Nhân ngẫu nhiên quanh 1: j(.1) → .9..1.1 */
  j(k) { return 1 + this.b() * k; }
}
export const hash = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return h >>> 0; };

// ---- Đường cong theo thời gian: tham số nào cũng nhận số hoặc hàm (t giây) → giá trị ----
export const L = (...a) => (t) => { if (t <= a[0]) return a[1]; const n = a.length; for (let i = 2; i < n; i += 2) if (t < a[i]) return a[i - 1] + (a[i + 1] - a[i - 1]) * (t - a[i - 2]) / (a[i] - a[i - 2]); return a[n - 1]; };
export const X = (...a) => (t) => { if (t <= a[0]) return a[1]; const n = a.length; for (let i = 2; i < n; i += 2) if (t < a[i]) return a[i - 1] * (a[i + 1] / a[i - 1]) ** ((t - a[i - 2]) / (a[i] - a[i - 2])); return a[n - 1]; };
/** Tăng trong a giây rồi tắt dần theo hằng số d. */
export const AD = (a, d) => (t) => t < a ? t / a : Math.exp(-(t - a) / d);
/** Vồng mềm: lên trong a, giữ tới b, xuống hết ở c. */
export const HUMP = (a, b, c) => (t) => t <= 0 || t >= c ? 0 : t < a ? Math.sin(Math.PI / 2 * t / a) ** 2 : t < b ? 1 : Math.cos(Math.PI / 2 * (t - b) / (c - b)) ** 2;
export const mul = (f, g) => (t) => at(f, t) * at(g, t);
export const wob = (base, dep, hz, ph = 0) => (t) => at(base, t) * (1 + dep * Math.sin(TAU * hz * t + ph));
const at = (p, t) => typeof p === 'number' ? p : p(t);

const pool = []; const take = (n) => { let b = pool.pop(); if (!b || b.length < n) b = new Float32Array(Math.max(n, 65536)); b.fill(0, 0, n); return b; }, give = (b) => { if (pool.length < 6) pool.push(b); };

/** Lọc SVF (dạng hình thang, ổn định khi tần số chạy). type: lp hp bp(đỉnh = 1) nt pk ls hs */
export function svf(x, n, sr, type, f, q = .707, gdb = 0) {
  let z1 = 0, z2 = 0, a1 = 0, a2 = 0, a3 = 0, m0 = 0, m1 = 0, m2 = 0; const dyn = typeof f !== 'number' || typeof q !== 'number', A = 10 ** (gdb / 40);
  for (let i = 0; i < n; i += B) {
    if (i === 0 || dyn) {
      const t = i / sr, fc = Math.min(sr * .46, Math.max(8, at(f, t))), qq = Math.max(.05, at(q, t)); let g = Math.tan(Math.PI * fc / sr), k = 1 / qq;
      if (type === 'pk') k = 1 / (qq * A); else if (type === 'ls') g /= Math.sqrt(A); else if (type === 'hs') g *= Math.sqrt(A);
      a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2;
      if (type === 'lp') { m0 = 0; m1 = 0; m2 = 1; } else if (type === 'bp') { m0 = 0; m1 = k; m2 = 0; } else if (type === 'hp') { m0 = 1; m1 = -k; m2 = -1; } else if (type === 'nt') { m0 = 1; m1 = -k; m2 = 0; }
      else if (type === 'pk') { m0 = 1; m1 = k * (A * A - 1); m2 = 0; } else if (type === 'ls') { m0 = 1; m1 = k * (A - 1); m2 = A * A - 1; } else { m0 = A * A; m1 = k * (1 - A) * A; m2 = 1 - A * A; }
    }
    const e = i + B < n ? i + B : n;
    for (let j = i; j < e; j++) { const v0 = x[j], v3 = v0 - z2, v1 = a1 * z1 + a2 * v3, v2 = z2 + a2 * z1 + a3 * v3; z1 = 2 * v1 - z1; z2 = 2 * v2 - z2; x[j] = m0 * v0 + m1 * v1 + m2 * v2; }
  }
}
/** Nhiễu: col 0 trắng, 1 hồng, 2 nâu. */
export function fillNoise(x, n, seed, col = 0) {
  let s = (seed | 0) || 88172645, b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < n; i++) {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5; const w = s * 4.656612873e-10;
    if (col === 0) x[i] = w; else if (col === 1) { b0 = .99765 * b0 + w * .0990460; b1 = .963 * b1 + w * .2965164; b2 = .57 * b2 + w * 1.0526913; x[i] = (b0 + b1 + b2 + w * .1848) * .42; } else { b0 = .9965 * b0 + w * .084; x[i] = b0 * 1.6; }
  }
}

export class Snd {
  constructor(sr, dur, seed, ch = 1) { this.sr = sr; this.n = Math.ceil(dur * sr); this.L = new Float32Array(this.n); this.R = ch > 1 ? new Float32Array(this.n) : null; this.r = new Rng(seed); }
  /** Trộn lớp x vào âm: env theo thời gian của lớp, pan −1..1 (chỉ khi âm nổi). */
  mix(x, n, t0, env = 1, g = 1, pan = 0) {
    const sr = this.sr, o = Math.round(t0 * sr), l = this.L, r = this.R, s0 = Math.max(0, -o), m = Math.min(n, this.n - o); if (m <= s0) return this;
    const pa = (pan + 1) * Math.PI / 4, gl = r ? Math.cos(pa) * 1.414 : 1, gr = Math.sin(pa) * 1.414; let e0 = at(env, s0 / sr) * g;
    for (let i = s0; i < m; i += B) { const e = Math.min(m, i + B), e1 = at(env, e / sr) * g, d = (e1 - e0) / (e - i); for (let j = i; j < e; j++) { const v = x[j] * e0; e0 += d; l[o + j] += v * gl; if (r) r[o + j] += v * gr; } e0 = e1; }
    return this;
  }
  len(dur, t0) { return Math.max(0, Math.min(Math.ceil(dur * this.sr), this.n - Math.round(t0 * this.sr))); }
  filt(x, n, F) { if (F) for (const f of F) svf(x, n, this.sr, f[0], f[1], f[2], f[3]); }

  /** Nhiễu lọc. o: {col, f:[[kiểu, tần số, q, dB]…], g, pan} */
  noise(t0, dur, env, o = {}) { const n = this.len(dur, t0), x = take(n); fillNoise(x, n, this.r.u() * 4e9 | 0, o.col ?? 0); this.filt(x, n, o.f); this.mix(x, n, t0, env, o.g ?? 1, o.pan); give(x); return this; }

  /** Dao động nhiều hài. f: Hz; o: {h:[biên độ hài], vib:[Hz, nửa cung, trễ], fm:[tỉ lệ, chỉ số], f:[lọc], g, pan, ph} */
  tone(t0, dur, f, env, o = {}) {
    const sr = this.sr, n = this.len(dur, t0), x = take(n), h = o.h, K = h ? h.length : 1, vib = o.vib, fm = o.fm; let ph = o.ph ?? 0, pm = 0, inc = 0;
    const fq = (t) => { let v = at(f, t); if (vib) v *= 2 ** (at(vib[1], t) / 12 * Math.sin(TAU * vib[0] * t) * Math.min(1, Math.max(0, (t - (vib[2] ?? 0)) * 4))); return v * TAU / sr; };
    let i0 = fq(0);
    for (let i = 0; i < n; i += B) {
      const e = Math.min(n, i + B), i1 = fq(e / sr), d = (i1 - i0) / (e - i); inc = i0; const I = fm ? at(fm[1], i / sr) : 0;
      for (let j = i; j < e; j++) {
        if (fm) { x[j] = Math.sin(ph + I * Math.sin(pm)); pm += inc * fm[0]; if (pm > TAU) pm -= TAU; }
        else if (K === 1) x[j] = Math.sin(ph);
        else { const s1 = Math.sin(ph), c2 = 2 * Math.cos(ph); let a = 0, b = s1, y = h[0] * s1; for (let k = 1; k < K; k++) { const c = c2 * b - a; a = b; b = c; y += h[k] * c; } x[j] = y; }
        ph += inc; if (ph > TAU) ph -= TAU; inc += d;
      }
      i0 = i1;
    }
    this.filt(x, n, o.f); this.mix(x, n, t0, env, o.g ?? 1, o.pan); give(x); return this;
  }

  /** Gõ vào vật cộng hưởng. M: [[Hz, t60 giây, biên độ]…]; o: {hit: giây chạm, nz: 0..1 độ rè, f, g, env, pan, j: lệch ngẫu nhiên từng mode} */
  modes(t0, dur, M, o = {}) {
    const sr = this.sr, n = this.len(dur, t0), x = take(n), R = this.r, m = Math.max(2, Math.round((o.hit ?? .001) * sr)), ex = take(m), nz = o.nz ?? .2; let sum = 0;
    for (let i = 0; i < m; i++) { const w = Math.sin(Math.PI * (i + .5) / m) ** 2; ex[i] = w * (1 - nz + nz * 2.2 * R.b()); sum += w; } for (let i = 0; i < m; i++) ex[i] /= sum;
    for (const [f, t60, a] of M) {
      const fr = f * R.j(o.j ?? .012); if (fr > sr * .45) continue; const w = TAU * fr / sr, rr = Math.exp(-6.9078 / (t60 * sr)), b1 = 2 * rr * Math.cos(w), b2 = -rr * rr, g = a * Math.sin(w); let y1 = 0, y2 = 0; const last = Math.min(n, m + Math.ceil(t60 * sr * 1.25));
      for (let i = 0; i < last; i++) { const y = b1 * y1 + b2 * y2 + (i < m ? g * ex[i] : 0); y2 = y1; y1 = y; x[i] += y; }
    }
    this.filt(x, n, o.f); this.mix(x, n, t0, o.env ?? 1, o.g ?? 1, o.pan); give(ex); give(x); return this;
  }

  /** Dây gảy (Karplus–Strong mở rộng): hai hướng rung lệch nhau, tắt dần theo tần số, thùng đàn. o: {t60, th: t60 ở 5 kHz, pos, soft: giây chạm, nz, det: cent, body:[[f,q,g]…], stiff, g, pan, env} */
  string(t0, f, dur, o = {}) {
    const sr = this.sr, n = this.len(dur, t0), x = take(n), R = this.r;
    this.ks(x, n, f, o, 1); if (o.det) this.ks(x, n, f * 2 ** (o.det / 1200), { ...o, t60: (o.t60 ?? 2) * 1.7, pos: (o.pos ?? .15) * 1.3 }, .42);
    if (o.nail) { const m = Math.min(n, Math.round(.012 * sr)), y = take(m); fillNoise(y, m, R.u() * 4e9 | 0); svf(y, m, sr, 'bp', o.nailF ?? 3400, 1.1); for (let i = 0; i < m; i++) x[i] += y[i] * o.nail * Math.exp(-i / sr / .0025); give(y); }
    if (o.body) { const d = take(n); for (const [bf, bq, bg] of o.body) { const y = take(n); y.set(x.subarray(0, n)); svf(y, n, sr, 'bp', bf, bq); for (let i = 0; i < n; i++) d[i] += y[i] * bg; give(y); } for (let i = 0; i < n; i++) x[i] = x[i] * (o.dry ?? .75) + d[i]; give(d); }
    this.filt(x, n, o.f); this.mix(x, n, t0, o.env ?? 1, o.g ?? 1, o.pan); give(x); return this;
  }
  ks(out, n, f, o, amp) {
    const sr = this.sr, R = this.r, w0 = TAU * f / sr, wh = TAU * Math.min(5000, sr * .3) / sr, t1 = o.t60 ?? 2, t2 = Math.min(t1, o.th ?? .5), G = (t) => 10 ** (-3 / (f * t)); // độ lợi mỗi vòng
    const want = G(t2) / G(t1), mag = (a, w) => (1 - a) / Math.sqrt(1 + a * a - 2 * a * Math.cos(w)); let lo = 0, hi = .95;
    for (let i = 0; i < 30; i++) { const a = (lo + hi) / 2; if (mag(a, wh) / mag(a, w0) > want) lo = a; else hi = a; }
    const a = (lo + hi) / 2, g = Math.min(.99999, G(t1) / mag(a, w0)) * (1 - a), pd = Math.atan2(a * Math.sin(w0), 1 - a * Math.cos(w0)) / w0; // trễ pha của lọc
    const S = o.stiff ?? 0, c = -S, sN = S ? 4 : 0, apd = S ? (() => { const s = Math.sin(w0), k = Math.cos(w0), ph = Math.atan2(-s, c + k) - Math.atan2(-c * s, 1 + c * k); return -ph / w0; })() : 0; // allpass cứng dây
    const tot = sr / f - pd - sN * apd; let N = Math.floor(tot - .3); const fr = tot - N, ac = (1 - fr) / (1 + fr); N = Math.max(2, N);
    const len = N, dl = take(len), m = Math.max(2, Math.round((o.soft ?? .0006) * sr)), pos = Math.max(1, Math.round((o.pos ?? .15) * sr / f)), ne = m + Math.round((o.nz ? .004 : 0) * sr), ex = take(ne + pos + 2), nz = o.nz ?? 0;
    for (let i = 0; i < ne; i++) { const v = (i < m ? Math.sin(Math.PI * (i + .5) / m) ** 2 : 0) * 14 / Math.sqrt(m) + nz * R.b() * Math.exp(-i / sr / .0014) * 2; ex[i] += v; ex[i + pos] -= v * .94; } // vị trí gảy = lọc lược
    let p = 0, z = 0, ax = 0, ay = 0; const s1 = [0, 0, 0, 0], s2 = [0, 0, 0, 0], exn = ne + pos;
    for (let i = 0; i < n; i++) {
      const d = dl[p]; z = g * d + a * z; let v = z; for (let k = 0; k < sN; k++) { const y = c * v + s1[k] - c * s2[k]; s1[k] = v; s2[k] = y; v = y; }
      const y = ac * v + ax - ac * ay; ax = v; ay = y; const s = y + (i < exn ? ex[i] : 0); dl[p] = s; if (++p >= len) p = 0; out[i] += s * amp;
    }
    give(ex); give(dl);
  }

  /** Giọng sinh vật: xung thanh môn qua các formant. f0 Hz; o: {F:[[Hz, q, biên độ]…], br hơi, jit, shim, sub 0..1 (gằn nửa tần số), rough:[Hz, sâu], vib:[Hz, nửa cung, trễ], tilt Hz, dry, f, sat, g, pan} */
  vox(t0, dur, f0, env, o = {}) {
    const sr = this.sr, n = this.len(dur, t0), x = take(n), R = this.r, br = o.br ?? .05, jit = o.jit ?? .01, shim = o.shim ?? .05, sub = o.sub ?? 0, vib = o.vib, rg = o.rough; let ph = 0, cy = 0, am = 1, jm = 1, s = (R.u() * 4e9 | 0) || 7, nl = 0, rp = R.u() * 9, rm = 1;
    for (let i = 0; i < n; i += B) {
      const t = i / sr, e = Math.min(n, i + B); let f = at(f0, t); if (vib) f *= 2 ** (at(vib[1], t) / 12 * Math.sin(TAU * vib[0] * t) * Math.min(1, Math.max(0, (t - (vib[2] ?? 0)) * 4))); const b = at(br, t), sb = at(sub, t);
      if (rg) { rp += TAU * at(rg[0], t) * B / sr * (1 + .5 * R.b()); rm = 1 - at(rg[1], t) * (.5 + .5 * Math.sin(rp)); }
      for (let j = i; j < e; j++) {
        const inc = f * jm / sr; ph += inc; if (ph >= 1) { ph -= 1; cy++; am = (1 + shim * R.b()) * (cy & 1 ? 1 - sb : 1); jm = 1 + jit * R.b(); }
        let v = 1 - 2 * ph; if (ph < inc) { const k = ph / inc; v -= 1 - k * (2 - k); } else if (ph > 1 - inc) { const k = (ph - 1) / inc; v -= -(k * k + 2 * k + 1); } // răng cưa khử gập phổ
        s ^= s << 13; s ^= s >>> 17; s ^= s << 5; nl += (s * 4.656612873e-10 - nl) * .75; x[j] = (v * am * (1 - b * .6) + nl * b * 1.6 * (.35 + .65 * (ph < .5 ? 1 : .3))) * rm;
      }
    }
    if (o.tilt) svf(x, n, sr, 'lp', o.tilt, .6); if (o.sat) for (let i = 0; i < n; i++) x[i] = Math.tanh(x[i] * o.sat);
    const y = take(n); if (o.dry) for (let i = 0; i < n; i++) y[i] = x[i] * o.dry;
    let sg = 1; for (const [ff, q, a] of o.F) { const z = take(n); z.set(x.subarray(0, n)); svf(z, n, sr, 'bp', ff, q); for (let i = 0; i < n; i++) y[i] += z[i] * a * sg; sg = -sg; give(z); }
    this.filt(y, n, o.f); this.mix(y, n, t0, env, o.g ?? 1, o.pan); give(y); give(x); return this;
  }

  /** Bong bóng nước: sin tắt nhanh, cao dần. */
  bub(t0, f, d = .03, rise = .6, g = 1, pan = 0) { return this.tone(t0, d * 7, (t) => f * (1 + rise * t / d * .35), AD(.0012, d), { g, pan }); }
  /** Kẽo kẹt: chuỗi giật nấc kích vào các mode gỗ. rate: số giật mỗi giây. */
  creak(t0, dur, rate, M, env, o = {}) {
    const sr = this.sr, n = this.len(dur, t0), ex = take(n), x = take(n), R = this.r; let t = 0; while (t < dur) { const i = Math.round(t * sr), a = R.r(.5, 1); for (let k = 0; k < 14 && i + k < n; k++) ex[i + k] += a * Math.sin(Math.PI * k / 14) * (1 + .6 * R.b()); t += 1 / at(rate, t) * R.j(o.j ?? .22); }
    for (const [f, q, a] of M) { const y = take(n); y.set(ex.subarray(0, n)); svf(y, n, sr, 'bp', typeof f === 'number' ? f * R.j(.04) : f, q); for (let i = 0; i < n; i++) x[i] += y[i] * a; give(y); }
    this.filt(x, n, o.f); this.mix(x, n, t0, env, o.g ?? 1, o.pan); give(ex); give(x); return this;
  }
  /** Rải sự kiện ngẫu nhiên (Poisson): rate lần/giây có thể đổi theo t. */
  rain(t0, dur, rate, fn) { const R = this.r; let t = 0; while (true) { t += -Math.log(1 - R.u()) / Math.max(.01, at(rate, t)); if (t >= dur) return this; fn(t0 + t, t / dur, R); } }

  // ---- xử lý cả âm ----
  each(fn) { fn(this.L, this.n); if (this.R) fn(this.R, this.n); return this; }
  eq(type, f, q, g) { return this.each((x, n) => svf(x, n, this.sr, type, f, q, g)); }
  sat(d) { const k = 1 / Math.tanh(d); return this.each((x, n) => { for (let i = 0; i < n; i++) x[i] = Math.tanh(x[i] * d) * k; }); }
  env(e) { const sr = this.sr; return this.each((x, n) => { let a = at(e, 0); for (let i = 0; i < n; i += B) { const m = Math.min(n, i + B), b = at(e, m / sr), d = (b - a) / (m - i); for (let j = i; j < m; j++) { x[j] *= a; a += d; } a = b; } }); }
  gain(g) { return this.each((x, n) => { for (let i = 0; i < n; i++) x[i] *= g; }); }
  rev() { return this.each((x) => x.reverse()); }
  /** Vang nướng sẵn (FDN 8 dây trễ). o: {t60, mix, lp, size, pre} */
  room(o = {}) {
    const sr = this.sr, n = this.n, t60 = o.t60 ?? 1.2, sz = o.size ?? 1, mix = o.mix ?? .25, D = [.0311, .0377, .0419, .0473, .0541, .0613, .0677, .0739].map((d) => Math.round(d * sz * sr)), G = D.map((d) => 10 ** (-3 * d / sr / t60)), l = D.map((d) => new Float32Array(d)), p = new Int32Array(8), z = new Float32Array(8), v = new Float32Array(8), k = 1 - Math.exp(-TAU * (o.lp ?? 4500) / sr), pre = Math.round((o.pre ?? .008) * sr), L0 = this.L, R0 = this.R, a = L0.slice(), b = R0 ? R0.slice() : a;
    for (let i = 0; i < n; i++) {
      const j = i - pre, xl = j >= 0 ? a[j] : 0, xr = j >= 0 ? b[j] : 0; let s = 0; for (let c = 0; c < 8; c++) { const y = l[c][p[c]]; z[c] += (y - z[c]) * k; v[c] = z[c] * G[c]; s += v[c]; } s *= -.25;
      for (let c = 0; c < 8; c++) { l[c][p[c]] = v[c] + s + (c & 1 ? xr : xl) * (c & 2 ? -.5 : .5); if (++p[c] >= D[c]) p[c] = 0; }
      const wl = v[0] - v[2] + v[4] - v[6], wr = v[1] - v[3] + v[5] - v[7]; if (R0) { L0[i] += wl * mix * 1.4; R0[i] += wr * mix * 1.4; } else L0[i] += (wl + wr) * mix;
    }
    return this;
  }
  /** Khép vòng: trộn đoạn dư x giây ở cuối vào đầu để lặp không vết nối. */
  seam(x) { this.eq('hp', 26, .6); const m = Math.round(x * this.sr), n = this.n - m; const f = (a) => { const o = a.slice(0, n); for (let i = 0; i < m; i++) { const k = (i + .5) / m * Math.PI / 2; o[i] = a[i] * Math.sin(k) + a[n + i] * Math.cos(k); } return o; }; this.L = f(this.L); if (this.R) this.R = f(this.R); this.n = n; return this; }

  /** Khử lệch một chiều, cắt đuôi im lặng, đưa về độ lớn đích (dB K-nhanh), chặn đỉnh. */
  finish(lu, o = {}) {
    const sr = this.sr; let n = this.n;
    if (!o.loop) { this.eq('hp', o.hp ?? 28, .6); let pk = 0; this.each((x) => { for (let i = 0; i < n; i++) { const v = Math.abs(x[i]); if (v > pk) pk = v; } }); const th = pk * 10 ** (-66 / 20); let e = 0; this.each((x) => { let i = n - 1; while (i > e && Math.abs(x[i]) < th) i--; if (i > e) e = i; }); n = Math.min(n, e + Math.round(.004 * sr)); if (n < this.n) { this.L = this.L.slice(0, n); if (this.R) this.R = this.R.slice(0, n); this.n = n; } const fo = Math.min(n >> 1, Math.round((o.out ?? .012) * sr)), fi = Math.round((o.in ?? .0006) * sr); this.each((x) => { for (let i = 0; i < fi; i++) x[i] *= i / fi; for (let i = 0; i < fo; i++) x[n - 1 - i] *= (i / fo) ** 1.5; }); }
    if (lu != null) { const g = db(lu - loud(this.R ? [this.L, this.R] : [this.L], sr, o.loop)); this.gain(Math.min(g, 400)); }
    return this.limit(.97);
  }
  /** Chặn đỉnh nhìn trước 1.5 ms. */
  limit(c) {
    const n = this.n, w = Math.max(8, Math.round(.0015 * this.sr)), l = this.L, r = this.R; let pk = 0; for (let i = 0; i < n; i++) { const v = Math.max(Math.abs(l[i]), r ? Math.abs(r[i]) : 0); if (v > pk) pk = v; } if (pk <= c) return this;
    const g = take(n + w); for (let i = 0; i < n; i++) { const v = Math.max(Math.abs(l[i]), r ? Math.abs(r[i]) : 0); g[i] = v > c ? c / v : 1; }
    // giá trị nhỏ nhất trong cửa sổ rồi làm mượt
    const q = new Int32Array(n + w); let a = 0, b = 0; const m = take(n + w); for (let i = 0; i < n + w; i++) { const v = i < n ? g[i] : 1; while (b > a && (q[b - 1] < n ? g[q[b - 1]] : 1) >= v) b--; q[b++] = i; if (q[a] <= i - w) a++; m[i] = q[a] < n ? g[q[a]] : 1; }
    let s = 0, y = 1; const rel = 1 - Math.exp(-1 / (.03 * this.sr)); for (let i = 0; i < w; i++) s += m[Math.min(i, n - 1)]; for (let i = 0; i < n; i++) { const t = s / w; y = t < y ? t : y + (t - y) * rel; const k = Math.min(y, g[i]); l[i] *= k; if (r) r[i] *= k; s += m[Math.min(n + w - 1, i + w)] - m[i]; }
    give(g); give(m); return this;
  }
}

/** Độ lớn cảm nhận: lọc K (BS.1770) rồi lấy mức lớn nhất với hằng số 125 ms (âm ngắn), hoặc trung bình cả đoạn (avg). Trả dB. */
export function loud(chs, sr, avg = false) {
  const biq = (x, c) => { let a = 0, b = 0, d = 0, e = 0; const y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) { const v = x[i], o = c[0] * v + c[1] * a + c[2] * b - c[3] * d - c[4] * e; b = a; a = v; e = d; d = o; y[i] = o; } return y; };
  const K1 = Math.tan(Math.PI * 1681.974450955533 / sr), Q1 = .7071752369554196, Vh = 10 ** (3.999843853973347 / 20), Vb = Vh ** .4996667741545416, a0 = 1 + K1 / Q1 + K1 * K1, c1 = [(Vh + Vb * K1 / Q1 + K1 * K1) / a0, 2 * (K1 * K1 - Vh) / a0, (Vh - Vb * K1 / Q1 + K1 * K1) / a0, 2 * (K1 * K1 - 1) / a0, (1 - K1 / Q1 + K1 * K1) / a0];
  const K2 = Math.tan(Math.PI * 38.13547087602444 / sr), Q2 = .5003270373238773, b0 = 1 + K2 / Q2 + K2 * K2, c2 = [1, -2, 1, 2 * (K2 * K2 - 1) / b0, (1 - K2 / Q2 + K2 * K2) / b0];
  const ys = chs.map((x) => biq(biq(x, c1), c2)), n = ys[0].length; let mx = 1e-12, e = 0, s = 0; const k = 1 - Math.exp(-1 / (.125 * sr));
  for (let i = 0; i < n; i++) { let v = 0; for (const y of ys) v += y[i] * y[i]; s += v; e += (v - e) * k; if (e > mx) mx = e; }
  return -.691 + 10 * Math.log10(avg ? Math.max(1e-12, s / n) : mx);
}
