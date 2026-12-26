// KHUNG XƯƠNG VÀ CHUYỂN ĐỘNG: giải mã assets/chars.json, trộn tư thế hai lớp (toàn thân, nửa trên), tính ma trận khớp.
import * as THREE from 'three';
const SQ = Math.SQRT2;
/** Dữ liệu một khung: khớp, tư thế nghỉ, ma trận gắn da nghịch đảo, các clip (giải mã khi cần). */
export class Rig {
  constructor(m, b) {
    this.m = m; this.b = b; this.names = m.j.split(','); this.n = this.names.length; this.par = Int16Array.from(m.p); const n = this.n, f = new Float32Array(b.buffer.slice(b.byteOffset + m.o, b.byteOffset + m.o + n * 28)); this.rp = new Float32Array(n * 3); this.rq = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) this.rp[i * 3 + k] = f[i * 7 + k]; for (let k = 0; k < 4; k++) this.rq[i * 4 + k] = f[i * 7 + 3 + k]; }
    this.inv = new Float32Array(n * 12); const W = new Float32Array(n * 12), s = new Float32Array(n * 3).fill(1); worlds(this, this.rp, this.rq, s, W); for (let i = 0; i < n; i++) invert(W, i * 12, this.inv, i * 12);
    this.clips = new Map(); const sp = this.idx('spine'); this.upper = new Uint8Array(n); if (sp >= 0) for (let i = 0; i < n; i++) { let j = i; while (j >= 0 && j !== sp) j = this.par[j]; this.upper[i] = j === sp ? 1 : 0; }
  }
  idx(n) { return this.names.indexOf(n); }
  has(n) { return n in this.m.c; }
  clip(n) {
    let c = this.clips.get(n); if (c) return c; const e = this.m.c[n]; if (!e) return null; const { b } = this, dv = new DataView(b.buffer, b.byteOffset, b.byteLength); let p = e[2]; const T = [];
    for (let q = 0; q < e[3]; q++) {
      const h = b[p++], k = b[p++], kind = h >> 6, at = b.slice(p, p + k); p += k; if (p % 2) p++; const z = kind ? 3 : 4, v = new Float32Array(k * z);
      for (let i = 0; i < k; i++) {
        if (kind) { const R = kind === 1 ? this.m.R : 4; for (let a = 0; a < 3; a++) { v[i * 3 + a] = dv.getInt16(p, true) / 32767 * R; p += 2; } } else {
          const a = dv.getUint16(p, true), c2 = dv.getUint16(p + 2, true), d = dv.getUint16(p + 4, true); p += 6; const m = (a & 1) | (c2 & 1) << 1, f = [(a >> 1) / 32767, (c2 >> 1) / 32767, (d >> 1) / 32767].map((x) => (x - .5) * SQ), w = Math.sqrt(Math.max(0, 1 - f[0] * f[0] - f[1] * f[1] - f[2] * f[2])); let g = 0; for (let j = 0; j < 4; j++) v[i * 4 + j] = j === m ? w : f[g++];
        }
      } T.push({ j: h & 63, kind, at, v });
    }
    c = { name: n, dur: e[0], n: e[1], T, loop: !!e[4] }; this.clips.set(n, c); return c;
  }
}
/** Lấy tư thế tại thời điểm t vào (p, q, s), trộn với hệ số w (1 = ghi đè). mask: chỉ các khớp này. */
export function pose(rig, c, t, p, q, s, w, mask, touched) {
  const f = Math.max(0, Math.min(c.n - 1, t / c.dur * (c.n - 1))); if (touched) touched.fill(0);
  for (const { j, kind, at, v } of c.T) {
    if (mask && !mask[j]) continue; if (touched) touched[j] |= 1 << kind; let i = 0; const m = at.length - 1; if (m > 0) { let lo = 0, hi = m; while (hi - lo > 1) { const c2 = (lo + hi) >> 1; if (at[c2] <= f) lo = c2; else hi = c2; } i = lo; } const u = m > 0 ? Math.max(0, Math.min(1, (f - at[i]) / (at[i + 1] - at[i]))) : 0;
    if (kind === 0) { const a = i * 4, b = m > 0 ? a + 4 : a; let x = v[a], y = v[a + 1], z = v[a + 2], k = v[a + 3]; if (u > 0) { const g = x * v[b] + y * v[b + 1] + z * v[b + 2] + k * v[b + 3] < 0 ? -u : u, o = 1 - u; x = x * o + v[b] * g; y = y * o + v[b + 1] * g; z = z * o + v[b + 2] * g; k = k * o + v[b + 3] * g; } mixQ(q, j * 4, x, y, z, k, w); } else { const a = i * 3, b = m > 0 ? a + 3 : a, o = kind === 1 ? p : s; for (let k = 0; k < 3; k++) { const x = v[a + k] + (v[b + k] - v[a + k]) * u; o[j * 3 + k] += (x - o[j * 3 + k]) * w; } }
  }
  if (!touched) return; // khớp không có trong clip: về tư thế nghỉ
  for (let j = 0; j < rig.n; j++) { if (mask && !mask[j]) continue; const k = touched[j]; if (!(k & 1)) mixQ(q, j * 4, rig.rq[j * 4], rig.rq[j * 4 + 1], rig.rq[j * 4 + 2], rig.rq[j * 4 + 3], w); for (let a = 0; a < 3; a++) { if (!(k & 2)) p[j * 3 + a] += (rig.rp[j * 3 + a] - p[j * 3 + a]) * w; if (!(k & 4)) s[j * 3 + a] += (1 - s[j * 3 + a]) * w; } }
}
function mixQ(q, o, x, y, z, k, w) { if (w < 1) { const g = q[o] * x + q[o + 1] * y + q[o + 2] * z + q[o + 3] * k < 0 ? -w : w, r = 1 - w; x = q[o] * r + x * g; y = q[o + 1] * r + y * g; z = q[o + 2] * r + z * g; k = q[o + 3] * r + k * g; } const l = 1 / Math.sqrt(x * x + y * y + z * z + k * k || 1); q[o] = x * l; q[o + 1] = y * l; q[o + 2] = z * l; q[o + 3] = k * l; }
/** Ma trận thế giới (3×4, theo cột: xx xy xz, yx…, tx ty tz) của từng khớp. */
export function worlds(rig, p, q, s, W) {
  const par = rig.par; for (let i = 0; i < rig.n; i++) {
    const a = i * 4, b = i * 3, x = q[a], y = q[a + 1], z = q[a + 2], w = q[a + 3], sx = s[b], sy = s[b + 1], sz = s[b + 2], o = i * 12;
    const m0 = (1 - 2 * (y * y + z * z)) * sx, m1 = 2 * (x * y + z * w) * sx, m2 = 2 * (x * z - y * w) * sx, m3 = 2 * (x * y - z * w) * sy, m4 = (1 - 2 * (x * x + z * z)) * sy, m5 = 2 * (y * z + x * w) * sy, m6 = 2 * (x * z + y * w) * sz, m7 = 2 * (y * z - x * w) * sz, m8 = (1 - 2 * (x * x + y * y)) * sz, m9 = p[b], ma = p[b + 1], mb = p[b + 2], k = par[i];
    if (k < 0) { W[o] = m0; W[o + 1] = m1; W[o + 2] = m2; W[o + 3] = m3; W[o + 4] = m4; W[o + 5] = m5; W[o + 6] = m6; W[o + 7] = m7; W[o + 8] = m8; W[o + 9] = m9; W[o + 10] = ma; W[o + 11] = mb; continue; }
    const P = k * 12, a0 = W[P], a1 = W[P + 1], a2 = W[P + 2], a3 = W[P + 3], a4 = W[P + 4], a5 = W[P + 5], a6 = W[P + 6], a7 = W[P + 7], a8 = W[P + 8];
    W[o] = a0 * m0 + a3 * m1 + a6 * m2; W[o + 1] = a1 * m0 + a4 * m1 + a7 * m2; W[o + 2] = a2 * m0 + a5 * m1 + a8 * m2; W[o + 3] = a0 * m3 + a3 * m4 + a6 * m5; W[o + 4] = a1 * m3 + a4 * m4 + a7 * m5; W[o + 5] = a2 * m3 + a5 * m4 + a8 * m5; W[o + 6] = a0 * m6 + a3 * m7 + a6 * m8; W[o + 7] = a1 * m6 + a4 * m7 + a7 * m8; W[o + 8] = a2 * m6 + a5 * m7 + a8 * m8;
    W[o + 9] = a0 * m9 + a3 * ma + a6 * mb + W[P + 9]; W[o + 10] = a1 * m9 + a4 * ma + a7 * mb + W[P + 10]; W[o + 11] = a2 * m9 + a5 * ma + a8 * mb + W[P + 11];
  }
}
function invert(M, o, R, r) { const a = M[o], b = M[o + 1], c = M[o + 2], d = M[o + 3], e = M[o + 4], f = M[o + 5], g = M[o + 6], h = M[o + 7], i = M[o + 8], x = M[o + 9], y = M[o + 10], z = M[o + 11], A = e * i - f * h, B = c * h - b * i, C = b * f - c * e, D = 1 / (a * A + d * B + g * C || 1), q = [A * D, B * D, C * D, (f * g - d * i) * D, (a * i - c * g) * D, (c * d - a * f) * D, (d * h - e * g) * D, (b * g - a * h) * D, (a * e - b * d) * D]; for (let k = 0; k < 9; k++) R[r + k] = q[k]; R[r + 9] = -(q[0] * x + q[3] * y + q[6] * z); R[r + 10] = -(q[1] * x + q[4] * y + q[7] * z); R[r + 11] = -(q[2] * x + q[5] * y + q[8] * z); }
/** Bảng ma trận da (4×4 cột) = thế giới × nghịch đảo tư thế gắn. */
export function palette(rig, W, out) { const I = rig.inv; for (let i = 0; i < rig.n; i++) { const o = i * 12, t = i * 16; for (let c = 0; c < 4; c++) { const x = I[o + c * 3], y = I[o + c * 3 + 1], z = I[o + c * 3 + 2]; for (let r = 0; r < 3; r++) out[t + c * 4 + r] = W[o + r] * x + W[o + 3 + r] * y + W[o + 6 + r] * z + (c === 3 ? W[o + 9 + r] : 0); } out[t + 15] = 1; } }

