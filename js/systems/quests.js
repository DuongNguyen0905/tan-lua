// NHIỆM VỤ: theo dõi mục tiêu qua các sự kiện, trả thưởng, mở nhiệm vụ kế tiếp, chỉ đường trên bản đồ.
import { G } from '../core/g.js';
import { BIOMES } from '../data/biomes.js';
import { CREATURES } from '../data/creatures.js';
import { ITEMS } from '../data/items.js';
import { QUESTS } from '../data/quests.js';
const IRON = new Set(['sword_iron', 'battleaxe', 'crossbow', 'dagger', 'greatsword', 'staff', 'sword_star', 'crossbow_heavy']), RAW = new Set(['sour_fish']), H = Math.hypot;
class Quest {
  constructor(id, got) { this.id = id; this.def = QUESTS[id]; this.got = got ?? this.def.goals.map(() => 0); this.done = false; }
  get step() { const i = this.def.goals.findIndex((g, k) => this.got[k] < g.n); return i < 0 ? this.def.goals.length - 1 : i; }
  get n() { return Math.min(this.need, this.got[this.step]); } get need() { return this.def.goals[this.step].n; } get text() { return this.def.goals[this.step].text; }
}
const Q = G.register({
  id: 'quests', active: [], done: new Set(), track: null,
  newGame() { this.active = []; this.done = new Set(); this.track = null; this.queue = []; this.on = !!G.rules.quests; this.t = 0; },
  save() { return this.on ? { a: this.active.map((q) => [q.id, q.got]), d: [...this.done], tr: this.track } : undefined; },
  load(d) { const s = d.quests; if (!s) return; this.done = new Set(s.d); this.active = s.a.filter(([id]) => QUESTS[id]).map(([id, g]) => new Quest(id, g)); this.track = s.tr; },
  isDone(id) { return this.done.has(id); },
  begin(id, quiet) { if (!QUESTS[id] || this.done.has(id) || this.active.some((q) => q.id === id)) return null; const q = new Quest(id); this.active.push(q); if (q.def.main || !this.track) this.track = id; this.seed(q); if (!quiet) { G.bus.emit('quest:new', { q }); if (q.def.main) this.speak(q.def.say); else { G.ui.toast('Việc mới: ' + q.def.name, { icon: 'quest' }); if (q.def.say) this.speak(q.def.say); } } return q; },
  speak(L) { for (const s of [].concat(L ?? [])) G.ui.say('Đốm', s); },
  /** Tính sẵn những gì đã làm từ trước khi nhận việc. */
  seed(q) { q.def.goals.forEach((g, i) => { let n = 0; if (g.t === 'collect' || g.t === 'have') n = G.inv.count(g.id); if (g.t === 'build') n = G.build.list.filter((b) => this.same(b.sid, g.id)).length; if (g.t === 'craft' && g.id === 'ironweapon') n = G.inv.slots.some((s) => s && IRON.has(s.id)) ? 1 : 0; if (g.t === 'light') n = G.beacons.lit.has(g.id) ? 1 : 0; if (g.t === 'kill' && g.id?.startsWith('boss_')) n = [...G.beacons.beaten].length && (G.bosses.dead[g.id] ? 1 : 0); if (g.t === 'gate') n = G.beacons.gate ? 1 : 0; if (g.t === 'tame') n = G.pets.list.length; if (g.t === 'rescue') n = G.settlers.total; if (g.t === 'cook') n = G.craft.dishes.size; if (g.t === 'reach') n = G.landmarks.st[g.id]?.found ? 1 : 0; q.got[i] = Math.min(g.n, n || 0); }); },
  same(a, b) { return a === b || (b === 'bed' && a === 'bed_soft') || (b === 'chest' && a === 'chest_big') || (b === 'campfire' && a === 'bonfire'); },
  progress(t, id, n = 1) {
    if (!this.on) return; for (const q of [...this.active]) { let hit = false; q.def.goals.forEach((g, i) => { if (g.t !== t || q.got[i] >= g.n) return; if (g.id != null && !(t === 'kill' ? this.kill(g.id, id) : t === 'build' ? this.same(id, g.id) : g.id === 'ironweapon' ? IRON.has(id) : g.id === 'cooked' ? ITEMS[id]?.cat === 'dish' && id !== 'burnt' && !RAW.has(id) : g.id === id)) return; q.got[i] = Math.min(g.n, q.got[i] + n); hit = true; if (q.got[i] >= g.n && q.def.goals.length > 1) G.audio.play('ui_tab'); }); if (hit) { G.bus.emit('quest:step', { q }); this.check(q); } }
  },
  kill(want, id) { return want === 'any' || want === id || (want === 'boss' && CREATURES[id]?.boss) || CREATURES[id]?.kind === want; },
  check(q) { if (!q.done && q.def.goals.every((g, i) => q.got[i] >= g.n)) this.finish(q); },
  finish(q) {
    q.done = true; this.done.add(q.id); this.active = this.active.filter((x) => x !== q); const p = G.player, R = q.def.reward ?? {}; for (const [id, n] of R.items ?? []) { const l = G.inv.add(id, n, { from: 'quest' }); if (l) G.drops.spawn(id, l, p.x, p.z); } if (R.xp) G.xp(R.xp, p.x, p.y + 2.6, p.z); G.bus.emit('quest:done', { q }); G.ui.banner(q.def.name, 'Hoàn thành', { color: '#ffc860', dur: 2.6 }); if (q.def.done) this.speak(q.def.done);
    if (this.track === q.id) this.track = null; if (q.def.next) this.queue.push([4, q.def.next]); let k = 0; for (const id in QUESTS) if (QUESTS[id].after === q.id) this.queue.push([9 + 7 * k++, id]); if (!this.track) this.track = this.active.find((x) => x.def.main)?.id ?? this.active[0]?.id ?? null;
  },
  /** Chỗ cần tới của nhiệm vụ đang theo dõi. */
  mark() {
    if (!this.on || G.world.kind !== 'island') return null; const q = this.active.find((x) => x.id === this.track), m = q?.def.mark; if (!m) return null; const p = G.player, name = q.def.name, L = G.world.landmarks; let l = L.find((x) => x.id === m); if (!l && m === 'meteor') { const e = G.landmarks.extra.find((x) => x.kind === 'meteor'); return e ? { x: e.x, z: e.z, name } : null; } if (!l) { const C = L.filter((x) => x.type === m && !(G.landmarks.st[x.id]?.done)); if (q.id === 's10') l = C.find((x) => x.data?.chief); l ??= C.sort((a, b) => (a.data?.level ?? 0) - (b.data?.level ?? 0) || H(a.x - p.x, a.z - p.z) - H(b.x - p.x, b.z - p.z))[0]; } return l ? { x: l.x, z: l.z, name } : null;
  },
  init() {
    const on = (e, f) => G.bus.on(e, f), P = (t, id, n) => this.progress(t, id, n);
    on('item:gain', ({ id, n, from }) => { if (from !== 'quest') P('collect', id, n); }); on('craft', ({ id, n }) => P('craft', id, n)); on('build:place', ({ p }) => P('build', p.sid)); on('entity:death', ({ e, by }) => { if (e !== G.player && e.team !== 'summon' && (by || e.boss)) P('kill', e.type); }); on('biome:enter', ({ id }) => P('reach', id)); on('landmark:found', ({ lm }) => P('reach', lm.id)); on('time:dawn', () => P('survive')); on('player:sleep', () => P('sleep')); on('player:eat', ({ id }) => P('eat', id)); on('player:drink', () => P('drink')); on('cook', ({ isNew }) => isNew && P('cook')); on('fish', () => P('fish')); on('tame', () => P('tame')); on('beacon:lit', ({ id }) => P('light', String(id).replace('beacon_', ''))); on('chest:open', () => P('open')); on('dungeon:floor', ({ floor }) => { if (floor >= 2) P('dungeon'); }); on('rescue', () => P('rescue')); on('crop:harvest', ({ n }) => P('harvest', null, n ?? 1)); on('raid:end', ({ win }) => win && P('raid')); on('player:mount', () => P('mount')); on('gate:open', () => P('gate'));
    on('game:start', () => { if (!this.on || this.active.length || this.done.size) return; this.queue.push([2.5, 'm01']); });
  },
  update(dt) { if (!this.on) return; for (const q of [...this.queue]) if ((q[0] -= dt) <= 0) { this.queue.splice(this.queue.indexOf(q), 1); this.begin(q[1]); } if ((this.t -= dt) > 0) return; this.t = .5; for (const q of [...this.active]) { let c = false; q.def.goals.forEach((g, i) => { if (g.t !== 'have') return; const n = Math.min(g.n, G.inv.count(g.id)); if (n !== q.got[i]) { q.got[i] = n; c = true; } }); if (c) { G.bus.emit('quest:step', { q }); this.check(q); } } },
  start() { if (!this.on) return; /* nối lại chuỗi nếu bản lưu dừng giữa hai nhiệm vụ */ for (const id of this.done) { const n = QUESTS[id]?.next; if (n && !this.done.has(n) && !this.active.some((q) => q.id === n)) this.queue.push([3, n]); for (const k in QUESTS) if (QUESTS[k].after === id && !this.done.has(k) && !this.active.some((q) => q.id === k)) this.queue.push([6, k]); } },
  debugStart(id) { this.active = []; this.done = new Set(Object.keys(QUESTS).filter((k) => k < id && k[0] === id[0])); this.queue = []; this.track = null; return this.begin(id); },
});
void BIOMES; export default Q;
