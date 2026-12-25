// BỘ KHUÔN dùng chung cho build.js và dungeon.js: bảng màu chuẩn, đổi màu nguồn, khối ghép (đá, gỗ, dây, vải).
export const C = {
  w: 0xa8744a, wd: 0x8a5a3a, wk: 0x69442c, wl: 0xd3a06a, wg: 0x8c7760, wgd: 0x6b5a49, bark: 0x7c5236, st: 0x8b8f96, sd: 0x6c7078, sk: 0x50545c, sl: 0xa9aeb5, sw: 0x9a9284, iron: 0xb9c3cf, idk: 0x5b6470, ink: 0x33383f, gold: 0xf0b94a, goldd: 0xc48a2e, leather: 0x8d5d3c,
  cloth: 0xe8dcc0, clothd: 0xc9b892, rope: 0xd0b27c, red: 0xc2483a, redd: 0x94332c, blue: 0x3f6f9e, teal: 0x3f8f86, green: 0x6f9a45, moss: 0x6f8f45, straw: 0xe0bd62, strawd: 0xb98f3e, dirt: 0x7a5636, mud: 0x4f3826, ember: 0xff6a1a, coal: 0x2e2a2c, lamp: 0xffc56b, bone: 0xe9dfc6, water: 0x4aa3c4, ice: 0x9fdcff, rune: 0x9a7bff,
};
// Đổi màu nguồn cho về cùng một tông: KW gỗ KayKit (nâu đỏ → nâu ấm), SUR/NAT/PIR gỗ Kenney (cam → nâu), GS đá Kenney (xanh tím → xám lạnh)
export const KW = { hsl: [.032, 1.02, 1.04] }, SUR = { hsl: [.022, .58, .86] }, NATW = { hsl: [.018, .5, .68] }, GS = { hsl: [-.03, .2, .72] }, NS = { hsl: [.06, .3, .62] }, PIRS = { hsl: [-.03, .22, .72] };
const cl = (v) => Math.max(0, Math.min(255, Math.round(v)));
export const sh = (c, k) => cl((c >> 16) * k) << 16 | cl((c >> 8 & 255) * k) << 8 | cl((c & 255) * k);
export const mix = (a, b, t) => { const f = (s) => cl((a >> s & 255) + ((b >> s & 255) - (a >> s & 255)) * t); return f(16) << 16 | f(8) << 8 | f(0); };
export const rng = (s) => { s |= 0; const f = () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; f.r = (a, b) => a + (b - a) * f(); f.i = (n) => Math.floor(f() * n); f.pick = (a) => a[Math.floor(f() * a.length)]; f.v = (k) => 1 + (f() - .5) * k; return f; };
const D = Math.PI / 180;
/** Khối vát mềm có dải màu tối dưới sáng trên. */
export const B = (w, h, d, c, o = {}) => { const { b, sk, tp, g = .16, ...r } = o; return { cbox: [w, h, d, b ?? Math.min(w, h, d) * .14, sk ?? 0, tp ?? 1], c: sh(c, 1 - g), c2: sh(c, 1 + g * .5), ...r }; };
/** Trụ vát mềm. */
export const Y = (rt, rb, h, c, o = {}) => { const { n = 8, b, g = .16, ...r } = o; return { ccyl: [rt, rb, h, n, b ?? Math.min(rt, rb, h / 2) * .18], c: sh(c, 1 - g), c2: sh(c, 1 + g * .5), ...r }; };
/** Khúc gỗ tròn: ax trục nằm, đầu cắt sáng màu. */
export const log = (len, r, o = {}) => { const { ax = 'x', c = C.bark, cap = C.wl, n = 8, tp = .94, rot = [0, 0, 0], ...q } = o, g = { ccyl: [r * tp, r, len, n, r * .16], c, c2: ax === 'y' ? sh(c, 1.12) : undefined, cap }; return ax === 'y' ? { ...g, rot, ...q } : { rot, ...q, parts: [{ ...g, rot: ax === 'x' ? [0, 0, 90] : [90, 0, 0] }] }; };
/** Cọc nhọn đứng, gốc ở y=0. */
export const stake = (h, r, o = {}) => { const { c = C.bark, cap = C.wl, tip = r * 2.2, n = 7, at = [0, 0, 0], rot, s } = o; return { at, rot, s, parts: [{ ccyl: [r * .97, r, h - tip, n, .01], c: sh(c, .84), c2: sh(c, 1.08), at: [0, (h - tip) / 2, 0] }, { cyl: [r * .12, r * .95, tip, n], flat: false, c: mix(c, cap, .55), c2: cap, at: [0, h - tip / 2 - .008, 0] }] }; };
/** Đá xây: khối lệch góc, màu xám thay đổi nhẹ. */
export const stone = (R, w, h, d, o = {}) => { const { c = C.st, v = .16, warm = .14, ...r } = o; return B(w, h, d, sh(mix(c, C.sw, R() * warm), R.v(v)), { b: Math.min(w, h, d) * .17, sk: Math.min(w, h, d) * .16, tp: .97, ...r }); };
/** Hòn đá tròn cạnh. */
export const rock = (R, w, h, d, o = {}) => { const { c = C.st, v = .2, ...r } = o; return B(w, h, d, sh(c, R.v(v)), { b: Math.min(w, h, d) * .3, sk: Math.min(w, h, d) * .3, tp: .78, g: .2, ...r }); };
/** Vòng đá quanh gốc. */
export const ring = (R, n, rad, w, h, d, o = {}) => { const { a0 = 0, a1 = 360, f = rock, y = 0, jit = .5, skip, ...r } = o, out = []; for (let i = 0; i < n; i++) { if (skip?.(i)) continue; const a = a0 + (a1 - a0) * (i + .5) / n, k = R.v(.3); out.push(f(R, w * R.v(.2), h * k, d * R.v(.25), { at: [Math.sin(a * D) * rad * R.v(.04), y + h * k / 2 - .02, Math.cos(a * D) * rad * R.v(.04)], rot: [R.r(-6, 6) * jit, a + R.r(-14, 14) * jit, R.r(-6, 6) * jit], ...r })); } return out; };
/** Dây quấn: n vòng xuyến ngang. */
export const rope = (rad, y, o = {}) => { const { n = 3, r = .025, c = C.rope, seg = 10, at = [0, 0, 0], rot } = o; return { at, rot, parts: Array.from({ length: n }, (_, i) => ({ tor: [rad, r, seg, 4], rot: [90, i * 17, 0], c: sh(c, i % 2 ? .9 : 1.04), at: [0, y + (i - (n - 1) / 2) * r * 1.75, 0] })) }; };
/** Than hồng: cục nhỏ phát sáng xen than đen. */
export const coals = (R, n, rad, y, o = {}) => { const { s = .1, hot = .7, glow = 1 } = o, out = []; for (let i = 0; i < n; i++) { const a = R() * 360, q = Math.sqrt(R()) * rad, on = R() < hot, k = s * R.r(.7, 1.35); out.push({ ico: [k, 0], s: [1, .72, 1], rot: [R() * 90, a, R() * 90], at: [Math.sin(a * D) * q, y + R() * s * .5, Math.cos(a * D) * q], c: on ? R.pick([0xff5a12, 0xff7a1e, 0xff9a34]) : C.coal, glow: on ? glow : 0 }); } return out; };
/** Đĩa than nền phát sáng. */
export const emberBed = (rad, y, o = {}) => ({ sph: [rad, 10, 3, Math.PI / 2], s: [1, .22, 1], at: [0, y, 0], c: 0xc8330a, c2: 0xff8a24, glow: .8, ...o });
/** Ván ghép ngang: n tấm dọc theo trục z, xếp cạnh nhau theo x. */
export const planks = (R, w, h, d, n, c, o = {}) => { const { gap = .015, v = .16, len = .03, at = [0, 0, 0], rot, b } = o, out = [], k = w / n; for (let i = 0; i < n; i++) { const L = d * (1 - R() * len); out.push(B(k - gap, h * R.v(.1), L, sh(c, R.v(v)), { b: b ?? Math.min(h, k) * .22, at: [-w / 2 + k * (i + .5), 0, (R() - .5) * (d - L)], g: .06 })); } return { at, rot, parts: out }; };
export const pol = (r, a, y = 0) => [Math.sin(a * D) * r, y, Math.cos(a * D) * r];
export const T = (at, rot, ...parts) => ({ at, rot, parts: parts.flat(9).filter(Boolean) });
