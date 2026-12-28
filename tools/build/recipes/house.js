// NHÀ VÁN (nguyên mẫu): vách, vách cửa sổ, cửa đôi, cột góc, mái dốc một mặt. Mô-đun 2 m dọc x, mặt trước +z, chân ăn xuống y = -.3.
import { B, C, T, leaf, rng, sh } from './kit.js';
const L = [], M = (id, parts, o = {}) => L.push({ id, center: false, ground: false, parts: [parts].flat(9).filter(Boolean), ...o }), range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const H = 2.5, Y0 = -.3, WOOD = [C.w, 0xb07a4c, 0x9c6b43, 0xb8845a, 0xa8744a];
// một tấm ván đứng từ y0 tới y1, tâm x, rộng w
const board = (r, x, y0, y1, w = .25, c) => B(w - .014, y1 - y0, .12, sh(c ?? r.pick(WOOD), r.v(.12)), { at: [x, (y0 + y1) / 2, .02], b: .02, g: .07 });
const frame = (r) => [B(2.04, .14, .3, C.wd, { at: [0, H - .07, 0], b: .03 }), B(2.04, .16, .3, C.wk, { at: [0, .02, 0], b: .03 }), [.55, 1.85].map((y) => B(2, .13, .07, C.wd, { at: [0, y, -.1], b: .02 }))];
const nails = (xs, ys) => xs.map((x) => ys.map((y) => ({ box: [.03, .03, .02], c: 0x4a3a2c, at: [x, y, .085] })));
{ const r = rng(301), xs = range(8, (i) => -1 + .125 + i * .25);
  M('plank_wall', [xs.map((x) => board(r, x, Y0, H - .12)), frame(r), nails(xs, [.55, 1.85])]); }
{ const r = rng(302), xs = range(8, (i) => -1 + .125 + i * .25), wy0 = 1.0, wy1 = 1.78, wx = .5, sh1 = (s) => T([s * (wx + .02), wy0, .16], [0, s > 0 ? -100 : 100, 0], range(2, (i) => B(.23, wy1 - wy0, .05, sh(C.w, r.v(.14)), { at: [s * (.12 + i * .235), (wy1 - wy0) / 2, 0], b: .015 })), B(.46, .07, .07, C.wk, { at: [s * .235, (wy1 - wy0) * .7, -.02], b: .01 }));
  M('plank_wall_window', [xs.map((x) => (Math.abs(x) < wx ? [board(r, x, Y0, wy0), board(r, x, wy1, H - .12)] : board(r, x, Y0, H - .12))), frame(r).slice(0, 2), [.55, 1.85].map((y) => [B(1 - wx - .02, .13, .07, C.wd, { at: [-(1 + wx) / 2, y, -.1], b: .02 }), B(1 - wx - .02, .13, .07, C.wd, { at: [(1 + wx) / 2, y, -.1], b: .02 })]),
    B(wx * 2 + .2, .09, .3, C.wk, { at: [0, wy0 - .04, .03], b: .02 }), B(wx * 2 + .12, .09, .22, C.wd, { at: [0, wy1 + .04, .02], b: .02 }), [-1, 1].map((s) => B(.08, wy1 - wy0 + .1, .22, C.wd, { at: [s * (wx + .03), (wy0 + wy1) / 2, .02], b: .015 })),
    B(.05, wy1 - wy0, .05, C.wk, { at: [0, (wy0 + wy1) / 2, .02] }), B(wx * 2, .05, .05, C.wk, { at: [0, (wy0 + wy1) / 2, .02] }), sh1(-1), sh1(1), nails(xs.filter((x) => Math.abs(x) > wx), [.55, 1.85])]); }
{ const r = rng(303), post = (s) => B(.16, H - Y0 - .1, .26, C.wd, { at: [s * .93, (Y0 + H - .1) / 2, 0], b: .03 }), head = [B(2, .16, .28, C.wd, { at: [0, 2.12, 0], b: .03 }), range(8, (i) => board(r, -1 + .125 + i * .25, 2.2, H - .12)), B(2.04, .14, .3, C.wd, { at: [0, H - .07, 0], b: .03 })];
  const lf = (s, open) => leaf(r, .84, 2.02, { at: [s * .84, .05, 0], rot: open ? [0, s > 0 ? 180 - 104 : 104, 0] : [0, s > 0 ? 180 : 0, 0], c: C.w, n: 4, rx: .86, th: .09, bands: [.16, .8] }), sill = B(1.72, .06, .3, C.wk, { at: [0, .03, 0], b: .015 });
  M('plank_door', [post(-1), post(1), head, lf(-1), lf(1), sill]); M('plank_door_open', [post(-1), post(1), head, lf(-1, 1), lf(1, 1), sill]); }
M('plank_post', [B(.3, H - Y0 + .06, .3, C.wd, { at: [0, (Y0 + H + .06) / 2, 0], b: .04 }), B(.38, .1, .38, C.wk, { at: [0, H + .05, 0], b: .03 })]);
// Mái dốc một mặt 2.3 × 2.3 (chìa .15 mỗi bên): mép thấp ở trước (+z, y = 0), mép cao ở sau (-z, y ≈ .57). Hai hàng quay mặt vào nhau thành mái hai mái.
{ const r = rng(304), A = 14, W = 2.3, D = W / Math.cos(A * Math.PI / 180), rise = W * Math.tan(A * Math.PI / 180), rows = 5, k = D / rows, RC = [0x8a4f34, 0x9a5a3a, 0x7d4630, 0xa0623e];
  const sh2 = T([0, rise + .1, -W / 2], [A, 0, 0], range(rows, (i) => { const n = 5 + (i % 2), ws = range(n, () => r.r(.8, 1.2)), S = ws.reduce((a, q) => a + q, 0); let u = -W / 2; return ws.map((q) => { const w = q / S * W, cx = u + w / 2; u += w; return B(w - .012, .07, k * 1.25, sh(r.pick(RC), r.v(.12) * (.92 + .1 * i / rows)), { at: [cx, .035, k * i + k * .62], rot: [-4, 0, 0], b: .02, g: .08 }); }); }));
  M('roof_plank', [sh2, B(W + .04, .18, .08, C.wk, { at: [0, .06, W / 2 - .02], b: .02 }), B(W + .04, .14, .16, 0x6a3c28, { at: [0, rise + .14, -W / 2 + .06], b: .03 }), [-1, 1].map((s) => T([s * (W / 2 - .03), 0, 0], [A, 0, 0], B(.06, .14, D, C.wk, { at: [0, rise * .5 + .05, 0], b: .01 })))]); }
export default L;
