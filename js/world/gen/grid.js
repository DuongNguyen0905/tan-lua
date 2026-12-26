// Công cụ lưới cho bộ sinh thế giới: biến đổi khoảng cách, làm mờ, nội suy, loang vùng. Không phụ thuộc three nên chạy được trong node.

/** Bình phương khoảng cách Euclid từ mỗi ô tới ô gần nhất có mask = val (Felzenszwalb). */
export function edt(mask, w, h, val = 1, out = new Float32Array(w * h)) {
  const m = Math.max(w, h), f = new Float32Array(m), v = new Int32Array(m), z = new Float32Array(m + 1), INF = 1e9;
  const line = (n) => { // f → khoảng cách một chiều, trả qua hàm ghi
    let k = -1; for (let q = 0; q < n; q++) { if (f[q] >= INF) continue; if (k < 0) { k = 0; v[0] = q; z[0] = -INF; z[1] = INF; continue; } let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); } k++; v[k] = q; z[k] = s; z[k + 1] = INF; }
    return k;
  };
  for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = mask[y * w + x] === val ? 0 : INF; const k = line(h); if (k < 0) { for (let y = 0; y < h; y++) out[y * w + x] = INF; continue; } for (let q = 0, c = 0; q < h; q++) { while (z[c + 1] < q) c++; const d = q - v[c]; out[q * w + x] = d * d + f[v[c]]; } }
  for (let y = 0; y < h; y++) { const o = y * w; for (let x = 0; x < w; x++) f[x] = out[o + x]; const k = line(w); if (k < 0) continue; for (let q = 0, c = 0; q < w; q++) { while (z[c + 1] < q) c++; const d = q - v[c]; out[o + q] = d * d + f[v[c]]; } }
  return out;
}
/** Khoảng cách có dấu (m): dương ở ô mask = 1, âm ở ô mask = 0, ranh giới nằm giữa hai ô. */
export function signedField(mask, w, h, max = 1e9) {
  const a = edt(mask, w, h, 0), b = edt(mask, w, h, 1), o = new Float32Array(w * h);
  for (let i = 0; i < o.length; i++) { const d = mask[i] ? Math.sqrt(a[i]) - .5 : .5 - Math.sqrt(b[i]); o[i] = d > max ? max : d < -max ? -max : d; }
  return o;
}
/** Làm mờ [1 2 1] tách trục, lặp n lần (tại chỗ). */
export function blur(a, w, h, n = 1, tmp = new Float32Array(w * h)) {
  while (n-- > 0) {
    for (let y = 0; y < h; y++) { const o = y * w; for (let x = 0; x < w; x++) tmp[o + x] = (a[o + (x ? x - 1 : 0)] + 2 * a[o + x] + a[o + (x < w - 1 ? x + 1 : x)]) * .25; }
    for (let y = 0; y < h; y++) { const o = y * w, u = (y ? y - 1 : 0) * w, d = (y < h - 1 ? y + 1 : y) * w; for (let x = 0; x < w; x++) a[o + x] = (tmp[u + x] + 2 * tmp[o + x] + tmp[d + x]) * .25; }
  }
  return a;
}
/** Lưới thô → giá trị nội suy tại toạ độ ô (u, v) của lưới thô. */
export function bil(a, w, h, u, v) {
  u = u < 0 ? 0 : u > w - 1.001 ? w - 1.001 : u; v = v < 0 ? 0 : v > h - 1.001 ? h - 1.001 : v; const i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * w + i;
  return (a[k] * (1 - f) + a[k + 1] * f) * (1 - g) + (a[k + w] * (1 - f) + a[k + w + 1] * f) * g;
}
/** Đánh số vùng liên thông 4 hướng của các ô ok = 1. Trả { id: Int32Array (0 = không thuộc vùng nào), size: [0, n1, n2…] }. */
export function label(ok, w, h) {
  const id = new Int32Array(w * h), st = new Int32Array(w * h), size = [0]; let c = 0;
  for (let s = 0; s < ok.length; s++) { if (!ok[s] || id[s]) continue; c++; let p = 0, n = 0; st[p++] = s; id[s] = c; while (p) { const k = st[--p], x = k % w; n++; if (x > 0 && ok[k - 1] && !id[k - 1]) { id[k - 1] = c; st[p++] = k - 1; } if (x < w - 1 && ok[k + 1] && !id[k + 1]) { id[k + 1] = c; st[p++] = k + 1; } if (k >= w && ok[k - w] && !id[k - w]) { id[k - w] = c; st[p++] = k - w; } if (k < w * (h - 1) && ok[k + w] && !id[k + w]) { id[k + w] = c; st[p++] = k + w; } } size.push(n); }
  return { id, size };
}
/** Đống nhị phân (khoá nhỏ nhất ra trước), dùng lại được, không cấp phát khi chạy. */
export class Heap {
  constructor(cap = 1024) { this.k = new Float64Array(cap); this.v = new Int32Array(cap); this.n = 0; }
  clear() { this.n = 0; }
  push(key, val) { if (this.n >= this.k.length) { const k = new Float64Array(this.n * 2), v = new Int32Array(this.n * 2); k.set(this.k); v.set(this.v); this.k = k; this.v = v; } let i = this.n++; const { k, v } = this; while (i > 0) { const p = (i - 1) >> 1; if (k[p] <= key) break; k[i] = k[p]; v[i] = v[p]; i = p; } k[i] = key; v[i] = val; }
  pop() { const { k, v } = this, r = v[0]; this.top = k[0]; const n = --this.n, key = k[n], val = v[n]; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && k[c + 1] < k[c]) c++; if (k[c] >= key) break; k[i] = k[c]; v[i] = v[c]; i = c; } k[i] = key; v[i] = val; return r; }
}
/** Nhả luồng chính khi đã chạy quá lâu, để màn hình chờ không bị đứng. */
export const pause = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); });
export class Slicer {
  constructor(ms = 28) { this.ms = ms; this.t = performance.now(); this.long = 0; }
  async tick() { const n = performance.now(); if (n - this.t < this.ms) return; if (n - this.t > this.long) this.long = n - this.t; await pause(); this.t = performance.now(); }
  /** Chạy fn(j) cho từng hàng, tự nhả luồng giữa chừng. */
  async rows(n, fn, from = 0) { for (let j = from; j < n; j++) { fn(j); if ((j & 7) === 7) await this.tick(); } await this.tick(); }
}