/** Giải mã lưới có da. */
export function decodeSkin(m, b) {
  const g = new THREE.BufferGeometry(), dv = new DataView(b.buffer, b.byteOffset, b.byteLength), n = m.n, k = m.k; let o = m.o; const pos = new Float32Array(n * 3), nrm = new Int8Array(n * 4), col = new Uint8Array(n * 4), aux = new Uint8Array(n * 4), si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++, o += 2) pos[i * 3 + a] = m.min[a] + dv.getUint16(o, true) / 65535 * m.size[a]; if (m.uv) { const uv = new Uint16Array(n * 2); for (let i = 0; i < n * 2; i++, o += 2) uv[i] = dv.getUint16(o, true); g.setAttribute('auv', new THREE.BufferAttribute(uv, 2, true)); }
  for (let i = 0; i < n; i++, o += 2) { let u = b[o] / 255 * 2 - 1, v = b[o + 1] / 255 * 2 - 1, z = 1 - Math.abs(u) - Math.abs(v); if (z < 0) { const a = (1 - Math.abs(v)) * (u >= 0 ? 1 : -1); v = (1 - Math.abs(u)) * (v >= 0 ? 1 : -1); u = a; } const l = 127 / Math.hypot(u, v, z); nrm[i * 4] = u * l; nrm[i * 4 + 1] = v * l; nrm[i * 4 + 2] = z * l; }
  const ci = o, ai = o + n, sk = ai + n, S = 2 * k - 1, pal = sk + n * S; for (let i = 0; i < n; i++) { const p = pal + b[ci + i] * 6; col[i * 4] = b[p]; col[i * 4 + 1] = b[p + 1]; col[i * 4 + 2] = b[p + 2]; col[i * 4 + 3] = 255; aux[i * 4 + 1] = b[ai + i]; aux[i * 4 + 2] = b[p + 3]; aux[i * 4 + 3] = b[p + 4]; let left = 255; for (let a = 0; a < k; a++) { si[i * 4 + a] = b[sk + i * S + a]; const w = a < k - 1 ? b[sk + i * S + k + a] : left; sw[i * 4 + a] = w; left -= a < k - 1 ? w : 0; } }
  o = pal + m.p * 6; const idx = new Uint16Array(m.i); let hw = 0; for (let i = 0; i < m.i; i++) { let c = b[o++]; if (c & 128) c = c & 127 | b[o++] << 7; idx[i] = hw - c; if (!c) hw++; }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 4, true)); g.setAttribute('color', new THREE.BufferAttribute(col, 4, true)); g.setAttribute('aux', new THREE.BufferAttribute(aux, 4, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true)); g.setIndex(new THREE.BufferAttribute(idx, 1)); return g;
}
