// CHẾ TÁC và NẤU ĂN: tính công thức làm được, trừ nguyên liệu, nhận diện món trong nồi.
import { G } from '../core/g.js';
import { ITEMS } from '../data/items.js';
import { RECIPES } from '../data/recipes.js';
import { DISHES } from '../data/dishes.js';
import { UNLOCK_OF } from '../data/howto.js';
import { QUESTS } from '../data/quests.js';
import { runeUpCost } from '../data/runes.js';
const craft = G.register({
  id: 'craft', known: new Set(), dishes: new Set(),
  newGame() { this.known.clear(); this.dishes.clear(); }, save() { return { d: [...this.dishes] }; }, load(d) { for (const x of d.craft?.d ?? []) this.dishes.add(x); },
  /** Bàn máy đang ở gần: Set id. */
  stations(r = 5.5) { const p = G.player, s = new Set(); if (p) { for (const b of G.build.near(p.x, p.z, r)) if (b.def.station && b.lit !== false) s.add(b.def.station); const vf = G.world?.lm?.village?.data?.forge; if (vf && Math.hypot(vf.x - p.x, vf.z - p.z) < r + 1.5) s.add('forge'); } return s; },
  list(at) { return RECIPES.filter((r) => at === undefined || r.at === at); },
  cost(r) { const k = r.at === 'altar' && G.opts.cls === 'sage' ? .75 : 1, c = {}; for (const i in r.cost) c[i] = Math.max(1, Math.round(r.cost[i] * k)); return c; },
  /** Món bị khoá cho tới khi xong nhiệm vụ nào (chỉ khi chế độ có nhiệm vụ). */
  lock(r) { const q = UNLOCK_OF[r.out]; return q && G.quests?.on && !G.quests.isDone(q) && r.at && r.at !== 'campfire' ? { id: q, name: QUESTS[q].name } : null; },
  can(r) { const lock = this.lock(r), c = this.cost(r), missing = {}; let ok = true; for (const i in c) { const l = c[i] - G.inv.count(i); if (l > 0) { missing[i] = l; ok = false; } } const station = !r.at || this.stations().has(r.at); return { ok: ok && station && !lock, missing, station, cost: c, lock }; },
  make(r, n = 1) { let made = 0; for (let i = 0; i < n; i++) { const q = this.can(r); if (!q.ok) break; if (Math.random() >= G.stats.get('craftSave')) G.inv.take(q.cost); const left = G.inv.add(r.out, r.n, { from: 'craft' }); if (left > 0) G.drops.spawn(r.out, left, G.player.x, G.player.z); made += r.n; } if (made) { G.bus.emit('craft', { id: r.out, n: made }); G.audio.play('craft'); } return made > 0; },
  /** Nấu nồi: danh sách id nguyên liệu → id món. need tính riêng, tags tính trên phần còn lại. */
  match(ids) {
    const cnt = {}, tag = (src) => { const t = {}; for (const k in src) for (const g of ITEMS[k].tags ?? []) t[g] = (t[g] ?? 0) + src[k]; return t; }; for (const i of ids) cnt[i] = (cnt[i] ?? 0) + 1; const all = tag(cnt);
    for (const d of DISHES) { if (Object.entries(d.need ?? {}).some(([k, n]) => (cnt[k] ?? 0) < n) || Object.entries(d.max ?? {}).some(([k, n]) => (all[k] ?? 0) > n)) continue; const rest = { ...cnt }; for (const k in d.need) rest[k] -= d.need[k]; const t = tag(rest); if (Object.entries(d.tags ?? {}).every(([k, n]) => (t[k] ?? 0) >= n)) return d.id; }
    return all.toxic ? 'burnt' : 'mixed_stew';
  },
  cook(ids) { const id = this.match(ids), c = {}; for (const i of ids) c[i] = (c[i] ?? 0) + 1; if (!G.inv.take(c)) return null; const isNew = !this.dishes.has(id); this.dishes.add(id); const left = G.inv.add(id, 1, { from: 'cook' }); if (left) G.drops.spawn(id, left, G.player.x, G.player.z); G.bus.emit('cook', { id, isNew }); return id; },
  /** Rune có thể nâng cấp (đang khảm + trong túi). */
  runeList() { const L = [], add = (ref, s) => { const d = s && ITEMS[s.id]; if (d?.cat === 'rune' && (s.rl ?? 0) < 5) L.push({ ref, s, d }); }; add('rune', G.inv.equip.rune); G.inv.slots.forEach((s, i) => add(i, s)); return L; },
  runeCan(ref) { const s = G.inv.at(ref), u = s && runeUpCost(s); if (!u) return { ok: false, cost: {}, rate: 0, station: false }; let ok = true; for (const i in u.cost) if (G.inv.count(i) < u.cost[i]) ok = false; const station = this.stations().has('altar'); return { ok: ok && station, cost: u.cost, rate: u.rate, station }; },
  runeUp(ref) {
    const q = this.runeCan(ref); if (!q.ok) return false; const s = G.inv.at(ref), d = ITEMS[s.id]; if (!G.inv.take(q.cost)) return false;
    const eq = typeof ref === 'string';
    if (Math.random() < q.rate) { s.rl = (s.rl ?? 0) + 1; delete s.rp; G.inv.changed(eq); G.audio.play('craft'); G.fx.emit('levelup', G.player.x, G.player.y + 1, G.player.z, { n: 14 }); G.ui?.toast?.(`${d.name} đã lên +${s.rl}!`, { icon: s.id }); G.bus.emit('item:repair', { id: s.id }); }
    else { s.rp = Math.min(4, (s.rp ?? 0) + 1); G.inv.changed(eq); G.audio.play('ui_error'); G.ui?.toast?.('Nâng cấp thất bại. Rune vẫn còn, lần sau dễ hơn một chút.', { icon: s.id, color: '#ffb36a' }); }
    return true;
  },
  /** Danh sách trang bị đang bị mòn hoặc hỏng (đang mặc + trong túi) để sửa ở Lò Rèn. */
  repairList() {
    const L = [], add = (ref, s, eq) => { const d = s && ITEMS[s.id]; if (!d?.dur) return; const dur = s.dur ?? d.dur; if (dur < d.dur) L.push({ ref, s, d, eq, dur, broken: dur <= 0 }); };
    for (const k in G.inv.equip) add(k, G.inv.equip[k], true);
    G.inv.slots.forEach((s, i) => add(i, s, false));
    L.sort((a, b) => (b.broken - a.broken) || (a.dur / a.d.dur - b.dur / b.d.dur));
    return L;
  },
  /** Tính chi phí sửa trang bị (rẻ hơn chế mới, không đòi nguyên liệu Boss). */
  repairCost(s) {
    const d = s && ITEMS[s.id]; if (!d?.dur) return {};
    const miss = Math.max(.25, 1 - Math.max(0, s.dur ?? d.dur) / d.dur);
    const skip = { heartwood: 1, deep_eye: 1, frost_heart: 1, dragon_scale: 1, essence: 1 };
    const rec = RECIPES.find((r) => r.out === s.id);
    const c = {};
    if (rec) {
      for (const [k, v] of Object.entries(rec.cost)) {
        if (skip[k] || ITEMS[k]?.cat !== 'res') continue;
        c[k] = Math.max(1, Math.min(Math.max(1, Math.floor(v * .5)), Math.ceil(v * .4 * miss)));
      }
    }
    if (!Object.keys(c).length) {
      const base = d.tier >= 4 ? { star_ingot: 2, ember: 2 } : d.tier === 3 ? { star_ingot: 1, iron: 2 } : d.tier === 2 ? { iron: 2 } : { stone: 2 };
      for (const [k, v] of Object.entries(base)) c[k] = Math.max(1, Math.ceil(v * miss));
    }
    return c;
  },
  canRepair(ref) {
    const s = G.inv.at(ref), d = s && ITEMS[s.id];
    if (!s || !d?.dur || (s.dur ?? d.dur) >= d.dur) return { ok: false, cost: {}, missing: {}, station: false };
    const cost = this.repairCost(s), missing = {}; let ok = true;
    for (const i in cost) { const l = cost[i] - G.inv.count(i); if (l > 0) { missing[i] = l; ok = false; } }
    const station = this.stations().has('forge');
    return { ok: ok && station, cost, missing, station };
  },
  repair(ref) {
    const q = this.canRepair(ref); if (!q.ok) return false;
    const s = G.inv.at(ref), d = ITEMS[s.id];
    if (!G.inv.take(q.cost)) return false;
    s.dur = d.dur;
    G.inv.changed(typeof ref === 'string');
    G.audio.play('craft');
    G.bus.emit('item:repair', { id: s.id });
    G.ui?.toast?.(`Đã sửa ${d.name}`, { icon: s.id });
    return true;
  },
});
export default craft;
