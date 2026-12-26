// RƯƠNG: rương ở địa danh và hầm mộ. Mở một lần, địa danh thì vài ngày sau có đồ mới.
import { G } from '../core/g.js';
const M = { wood: 'chest_wood', iron: 'chest_iron', gold: 'd_chest_gold', boss: 'd_chest_gold' }, H = Math.hypot;
const C = G.register({
  id: 'chests', list: [], opened: {},
  newGame() { this.list = []; this.opened = {}; }, load(d) { this.opened = d.chests ?? {}; }, save() { const o = {}; for (const k in this.opened) if (!k.startsWith('~')) o[k] = this.opened[k]; return o; },
  isOpen(id) { const d = this.opened[id]; return d != null && !(d > 0 && G.time.day - d >= 8); },
  add(o) { const y = G.world.height(o.x, o.z), c = { kind: 'wood', yaw: 0, ...o, y, level: G.world.id, open: this.isOpen(o.id) }; c.mesh = null; this.look(c); c.h = G.col.addBox(c.x, c.z, .8, .6, c.yaw, { top: 1.2, kind: 'prop' }); if (!c.open) c.li = G.lights.add({ x: c.x, y: y + 1, z: c.z, r: 3.4, color: c.kind === 'wood' ? 0xffc880 : 0xffe08a, int: .4, kind: 'lamp' }); this.list.push(c); return c; },
  look(c) { c.mesh?.removeFromParent(); const m = M[c.kind] ?? M.wood, id = c.open && G.assets.has(m + '_open') ? m + '_open' : m; c.mesh = G.assets.mesh(id); c.mesh.position.set(c.x, c.y, c.z); c.mesh.rotation.y = c.yaw; G.gfx.add(c.mesh); },
  drop(c) { const i = this.list.indexOf(c); if (i >= 0) this.list.splice(i, 1); c.mesh?.removeFromParent(); G.col.remove(c.h); c.li?.remove(); },
  open(c) { if (c.open || c.locked) return; c.open = true; if (c.id) this.opened[c.id] = c.once ? -1 : G.time.day; this.look(c); c.li?.remove(); c.li = null; G.audio.play('chest'); G.fx.emit('coin', c.x, c.y + 1, c.z, { n: 14 }); G.fx.emit('light', c.x, c.y + 1, c.z); if (c.kind !== 'wood') G.fx.ring(c.x, c.z, 3); const s = Math.sin(c.yaw), k = Math.cos(c.yaw), t = c.table ?? (c.kind === 'boss' ? 'boss' : c.kind); const L = G.drops.roll(t, G.stats.get('luck'), G.rules.drops * (c.mul ?? 1)); for (const [id, n] of L) if (id !== 'note') G.drops.spawn(id, n, c.x + s * 1.3, c.z + k * 1.3, { from: { x: c.x, y: c.y + 1, z: c.z } }); for (const [id, n] of c.extra ?? []) G.drops.spawn(id, n, c.x + s * 1.3, c.z + k * 1.3, { from: { x: c.x, y: c.y + 1, z: c.z } }); const nt = { wood: .22, iron: .35, gold: .6, boss: 1 }[c.kind] ?? .2; if (c.note !== false && Math.random() < nt) G.landmarks.note(); G.xp(c.kind === 'wood' ? 8 : 18, c.x, c.y + 1.4, c.z); G.bus.emit('chest:open', { c }); c.onOpen?.(c); },
  init() { G.interact.add((p) => { const out = []; for (const c of this.list) { if (c.open || c.level !== G.world.id) continue; const d = H(c.x - p.x, c.z - p.z); if (d < 2.6) out.push({ id: 'ch' + c.id, label: c.locked ? c.lockText ?? 'Rương bị khoá' : 'Mở rương', icon: 'chest', x: c.x, y: c.y + 1.8, z: c.z, dist: d - .5, prio: .8, hold: c.locked ? 0 : .5, act: () => { if (c.locked) { G.audio.play('ui_error'); c.onLock?.(c); } else this.open(c); } }); } return out; }); },
  levelOut() { for (const c of [...this.list]) this.drop(c); }, end() { this.levelOut(); },
});
export default C;
