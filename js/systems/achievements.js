// THÀNH TỰU: lưu chung cho mọi lượt chơi.
import { G } from '../core/g.js';
import { ACHIEVEMENTS } from '../data/quests.js';
import { DISHES } from '../data/dishes.js';
import { UNLOCKS } from '../data/howto.js';
const KEY = 'tanlua.achv', A = G.register({
  id: 'achievements', got: new Set(), n: {},
  init() {
    try { const d = JSON.parse(localStorage.getItem(KEY) ?? 'null'); if (d) { this.got = new Set(d.g); this.n = d.n ?? {}; } } catch { /* bỏ qua */ } const on = (e, f) => G.bus.on(e, f), up = (k, n = 1) => (this.n[k] = (this.n[k] ?? 0) + n);
    on('quest:done', ({ q }) => { G.achieve('q_' + q.id); const L = UNLOCKS[q.id]; if (L?.length) G.ui.toast(`Mở khoá ${L.length} công thức chế tác mới`, { icon: 'anvil', color: '#ffc860' }); }); on('build:place', ({ p }) => { if (p.sid === 'campfire') G.achieve('first_fire'); }); on('time:dawn', ({ day }) => { if (G.rules.endless) return; if (day >= 2) G.achieve('night1'); if (day >= 10) G.achieve('night10'); this.write(); }); on('tame', ({ e }) => { G.achieve('tame1'); if (e.type === 'dragonling') G.achieve('tame_dragon'); }); on('player:mount', () => G.achieve('mount')); on('cook', () => { const n = [...G.craft.dishes].filter((d) => DISHES.some((q) => q.id === d)).length; if (n >= 5) G.achieve('cook5'); if (n >= DISHES.length) G.achieve('cook_all'); }); on('fish', ({ id }) => { if (id === 'goldfish') G.achieve('fish_gold'); }); on('crop:harvest', ({ n }) => { if (up('harvest', n ?? 1) >= 50) G.achieve('harvest50'); }); on('player:parry', () => { if (up('parry') >= 10) G.achieve('parry10'); }); on('entity:death', ({ e, by }) => { if (!by || e === G.player || e.kind === 'animal' || e.team === 'summon' || !(['player', 'pet'].includes(by.team) || by.owner === G.player)) return; const k = up('kill'); if (k >= 100) G.achieve('kill100'); if (k >= 500) G.achieve('kill500'); }); on('beacon:lit', () => { G.achieve('boss1'); if (G.beacons.lit.size >= 4) G.achieve('boss4'); }); on('boss:end', ({ e, win }) => { if (win && e.type === 'boss_final') G.achieve('dawn'); });
  }, write() { try { localStorage.setItem(KEY, JSON.stringify({ g: [...this.got], n: this.n })); } catch { /* bỏ qua */ } },
});
G.achieve = (id) => { const a = ACHIEVEMENTS.find((x) => x[0] === id); if (!a || A.got.has(id)) return false; A.got.add(id); A.write(); G.bus.emit('achieve', { id }); G.ui.toast(`Thành tựu: ${a[1]}`, { icon: 'trophy', color: '#ffc860' }); return true; };
export default A;
