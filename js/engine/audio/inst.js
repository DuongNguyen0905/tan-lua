// NHẠC CỤ tổng hợp: mỗi hàm thêm một nốt vào Snd. Dùng cho mẫu nhạc nền (music.js) lẫn các đoạn nhạc hiệu (sfx.js).
import { AD, HUMP, L, X, mtof, mul } from './dsp.js';

/** Đàn tranh: dây thép, móng gảy, sáng và ngân. v: lực 0..1 */
export function tranh(s, t0, m, v = .7, o = {}) {
  const f = mtof(m), t60 = 3.4 * (294 / f) ** .42;
  return s.string(t0, f, o.dur ?? Math.min(3.2, t60), { t60, th: (.34 + .5 * v) * Math.min(1, (700 / f) ** .3), pos: .12 + (1 - v) * .06, soft: .00026 + (1 - v) * .0011, nz: .10 + .12 * v, det: .9, stiff: .22, nail: .16 * v, nailF: 3000, dry: .72, body: [[212, 5, .26], [438, 5, .2], [930, 3.5, .16], [2150, 2.4, .13]], f: [['hs', 6500, .7, -5 + v * 3], ['lp', 9500, .6]], g: (o.g ?? 1) * (.35 + .65 * v) * .5, pan: o.pan, env: o.env });
}
/** Đàn nguyệt: dây tơ, thân tròn, ấm và cụt. */
export function nguyet(s, t0, m, v = .7, o = {}) {
  const f = mtof(m), t60 = 1.5 * (147 / f) ** .35;
  return s.string(t0, f, o.dur ?? Math.min(1.8, t60 * 1.1), { t60, th: .10 + .10 * v, pos: .22, soft: .0007 + (1 - v) * .0014, nz: .16, det: 1.6, stiff: .08, nail: .10 * v, nailF: 1900, dry: .6, body: [[158, 4, .5], [312, 5, .42], [610, 4, .3], [1240, 3, .2]], f: [['lp', 5200, .6]], g: (o.g ?? 1) * (.35 + .65 * v) * .55, pan: o.pan });
}
/** Đàn t'rưng: ống tre, gõ mềm. */
export function trung(s, t0, m, v = .7, o = {}) {
  const f = mtof(m), d = .46 * (440 / f) ** .4;
  s.modes(t0, d * 1.5, [[f, d, 1], [f * 2.005, d * .5, .12], [f * 2.93, d * .3, .26 * v], [f * 5.6, d * .14, .12 * v]], { hit: .0011, nz: .35, j: .001, g: (o.g ?? 1) * v, pan: o.pan });
  return s.noise(t0, .05, AD(.001, .009), { f: [['bp', Math.min(2400, f * 1.9), 1.4]], g: (o.g ?? 1) * .14 * v, pan: o.pan });
}
/** Đàn đá: phiến đá kêu lạnh, ngân vừa. */
export function da(s, t0, m, v = .7, o = {}) {
  const f = mtof(m), d = 1.5 * (440 / f) ** .5;
  return s.modes(t0, d * 1.3, [[f, d, 1], [f * 1.0035, d * .8, .35], [f * 2.71, d * .42, .38], [f * 5.15, d * .2, .22 * v], [f * 8.4, d * .09, .1 * v]], { hit: .0005, nz: .25, j: .0008, g: (o.g ?? 1) * v, pan: o.pan });
}
/** Chuông nhỏ trong và mềm. */
export function bell(s, t0, m, v = .7, o = {}) {
  const f = mtof(m), d = (o.t ?? 2.2) * (660 / f) ** .4, g = (o.g ?? 1) * v;
  return s.modes(t0, d * 1.2, [[f, d, 1], [f * 1.002, d * .9, .45], [f * 2.003, d * .55, .28], [f * 3.01, d * .34, .17], [f * 4.17, d * .22, .13], [f * 6.8, d * .1, .06]], { hit: .0006 + (1 - v) * .0008, nz: .08, j: .0004, g, pan: o.pan });
}
/** Chiêng: nhiều hoạ âm lệch, phần cao nở ra chậm. */
export function gong(s, t0, f, v = .8, o = {}) {
  const d = o.t ?? 4.5, g = (o.g ?? 1) * v, P = [[1, 1, .004, 1], [1.006, .7, .004, .95], [1.483, .5, .02, .7], [1.997, .55, .03, .62], [2.013, .4, .05, .55], [2.61, .34, .07, .42], [3.12, .26, .1, .34], [3.87, .2, .13, .28], [4.71, .15, .16, .22], [5.93, .1, .2, .17], [7.4, .06, .24, .12]];
  for (const [r, a, at, k] of P) { const fr = f * r * s.r.j(.004); if (fr < 7000) s.tone(t0, d * k * 1.15 + at, X(0, fr * 1.006, .3, fr, d, fr * .998), AD(at, d * k / 6.9), { g: g * a * .34, ph: s.r.u() * 6, pan: (o.pan ?? 0) + s.r.b() * .35 }); }
  return s.noise(t0, .3, AD(.002, .035), { f: [['lp', 700 + 900 * v, .7]], g: g * .4, pan: o.pan });
}
/** Trống cái: trầm, da dày. */
export function bigDrum(s, t0, v = .8, o = {}) {
  const f = o.f ?? 62, g = (o.g ?? 1) * v, p = o.pan;
  s.tone(t0, .9, X(0, f * 1.75, .035, f * 1.22, .16, f * 1.03, .6, f), AD(.0025, .17 * (o.t ?? 1)), { g: g * 1.0, pan: p });
  s.modes(t0, .5, [[f * 1.62, .32, .35], [f * 2.18, .24, .26], [f * 2.75, .2, .2], [f * 3.6, .14, .14], [f * 5.1, .09, .09]], { hit: .004, nz: .3, g: g * .9, pan: p });
  return s.noise(t0, .12, AD(.0015, .018), { f: [['bp', 950 + 700 * v, .8]], g: g * .22, pan: p });
}
/** Trống cơm / trống tay: có cao độ, mặt dán cơm nên kêu "bung". */
export function handDrum(s, t0, f, v = .8, o = {}) {
  const g = (o.g ?? 1) * v, p = o.pan, d = o.d ?? .09;
  s.tone(t0, d * 7, X(0, f * 1.35, .02, f * 1.06, .12, f), AD(.0012, d), { g, pan: p });
  s.modes(t0, .3, [[f * 1.6, .16, .3], [f * 2.31, .11, .24], [f * 3.2, .07, .16]], { hit: .0016, nz: .3, g: g * .7, pan: p });
  return s.noise(t0, .07, AD(.0008, .009), { f: [['bp', o.slap ?? 1900, .9]], g: g * (o.sg ?? .3), pan: p });
}
/** Phách gỗ, mõ. */
export function wood(s, t0, f, v = .8, o = {}) { return s.modes(t0, .3, [[f, o.t ?? .07, 1], [f * 1.52, (o.t ?? .07) * .7, .4], [f * 2.74, (o.t ?? .07) * .45, .3], [f * 4.1, .02, .14]], { hit: .0007, nz: .25, g: (o.g ?? 1) * v, pan: o.pan }); }
/** Sênh tiền / lục lạc nhẹ. */
export function shaker(s, t0, v = .6, o = {}) {
  const g = (o.g ?? 1) * v; s.noise(t0, .12, HUMP(.018, .022, .075), { f: [['hp', 4200, .7], ['bp', 6800, .8]], g: g * .7, pan: o.pan });
  if (o.coin) for (let i = 0; i < 4; i++) s.modes(t0 + .008 + s.r.r(0, .03), .2, [[s.r.r(3800, 5200), .09, .5], [s.r.r(6000, 8200), .06, .3]], { hit: .0004, g: g * .3, pan: o.pan }); return s;
}
/** Sáo trúc cho nhạc hiệu: pts = [t, nốt, t, nốt…] trượt nhanh giữa các nốt. */
export function sao(s, t0, dur, pts, env, o = {}) {
  const f = (t) => { let m = pts[1]; for (let i = 0; i < pts.length; i += 2) { const k = Math.min(1, Math.max(0, (t - pts[i]) / .055)); m += (pts[i + 1] - m) * k * k * (3 - 2 * k); } return mtof(m) * (1 - .018 * Math.exp(-t / .03)); }, g = o.g ?? 1, am = (t) => env(t) * (1 + .13 * Math.sin(6.283 * 4.9 * t + 1) * Math.min(1, t * 1.6));
  s.tone(t0, dur, f, am, { h: [1, .3, .13, .055, .03, .014], vib: [4.9, .13, .3], g: g * .5, pan: o.pan, f: [['lp', 5200, .6]] });
  s.noise(t0, dur, am, { col: 1, f: [['bp', f, 5]], g: g * .55, pan: o.pan }); s.noise(t0, dur, am, { f: [['bp', (t) => f(t) * 2.02, 4]], g: g * .14, pan: o.pan });
  s.noise(t0, dur, am, { f: [['bp', 3100, .8]], g: g * .045, pan: o.pan }); return s.noise(t0, .09, HUMP(.012, .02, .08), { f: [['bp', 2600, .9]], g: g * .12, pan: o.pan });
}
/** Đàn bầu cho nhạc hiệu: pts như sáo nhưng trượt chậm, rung sâu. */
export function bau(s, t0, dur, pts, v = .8, o = {}) {
  const f = (t) => { let m = pts[1]; for (let i = 0; i < pts.length; i += 2) { const k = Math.min(1, Math.max(0, (t - pts[i]) / (o.gl ?? .17))); m += (pts[i + 1] - m) * k * k * (3 - 2 * k); } return mtof(m); };
  return s.tone(t0, dur, f, mul(AD(.006, o.d ?? .85), L(0, 1, dur * .7, 1, dur, 0)), { h: [1, .42, .2, .13, .05, .035, .015], vib: [5.4, .34, .35], g: (o.g ?? 1) * v * .55, pan: o.pan, f: [['lp', X(0, 4200, .5, 2400, 2, 1300), .7]] });
}
/** Đệm ấm: hợp âm hài tắt dần, ba bản lệch nhau mỗi nốt. bright 0..1 */
export function pad(s, t0, dur, notes, env, o = {}) {
  const R = s.r, br = o.bright ?? .5;
  for (const m of notes) for (let c = 0; c < 3; c++) { const f = mtof(m) * 2 ** (((c - 1) * 5.5 + R.b() * 2) / 1200), h = []; for (let k = 1; k <= 14 && f * k < 5200; k++) h.push((o.odd && !(k & 1) ? .35 : 1) / k ** (1.75 - .5 * br) / (1 + (f * k / (900 + 2200 * br)) ** 2)); s.tone(t0, dur, f, env, { h, vib: [4.6 + c * .3, .05, .4], ph: R.u() * 6, g: (o.g ?? 1) * .2 / Math.sqrt(notes.length), pan: (o.w ?? .6) * (c - 1) * (R.p(.5) ? 1 : -1) }); }
  return s;
}
/** Hợp xướng mềm. vow: 'o' | 'a' */
export function choir(s, t0, dur, notes, env, o = {}) {
  const V = (o.vow ?? 'a') === 'a' ? [[760, 5, 1], [1180, 6, .55], [2700, 7, .16], [3400, 8, .08]] : [[420, 5, 1], [780, 6, .42], [2500, 8, .07]];
  for (const m of notes) for (let c = 0; c < 3; c++) s.vox(t0, dur, mtof(m) * 2 ** ((c - 1) * 9 / 1200), env, { F: V, br: .10, jit: .004, shim: .03, vib: [4.7 + c * .43, .22, .3], tilt: 2600, dry: .10, g: (o.g ?? 1) * .3 / Math.sqrt(notes.length), pan: (c - 1) * .7 }); return s;
}
