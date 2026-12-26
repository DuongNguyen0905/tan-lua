// MÃ HOÁ lưới có xương và chuyển động thành dải byte (bộ giải mã nằm ở js/engine/anim.js).
export class Bytes {
  constructor(n = 1 << 20) { this.b = new Uint8Array(n); this.dv = new DataView(this.b.buffer); this.p = 0; }
  need(k) { if (this.p + k <= this.b.length) return; const b = new Uint8Array(Math.max(this.b.length * 2, this.p + k)); b.set(this.b); this.b = b; this.dv = new DataView(b.buffer); }
  u8(v) { this.need(1); this.b[this.p++] = v; } u16(v) { this.need(2); this.dv.setUint16(this.p, v, true); this.p += 2; } i16(v) { this.need(2); this.dv.setInt16(this.p, v, true); this.p += 2; } f32(v) { this.need(4); this.dv.setFloat32(this.p, v, true); this.p += 4; }
  align(k = 2) { while (this.p % k) this.u8(0); } get bytes() { return this.b.subarray(0, this.p); }
}
export const octEnc = (x, y, z) => { const s = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; let u = x / s, v = y / s; if (z < 0) { const a = (1 - Math.abs(v)) * (u >= 0 ? 1 : -1), b = (1 - Math.abs(u)) * (v >= 0 ? 1 : -1); u = a; v = b; } return [Math.round((u * .5 + .5) * 255), Math.round((v * .5 + .5) * 255)]; };
/** Quaternion → 3×u16: bỏ thành phần lớn nhất, chỉ số của nó nằm ở bit thấp của hai số đầu. */
export function putQuat(w, x, y, z, s) {
  const q = [x, y, z, s]; let m = 0; for (let i = 1; i < 4; i++) if (Math.abs(q[i]) > Math.abs(q[m])) m = i; const sg = q[m] < 0 ? -1 : 1, o = [];
  for (let i = 0; i < 4; i++) if (i !== m) o.push(Math.max(0, Math.min(32767, Math.round((q[i] * sg * Math.SQRT1_2 + .5) * 32767)))); w.u16(o[0] << 1 | m & 1); w.u16(o[1] << 1 | m >> 1); w.u16(o[2] << 1);
}
/**
 * Lưới: o = {pos, nrm, col (sRGB 0..1), uv|null, glow, tint, shine, ao, skin:[[khớp,trọng số]…], idx}. Ghi vào w, trả về phần mô tả.
 *  Lần lượt: vị trí u16×3 · [uv u16×2] · pháp tuyến bát diện u8×2 · chỉ số màu u8 · AO u8 · (khớp u8×k, trọng số u8×(k-1)) · bảng màu (r,g,b,tint,glow,shine) · tam giác (khoảng lùi so với đỉnh mới nhất, 1–2 byte).
 */
