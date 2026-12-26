// ĐẢO THÀNH: hòn đảo tròn nhỏ của chế độ Đêm Vây Hãm. Lò Sưởi ở giữa, năm lối quái kéo vào.
import { RNG } from '../core/rng.js';
import { Noise } from '../core/noise.js';
import { clamp, lerp, smooth, TAU } from '../core/util.js';
import { HeightLevel } from './heightlevel.js';
import { ColSpace } from './collide.js';
import { Nav } from './nav.js';
import { BIOME_LIST } from '../data/biomes.js';
import { scatter } from './gen/scatter.js';
export async function makeArena(opts, params, prog) {
  const L = new HeightLevel({ id: 'arena', kind: 'arena', name: 'Đảo Thành', n: 221, dark: false }), N = new Noise(opts.seedNum), r = new RNG(opts.seedNum).fork('thành'), n = L.n, B = (b) => BIOME_LIST.indexOf(b), a0 = r.range(0, TAU), alt = r.pick(['autumn', 'meadow', 'autumn']), W = 5, gates = []; L.deco = [];
  for (let i = 0; i < W; i++) { const a = a0 + i / W * TAU + r.range(-.2, .2), d = r.range(74, 80); gates.push({ x: Math.cos(a) * d, z: Math.sin(a) * d, a }); }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = i + L.x0, z = j + L.z0, R = Math.hypot(x, z), a = Math.atan2(z, x), k = j * n + i, sh = 90 + 7 * N.s2(Math.cos(a) * 1.6, Math.sin(a) * 1.6) + 2.5 * N.s2(x * .05, z * .05) - R; let h = sh < 0 ? Math.max(-4.4, sh * .13) : lerp(.05 * sh, 1.7 + 1.15 * N.s2(x * .022, z * .022) + .4 * N.s2(x * .06, z * .06), smooth(3, 17, sh)); const q = N.s2(x * .017 + 9, z * .017), hill = smooth(.28, .62, q) * smooth(26, 40, R) * smooth(12, 24, sh); h += hill * 3.2;
    let rd = 0; for (const g of gates) { const c = Math.cos(g.a), s = Math.sin(g.a), t = x * c + z * s, u = -x * s + z * c + 5 * Math.sin(t * .055 + g.a * 3) * smooth(18, 34, t); if (t > 8 && t < 84) rd = Math.max(rd, 1 - smooth(1.2, 2.6, Math.abs(u) + .5 * N.s2(x * .2, z * .2))), h = lerp(h, 1.7, (1 - smooth(2.4, 9, Math.abs(u))) * smooth(4, 14, sh)); } h = lerp(1.75, h, smooth(19, 30, R)); if (R < 9) rd = Math.max(rd, .8 * (1 - smooth(5.5, 9, R + 1.5 * N.s2(x * .2, z * .2))));
    L.h[k] = h; L.roads[k] = 225 * clamp(rd) * (sh > 6 ? 1 : 0); L.bio[k] = B(sh < 0 ? 'sea' : sh < 9 + 3 * N.s2(x * .06, z * .06) && h < 1.6 ? 'beach' : N.s2(x * .013 + 40, z * .013) > .12 && R > 26 ? alt : 'forest'); }
  for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) { const k = j * n + i; L.solid[k] = Math.hypot(L.h[k + 1] - L.h[k - 1], L.h[k + n] - L.h[k - n]) / 2 > 1 ? 1 : 0; }
  L.landmarks.push({ id: 'start', type: 'start', x: 0, z: 0, r: 14, pad: 11, yaw: 0, name: 'Nền Lò Sưởi', icon: 'start', found: true, done: false, data: {} });
  gates.forEach((g, i) => { const yaw = Math.atan2(-g.x, -g.z); L.landmarks.push({ id: 'wavegate_' + (i + 1), type: 'wavegate', x: g.x, z: g.z, r: 7, pad: 5, yaw, name: 'Lối Quái ' + (i + 1), icon: 'camp', found: true, done: false, data: {} }); const c = Math.cos(yaw), s = Math.sin(yaw); for (const q of [-1, 1]) { L.deco.push({ m: 'post_skull', x: g.x + q * 3.4 * c, z: g.z - q * 3.4 * s, yaw, s: 1.3, c: .3 }, { m: 'megalith', x: g.x + q * 5 * c, z: g.z - q * 5 * s, yaw, s: 1.1, c: .8 }); } });
  scatter(L, opts.seedNum, { mul: 1.5 }); for (const [id, k] of [['ore_iron', 14], ['ore_coal', 12], ['rock', 16], ['herb', 14], ['bush_berry', 10]]) for (let i = 0, g = 0; i < k && g < 400; g++) { const a = r.range(0, TAU), d = r.range(24, 78), x = Math.cos(a) * d, z = Math.sin(a) * d; if (L.height(x, z) < .5 || L.road(x, z) > .1 || L.slope(x, z) > .7 || L.placed.some((p) => (p.x - x) ** 2 + (p.z - z) ** 2 < 5)) continue; L.placed.push({ id, x, z, yaw: r.range(0, 6), s: 1 }); i++; }
  L.spawn = { x: 0, z: 4.5, yaw: Math.PI }; L.col = new ColSpace(L); L.nav = new Nav(L); prog(1, 'Trải cỏ…'); return L;
}
