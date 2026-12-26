// ẢNH HẠT: mọi hình hạt và vết trên đất được vẽ bằng toán vào một ảnh 1024² (8×8 ô), không dùng tệp ảnh nào.
//  Kênh r = độ đặc (viền mềm), g = sắc độ vẽ tay (0 tối, .5 giữa, 1 sáng), b = lõi nóng hoặc độ dày (chỗ mỏng tan trước), a = bỏ trống.
import { RNG } from '../../core/rng.js';
export const COLS = 8, CELL = 128;
const { abs, min, max, sin, cos, sqrt, exp, atan2, floor, PI } = Math, TAU = PI * 2, hypot = (a, b) => sqrt(a * a + b * b);
const sat = (v) => (v < 0 ? 0 : v > 1 ? 1 : v), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { const t = sat((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const R = (() => { const r = new RNG(20417), t = new Float32Array(4096); for (let i = 0; i < 4096; i++) t[i] = r.next(); return t; })();
const rnd = (i) => R[(i * 1973 + 91) & 4095], hh = (a, b, s) => R[(a * 73 + b * 1179 + s * 317) & 4095];
const vn = (x, y, s = 0) => { const i = floor(x), j = floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return mix(mix(hh(i, j, s), hh(i + 1, j, s), u), mix(hh(i, j + 1, s), hh(i + 1, j + 1, s), u), v); };
const fbm = (x, y, s = 0) => vn(x, y, s) * .55 + vn(x * 2.1, y * 2.1, s + 7) * .29 + vn(x * 4.3, y * 4.3, s + 13) * .16;
// Khoảng cách tới vài hình cơ bản (âm = bên trong).
const seg = (x, y, ax, ay, bx, by) => { const px = x - ax, py = y - ay, dx = bx - ax, dy = by - ay, h = sat((px * dx + py * dy) / (dx * dx + dy * dy + 1e-9)); return hypot(px - dx * h, py - dy * h); };
const box = (x, y, w, h, r = 0) => { const dx = abs(x) - w + r, dy = abs(y) - h + r; return hypot(max(dx, 0), max(dy, 0)) + min(max(dx, dy), 0) - r; };
const star5 = (x, y, r, rf) => { const k1x = .809017, k1y = -.587785; x = abs(x); let d = 2 * max(k1x * x + k1y * y, 0); x -= d * k1x; y -= d * k1y; d = 2 * max(-k1x * x + k1y * y, 0); x += d * k1x; y -= d * k1y; x = abs(x); y -= r; const bx = rf * .587785, by = rf * .809017 - 1, h = min(max((x * bx + y * by) / (bx * bx + by * by), 0), r); return hypot(x - bx * h, y - by * h) * Math.sign(y * bx - x * by); };
const poly = (x, y, P) => { let d = 1e9, s = 1; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, ay] = P[i], [bx, by] = P[j]; d = min(d, seg(x, y, ax, ay, bx, by)); if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) s = -s; } return d * s; };
let A = 0, T = 0, C = 0; // đặc, sắc độ, lõi: mỗi hàm vẽ gán ba số này
const edge = (d, w = .018) => ss(w, -w, d);

