// SINH VẬT QUANH NGƯỜI CHƠI: thả theo vùng đất, ngày đêm và ánh sáng; dọn khi đã đi xa.
import { G } from '../core/g.js';
import { clamp, rand, randInt, weighted } from '../core/util.js';
import { BIOMES } from '../data/biomes.js';
import { CREATURES } from '../data/creatures.js';
import { rise } from '../entities/ai.js';
import * as THREE from 'three';
const V = new THREE.Vector3();
const sp = G.register({
  id: 'spawner', t: 2,
  init() { G.bus.on('time:dawn', () => { for (const e of [...G.ents.list]) if (e.team === 'monster' && e.def.night && !e.opts.keep && e.level === 'island') { e.opts.noDrop = true; G.combat.status(e, 'burn', 9, 6); } }); },
  newGame() { this.t = 3; }, lvl() { return Math.min(14, Math.max(Math.floor((G.time.day - 1) / 4), Math.floor(((G.player?.lvl ?? 1) - 1) / 2))); },
  /** Có hợp để thả quái ở đây không. */
  ok(x, z, mon) { const W = G.world; if (!W.walkable(x, z) || W.waterDepth(x, z) > .1 || !G.col.free(x, z, .8)) return false; if (!mon) return true; if (G.lights.levelAt(x, z) > (G.time.isNight ? .25 : 1.1)) return false; const h = G.build.hearth; if (h && Math.hypot(h.x - x, h.z - z) < 26) return false; if (G.build.near(x, z, 9).length) return false; for (const l of W.landmarks) if ((l.type === 'village' || l.type === 'merchant' || l.type === 'start' || l.type === 'dog') && Math.hypot(l.x - x, l.z - z) < 24) return false; return true; },
  update(dt) {
    const W = G.world, p = G.player; if (W.kind !== 'island' || !p.alive || (this.t -= dt) > 0) return; this.t = 1; const night = G.time.isNight, L = G.ents.list; let n = 0;
    // Thú và quái đếm riêng: thú không chiếm chỗ của quái và ngược lại. Thú ở xa mà khuất mắt thì dọn sớm để thả lại gần hơn.
    let na = 0; for (const e of [...L]) { if (e === p || !e.opts?.wild || e.level !== W.id) continue; const d = Math.hypot(e.x - p.x, e.z - p.z), an = e.def.kind === 'animal'; if (d > 68 || (!e.alive && d > 40) || (an && e.alive && !e.tamed && !e.ai?.aggro && d > 50 && !this.seen(e.x, e.z))) G.ents.remove(e); else if (e.alive) an ? na++ : n++; }
    const b = BIOMES[W.biomeAt(p.x, p.z)]; if (!b?.cap) return; const T0 = night ? b.night : b.day, aw = T0.reduce((s, e) => s + (CREATURES[e[0]].kind === 'animal' ? e[1] : 0), 0), share = aw / (T0.reduce((s, e) => s + e[1], 0) || 1);
    const aCap = share ? Math.round(b.cap * share * .8 + 1.5) : 0, mCap = b.cap * G.rules.spawn * (night ? 1.1 : 1) * (1 - share * .85) * Math.min(1, G.rules.hostile + .25);
    if (na < aCap) this.roll(true, 17, 32, night); if (n < mCap) this.roll(false, 27, 44, night);
    this.camp();
  },
  /** Ban đêm, quái bu lại thành vòng quanh trại (ngoài vùng sáng an toàn) thay vì tránh hẳn như ban ngày. */
  camp() {
    if (!G.time.isNight || G.lights.ambient >= .3) { this.ct = 0; return; }
    const p = G.player; let anchor = G.build.hearth && G.build.hearth.level === G.world.id && Math.hypot(G.build.hearth.x - p.x, G.build.hearth.z - p.z) < 24 ? G.build.hearth : null;
    if (!anchor) anchor = G.build.near(p.x, p.z, 24, (q) => q.li)[0] ?? null; if (!anchor) { this.ct = 0; return; }
    if ((this.ct = (this.ct ?? 0) - 1) > 0) return; this.ct = 7;
    const lr = anchor.li?.r ?? 10, r0 = Math.max(13, lr * .8 + 3), r1 = r0 + 10, cap = clamp(Math.round((2 + Math.min(4, G.time.day / 4)) * G.rules.spawn * Math.min(1, G.rules.hostile + .25)), 1, 7);
    if (G.ents.count((e) => e.prowl === anchor && e.alive) >= cap) return;
    const B = BIOMES[G.world.biomeAt(anchor.x, anchor.z)], T = B?.night?.filter((e) => CREATURES[e[0]].kind !== 'animal' && CREATURES[e[0]].ai !== 'ambush'); if (!T?.length) return;
    for (let k = 0; k < 8; k++) { const a = Math.random() * 6.283, d = rand(r0, r1), x = anchor.x + Math.sin(a) * d, z = anchor.z + Math.cos(a) * d; if (!this.ok(x, z) || G.lights.levelAt(x, z) > .22 || G.build.near(x, z, 4).length) continue; const q = weighted(T, (e) => e[1]); if (!q) continue; const e = this.group(q[0], x, z, 1)[0]; if (e) e.prowl = anchor; return; }
  },
  /** Điểm (x, z) có đang nằm trong khung hình không, để thú không hiện ra ngay trước mắt. */
  seen(x, z) { const c = G.gfx.camera; V.set(x, G.world.height(x, z) + .6, z).project(c); return V.z < 1 && Math.abs(V.x) < 1.15 && Math.abs(V.y) < 1.2; },
  /** Thả một bầy thú (animal = true) hoặc một nhóm quái quanh người chơi. */
  roll(animal, r0, r1, night) {
    const W = G.world, p = G.player;
    for (let i = 0; i < 8; i++) { const a = Math.random() * 6.283, d = rand(r0, r1), x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d; if (Math.abs(x) > W.size / 2 - 6 || Math.abs(z) > W.size / 2 - 6) continue; const B = BIOMES[W.biomeAt(x, z)], T = (B && (night ? B.night : B.day))?.filter((e) => (CREATURES[e[0]].kind === 'animal') === animal && (night || animal || CREATURES[e[0]].kind === 'human' || CREATURES[e[0]].diurnal)); if (!T?.length) continue; let q = weighted(T, (e) => e[1]); if (!q) continue;
      if (animal) { if (!this.ok(x, z) || this.seen(x, z)) continue; } else if (!this.ok(x, z, true) || (G.time.day === 1 && G.time.t < .2 && Math.hypot(x - W.spawn.x, z - W.spawn.z) < 70)) continue;
      if (q[0] === 'horse' && Math.random() < .035 && !G.ents.count((e) => e.type === 'white_horse')) q = ['white_horse', 1, [1, 1]]; this.group(q[0], x, z, randInt(q[2][0], q[2][1]) + (animal && q[2][1] > 1 && Math.random() < .4 ? 1 : 0)); return true; }
    return false;
  },
  group(type, x, z, n, o = {}) { const out = []; for (let i = 0; i < n; i++) { let q = { x, z }; if (i) for (let k = 0; k < 5; k++) { const a = Math.random() * 6.283, r = rand(1.5, 4); q = { x: x + Math.sin(a) * r, z: z + Math.cos(a) * r }; if (G.col.free(q.x, q.z, .7) && G.world.walkable(q.x, q.z)) break; } const mon = CREATURES[type].kind !== 'animal', e = G.ents.spawn(type, q.x, q.z, { wild: true, lvl: mon ? this.lvl() : 0, elite: mon && !CREATURES[type].boss && Math.random() < .025 + this.lvl() * .008, home: { x, z }, ...o }); if (e) out.push(e); } return out; },
  /** Bóng Đêm mọc lên ở rìa ánh sáng khi người chơi đứng trong tối. */
  shade(n = 1, d = 9) { const p = G.player, out = []; for (let i = 0; i < n; i++) for (let k = 0; k < 8; k++) { const a = Math.random() * 6.283, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d; if (!G.world.walkable(x, z) || !G.col.free(x, z, .6) || G.lights.levelAt(x, z) > .22) continue; const e = rise(G.ents.spawn(Math.random() < .25 + this.lvl() * .04 ? 'shade_hound' : 'shade', x, z, { wild: true, lvl: this.lvl() })); e.ai.aggro = true; e.ai.target = p; out.push(e); break; } return out; },
});
export default sp;
