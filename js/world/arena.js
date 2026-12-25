// Đảo Thành (bản tạm).
import { Noise } from '../core/noise.js';
import { HeightLevel } from './heightlevel.js';
import { ColSpace } from './collide.js';
import { Nav } from './nav.js';
import { BIOME_LIST } from '../data/biomes.js';
export async function makeArena(opts, params, prog) {
  const L = new HeightLevel({ id: 'arena', kind: 'arena', name: 'Đảo Thành', n: 201, dark: false }), N = new Noise(opts.seedNum), n = L.n, R = L.size / 2;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i + L.x0, z = j + L.z0, d = Math.hypot(x, z) / R, k = j * n + i; L.h[k] = (1 - (d * 1.25) ** 4) * 1.6 + N.fbm(x * .03, z * .03, 3) * .5; L.bio[k] = BIOME_LIST.indexOf(L.h[k] < -.3 ? 'sea' : 'forest'); }
  L.col = new ColSpace(L); L.nav = new Nav(L); L.spawn = { x: 0, z: 8, yaw: Math.PI }; prog(1, 'Trải cỏ…'); return L;
}
