// CỔNG ẨN: thỉnh thoảng, rất hiếm, một vòng đá phép hé ra ở chỗ bất kỳ trong một hầm mộ thường. Bước vào là một hầm hai tầng giữ Sớ Biến Hoá.
// Có hay không được định theo hạt giống và mã tầng nên vào lại vẫn thấy đúng chỗ cũ. Đảo ngoài mặt đất không còn cổng cố định.
import { G } from '../core/g.js';
import { RNG } from '../core/rng.js';
import { BIOMES } from '../data/biomes.js';
const H = Math.hypot, REST = 7;
export const GATES = [
  { id: 'an1', name: 'Cổng Ẩn Lá Đỏ', biome: 'autumn', theme: 'crypt', level: 7, color: 0xc080ff },
  { id: 'an2', name: 'Cổng Ẩn Sương Giá', biome: 'snow', theme: 'ice', level: 9, color: 0x80d8ff },
  { id: 'an3', name: 'Cổng Ẩn Tro Tàn', biome: 'ash', theme: 'fire', level: 11, color: 0xff7a4a },
];
const CHANCE = .07;
const P = G.register({
  id: 'portals', st: {}, told: false, live: [], t: 0,
  newGame() { this.st = {}; this.told = false; this.live = []; },
  save() { return { st: this.st, told: this.told }; },
  load(d) { if (d.portals) { this.st = d.portals.st ?? {}; this.told = !!d.portals.told; } },
  /** Cổng sinh ra hầm có mã `src` này, nếu có. */
  of(src) { return GATES.find((g) => String(src).startsWith(g.id + '_')) ?? null; },
  /** Số ngày còn phải chờ sau khi đã lấy rương. */
  rest(id) { const d = this.st[id]?.day; return d == null ? 0 : Math.max(0, d + REST - G.time.day); },
  open(id) { return !this.rest(id); },
  levelIn(L) {
    this.live = []; if (L.kind !== 'dungeon' || G.rules.endless || this.of(L.src) || !L.rooms?.length) return;
    const r = new RNG(`${G.opts.seedNum}:hg:${L.id}`); if (r.next() > CHANCE + Math.min(.05, (L.floor ?? 1) * .01)) return;
    const R = L.rooms.filter((q) => q.type !== 'start' && q.type !== 'boss'); if (!R.length) return; const room = R[Math.floor(r.next() * R.length)], g = GATES[Math.floor(r.next() * GATES.length)], x = room.x + (r.next() - .5) * room.w * .5, z = room.z + (r.next() - .5) * room.d * .5, level = Math.max(g.level, (L.level ?? 3) + 2);
    const V = { g, s: { x, z }, level, meshes: [], fx: null, li: null }, m = G.assets.mesh('portal_ring'); m.position.set(x, 0, z); m.scale.setScalar(1.0); G.gfx.add(m); V.meshes.push(m);
    V.fx = G.fx.loop('portal', x, 1.7, z, { w: 2, h: 2.8, color: g.color }); V.li = G.lights.add({ x, y: 2.2, z, r: 9, color: g.color, int: 1.2, kind: 'magic' }); this.live.push(V);
  },
  levelOut() { for (const V of this.live) { for (const m of V.meshes) m.removeFromParent(); V.fx?.stop(); V.li?.remove(); } this.live = []; },
  end() { this.levelOut(); },
  enter(V) {
    const g = V.g; if (!this.open(g.id)) return false; const s = this.st[g.id] ??= {}; G.audio.play('portal');
    G.levels.enter('dungeon', { id: `${g.id}_${s.runs ?? 0}`, name: g.name, floor: 1, theme: g.theme, floors: 2, level: V.level }); return true;
  },
  init() {
    G.interact.add((p) => {
      const out = []; if (G.world.kind !== 'dungeon') return out;
      for (const V of this.live) {
        const { g, s } = V, d = H(s.x - p.x, s.z - p.z); if (d > 3) continue; const n = this.rest(g.id), low = (p.lvl ?? 1) < V.level;
        out.push({ id: 'gate' + g.id, x: s.x, z: s.z, y: 2.4, dist: d, prio: 3, icon: 'eye', hold: n ? 0 : .8, label: n ? `Cổng đã nguội, ${n} ngày nữa mới thức` : `Bước vào ${g.name}. Cần cấp ${V.level}${low ? ' (bạn chưa đủ cấp, rất nguy hiểm)' : ''}`, act: () => { if (!this.enter(V)) G.ui.toast(`Cổng còn nguội ${n} ngày`, { icon: 'eye' }); } });
      }
      return out;
    });
    G.bus.on('chest:open', ({ c }) => { const g = String(c.id).endsWith(':boss') && this.of(c.id); if (!g) return; const s = this.st[g.id] ??= {}; s.runs = (s.runs ?? 0) + 1; s.day = G.time.day; });
  },
  update(dt) {
    if (G.world.kind !== 'dungeon' || !this.live.length || (this.t -= dt) > 0) return; this.t = .3; const p = G.player;
    for (const V of this.live) { const d = H(V.s.x - p.x, V.s.z - p.z); if (!V.seen && d < 9) { V.seen = true; G.ui.banner(V.g.name, `Cổng ẩn hiếm gặp. Cần cấp ${V.level}`, { dur: 3.4, color: '#c9a0ff' }); G.audio.play('quest'); G.xp(40, p.x, p.y + 2, p.z); } }
    if (!this.told && !G.ui.panel) { this.told = true; }
  },
});
export default P;
