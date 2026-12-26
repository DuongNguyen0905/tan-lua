// SINH VẬT QUANH NGƯỜI CHƠI: thả theo vùng đất, ngày đêm và ánh sáng; dọn khi đã đi xa.
import { G } from '../core/g.js';
import { rand, randInt, weighted } from '../core/util.js';
import { BIOMES } from '../data/biomes.js';
import { CREATURES } from '../data/creatures.js';
import { rise } from '../entities/ai.js';
const sp = G.register({
  id: 'spawner', t: 2,
  init() { G.bus.on('time:dawn', () => { for (const e of [...G.ents.list]) if (e.team === 'monster' && e.def.night && !e.opts.keep && e.level === 'island') { e.opts.noDrop = true; G.combat.status(e, 'burn', 9, 6); } }); },
  newGame() { this.t = 3; }, lvl() { return Math.min(9, Math.floor((G.time.day - 1) / 4)); },
  /** Có hợp để thả quái ở đây không. */
  ok(x, z, mon) { const W = G.world; if (!W.walkable(x, z) || W.waterDepth(x, z) > .1 || !G.col.free(x, z, .8)) return false; if (!mon) return true; if (G.lights.levelAt(x, z) > (G.time.isNight ? .25 : 1.1)) return false; const h = G.build.hearth; if (h && Math.hypot(h.x - x, h.z - z) < 26) return false; if (G.build.near(x, z, 9).length) return false; for (const l of W.landmarks) if ((l.type === 'village' || l.type === 'merchant' || l.type === 'start' || l.type === 'dog') && Math.hypot(l.x - x, l.z - z) < 24) return false; return true; },
  update(dt) {
    const W = G.world, p = G.player; if (W.kind !== 'island' || !p.alive || (this.t -= dt) > 0) return; this.t = 1; const night = G.time.isNight, L = G.ents.list; let n = 0;
    for (const e of [...L]) { if (e === p || !e.opts?.wild || e.level !== W.id) continue; const d = Math.hypot(e.x - p.x, e.z - p.z); if (d > 68 || (!e.alive && d > 40)) G.ents.remove(e); else if (e.alive) n++; }
    const b = BIOMES[W.biomeAt(p.x, p.z)]; if (!b) return; const cap = b.cap * G.rules.spawn * (night ? 1.1 : 1); if (n >= cap) return;
    for (let i = 0; i < 6; i++) { const a = Math.random() * 6.283, d = rand(27, 44), x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d; if (Math.abs(x) > W.size / 2 - 6 || Math.abs(z) > W.size / 2 - 6) continue; const B = BIOMES[W.biomeAt(x, z)], T = B && (night ? B.night : B.day); if (!T?.length) continue; let q = weighted(T, (e) => { const c = CREATURES[e[0]]; return e[1] * (c.kind === 'animal' ? 1 : G.rules.hostile); }); if (!q) continue; const c = CREATURES[q[0]], mon = c.kind !== 'animal'; if (mon && (!this.ok(x, z, true) || (G.time.day === 1 && G.time.t < .2 && Math.hypot(x - W.spawn.x, z - W.spawn.z) < 70))) continue; if (!mon && !this.ok(x, z)) continue; if (night && !mon && Math.random() < .5) continue; if (q[0] === 'horse' && Math.random() < .035 && !G.ents.count((e) => e.type === 'white_horse')) q = ['white_horse', 1, [1, 1]]; this.group(q[0], x, z, randInt(q[2][0], q[2][1])); break; }
  },
  group(type, x, z, n, o = {}) { const out = []; for (let i = 0; i < n; i++) { let q = { x, z }; if (i) for (let k = 0; k < 5; k++) { const a = Math.random() * 6.283, r = rand(1.5, 4); q = { x: x + Math.sin(a) * r, z: z + Math.cos(a) * r }; if (G.col.free(q.x, q.z, .7) && G.world.walkable(q.x, q.z)) break; } const mon = CREATURES[type].kind !== 'animal', e = G.ents.spawn(type, q.x, q.z, { wild: true, lvl: mon ? this.lvl() : 0, elite: mon && !CREATURES[type].boss && Math.random() < .025 + this.lvl() * .008, home: { x, z }, ...o }); if (e) out.push(e); } return out; },
  /** Bóng Đêm mọc lên ở rìa ánh sáng khi người chơi đứng trong tối. */
  shade(n = 1, d = 9) { const p = G.player, out = []; for (let i = 0; i < n; i++) for (let k = 0; k < 8; k++) { const a = Math.random() * 6.283, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d; if (!G.world.walkable(x, z) || !G.col.free(x, z, .6) || G.lights.levelAt(x, z) > .22) continue; const e = rise(G.ents.spawn(Math.random() < .25 + this.lvl() * .04 ? 'shade_hound' : 'shade', x, z, { wild: true, lvl: this.lvl() })); e.ai.aggro = true; e.ai.target = p; out.push(e); break; } return out; },
});
export default sp;
