// ĐỒ RƠI: văng ra, nằm xoay nhẹ trên đất, tự hút về khi người chơi lại gần.
import { G } from '../core/g.js';
import { rand, randInt } from '../core/util.js';
import { ITEMS } from '../data/items.js';
import { LOOT } from '../data/loot.js';
const MAX = 140;
const drops = G.register({
  id: 'drops', list: [],
  /** o: {slot: ô giữ độ bền, wait: giây chưa cho hút, from:{x,y,z} điểm văng ra, still} */
  spawn(id, n, x, z, o = {}) {
    if (!ITEMS[id] || n <= 0 || !G.world) return null; if (!o.slot) for (const d of this.list) if (d.id === id && !d.slot && d.level === G.world.id && d.n + n <= ITEMS[id].stack && Math.hypot(d.x - x, d.z - z) < 1.3) { d.n += n; d.t = Math.min(d.t, 1); return d; }
    const a = Math.random() * 6.283, v = o.still ? 0 : rand(1.2, 2.8), gy = G.world.height(x, z), d = { id, n, x, z, y: o.from?.y ?? gy + .7, vx: Math.sin(a) * v, vz: Math.cos(a) * v, vy: o.still ? 0 : rand(3.5, 5.2), level: G.world.id, t: 0, wait: o.wait ?? .45, slot: o.slot, seed: Math.random() * 6 }; if (o.from) { d.x = o.from.x; d.z = o.from.z; }
    d.mesh = G.assets.mesh(ITEMS[id].m, ITEMS[id].tint != null ? { shadow: true, tint: ITEMS[id].tint } : { shadow: true }); d.mesh.rotation.y = a; G.gfx.add(d.mesh); if (ITEMS[id].tier >= 2) d.fx = G.fx?.loop?.('sparkle', d.x, d.y, d.z, { scale: .6 }); this.list.push(d); if (this.list.length > MAX) this.kill(this.list[0]); return d;
  },
  /** Đổ một bảng trong data/loot.js ra đất. */
  loot(tid, x, z, { luck = 0, mul = 1 } = {}) { const out = this.roll(tid, luck, mul); for (const [id, n] of out) this.spawn(id, n, x, z); return out; },
  roll(tid, luck = 0, mul = 1) { const t = LOOT[tid], out = []; if (!t) return out; for (const [id, a, b] of t.sure ?? []) out.push([id, Math.max(1, Math.round(randInt(a, b) * mul))]); const L = t.list, w = (e) => e[3] * (ITEMS[e[0]].tier >= 2 ? 1 + luck : 1), sum = L.reduce((s, e) => s + w(e), 0); let k = randInt(t.rolls[0], t.rolls[1]); if (Math.random() < luck) k++; while (k-- > 0) { let r = Math.random() * sum; for (const e of L) if ((r -= w(e)) <= 0) { out.push([e[0], Math.max(1, Math.round(randInt(e[1], e[2]) * mul))]); break; } } return out; },
  kill(d) { d.fx?.stop?.(); d.mesh.removeFromParent(); const i = this.list.indexOf(d); if (i >= 0) this.list.splice(i, 1); },
  update(dt) {
    const p = G.player, id = G.world.id; for (let i = this.list.length - 1; i >= 0; i--) {
      const d = this.list[i]; if (d.level !== id) continue; d.t += dt; if (d.wait > 0) d.wait -= dt; const g = G.world.height(d.x, d.z), dx = p ? p.x - d.x : 99, dz = p ? p.z - d.z : 99, q = Math.hypot(dx, dz);
      if (p?.alive && d.wait <= 0 && q < 2.8 && (d.pull || G.inv.slots.includes(null) || G.inv.slots.some((s) => s?.id === d.id && s.n < ITEMS[d.id].stack))) { d.pull = true; const s = 5 + 14 * (1 - q / 2.8); d.x += dx / (q || 1) * s * dt; d.z += dz / (q || 1) * s * dt; d.y += (p.y + .9 - d.y) * Math.min(1, dt * 9); if (q < .6) { const left = G.inv.add(d.id, d.n, { slot: d.slot, from: 'drop' }); G.audio?.play?.(d.id === 'coin' ? 'coin' : 'pickup', { x: d.x, z: d.z }); if (left > 0) { d.n = left; d.wait = 2; d.pull = false; } else this.kill(d); continue; } }
      else { d.pull = false; d.vy -= 16 * dt; d.x += d.vx * dt; d.z += d.vz * dt; d.y += d.vy * dt; const fl = Math.max(g, G.world.waterDepth(d.x, d.z) > 0 ? -.05 : g); if (d.y <= fl) { d.y = fl; d.vy = d.vy < -2 ? -d.vy * .35 : 0; d.vx *= .5; d.vz *= .5; } }
      if (d.t > 900) this.kill(d);
    }
  },
  frame() { const id = G.world?.id; for (const d of this.list) { const on = d.level === id; d.mesh.visible = on; if (!on) continue; d.mesh.position.set(d.x, d.y + (d.vy === 0 ? .06 + Math.sin(G.now * 2.4 + d.seed) * .05 : 0), d.z); d.mesh.rotation.y = d.seed + G.now * .7; d.fx?.set?.(d.x, d.y + .3, d.z); } },
  save() { return this.list.filter((d) => d.level === 'island' || d.level === 'arena').slice(-60).map((d) => [d.id, d.n, +d.x.toFixed(1), +d.z.toFixed(1), d.level, d.slot ?? 0]); },
  load(d) { this.later = d.drops; }, start() { for (const [id, n, x, z, lv, s] of this.later ?? []) if (lv === G.world.id) this.spawn(id, n, x, z, { still: true, slot: s || undefined }); this.later = null; },
  end() { while (this.list.length) this.kill(this.list[0]); },
});
export default drops;
