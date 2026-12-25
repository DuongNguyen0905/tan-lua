// Màn chơi có địa hình (đảo, đấu trường, vực thẳm): lưới độ cao + bản đồ vùng đất. Bộ sinh thế giới chỉ việc điền các mảng.
import * as THREE from 'three';
import { BIOME_LIST } from '../data/biomes.js';
const SURF = { beach: 'sand', dunes: 'sand', snow: 'snow', ash: 'ash', swamp: 'mud', sea: 'sand' };
export class HeightLevel {
  /** n đỉnh mỗi cạnh, ô 1 m, gốc toạ độ ở giữa. */
  constructor({ id, kind, name, n, dark = false }) {
    this.id = id; this.kind = kind; this.name = name; this.n = n; this.size = n - 1; this.x0 = this.z0 = -this.size / 2; this.dark = dark; this.indoor = false; const s = this.size / 2;
    this.bounds = { x0: -s + 3, z0: -s + 3, x1: s - 3, z1: s - 3 }; this.spawn = { x: 0, z: 0, yaw: Math.PI }; this.landmarks = []; this.group = new THREE.Group(); this.group.name = id;
    this.h = new Float32Array(n * n); this.bio = new Uint8Array(n * n); this.roads = new Uint8Array(n * n); this.solid = new Uint8Array(n * n); // solid: ô cấm đi (vách đá dựng) do bộ sinh tính
  }
  idx(x, z) { const i = Math.round(x - this.x0), j = Math.round(z - this.z0), m = this.n - 1; return (j < 0 ? 0 : j > m ? m : j) * this.n + (i < 0 ? 0 : i > m ? m : i); }
  height(x, z) {
    const n = this.n, m = n - 1.001; let u = x - this.x0, v = z - this.z0; u = u < 0 ? 0 : u > m ? m : u; v = v < 0 ? 0 : v > m ? m : v; const i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * n + i, h = this.h; const a = h[k], b = h[k + 1], c = h[k + n], d = h[k + n + 1];
    return Math.abs(a - d) <= Math.abs(b - c) ? (f > g ? a + (b - a) * f + (d - b) * g : a + (d - c) * f + (c - a) * g) : (f + g < 1 ? a + (b - a) * f + (c - a) * g : d + (c - d) * (1 - f) + (b - d) * (1 - g));
  }
  normal(x, z, out) { const e = .6, dx = this.height(x + e, z) - this.height(x - e, z), dz = this.height(x, z + e) - this.height(x, z - e), l = Math.hypot(dx, 2 * e, dz); out.x = -dx / l; out.y = 2 * e / l; out.z = -dz / l; return out; }
  slope(x, z) { const e = .7; return Math.hypot(this.height(x + e, z) - this.height(x - e, z), this.height(x, z + e) - this.height(x, z - e)) / (2 * e); }
  biomeAt(x, z) { return BIOME_LIST[this.bio[this.idx(x, z)]]; }
  lava(x, z) { return this.height(x, z) < -.06 && this.biomeAt(x, z) === 'ash'; }
  waterDepth(x, z) { const h = this.height(x, z); return h < 0 && this.biomeAt(x, z) !== 'ash' ? -h : 0; }
  road(x, z) { return this.roads[this.idx(x, z)] / 255; }
  surface(x, z) { if (this.height(x, z) < -.05) return 'water'; if (this.road(x, z) > .5) return 'mud'; if (this.slope(x, z) > .7) return 'stone'; return SURF[this.biomeAt(x, z)] ?? 'grass'; }
  inside(x, z) { const b = this.bounds; return x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1; }
  walkable(x, z) { return this.inside(x, z) && !this.solid[this.idx(x, z)] && this.height(x, z) > -.85; }
  landmark(id) { return this.landmarks.find((l) => l.id === id); }
}
