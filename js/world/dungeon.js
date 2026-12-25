// HẦM MỘ (bản tạm: một phòng vuông). Bộ sinh thật sẽ thay hàm này, giữ nguyên chữ ký.
import * as THREE from 'three';
import { G } from '../core/g.js';
import { ColSpace } from './collide.js';
import { Nav } from './nav.js';
export async function makeDungeon(opts, params, prog) {
  const f = params.floor ?? 1, L = { id: `${params.id ?? 'd'}:${f}`, kind: 'dungeon', name: 'Hầm mộ, tầng ' + f, floor: f, theme: params.theme ?? 'crypt', endless: !!params.endless, size: 40, bounds: { x0: -10, z0: -10, x1: 10, z1: 10 }, spawn: { x: 0, z: 6, yaw: Math.PI }, dark: true, indoor: true, group: new THREE.Group(), landmarks: [], height: () => 0, normal: (x, z, o) => { o.x = 0; o.y = 1; o.z = 0; return o; }, slope: () => 0, biomeAt: () => 'grave', waterDepth: () => 0, lava: () => false, surface: () => 'stone', walkable: (x, z) => Math.abs(x) < 10 && Math.abs(z) < 10, inside: (x, z) => Math.abs(x) < 10 && Math.abs(z) < 10, road: () => 0, landmark: () => null };
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(20, 20).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x555064 })); fl.receiveShadow = true; L.group.add(fl); L.col = new ColSpace(L); L.nav = new Nav(L); void G; prog(1, 'Thắp đuốc…'); return L;
}
