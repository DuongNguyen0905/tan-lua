// ĐẢO CHÍNH: ghép các bước sinh thế giới (js/world/gen/*).
import { HeightLevel } from './heightlevel.js';
import { ColSpace } from './collide.js';
import { Nav } from './nav.js';
import { BIOME_LIST } from '../data/biomes.js';
import { Slicer } from './gen/grid.js';
import { Terra } from './gen/terra.js';
import { Places } from './gen/places.js';
import { scatter } from './gen/scatter.js';
export async function makeIsland(opts, params, prog) {
  const L = new HeightLevel({ id: 'island', kind: 'island', name: 'Đảo Tàn Lửa', n: 481 }), S = new Slicer(), T = new Terra(L, opts.seedNum), t = [], mark = (n) => t.push([n, performance.now()]); mark('bắt đầu');
  await T.shape(S); mark('bờ'); T.regions(); await S.tick(); mark('vùng'); await T.heights(S); mark('độ cao'); await T.water(S); mark('nước'); T.lava(); await S.tick(); mark('dung nham');
  const SEA = BIOME_LIST.indexOf('sea'), BEACH = BIOME_LIST.indexOf('beach'); for (let k = 0; k < L.h.length; k++) { const i = k % L.n, j = (k / L.n) | 0; L.bio[k] = T.dc[k] < 0 ? SEA : T.dc[k] < T.sand[k] && L.h[k] < 1.6 ? BEACH : T.zone(i + L.x0, j + L.z0); } await S.tick();
  const P = new Places(T); P.place(); await S.tick(); mark('địa danh'); P.roads(); await S.tick(); P.furnish(); const lost = P.check(); if (lost.length) console.warn('Địa danh không tới được:', lost.join(' ')); await S.tick(); mark('đường');
  scatter(L, opts.seedNum, { start: true, wet: (x, z) => T.wet[L.idx(x, z)] }); await S.tick(); mark('cây cối');
  L.lost = lost; L.stats = Object.fromEntries(t.slice(1).map(([n, v], i) => [n, Math.round(v - t[i][1])])); L.col = new ColSpace(L); L.nav = new Nav(L); prog(1, 'Trải cỏ…'); return L;
}