/** Cụm mây vẽ tay: vài thuỳ tròn lớn chồng nhau, sáng phía trên bên trái, nếp gấp mềm. */
function puff(seed, n = 6) {
  const B = [[0, -.02, .54, .02]]; for (let i = 0; i < n; i++) { const a = (i + rnd(seed + i) * .7) / n * TAU, d = .33 + .15 * rnd(seed + i + 40), r = .30 + .16 * rnd(seed + i + 80); B.push([cos(a) * d, sin(a) * d * .9, r, .04 + .20 * rnd(seed + i + 120)]); }
  return (x, y) => {
    const X = x + (vn(x * 2.6 + 4, y * 2.6, seed) - .5) * .20, Y = y + (vn(x * 2.6 + 9, y * 2.6, seed + 3) - .5) * .20; let h = -1, h2 = -1, cov = -1, l = 0;
    for (const [bx, by, r, z] of B) { const dx = (X - bx) / r, dy = (Y - by) / r, q = 1 - dx * dx - dy * dy, k = (1 - sqrt(dx * dx + dy * dy)) * r; if (k > cov) cov = k; if (q > 0) { const m = sqrt(q), H = m * r + z; if (H > h) { h2 = h; h = H; l = -dx * .46 + dy * .66 + m * .58; } else if (H > h2) h2 = H; } }
    const br = fbm(x * 4 + y * 2, y * 7 - x * 3, seed + 21) - .5; A = ss(-.03, .13, cov + br * .05); T = sat(.40 + l * .52 + br * .20) * mix(.84, 1, sat((h - max(h2, 0)) * 9)); T = mix(T, floor(T * 4 + .5) / 4, .30);
    C = sat(sat(cov * 2.9) * .64 + (fbm(x * 3.4, y * 3.4, seed + 55) - .28) * .74);
  };
}
/** Đường nứt toả từ tâm (dùng cho vết nứt và tia sét). */
function cracks(seed, n, len = .9) {
  const S = []; for (let i = 0; i < n; i++) { let a = (i + rnd(seed + i) * .7) / n * TAU, x = 0, y = 0; const L = len * (.66 + .34 * rnd(seed + i + 30)), m = 7; for (let k = 0; k < m; k++) { const na = a + (rnd(seed + i * 17 + k * 5) - .5) * 1.15, nx = x + cos(na) * L / m, ny = y + sin(na) * L / m, w = .046 * (1 - k / m) ** .8 + .006; S.push([x, y, nx, ny, w]); if (k > 1 && k < 6 && rnd(seed + i * 31 + k) > .52) { let bx = nx, by = ny, ba = na + (rnd(seed + i + k * 3) > .5 ? .85 : -.85); for (let j = 0; j < 3; j++) { ba += (rnd(seed + i * 7 + k * 11 + j) - .5) * .8; const ex = bx + cos(ba) * L * .085, ey = by + sin(ba) * L * .085; S.push([bx, by, ex, ey, w * (.62 - j * .16)]); bx = ex; by = ey; } } x = nx; y = ny; a = mix(na, a, .72); } }
  return S;
}
const RIM = (S, x, y) => { let d = 1e9; for (const s of S) { const v = seg(x, y, s[0], s[1], s[2], s[3]) - s[4]; if (v < d) d = v; } return d; };
const CR = cracks(5, 9, .96), BONE = [[-.52, .13], [-.52, -.13], [.52, .13], [.52, -.13]], GRAIN = Array.from({ length: 22 }, (_, i) => { const a = rnd(i + 300) * TAU, d = sqrt(rnd(i + 340)) * .84; return [cos(a) * d, sin(a) * d, .028 + .05 * rnd(i + 380) ** 2, rnd(i + 420)]; });
const SPLAT = Array.from({ length: 13 }, (_, i) => { const a = (i + rnd(i + 500) * .7) / 13 * TAU, d = .50 + .34 * rnd(i + 540); return [cos(a), sin(a), d, .05 + .055 * rnd(i + 580), rnd(i + 620)]; });
const blob = (x, y, s, r0 = .56, k = .2) => { const a = atan2(y, x), r = hypot(x, y); return r - r0 - k * (vn(cos(a) * 1.7 + 5, sin(a) * 1.7 + 5, s) - .5) * 2 - k * .4 * (vn(cos(a) * 4 + 9, sin(a) * 4 + 9, s + 2) - .5); };

