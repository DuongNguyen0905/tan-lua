// ĐẢO CHÍNH (bản tạm: đồi nhiễu + vùng đất theo hướng). Bộ sinh thật sẽ thay hàm này, giữ nguyên chữ ký.
import { Noise } from '../core/noise.js';
import { HeightLevel } from './heightlevel.js';
import { ColSpace } from './collide.js';
import { Nav } from './nav.js';
import { BIOME_LIST } from '../data/biomes.js';
export async function makeIsland(opts, params, prog) {
  const L = new HeightLevel({ id: 'island', kind: 'island', name: 'Đảo Tàn Lửa', n: 481 }), N = new Noise(opts.seedNum), n = L.n, ring = ['forest', 'meadow', 'autumn', 'snow', 'ash', 'dunes', 'swamp'];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i + L.x0, z = j + L.z0, d = Math.hypot(x, z) / 225, e = 1 - d ** 3 + N.fbm(x * .008, z * .008, 4) * .35, k = j * n + i; let h = (e - .18) * 6 + N.fbm(x * .02, z * .02, 3) * 1.6; const a = (Math.atan2(x, z) / 6.2832 + 1 + N.s2(x * .01, z * .01) * .05) % 1, b = d < .28 ? 'forest' : ring[Math.floor(a * ring.length)]; if (h > .4) h = .4 + (h - .4) * .6; L.h[k] = h; L.bio[k] = BIOME_LIST.indexOf(h < -.3 ? 'sea' : h < .5 ? 'beach' : b); L.roads[k] = Math.abs(x + N.s2(z * .02, 3) * 12) < 1.6 && h > .3 ? 230 : 0; }
  L.col = new ColSpace(L); L.nav = new Nav(L); L.spawn = { x: 4, z: 10, yaw: Math.PI }; prog(1, 'Trải cỏ…'); return L;
}
