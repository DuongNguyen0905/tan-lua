// SÁCH TRA CỨU: nhớ những món người chơi đã từng có, để hiện mờ món chưa có trong sách.
import { G } from '../core/g.js';
const F = G.register({
  id: 'guide', seen: new Set(),
  init() { G.bus.on('inv:change', () => this.scan()); G.bus.on('item:gain', ({ id }) => this.seen.add(id)); },
  scan() { for (const s of G.inv.slots) if (s) this.seen.add(s.id); for (const k in G.inv.equip) { const s = G.inv.equip[k]; if (s) this.seen.add(s.id); } },
  newGame() { this.seen = new Set(); }, save() { return [...this.seen]; }, load(d) { this.seen = new Set(d.guide ?? []); this.scan(); },
});
export default F;
