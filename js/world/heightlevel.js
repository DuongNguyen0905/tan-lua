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
  /** Độ cao mặt đất, kể cả mặt cầu do người chơi bắc. */
  height(x, z) { const t = this.ground(x, z); if (this.dk) { const d = this.deckAt(x, z); if (d > t) return d; } return t; }
  /** Độ cao địa hình gốc (không tính cầu). */
  ground(x, z) {
    const n = this.n, m = n - 1.001; let u = x - this.x0, v = z - this.z0; u = u < 0 ? 0 : u > m ? m : u; v = v < 0 ? 0 : v > m ? m : v; const i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * n + i, h = this.h; const a = h[k], b = h[k + 1], c = h[k + n], d = h[k + n + 1];
    return Math.abs(a - d) <= Math.abs(b - c) ? (f > g ? a + (b - a) * f + (d - b) * g : a + (d - c) * f + (c - a) * g) : (f + g < 1 ? a + (b - a) * f + (c - a) * g : d + (c - d) * (1 - f) + (b - d) * (1 - g));
  }
  normal(x, z, out) { const e = .6, dx = this.height(x + e, z) - this.height(x - e, z), dz = this.height(x, z + e) - this.height(x, z - e), l = Math.hypot(dx, 2 * e, dz); out.x = -dx / l; out.y = 2 * e / l; out.z = -dz / l; return out; }
  slope(x, z) { const e = .7; return Math.hypot(this.height(x + e, z) - this.height(x - e, z), this.height(x, z + e) - this.height(x, z - e)) / (2 * e); }
  // ---------- mặt cầu: hộp xoay {x, z, hx, hz, yaw, y}, tra nhanh qua lưới 4 m ----------
  addDeck(d) { d.c = Math.cos(d.yaw); d.s = Math.sin(d.yaw); d.r = Math.hypot(d.hx, d.hz); this.dk ??= new Map(); for (const k of this.deckCells(d)) (this.dk.get(k) ?? this.dk.set(k, []).get(k)).push(d); return d; }
  removeDeck(d) { if (!this.dk) return; for (const k of this.deckCells(d)) { const a = this.dk.get(k), i = a ? a.indexOf(d) : -1; if (i >= 0) a.splice(i, 1); if (a && !a.length) this.dk.delete(k); } if (!this.dk.size) this.dk = null; }
  deckCells(d) { const out = [], i0 = Math.floor((d.x - d.r) / 4), i1 = Math.floor((d.x + d.r) / 4), j0 = Math.floor((d.z - d.r) / 4), j1 = Math.floor((d.z + d.r) / 4); for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) out.push(i * 4096 + j); return out; }
  /** Độ cao mặt cầu cao nhất tại (x, z), hoặc -Infinity. */
  deckAt(x, z) { const a = this.dk?.get(Math.floor(x / 4) * 4096 + Math.floor(z / 4)); if (!a) return -Infinity; let y = -Infinity; for (const d of a) { const dx = x - d.x, dz = z - d.z, lx = dx * d.c - dz * d.s, lz = dx * d.s + dz * d.c; if (lx <= d.hx && lx >= -d.hx && lz <= d.hz && lz >= -d.hz && d.y > y) y = d.y; } return y; }
  biomeAt(x, z) { return BIOME_LIST[this.bio[this.idx(x, z)]]; }
  lava(x, z) { return this.height(x, z) < -.06 && this.biomeAt(x, z) === 'ash'; }
  waterDepth(x, z) { const h = this.height(x, z); return h < 0 && this.biomeAt(x, z) !== 'ash' ? -h : 0; }
  road(x, z) { return this.roads[this.idx(x, z)] / 255; }
  surface(x, z) { if (this.dk && this.deckAt(x, z) >= this.ground(x, z)) return 'wood'; if (this.height(x, z) < -.05) return 'water'; if (this.road(x, z) > .5) return 'mud'; if (this.slope(x, z) > .7) return 'stone'; return SURF[this.biomeAt(x, z)] ?? 'grass'; }
  inside(x, z) { const b = this.bounds; return x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1; }
  walkable(x, z) { return this.inside(x, z) && !this.solid[this.idx(x, z)] && this.height(x, z) > -.85; }
  landmark(id) { return this.landmarks.find((l) => l.id === id); }
}
