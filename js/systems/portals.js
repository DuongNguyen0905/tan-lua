// CỔNG ẨN: ba vòng đá nằm xa đường, không hiện trên bản đồ cho tới khi tìm ra. Đêm xuống cổng thức, dẫn vào hầm hai tầng giữ Sớ Biến Hoá.
// Chỗ đặt được chọn lúc chạy rồi ghi vào lượt lưu, không đụng bộ sinh đảo, nên lượt chơi cũ giữ nguyên địa hình.
import { G } from '../core/g.js';
import { RNG } from '../core/rng.js';
import { BIOMES } from '../data/biomes.js';
const H = Math.hypot, REST = 7;
export const GATES = [
  { id: 'an1', name: 'Cổng Ẩn Lá Đỏ', biome: 'autumn', theme: 'crypt', level: 7, color: 0xc080ff },
  { id: 'an2', name: 'Cổng Ẩn Sương Giá', biome: 'snow', theme: 'ice', level: 9, color: 0x80d8ff },
  { id: 'an3', name: 'Cổng Ẩn Tro Tàn', biome: 'ash', theme: 'fire', level: 11, color: 0xff7a4a },
];
const WHERE = GATES.map((g) => BIOMES[g.biome].name).join(', ');
const P = G.register({
  id: 'portals', st: {}, told: false, live: [], t: 0,
  newGame() { this.st = {}; this.told = false; this.live = []; },
  save() { return { st: this.st, told: this.told }; },
  load(d) { if (d.portals) { this.st = d.portals.st ?? {}; this.told = !!d.portals.told; } },
  /** Cổng sinh ra hầm có mã `src` này, nếu có. */
  of(src) { return GATES.find((g) => String(src).startsWith(g.id + '_')) ?? null; },
  /** Số ngày còn phải chờ sau khi đã lấy rương. */
  rest(id) { const d = this.st[id]?.day; return d == null ? 0 : Math.max(0, d + REST - G.time.day); },
  open(id) { return G.time.isNight && !this.rest(id); },
  /** Chọn chỗ: đúng vùng, đi bộ tới được, trống, phẳng, xa địa danh, nhà và cổng khác. */
  pick(L, g) {
    const r = new RNG(`${G.opts.seedNum}:${g.id}`), half = L.size / 2 - 26, home = L.nav?.zone(L.spawn.x, L.spawn.z), others = Object.values(this.st);
    for (const strict of [true, false]) for (let i = 0; i < 6000; i++) {
      const x = r.range(-half, half), z = r.range(-half, half); if ((strict && L.biomeAt(x, z) !== g.biome) || !L.walkable(x, z) || L.waterDepth(x, z) > 0 || !G.col.free(x, z, strict ? 3.6 : 2)) continue;
      if (home && L.nav.zone(x, z) !== home) continue; const y = L.height(x, z); if ([[4, 0], [-4, 0], [0, 4], [0, -4]].some(([a, b]) => Math.abs(L.height(x + a, z + b) - y) > 1.3)) continue;
      if (L.landmarks.some((l) => H(l.x - x, l.z - z) < l.pad + 22) || G.build.list.some((b) => H(b.x - x, b.z - z) < 16) || others.some((o) => H(o.x - x, o.z - z) < 60)) continue;
      return { x: +x.toFixed(1), z: +z.toFixed(1) };
    }
    return null;
  },
  levelIn(L) {
    this.live = []; if (L.kind !== 'island') return;
    for (const g of GATES) {
      const s = this.st[g.id] ?? this.pick(L, g); if (!s) continue; this.st[g.id] = s;
      const V = { g, s, meshes: [], cols: [], fx: null, li: null, unmark: null }, y = L.height(s.x, s.z), mesh = (m, x, z, yaw, k, col) => { const o = G.assets.mesh(m); o.position.set(x, L.height(x, z), z); o.rotation.y = yaw; o.scale.setScalar(k); G.gfx.add(o); V.meshes.push(o); if (col) V.cols.push(G.col.addCircle(x, z, col, { top: 2.5 })); };
      mesh('portal_ring', s.x, s.z, 0, 1.15, 0); for (let i = 0; i < 4; i++) { const a = i * 1.5708 + .785; mesh('obelisk', s.x + Math.sin(a) * 3.3, s.z + Math.cos(a) * 3.3, a + Math.PI, .6, .45); }
      V.y = y; this.live.push(V); if (s.found) this.show(V);
    }
  },
  show(V) { V.unmark ??= G.landmarks.mark({ id: V.g.id, x: V.s.x, z: V.s.z, icon: 'eye', name: V.g.name, kind: 'dungeon' }); },
  levelOut() { for (const V of this.live) { for (const m of V.meshes) m.removeFromParent(); for (const c of V.cols) G.col.remove(c); V.fx?.stop(); V.li?.remove(); V.unmark?.(); } this.live = []; },
  end() { this.levelOut(); },
  enter(g) {
    if (!this.open(g.id)) return false; const s = this.st[g.id]; G.audio.play('portal');
    G.levels.enter('dungeon', { id: `${g.id}_${s.runs ?? 0}`, name: g.name, floor: 1, theme: g.theme, floors: 2, level: g.level }); return true;
  },
  init() {
    G.interact.add((p) => {
      const out = []; if (G.world.kind !== 'island') return out;
      for (const V of this.live) {
        const { g, s } = V, d = H(s.x - p.x, s.z - p.z); if (d > 3) continue; const n = this.rest(g.id);
        out.push({ id: 'gate' + g.id, x: s.x, z: s.z, y: V.y + 2.4, dist: d, prio: 3, icon: 'eye', hold: this.open(g.id) ? .8 : 0, label: this.open(g.id) ? `Bước vào ${g.name} (cấp ${g.level}+)` : n ? `Cổng đã nguội, ${n} ngày nữa mới thức` : 'Cổng đang ngủ, chờ trời tối', act: () => { if (!this.enter(g)) G.ui.toast(n ? `Cổng còn nguội ${n} ngày` : 'Đá lạnh ngắt. Quay lại khi trời tối', { icon: 'eye' }); } });
      }
      return out;
    });
    G.bus.on('chest:open', ({ c }) => { const g = String(c.id).endsWith(':boss') && this.of(c.id); if (!g) return; const s = this.st[g.id] ??= {}; s.runs = (s.runs ?? 0) + 1; s.day = G.time.day; });
  },
  update(dt) {
    if (G.world.kind !== 'island' || (this.t -= dt) > 0) return; this.t = .3; const p = G.player;
    if (!this.told && G.time.isNight && G.time.day >= 2 && !G.ui.panel) { this.told = true; G.ui.say('Đốm', `Ngươi nghe không? Có ba cánh cổng cũ chỉ thức vào ban đêm, giấu ở ${WHERE}. Người ta bảo trong đó cất Sớ Biến Hoá.`); }
    for (const V of this.live) {
      const { g, s } = V, d = H(s.x - p.x, s.z - p.z), lit = this.open(g.id) && d < 70;
      if (lit && !V.fx) { V.fx = G.fx.loop('portal', s.x, V.y + 1.9, s.z, { w: 2.2, h: 3, color: g.color }); V.li = G.lights.add({ x: s.x, y: V.y + 2.4, z: s.z, r: 10, color: g.color, int: 1.2, kind: 'magic' }); } else if (!lit && V.fx) { V.fx.stop(); V.li?.remove(); V.fx = V.li = null; }
      if (!s.found && d < 14) { s.found = true; this.show(V); G.ui.banner(g.name, 'Cổng ẩn. Chỉ thức vào ban đêm', { dur: 3 }); G.audio.play('quest'); G.xp(40, p.x, p.y + 2, p.z); }
      else if (!s.found && d < 45 && G.time.isNight && !V.whisper) { V.whisper = true; G.ui.toast('Đốm: Ta ngửi thấy phép lạ đâu đây…', { icon: 'eye' }); }
    }
  },
});
export default P;
