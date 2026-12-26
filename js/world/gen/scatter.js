// BỘ SINH ĐẢO, phần 3: rải cây, đá, bụi, cỏ hoa theo mật độ của vùng đất. Kết quả: L.placed [{id, x, z, yaw, s}].
import { RNG } from '../../core/rng.js';
import { Noise } from '../../core/noise.js';
import { BIOMES, BIOME_LIST } from '../../data/biomes.js';
import { PROPS } from '../../data/props.js';
import { smooth, TAU } from '../../core/util.js';
const CELL = 8, GAP = { tree: 1.5, axe: .9, pick: .7 };
export function scatter(L, seed, o = {}) {
  const r = new RNG(seed).fork('rải'), N = new Noise(seed ^ 0x77a1), out = L.placed = [], G = 4, W = Math.ceil(L.size / G) + 1, grid = new Map(), wetAt = o.wet ?? (() => 99), k0 = o.mul ?? 1;
  const put = (id, x, z, s) => { const d = PROPS[id], p = { id, x, z, yaw: r.range(0, TAU), s: s ?? r.range(d.s[0], d.s[1]), R: d.r * 1.05 + .12 }; out.push(p); const k = (Math.floor((z - L.z0) / G)) * W + Math.floor((x - L.x0) / G); (grid.get(k) ?? grid.set(k, []).get(k)).push(p); return p; };
  const hit = (x, z, R) => { const i = Math.floor((x - L.x0) / G), j = Math.floor((z - L.z0) / G); for (let b = j - 1; b <= j + 1; b++) for (let a = i - 1; a <= i + 1; a++) { const c = grid.get(b * W + a); if (c) for (const p of c) if ((p.x - x) ** 2 + (p.z - z) ** 2 < (p.R + R) ** 2) return true; } return false; };
  // chỗ trang trí địa danh đã chiếm
  for (const d of L.deco ?? []) { const R = typeof d.c === 'number' ? Math.max(.6, d.c) : 2.6; const k = (Math.floor((d.z - L.z0) / G)) * W + Math.floor((d.x - L.x0) / G); (grid.get(k) ?? grid.set(k, []).get(k)).push({ x: d.x, z: d.z, R }); }
  const okLand = (x, z, d, tree) => { const h = L.height(x, z); if (h < (tree ? .4 : .2)) return false; const s = L.slope(x, z); if (s > (d.tool === 'pick' ? .8 : .5)) return false; if (L.road(x, z) > .12) return false; if (tree && (L.road(x + 1.2, z) > .2 || L.road(x - 1.2, z) > .2 || L.road(x, z + 1.2) > .2 || L.road(x, z - 1.2) > .2)) return false; for (const l of L.landmarks) { const q = l.pad * (d.tool === 'hand' ? .9 : 1.12) + (d.r ? .8 : 0); if ((l.x - x) ** 2 + (l.z - z) ** 2 < q * q) return false; } return true; };
  const n = L.size / CELL, kinds = {}; let ci = 0; for (const b in BIOMES) for (const [id] of BIOMES[b].props) kinds[id] ??= ci++ * 17.3;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const cx = L.x0 + (i + .5) * CELL, cz = L.z0 + (j + .5) * CELL, b = BIOME_LIST[L.bio[L.idx(cx, cz)]], B = BIOMES[b]; if (!B?.props.length) continue; const rough = L.slope(cx, cz);
    for (const [id, dens, clump] of B.props) {
      const d = PROPS[id]; if (!d) continue; const tree = !!d.fall || id === 'bamboo', q = N.s2(cx * .028 + kinds[id], cz * .028 - kinds[id]) * .5 + .5, f = 1 - clump + clump * 2.3 * smooth(.38, .78, q), ore = d.tool === 'pick' ? 1 + Math.min(2, rough * 3) : 1, e = dens * CELL * CELL / 1000 * f * ore * k0; let c = Math.floor(e + r.next());
      for (let t = c * 3; c > 0 && t > 0; t--) {
        const x = cx + r.range(-.5, .5) * CELL, z = cz + r.range(-.5, .5) * CELL, h = L.height(x, z); if (BIOME_LIST[L.bio[L.idx(x, z)]] !== b) continue; const gap = (tree ? GAP.tree : GAP[d.tool] ?? .28);
        if (id === 'lily') { if (h > -.12 || h < -.95) continue; } else if (id === 'reed') { if (h < -.35 || h > .55 || L.road(x, z) > .1) continue; } else if (id === 'tree_mangrove') { if (h < -.45 || L.road(x, z) > .1 || !okLand(x, z + 0, { tool: 'hand' }, false) && h > .2) continue; } else if (!okLand(x, z, d, tree)) continue; if (hit(x, z, d.r + gap)) continue; put(id, x, z); c--;
      }
    }
  }
  // lau sậy và lá súng ven sông hồ ở mọi vùng ấm
  if (o.wet) for (let q = 0; q < 26000; q++) { const x = r.range(L.x0 + 10, -L.x0 - 10), z = r.range(L.z0 + 10, -L.z0 - 10), w = wetAt(x, z); if (w > 1.4 || w < -7) continue; const b = L.biomeAt(x, z); if (b === 'snow' || b === 'ash' || b === 'sea' || b === 'beach') continue; const h = L.height(x, z), m = N.s2(x * .05, z * .05); if (h > -.3 && h < .4 && m > .1 && L.road(x, z) < .1 && !hit(x, z, .55)) put('reed', x, z); else if (h < -.35 && h > -1 && m < -.25 && !hit(x, z, .7)) put('lily', x, z); }
  if (o.start) starter(L, r, put, hit);
  return out;
}
/** Vùng quanh chỗ tỉnh dậy: đủ cành, đá, quả mọng để làm nhiệm vụ đầu mà không phải tìm. */
function starter(L, r, put, hit) {
  const s = L.spawn, near = (id, n, a, b) => { for (let i = 0, g = 0; i < n && g < 90; g++) { const t = r.range(0, TAU), d = r.range(a, b), x = s.x + Math.cos(t) * d, z = s.z + Math.sin(t) * d; if (L.height(x, z) < .25 || L.slope(x, z) > .6 || hit(x, z, PROPS[id].r + .5)) continue; put(id, x, z); i++; } };
  near('stick_pile', 7, 3, 13); near('stone_pile', 6, 4, 14); near('bush_berry', 3, 7, 14); near('grass_tall', 8, 5, 15); near('bush', 3, 7, 15); near('flower_a', 6, 3, 13); near('tree_round', 4, 10, 17); near('tree_box', 2, 11, 18); near('rock', 2, 11, 17); near('mushroom', 2, 7, 15);
}
