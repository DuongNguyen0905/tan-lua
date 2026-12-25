// CÔNG TRÌNH + ĐỊA DANH. Quy ước: gốc ở giữa chân, mặt trước quay về +z, tường chạy dọc x; phần móng có thể ăn xuống dưới y=0.
import { B, C, GS, KW, NATW, NS, PIRS, SUR, T, Y, coals, emberBed, log, mix, planks, pol, ring, rng, rock, rope, sh, stake, stone } from './kit.js';
const L = []; const M = (id, parts, o = {}) => L.push({ id, center: false, ground: false, parts: [parts].flat(9).filter(Boolean), ...o });
const R = (n) => rng(n);

// ——— LỬA ———
{ const r = R(11); M('campfire', [ring(r, 10, .62, .34, .26, .28), emberBed(.5, .02), coals(r, 14, .36, .06, { s: .085 }),
  [0, 60, 120].map((a, i) => T([0, .2 + i * .05, 0], [0, a + 14, 0], log(1.02, .085, { rot: [0, 0, 9] }))), ]); }
{ const r = R(12); M('campfire_big', [ring(r, 13, 1.02, .46, .4, .4), ring(r, 9, .8, .3, .2, .3), emberBed(.85, .04), coals(r, 22, .62, .1, { s: .13 }),
  [0, 72, 144, 216, 288].map((a) => T([0, 0, 0], [0, a + 10, 0], T([0, .62, .3], [-52, 0, 0], log(1.35, .115, { ax: 'z' })))), ]); }
{ const r = R(13); M('torch_post', [stake(1.72, .065, { tip: .1, c: C.wd }), rope(.075, 1.5, { n: 4 }), Y(.13, .08, .3, C.wk, { at: [0, 1.78, 0] }), Y(.15, .15, .06, C.idk, { at: [0, 1.7, 0] }), Y(.16, .16, .05, C.idk, { at: [0, 1.9, 0] }), coals(r, 7, .08, 1.93, { s: .07, hot: .9 }), ring(r, 5, .15, .16, .14, .14)]); }

export default L;