export function encodeMesh(w, o) {
  if (o.uv && !o.uv.length) o.uv = null;
  const n0 = o.pos.length / 3, min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9]; for (let i = 0; i < n0; i++) for (let k = 0; k < 3; k++) { const v = o.pos[i * 3 + k]; if (v < min[k]) min[k] = v; if (v > max[k]) max[k] = v; }
  const size = max.map((m, k) => Math.max(1e-6, m - min[k]));
  // rút trọng số về tối đa 3 khớp, tổng 255
  const skin = o.skin.map((s) => { const a = s.filter((e) => e[1] > .02).sort((x, y) => y[1] - x[1]).slice(0, 3); const t = a.reduce((q, e) => q + e[1], 0) || 1; let left = 255; const r = a.map((e, i) => { const v = i === a.length - 1 ? left : Math.min(left, Math.round(e[1] / t * 255)); left -= v; return [e[0], v]; }).filter((e) => e[1] > 0); return r.length ? r : [[s[0]?.[0] ?? 0, 255]]; });
  const k = Math.max(1, ...skin.map((s) => s.length));
  // bảng màu tối đa 256 ô, giảm độ mịn dần tới khi vừa
  let P, key; for (let q = 7; ; q--) { const s = (1 << q) - 1, f = (v) => Math.round(Math.round(Math.max(0, Math.min(1, v)) * s) / s * 255); key = (i) => `${f(o.col[i * 3])},${f(o.col[i * 3 + 1])},${f(o.col[i * 3 + 2])},${Math.round((o.tint?.[i] ?? 0) * 15) * 17},${Math.round((o.glow?.[i] ?? 0) * 15) * 17},${Math.round((o.shine?.[i] ?? 0) * 15) * 17}`; P = new Map(); for (let i = 0; i < n0; i++) { const c = key(i); if (!P.has(c)) P.set(c, P.size); } if (P.size <= 256 || q <= 3) break; }
  if (P.size > 256) throw new Error('bảng màu quá lớn ' + P.size);
  const map = new Map(), rec = [], tri = []; for (let t = 0; t < o.idx.length; t += 3) { const q = [0, 1, 2].map((c) => { const i = o.idx[t + c], nn = octEnc(o.nrm[i * 3], o.nrm[i * 3 + 1], o.nrm[i * 3 + 2]), r = [0, 1, 2].map((a) => Math.round((o.pos[i * 3 + a] - min[a]) / size[a] * 65535)); r.push(nn[0], nn[1], P.get(key(i)), Math.round((o.ao?.[i] ?? 1) * 255 / 9) * 9 & 255); if (o.uv) r.push(Math.round(o.uv[i * 2] * 65535), Math.round(o.uv[i * 2 + 1] * 65535)); const s = skin[i]; for (let a = 0; a < k; a++) r.push(s[a]?.[0] ?? 0); for (let a = 0; a < k - 1; a++) r.push(s[a]?.[1] ?? 0); const h = r.join(); let j = map.get(h); if (j === undefined) { j = rec.length; map.set(h, j); rec.push(r); } return j; }); if (q[0] !== q[1] && q[1] !== q[2] && q[0] !== q[2]) tri.push(...q); }
  if (rec.length > 65535) throw new Error('quá nhiều đỉnh ' + rec.length);
  w.align(2); const at = w.p, uv = o.uv ? 2 : 0; for (const r of rec) for (let a = 0; a < 3; a++) w.u16(r[a]); if (uv) for (const r of rec) { w.u16(r[7]); w.u16(r[8]); } for (const r of rec) { w.u8(r[3]); w.u8(r[4]); } for (const r of rec) w.u8(r[5]); for (const r of rec) w.u8(r[6]); for (const r of rec) for (let a = 0; a < 2 * k - 1; a++) w.u8(r[7 + uv + a]); for (const c of P.keys()) for (const v of c.split(',')) w.u8(+v); let hw = 0; for (const i of tri) { const c = hw - i; if (!c) hw++; if (c < 128) w.u8(c); else { w.u8(c & 127 | 128); w.u8(c >> 7); } }
  const R = (a) => a.map((v) => +v.toFixed(4)); return { o: at, n: rec.length, i: tri.length, k, p: P.size, ...(uv ? { uv: 1 } : {}), min: R(min), size: R(size) };
}
const qdot = (a, i, b, j) => a[i] * b[j] + a[i + 1] * b[j + 1] + a[i + 2] * b[j + 2] + a[i + 3] * b[j + 3];
function slerp(a, i, b, j, t, o) { let c = qdot(a, i, b, j), s = 1; if (c < 0) { c = -c; s = -1; } let ka = 1 - t, kb = t; if (c < .9995) { const h = Math.acos(c), d = Math.sin(h); ka = Math.sin(ka * h) / d; kb = Math.sin(kb * h) / d; } kb *= s; for (let k = 0; k < 4; k++) o[k] = a[i + k] * ka + b[j + k] * kb; }
/** Bỏ bớt khoá: giữ những khung mà nội suy giữa hai khoá lệch quá ngưỡng (rad với quaternion, mét với vị trí). */
export function keepKeys(a, n, sz, tol) {
  const keep = new Uint8Array(n); keep[0] = keep[n - 1] = 1; const o = [0, 0, 0, 0], st = [[0, n - 1]]; while (st.length) { const [i, j] = st.pop(); if (j - i < 2) continue; let m = 0, at = -1; for (let f = i + 1; f < j; f++) { const t = (f - i) / (j - i); let e; if (sz === 4) { slerp(a, i * 4, a, j * 4, t, o); e = 2 * Math.acos(Math.min(1, Math.abs(qdot(o, 0, a, f * 4)))); } else { e = 0; for (let k = 0; k < 3; k++) e = Math.max(e, Math.abs(a[i * 3 + k] + (a[j * 3 + k] - a[i * 3 + k]) * t - a[f * 3 + k])); } if (e > m) { m = e; at = f; } } if (m > tol) { keep[at] = 1; st.push([i, at], [at, j]); } }
  const r = []; for (let i = 0; i < n; i++) if (keep[i]) r.push(i); if (r.length === 2) { let still = true; for (let k = 0; k < sz; k++) if (Math.abs(a[k] - a[(n - 1) * sz + k]) > (sz === 4 ? tol * .5 : tol)) still = false; if (still) return [0]; } return r;
}
/**
 * Chuyển động: tr = [{j, kind 'q'|'p'|'s', a: Float32Array(n*4|3), tol}]. Mỗi dải: u8 khớp|loại<<6, u8 số khoá, u8×khung, rồi giá trị u16×3 (vị trí: chia cho R; tỉ lệ: /4).
 */
export function encodeClip(w, tr, n, R) {
  w.align(2); const at = w.p; let m = 0, keys = 0; for (const t of tr) { const ks = keepKeys(t.a, n, t.kind === 'q' ? 4 : 3, t.tol); if (ks.length === 1 && t.rest && same(t.a, t.rest, t.kind === 'q' ? 4 : 3, t.tol)) continue; m++; keys += ks.length; w.u8(t.j | (t.kind === 'q' ? 0 : t.kind === 'p' ? 64 : 128)); w.u8(ks.length); for (const f of ks) w.u8(f); w.align(2); for (const f of ks) { if (t.kind === 'q') putQuat(w, t.a[f * 4], t.a[f * 4 + 1], t.a[f * 4 + 2], t.a[f * 4 + 3]); else for (let k = 0; k < 3; k++) w.i16(Math.max(-32767, Math.min(32767, Math.round(t.a[f * 3 + k] / (t.kind === 'p' ? R : 4) * 32767)))); } }
  return { at, m, keys };
}
function same(a, b, sz, tol) { if (sz === 4) return 2 * Math.acos(Math.min(1, Math.abs(qdot(a, 0, b, 0)))) < tol; for (let k = 0; k < 3; k++) if (Math.abs(a[k] - b[k]) > tol) return false; return true; }
