// ĐẢO CHÍNH: ghép các bước sinh thế giới (js/world/gen/*).
import { HeightLevel } from './heightlevel.js';
import { ColSpace } from './collide.js';
import { Nav } from './nav.js';
import { BIOME_LIST } from '../data/biomes.js';
import { Slicer } from './gen/grid.js';
import { Terra } from './gen/terra.js';
export async function makeIsland(opts, params, prog) {
  const L = new HeightLevel({ id: 'island', kind: 'island', name: 'Đảo Tàn Lửa', n: 481 }), S = new Slicer(), T = new Terra(L, opts.seedNum), t = [], mark = (n) => t.push([n, performance.now()]); mark('bắt đầu');
  await T.shape(S); mark('bờ'); T.regions(); await S.tick(); mark('vùng'); await T.heights(S); mark('độ cao'); await T.water(S); mark('nước'); T.lava(); await S.tick(); mark('dung nham');
  for (let k = 0; k < L.h.length; k++) { const i = k % L.n, j = (k / L.n) | 0; L.bio[k] = T.dc[k] < 0 ? BIOME_LIST.indexOf('sea') : T.dc[k] < T.sand[k] && L.h[k] < 1.6 ? BIOME_LIST.indexOf('beach') : T.zone(i + L.x0, j + L.z0); const g = Math.hypot(L.h[k + 1] - L.h[k - 1], L.h[k + L.n] - L.h[k - L.n]) / 2; L.solid[k] = g > 1 ? 1 : 0; }
  L.stats = Object.fromEntries(t.slice(1).map(([n, v], i) => [n, Math.round(v - t[i][1])])); L.col = new ColSpace(L); L.nav = new Nav(L); L.spawn = { x: 4, z: 10, yaw: Math.PI }; prog(1, 'Trải cỏ…'); return L;
}
