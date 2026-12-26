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
export const stake = (h, r, o = {}) => { const { c = C.bark, cap = C.wl, tip = r * 2.3, n = 7, ...q } = o; return { stk: [r, h, n, tip], c: sh(c, .8), c2: sh(c, 1.12), cap, ...q }; };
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
/** Vòm đá: n viên xếp theo cung trong mặt phẳng xy, góc 0 = đỉnh. */
export const arch = (R, r, w, d, n, o = {}) => { const { a0 = -90, a1 = 90, y = 0, z = 0, f = stone, skip, c = C.st, ...q } = o, out = [], da = (a1 - a0) / n, L = 2 * (r + w * .3) * Math.tan(Math.abs(da) / 2 * D); for (let i = 0; i < n; i++) { if (skip?.(i)) continue; const a = a0 + da * (i + .5); out.push(f(R, L * 1.02, w * R.v(.08), d * R.v(.06), { c, at: [Math.sin(a * D) * r, y + Math.cos(a * D) * r, z], rot: [0, 0, -a], ...q })); } return out; };
/** Mảng tường xây so le chạy dọc x. cs: chiều cao từng hàng. */
export const masonry = (R, w, cs, d, o = {}) => { const { y = 0, bw = .62, c = C.st, sk = .05, top, hole, skip } = o, out = []; let q = y; cs.forEach((h, j) => { const n = Math.max(1, Math.round(w / bw)), k = w / n, odd = j & 1; let x = -w / 2; const ws = odd ? [k / 2, ...Array(n - 1).fill(k), k / 2] : Array(n).fill(k); ws.forEach((v, i) => { const u = i && i < ws.length - 1 ? (R() - .5) * k * .14 : 0, cx = x + v / 2; x += v; if (skip?.(j, i, cx, q + h / 2) || (hole && cx > hole[0] && cx < hole[1] && q + h / 2 > hole[2] && q + h / 2 < hole[3])) return; out.push(B(v - .012, h - .012, d * R.v(.05), sh(mix(c, C.sw, R() * .16), R.v(.15) * (top && j === cs.length - 1 ? top : 1)), { b: .045, sk, at: [cx + u, q + h / 2, 0] })); }); q += h; }); return out; };
/** Mái dốc hai bên, sóng mái dọc trục x. len: chiều dài một mặt dốc, ang: độ dốc. */
export const roof = (R, w, len, ang, y, o = {}) => { const { rows = 4, cols = 4, c = C.straw, th = .13, v = .14, tilt = 5, rag = .12, ridge, skip, sides = [0, 180], z = 0, x = 0, b } = o, k = len / rows, one = (s) => T([x, y, z], [ang, s, 0], Array.from({ length: rows }, (_, i) => { const ws = Array.from({ length: cols }, () => R.r(.75, 1.25)), S = ws.reduce((a, q) => a + q, 0); let u = -w / 2; return ws.map((q, j) => { const W = q / S * w, cx = u + W / 2; u += W; if (skip?.(s, i, j)) return null; const L = k * 1.22 * (1 + (R() - .3) * rag); return B(W - .008, th * R.v(.2), L, sh(c, R.v(v) * (.9 + .12 * i / rows)), { b: b ?? th * .3, g: .1, at: [cx, th * .45, k * i + L / 2], rot: [-tilt, 0, 0] }); }); })); return [sides.map(one), ridge && log(w + .1, ridge, { at: [x, y + th * .7, z], c: sh(c, .82), cap: sh(c, .95) })]; };
/** Cánh cửa ván: bản lề ở x=0, mở rộng về +x. */
export const leaf = (R, w, h, o = {}) => { const { c = C.w, th = .09, bands = [.18, .78], iron = C.idk, ring: rg = 1, at = [0, 0, 0], rot, n = Math.max(2, Math.round(w / .24)), arch: ar = 0 } = o, k = w / n; return { at, rot, parts: [Array.from({ length: n }, (_, i) => { const u = (i + .5) / n, H = h * R.v(.02) - ar * (o.flip ? (1 - u) ** 2 : u ** 2 * 0 + (1 - u) ** 2 * 0 + Math.abs(u - (o.mid ?? .5)) ** 2 * 4); return B(k - .012, H, th, sh(c, R.v(.18)), { b: .02, at: [k * (i + .5), H / 2, 0] }); }), bands.map((q) => B(w * .97, .09, th + .05, iron, { b: .015, at: [w / 2, h * q, 0], g: .1 })), rg && [-1, 1].map((s) => ({ tor: [.07, .018, 8, 4], c: C.iron, at: [w * (o.rx ?? .8), h * .46, s * (th / 2 + .04)] }))].flat(9).filter(Boolean) }; };
/** Bao tải buộc miệng. */
export const sack = (r, at, o = {}) => ({ at, rot: o.rot, parts: [{ sph: [r, 9, 6], s: [1, .86, .92], at: [0, r * .8, 0], c: sh(o.c ?? 0xb89a68, .78), c2: sh(o.c ?? 0xb89a68, 1.05) }, { cyl: [r * .42, r * .2, r * .42, 7], flat: false, at: [0, r * 1.72, 0], c: o.c ?? 0xb89a68 }, { tor: [r * .24, r * .07, 8, 4], rot: [90, 0, 0], at: [0, r * 1.52, 0], c: C.rope }] });
const kxp = (n, H) => (at, h, o = {}) => ({ src: 'kx:decoration/props/' + n, s: h / H, at, re: KW, ...o });
export const barrel = kxp('barrel', .21), crate = kxp('crate_A_big', .21), crateB = kxp('crate_B_big', .21), crateOpen = kxp('crate_open', .21), bucketW = kxp('bucket_water', .11), bucket = kxp('bucket_empty', .13), ladder = kxp('ladder', .77), produceA = kxp('crate_long_A', .15), produceB = kxp('crate_long_B', .15), breadBox = kxp('crate_long_C', .2), lumber = kxp('resource_lumber', .21), arrows = kxp('bucket_arrows', .23);
export const lantern = (at, h = 1.1, o = {}) => ({ src: 'kh:lantern_hanging', s: h / 1.41, at, glow: ['#e8a33c', 1, .3], ...o }), lampStand = (at, h = .7, o = {}) => ({ src: 'kh:lantern_standing', s: h / .93, at, glow: ['#e8a33c', 1, .3], ...o });
/** Nến có lửa nhỏ. */
export const candle = (at, h = .22, r = .045, o = {}) => ({ at, parts: [{ ccyl: [r * .9, r, h, 7, r * .25], c: 0xd9cdb0, c2: 0xf6efdc, at: [0, h / 2, 0] }, { lathe: [[0, 0], [r * .5, r * .5], [r * .32, r * 1.3], [0, r * 2.5]], seg: 6, c: 0xff8a1e, c2: 0xffe08a, glow: 1, at: [0, h + r * .2, 0], ...o }] });
/** Tinh thể lục giác nhọn hai đầu. */
export const crystal = (r, h, c, o = {}) => { const { glow = .6, n = 6, at = [0, 0, 0], rot, k = .72 } = o; return { at, rot, parts: [{ cyl: [r, r * .72, h * k, n], c: sh(c, .72), c2: c, glow, at: [0, h * k / 2, 0] }, { cone: [r, h * (1 - k), n], c, c2: mix(c, 0xffffff, .6), glow, at: [0, h * k + h * (1 - k) / 2, 0] }] }; };
/** Mảng rêu dẹt. */
export const moss = (R, w, d, at, o = {}) => rock(R, w, .09, d, { c: mix(C.moss, C.st, .15), at, v: .15, ...o });
/** Hàng sách. */
export const books = (R, w, h, d, at, o = {}) => { const out = []; let x = -w / 2; while (x < w / 2 - .05) { const t = R.r(.05, .1), k = h * R.r(.7, 1); if (R() < (o.gap ?? .08)) { x += t; continue; } out.push(B(t - .006, k, d * R.r(.8, 1), R.pick([0xa8433a, 0x3f6f9e, 0x4d8a5a, 0xd9a441, 0x6a4c8c, 0x8a5a3a, 0xc9b892]), { b: .008, at: [x + t / 2, k / 2, 0], rot: [0, 0, R() < .12 ? -9 : 0] })); x += t; } return { at, rot: o.rot, parts: out }; };
/** Bình thuốc tròn. */
export const flask = (r, c, at, o = {}) => ({ at, rot: o.rot, parts: [{ lathe: [[0, 0], [r * .7, .01], [r, r * .55], [r * .92, r * 1.15], [r * .34, r * 1.75], [r * .3, r * 2.3], [r * .42, r * 2.36], [r * .42, r * 2.5], [0, r * 2.5]], seg: 9, c: sh(c, .75), c2: mix(c, 0xffffff, .35), glow: o.glow ?? .4 }, { cyl: [r * .3, r * .26, r * .5, 6], c: 0x9a7048, at: [0, r * 2.7, 0] }] });
/** Nón lá. */
export const nonla = (r, at, o = {}) => ({ at, rot: o.rot, parts: [{ lathe: [[r, 0], [r * .5, r * .36], [0, r * .74]], seg: 14, c: 0xb99556, c2: 0xf1dca0 }, { lathe: [[r * .96, .005], [0, r * .5]].reverse().map(([x, y]) => [x, y]), seg: 14, c: 0x7a5c30 }, { tor: [r * .98, r * .035, 16, 4], rot: [90, 0, 0], c: 0x9c7638 }, { tor: [r * .52, r * .018, 12, 3], rot: [90, 0, 0], c: 0xc9a563, at: [0, r * .36, 0] }] });
/** Cánh hoa quanh nhị. */
export const flower = (at, r, c, o = {}) => ({ at, rot: o.rot, parts: [Array.from({ length: o.n ?? 5 }, (_, i) => ({ sph: [r * .52, 5, 3], s: [1, .35, 1], at: pol(r * .55, i * 360 / (o.n ?? 5)), c, c2: mix(c, 0xffffff, .25) })), { sph: [r * .36, 6, 4], s: [1, .7, 1], at: [0, r * .12, 0], c: o.mid ?? 0xf2c14a }].flat() });
