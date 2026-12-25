// VẬT THỂ THẾ GIỚI (bản tạm: rải vài cây để thử hình). API trong docs/CONTRACT.md §4.
import * as THREE from 'three';
import { G } from '../core/g.js';
import { RNG } from '../core/rng.js';
import { BIOMES } from '../data/biomes.js';
G.register({
  id: 'props', list: [],
  start() {
    if (!G.world.h) return; const r = new RNG(3), M = ['tree_round_a', 'tree_pine_a', 'rock_a', 't_oak', 't_pine', 't_rock'].filter((m) => G.assets.has(m)).slice(0, 3), o = new THREE.Object3D(), c = new THREE.Color();
    for (const id of M) { const n = 900, g = G.assets.geo(id).clone(), t = new Float32Array(n * 3), d = new Float32Array(n * 4), im = new THREE.InstancedMesh(g, G.mat.prop, n); let k = 0; for (let i = 0; i < n * 3 && k < n; i++) { const x = r.range(-200, 200), z = r.range(-200, 200); if (!G.world.walkable(x, z) || G.world.height(x, z) < .5 || G.world.road(x, z) > .1) continue; const b = BIOMES[G.world.biomeAt(x, z)], s = r.range(.8, 1.2) * (/rock/.test(id) ? 2 : 1); o.position.set(x, G.world.height(x, z) - .05, z); o.rotation.y = r.next() * 6; o.scale.setScalar(s); o.updateMatrix(); im.setMatrixAt(k, o.matrix); c.set(r.pick(b.leaf)); t.set([c.r, c.g, c.b], k * 3); d.set([r.next(), G.world.biomeAt(x, z) === 'snow' ? 1 : 0, 0, 0], k * 4); if (Math.abs(x) < 60 && Math.abs(z) < 60) G.terrain.paint(x, z, 2.4, { ao: .55 }); k++; } im.count = k; g.setAttribute('iTint', new THREE.InstancedBufferAttribute(t, 3)); g.setAttribute('iData', new THREE.InstancedBufferAttribute(d, 4)); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; G.world.group.add(im); }
  },
  near(x, z, r, out = []) { out.length = 0; return out; }, nearest: () => null, hit: () => ({ ok: false }), gather() {}, add: () => null, remove() {}, clearArea() {}, highlight() {},
});