const P1 = puff(11), P2 = puff(233), P3 = puff(471), P4 = puff(733);
/** Tên hình → hàm vẽ. Toạ độ −1..1, y hướng lên. Thứ tự là số ô trong ảnh. */
const DRAW = {
  // --- sáng ---
  dot(x, y) { const r = hypot(x, y); A = sat(exp(-r * r * 4.4) * 1.02 - .014) * ss(1, .82, r); T = .5; C = exp(-r * r * 30); },
  spark(x, y) { const v = (y + .86) / 1.6, w = .30 * sat(v) ** 1.15 * ss(1.06, .80, v) + .004, d = abs(x) / w; A = v < 0 || v > 1.08 ? 0 : exp(-d * d * 1.5) * ss(0, .2, v); A += exp(-(x * x + (y - .5) ** 2) * 26) * .5; A = sat(A); T = .5; C = exp(-(x * x * 260 + (y - .48) ** 2 * 10)); },
  glint(x, y) { const r = hypot(x, y), s = max(0, 1 - (abs(x) ** .52 + abs(y) ** .52)), q = max(0, 1 - ((abs(x + y) * 1.05) ** .55 + (abs(x - y) * 1.05) ** .55)); A = sat(s * 2.2 + q * .9 + exp(-r * r * 22) * .75 + exp(-r * r * 5) * .10) * ss(1, .85, r); T = .5; C = sat(s * 2.6 + exp(-r * r * 46)); },
  flash(x, y) { const a = atan2(y, x), r = hypot(x, y), k = a / TAU * 9 + 20, i = floor(k), f = abs(k - i - .5) * 2, L = .52 + .42 * rnd(i % 9 + 700), e = mix(L, .25, f ** .62); A = ss(e + .03, e - .10, r); T = .5; C = ss(e * .74, e * .26, r); },
  ring(x, y) { const r = hypot(x, y), d = r - .76; A = sat(exp(-d * d * (d > 0 ? 260 : 60)) + ss(.05, .74, r) * ss(.80, .74, r) * .12); T = .5; C = exp(-d * d * 900); },
  cres(x, y) { const r = hypot(x, y + .55), a = atan2(x, y + .55), t = sat(1 - (a / .98) ** 2), o = 1.24, w = .30 * t ** .8 + .001, k = (o - r) / w; A = k < 0 || k > 1.2 ? (k < 0 ? ss(-.16, 0, k) * t : 0) : (1 - k / 1.2) ** 1.3 * ss(0, .3, t); T = .5; C = exp(-(((o - .05 - r) * 17) ** 2)) * t; },
  zig(x, y) { const P = [[-.16, .92], [.17, .46], [-.14, .22], [.20, -.18], [-.10, -.40], [.06, -.92]]; let d = 1e9; for (let i = 0; i < 5; i++) d = min(d, seg(x, y, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1]) - .02 * (1 - i * .15)); for (const [a, b, c, e] of [[.17, .46, .52, .2], [-.14, .22, -.52, .02], [.20, -.18, .50, -.42]]) d = min(d, seg(x, y, a, b, c, e) + .004); d = max(d, 0); A = sat(exp(-d * 15) * .9) * ss(1, .84, max(abs(x), abs(y))); T = .5; C = exp(-d * d * 1500); },
  ember(x, y) { const d = blob(x, y, 31, .40, .22), r = hypot(x, y); A = sat(edge(d, .05) + exp(-r * r * 6) * .34 * ss(1, .8, r)); T = sat(.5 + y * .4); C = sat(edge(d + .16, .14) * (.55 + .7 * vn(x * 5, y * 5, 3))); },
  lick(x, y) { const v = (y + .88) / 1.76, bend = sin(v * 3.4 + .2) * .17 * v, w = .50 * sat(v * 4) ** .55 * max(0, 1 - v) ** .72, d = abs(x - bend) / (w + .001); A = v < 0 || v > 1 ? 0 : ss(1, .72, d); T = sat(1.05 - v); const w2 = .30 * sat(v * 4.4) ** .55 * max(0, 1 - v * 1.45) ** .75, d2 = abs(x - bend * .7) / (w2 + .001); C = v < .02 || v > .69 ? 0 : ss(1, .45, d2); },
  wisp(x, y) { const v = (y + .9) / 1.8, X = x - sin(v * 5.2 + .6) * .20 * (1 - v), hd = hypot(x, y - .34), w = .36 * sat(v / .72) ** 1.5, d = abs(X) / (w + .001), tail = v > 0 && v < .72 ? ss(1.05, .55, d) * ss(0, .22, v) : 0; A = max(tail, ss(.42, .28, hd)); T = sat(.5 + (y - .1) * .5); C = ss(.28, .05, hd); },
  // --- khói, bụi ---
  puff1: P1, puff2: P2, puff3: P3, puff4: P4,
  haze(x, y) { const r = hypot(x, y * 1.12), n = fbm(x * 2.2, y * 2.2, 77); A = ss(1, .12, r + (n - .5) * .55) * .9; T = sat(.36 + n * .5 + y * .18); C = sat(A * .7 + n * .4); },
  dust(x, y) { const n = fbm(x * 3.1, y * 4.4, 91), Y = y + .16, r = hypot(x * .98, Y * (Y > 0 ? 1.35 : 2.6)); A = ss(.88, .30, r + (n - .5) * .62); T = sat(.42 + y * .62 + (n - .5) * .7); C = sat(A * .62 + (n - .3) * .8); },
  grains(x, y) { A = 0; T = .5; C = .5; for (const g of GRAIN) { const d = hypot(x - g[0], y - g[1]) - g[2]; if (d < .03) { const e = edge(d, .02); if (e > A) { A = e; T = .25 + g[3] * .6; } } } },
  // --- cây cỏ ---
  leaf(x, y) { const X = x + y * y * .16 - .05, v = (y + .72) / 1.5, w = v < 0 || v > 1 ? 0 : .42 * sin(PI * v ** .82) * (1 - .22 * v), d = abs(X) - w, st = seg(x, y, -.02, -.70, .05, -.95) - .022; A = max(v > 0 && v < 1 ? edge(d, .02) * (w > .01 ? 1 : 0) : 0, edge(st)); const vein = abs(((y - abs(X) * .8) * 5.4 + 20) % 1 - .5); T = (X > 0 ? .40 : .66) + (vein < .1 ? -.10 : 0) + y * .14; if (abs(X) < .028) T = .92; T = sat(T); C = .5; },
  leaf2(x, y) { let d = seg(x, y, 0, -.30, .07, -.94) - .022, v = 9, sd = 1; const Y = y + .34; for (const [q, L, w] of [[0, 1.18, .25], [.92, .98, .21], [-.92, .98, .21], [1.85, .62, .16], [-1.85, .62, .16]]) { const u = (x * sin(q) + Y * cos(q)) / L, n = x * cos(q) - Y * sin(q); if (u < -.05 || u > 1) continue; const e = abs(n) - w * sin(PI * sat(u + .10) ** .86) * (1 - .16 * abs(((u * 5) % 1) - .5)); if (e < d) { d = e; sd = n; } if (u > 0 && u < .86) v = min(v, abs(n)); } A = edge(d, .024); T = sat(.62 - (sd > 0 ? .16 : 0) + y * .12); if (v < .020) T = .95; C = .5; },
  petal(x, y) { const v = (y + .74) / 1.46, w = v < 0 || v > 1 ? 0 : .52 * v ** .62 * (1 - v ** 5) ** .5, d = abs(x) - w, notch = hypot(x, y - .80) - .13; A = v > 0 && v < 1 ? edge(max(d, -notch), .03) : 0; T = sat(.28 + v * .66 - abs(x) * .3); C = .5; },
  feather(x, y) { const c = x - .20 * (1 - (y - .1) ** 2) + .16, v = (y + .62) / 1.5, w = v < 0 || v > 1 ? 0 : .25 * sin(PI * v ** .7) ** .7, n = abs(((y + abs(c) * .9) * 4.2 + 10) % 1 - .5) < .055 && abs(c) > .10 ? .06 : 0, d = abs(c) - w + n, sh = abs(c) - .020; A = max(v > 0 && v < 1 ? edge(d, .02) : 0, y > -.95 && y < .8 ? edge(sh) : 0); T = sat(.74 - abs(c) * 1.1 + (((y + abs(c) * .9) * 17 % 1 + 1) % 1 - .5) * .16); if (abs(c) < .022) T = 1; C = .5; },
  // --- mảnh vụn ---
  chipw(x, y) { const d = poly(x, y, [[-.26, -.82], [.10, -.72], [.24, -.10], [.17, .52], [.30, .86], [-.02, .62], [-.20, .74], [-.16, .1]]); A = edge(d); T = sat((x < -.02 ? .72 : .40) + (vn(x * 13, y * 1.6, 5) - .5) * .5); if (y > .5) T = min(1, T + .2); C = .5; },
  chips(x, y) { const d = poly(x, y, [[-.62, -.30], [-.10, -.66], [.56, -.44], [.68, .16], [.18, .62], [-.46, .46]]); A = edge(d); T = y > .10 + x * .42 ? .92 : x > .10 ? .22 : .52; T = sat(T + (vn(x * 7, y * 7, 9) - .5) * .16); C = .5; },
  shard(x, y) { const d = poly(x, y, [[0, .94], [.26, .34], [.20, -.56], [-.03, -.92], [-.24, -.44], [-.22, .40]]); A = edge(d); T = x > .05 ? .30 : x < -.09 ? .62 : 1; T = sat(T + y * .10); C = edge(abs(x + .02) - .05, .05); },
  bone(x, y) { let d = abs(x) < .52 ? abs(y) - .105 - .02 * abs(x) * 2 : 1e9; for (const b of BONE) d = min(d, hypot(x - b[0] * 1.08, y - b[1]) - .185); A = edge(d); T = sat(.66 + y * 1.5); C = .5; },
  coin(x, y) { const r = hypot(x, y), sq = max(abs(x), abs(y)) - .17; A = edge(r - .78) * (1 - edge(sq)); T = r > .62 ? .95 - (y < 0 ? .25 : 0) : .58 + (x + y) * .22; if (sq < .09) T = .98; const g = min(abs(x), abs(y)), q = max(abs(x), abs(y)); if (q > .34 && q < .52 && g < .10) T = .30; T = sat(T); C = edge(abs(x - y * .6 + .12) - .10, .08) * .8; },
  paper(x, y) { const d = box(x, y, .36, .62, .07); A = edge(d); T = sat(.55 + sin(y * 4.2 + .6) * .38); C = .5; },
  gel(x, y) { const d = hypot(x, y * 1.12) - .60 - .10 * (vn(atan2(y, x) * 1.1 + 5, 3, 12) - .5) - .05 * sin(atan2(y, x) * 3 + 1), r = hypot(x + .20, y - .26); A = edge(d, .03); T = sat(.42 + y * .34 + ss(-.02, -.16, d) * .16 - ss(-.10, 0, d) * .22); C = sat(ss(.20, .10, r) + ss(.09, .05, hypot(x - .24, y + .30)) * .6); },
  drop(x, y) { const v = (y + .74) / 1.6, w = v < 0 || v > 1 ? 0 : .40 * sqrt(max(0, 1 - ((v - .30) / .30) ** 2)), w2 = v > .30 && v < 1 ? .40 * (1 - (v - .30) / .70) ** 1.25 : 0, k = max(v < .30 ? w : 0, w2), d = abs(x) - k; A = v > 0 && v < 1 ? edge(d, .03) : 0; T = sat(.36 + ss(-.16, 0, d) * .5 + y * .12); C = ss(.13, .06, hypot(x + .13, (y + .30) * .8)); },
  bubble(x, y) { const r = hypot(x, y); A = sat(ss(.80, .76, r) * (.22 + .78 * ss(.52, .78, r)) + ss(.17, .10, hypot(x + .32, y - .34))); T = sat(.45 + r * .35 + y * .25); C = sat(ss(.17, .08, hypot(x + .32, y - .34)) + ss(.07, .03, hypot(x - .34, y + .36)) * .7); },
  // --- biểu tượng ---
  star(x, y) { const d = star5(x, y - .02, .60, .50) - .15; A = edge(d); T = sat(.58 + y * .34 - ss(-.12, .02, d) * .36); C = sat(ss(.26, .08, hypot(x + .14, y - .22)) * .8); },
  heart(x, y) { const X = abs(x) * .76, Y = (y + .72) * .76, a = X + Y > 1 ? hypot(X - .25, Y - .75) - .353553 : sqrt(min(X * X + (Y - 1) ** 2, (X - .5 * max(X + Y, 0)) ** 2 + (Y - .5 * max(X + Y, 0)) ** 2)) * Math.sign(X - Y), d = a - .055; A = edge(d, .022); T = sat(.50 + y * .42 - x * .12 - ss(-.10, .02, d) * .22); C = ss(.16, .06, hypot(x + .30, (y - .32) * 1.25)); },
  plus(x, y) { const d = min(box(x, y, .24, .70, .12), box(x, y, .70, .24, .12)); A = edge(d); T = sat(.56 + y * .4); C = edge(d + .13, .05) * .6; },
  zed(x, y) { const d = min(min(seg(x, y, -.44, .52, .44, .52), seg(x, y, .44, .52, -.44, -.52)), seg(x, y, -.44, -.52, .44, -.52)) - .145; A = edge(d, .03); T = .9; C = .5; },
  skull(x, y) { const hd = hypot(x, (y - .16) * 1.06) - .56, jaw = box(x, y + .46, .30, .25, .10), ey = hypot((abs(x) - .23) * 1.05, y - .10) - .155, no = max(abs(x) * 1.6 + (y + .16) * .9 - .07, -(y + .28)), te = abs(((x * 5.2 + 10) % 1) - .5) < .10 && y < -.44 ? 1 : 0; A = max(edge(hd, .03), edge(jaw, .03)) * (1 - edge(ey, .03)) * (1 - edge(no, .03)) * (1 - te * .85); T = sat(.6 + y * .4 - x * .2); C = .4; },
  flake(x, y) { let d = 1e9; const r = hypot(x, y); let a = atan2(y, x); a = abs(((a / (PI / 3) + 60.5) % 1) - .5) * (PI / 3); const X = r * cos(a), Y = r * sin(a); d = X < .86 ? Y : 1e9; for (const [c, l] of [[.34, .20], [.58, .19]]) d = min(d, seg(X, Y, c, 0, c + l * .62, l)); A = sat(edge(d - .040, .022) + exp(-r * r * 9) * .25); T = .9; C = edge(d - .02, .02); },
  // --- vết trên đất (r là độ cao để cắt ngưỡng nên phóng to vẫn sắc) ---
  scorch(x, y) { const a = atan2(y, x), r = hypot(x, y), st = vn(cos(a) * 5 + 9, sin(a) * 5 + 9, 41) * .22 + vn(cos(a) * 13 + 20, sin(a) * 13 + 20, 43) * .13, n = fbm(x * 4.5, y * 4.5, 45); A = sat(1.10 - r * 1.05 / (.70 + st) + (n - .5) * .22); T = sat(n * 1.1 - .05); C = sat(1 - abs(fbm(x * 5.5, y * 5.5, 47) - .5) * 9) * ss(.16, .42, r) * ss(.92, .55, r); },
  crack(x, y) { const d = RIM(CR, x, y), r = hypot(x, y); A = sat(.5 - d * 7); let b1 = 9, b2 = 9, id = 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const u = floor(x * 3.4) + i, v = floor(y * 3.4) + j, q = hypot(u + hh(u, v, 1) - x * 3.4, v + hh(u, v, 2) - y * 3.4); if (q < b1) { b2 = b1; b1 = q; id = hh(u, v, 3); } else if (q < b2) b2 = q; } T = sat(.5 + (id - .5) * .7 * ss(.95, .3, r) + ss(.10, .02, b2 - b1) * -.25); C = sat(1 - d * 4.5) * ss(1, .2, r); },
  pool(x, y) { const d = min(blob(x, y, 61, .60, .20), hypot(x - .62, y + .56) - .10, hypot(x + .66, y - .50) - .075); A = sat(.5 - d * 4); T = fbm(x * 3, y * 3, 63); C = sat(-d * 2.2); },
  splat(x, y) { let d = blob(x, y, 71, .40, .16); for (const s of SPLAT) { const u = x * s[0] + y * s[1], v = abs(-x * s[1] + y * s[0]), L = s[2] * .92, w = u > 0 && u < L ? v - mix(.10, .030, u / L) : 1e9, e = hypot(u - L, v) - s[3]; const k = .06, m = min(w, e), h = max(k - abs(d - m), 0) / k; d = min(d, m) - h * h * k * .25; if (s[4] > .6) d = min(d, hypot(u - L - .16, v) - s[3] * .5); } A = sat(.5 - d * 4.5); T = fbm(x * 4, y * 4, 73); C = sat(-d * 2.6); },
  frost(x, y) { const r = hypot(x, y), a = atan2(y, x); let L = 0; for (let i = 0; i < 9; i++) { const q = (i + rnd(i + 800) * .6) / 9 * TAU, l = .62 + .32 * rnd(i + 830), u = x * cos(q) + y * sin(q), v = -x * sin(q) + y * cos(q); if (u > -.02 && u < l) { L = max(L, ss(.028, .008, abs(v)) * (1 - u / l * .4)); const k = ((u - abs(v) * .95) * 9.5 + 40) % 1, w = .30 * (1 - u / l) * sat(u * 5); if (abs(v) < w) L = max(L, ss(.17, .05, abs(k - .5)) * (1 - abs(v) / w) ** .6 * .85); } } const n = fbm(x * 5, y * 5, 85), rim = .74 + .20 * vn(cos(a) * 4 + 7, sin(a) * 4 + 7, 87); A = sat(1.02 - r / rim * .62 + (n - .5) * .35 - ss(rim * .8, rim * 1.1, r)); T = sat(L); C = n > .66 ? sat((n - .66) * 9) : 0; },
  print(x, y) { const X = x + (y > 0 ? .06 : -.02) * (y + .3), sole = hypot(X * 1.55, (y - .24) * .86) - .46, heel = hypot(X * 1.7, (y + .58) * 1.12) - .30, mid = box(x, y + .28, .16, .22, .08); const k = .18, m = (a, b) => { const h = sat(.5 + .5 * (b - a) / k); return mix(b, a, h) - k * h * (1 - h); }; const d = m(m(sole, mid), heel); A = sat(.5 - d * 3.4); T = abs(((y * 6 + 20) % 1) - .5) < .16 && d < -.05 ? .25 : .6; C = sat(-d * 3); },
  sigil(x, y) { const r = hypot(x, y), a = atan2(y, x); let d = min(abs(r - .88) - .022, abs(r - .74) - .010); const m = max(hypot(x, y) - .46, -(hypot(x - .20, y + .06) - .40)); d = min(d, m); for (let i = 0; i < 12; i++) { const q = i / 12 * TAU, u = x * cos(q) + y * sin(q) - .81, v = -x * sin(q) + y * cos(q), k = floor(rnd(i + 900) * 4); d = min(d, seg(u, v, -.035, 0, .035, 0) - .012, k & 1 ? seg(u, v, .02, -.04, .02, .04) - .011 : seg(u, v, -.02, -.035, .02, .035) - .011); } for (let i = 0; i < 3; i++) { const q = i / 3 * TAU + .52, u = x * cos(q) + y * sin(q), v = -x * sin(q) + y * cos(q); d = min(d, max(hypot(u - .60, v) - .055, -(hypot(u - .60, v) - .026))); } void a; A = sat(.5 - d * 8); T = .6; C = sat(1 - max(d, 0) * 5.5) * ss(1, .9, r); },
  rune(x, y) { const r = hypot(x, y); let d = min(abs(r - .90) - .018, abs(r - .66) - .012); for (let i = 0; i < 2; i++) for (let k = 0; k < 3; k++) { const a = (k / 3 + i / 6) * TAU + PI / 2, b = a + TAU / 3; d = min(d, seg(x, y, cos(a) * .66, sin(a) * .66, cos(b) * .66, sin(b) * .66) - .010); } for (let i = 0; i < 8; i++) { const q = i / 8 * TAU, u = x * cos(q) + y * sin(q) - .78, v = -x * sin(q) + y * cos(q); const k = floor(rnd(i + 950) * 5); d = min(d, seg(u, v, -.05, 0, .05, 0) - .012); if (k & 1) d = min(d, seg(u, v, .05, 0, .01, .05) - .012); if (k & 2) d = min(d, seg(u, v, 0, 0, -.03, -.05) - .012); if (k & 4) d = min(d, hypot(u, v - .05) - .018); } d = min(d, abs(hypot(x, y) - .20) - .012); A = sat(.5 - d * 8); T = .6; C = sat(1 - max(d, 0) * 5.5) * ss(1, .92, r); },
};
const SOFT = new Set('dot ember wisp puff1 puff2 puff3 puff4 haze dust gel bubble scorch pool splat frost'.split(' ')); // hình mềm: tính lưới 64² rồi nội suy cho nhanh
/** Tên hình → số ô. */
export const SPR = Object.fromEntries(Object.keys(DRAW).map((k, i) => [k, i]));
/** Vẽ ảnh, trả về mảng RGBA. `breathe` để nhường luồng chính giữa chừng. */
export async function drawAtlas(breathe) {
  const N = COLS * CELL, px = new Uint8Array(N * N * 4), names = Object.keys(DRAW), H = CELL / 2 + 1, lo = new Float32Array(H * H * 3); let t0 = performance.now();
  for (let i = 0; i < names.length; i++) {
    const f = DRAW[names[i]], ox = (i % COLS) * CELL, oy = floor(i / COLS) * CELL, soft = SOFT.has(names[i]);
    if (soft) for (let y = 0, k = 0; y < H; y++) for (let x = 0; x < H; x++, k += 3) { A = T = C = 0; f(x / (H - 1) * 2 - 1, y / (H - 1) * 2 - 1); lo[k] = A; lo[k + 1] = T; lo[k + 2] = C; }
    for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) {
      const u = (x + .5) / CELL * 2 - 1, v = (y + .5) / CELL * 2 - 1; A = T = C = 0;
      if (soft) { const a = (x + .5) / 2, b = (y + .5) / 2, p = a | 0, q = b | 0, g = a - p, h = b - q, k = (q * H + p) * 3, w0 = (1 - g) * (1 - h), w1 = g * (1 - h), w2 = (1 - g) * h, w3 = g * h, L = H * 3; A = lo[k] * w0 + lo[k + 3] * w1 + lo[k + L] * w2 + lo[k + L + 3] * w3; T = lo[k + 1] * w0 + lo[k + 4] * w1 + lo[k + L + 1] * w2 + lo[k + L + 4] * w3; C = lo[k + 2] * w0 + lo[k + 5] * w1 + lo[k + L + 2] * w2 + lo[k + L + 5] * w3; } else f(u, v);
      const e = 1 - ss(.94, 1, max(abs(u), abs(v))), k = ((oy + y) * N + ox + x) * 4; px[k] = 255 * sat(A) * e + .5; px[k + 1] = 255 * sat(T) + .5; px[k + 2] = 255 * sat(C) * e + .5; px[k + 3] = 255;
    }
    if (breathe && performance.now() - t0 > 24) { await breathe(); t0 = performance.now(); }
  }
  return { data: px, size: N };
}
