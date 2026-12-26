// VỰC THẲM: đấu trường tròn trôi giữa biển dung nham, nơi Kẻ Nuốt Sáng chờ. Bốn lư lửa quanh sân (L.braziers) là chìa khoá trận đấu.
import { Noise } from '../core/noise.js';
import { lerp, smooth, TAU } from '../core/util.js';
import { HeightLevel } from './heightlevel.js';
import { ColSpace } from './collide.js';
import { Nav } from './nav.js';
import { BIOME_LIST } from '../data/biomes.js';
export async function makeAbyss(opts, params, prog) {
  const L = new HeightLevel({ id: 'abyss', kind: 'abyss', name: 'Vực Thẳm', n: 141, dark: true }), N = new Noise(opts.seedNum), n = L.n, GR = BIOME_LIST.indexOf('grave'), AS = BIOME_LIST.indexOf('ash'); L.ambientSky = 0x6a4a9a; L.deco = []; L.braziers = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i + L.x0, z = j + L.z0, R = Math.hypot(x, z), a = Math.atan2(z, x), k = j * n + i, e = 29 + 2.4 * N.s2(Math.cos(a) * 2.2, Math.sin(a) * 2.2) + 1.1 * N.s2(x * .12, z * .12) - R, br = z > 0 ? 5 + .8 * N.s2(z * .1, 3) - Math.abs(x) : -9; let h = e > 0 || br > 0 ? lerp(-.6, 1.3, smooth(0, 2.4, Math.max(e, z < 52 ? br : -9))) : -1.6; if (e < 0 && br < 0) { const is = N.s2(x * .055 + 4, z * .055); if (is > .42 && R > 38) h = lerp(-1.4, 1.1, smooth(.42, .55, is)); } L.h[k] = h + (h > 0 ? .07 * N.s2(x * .15, z * .15) : 0); L.bio[k] = e > 2.5 ? GR : AS; if (R < 13) L.roads[k] = 170 * (1 - smooth(11, 13, R + 1.2 * N.s2(x * .2, z * .2))); L.solid[k] = 0; }
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + TAU / 8, x = Math.cos(a) * 19, z = Math.sin(a) * 19; L.braziers.push({ x, z, lit: false }); L.deco.push({ m: 'obelisk', x: x * 1.28, z: z * 1.28, yaw: -a - TAU / 4, s: 1.3, c: 1 }); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + .13; if (Math.abs(Math.cos(a)) < .35 && Math.sin(a) > 0) continue; L.deco.push({ m: i % 3 ? 'ruin_pillar_a' : 'ruin_pillar_b', x: Math.cos(a) * 26.4, z: Math.sin(a) * 26.4, yaw: a, s: 1.3, c: .8 }); } for (const q of [-1, 1]) L.deco.push({ m: 'statue_head', x: q * 4.6, z: 31, yaw: q > 0 ? -.5 : .5, s: 1.2, c: 1.1 });
  L.landmarks.push({ id: 'throne', type: 'gate', x: 0, z: 0, r: 26, pad: 26, yaw: 0, name: 'Ngai Không Bóng', icon: 'gate', found: true, done: false, data: {} }); L.spawn = { x: 0, z: 44, yaw: Math.PI }; L.col = new ColSpace(L); L.nav = new Nav(L); prog(1, 'Mở vực…'); return L;
}
