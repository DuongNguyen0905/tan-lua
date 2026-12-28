// MÀN CHƠI: giữ màn hiện tại, chuyển màn có làm mờ, dựng phần nhìn chung cho các màn có địa hình.
import { G } from '../core/g.js';
import { HeightLevel } from './heightlevel.js';
import { Terrain } from './terrain.js';
import { Water } from './water.js';
import { Grass } from './grass.js';
import { makeIsland } from './island.js';
import { makeArena } from './arena.js';
import { makeAbyss } from './abyss.js';
import { makeDungeon } from './dungeon.js';
const MAKE = { island: makeIsland, arena: makeArena, abyss: makeAbyss, dungeon: makeDungeon };
const levels = G.register({
  id: 'levels', map: new Map(), busy: false, back: null,
  /** Dựng phần nhìn cho màn có địa hình. */
  dress(L) { if (!(L instanceof HeightLevel)) return; L.terrain = new Terrain(L); L.water = new Water(L, L.terrain); L.grass = new Grass(L, L.terrain); },
  async make(kind, params = {}, prog = () => {}) { const L = await MAKE[kind](G.opts, params, prog); L.nav?.labels(); this.dress(L); G.gfx.scene.add(L.group); L.group.visible = false; this.map.set(L.id, L); return L; },
  async first(opts, prog) { const kind = { siege: 'arena', depths: 'dungeon' }[opts.mode] ?? 'island'; const L = await this.make(kind, kind === 'dungeon' ? { id: 'depths', floor: opts.data?.depths?.floor ?? 1, theme: 'crypt', endless: true } : {}, prog); this.show(L); },
  group(id) { return this.map.get(id)?.group ?? null; },
  show(L) { if (G.world) G.world.group.visible = false; G.world = L; L.group.visible = true; G.terrain = L.terrain ?? null; },
  /** Vào màn khác. params.at {x,z}: chỗ đứng; mặc định là spawn của màn. */
  async enter(kind, params = {}) {
    if (this.busy) return; this.busy = true; const P = G.player, old = G.world; P.moveLock = true; await G.gfx.fade(0, .35);
    try {
      let L = (typeof params.level === 'object' ? params.level : null) ?? this.map.get(params.key ?? (kind === 'dungeon' ? null : kind)); if (!L) L = await this.make(kind, params);
      if (old.kind === 'island') this.back = { x: P.x, z: P.z }; G.each('levelOut', old); G.bus.emit('level:leave', { level: old }); this.show(L); const at = params.at ?? L.spawn; P.x = at.x; P.z = at.z; P.y = L.height(at.x, at.z); if (at.yaw != null) P.yaw = at.yaw; P.level = L.id;
      G.each('levelIn', L); G.bus.emit('level:enter', { level: L }); if (old.kind === 'dungeon' && old !== L) this.drop(old); await G.gfx.warm();
    } finally { P.moveLock = false; this.busy = false; await G.gfx.fade(1, .45); }
  },
  /** Trở lại đảo, đứng ở chỗ đã rời đi. */
  home(at) { return this.enter('island', { at: at ?? this.back ?? undefined }); },
  drop(L) { L.terrain?.dispose(); L.water?.dispose(); L.grass?.dispose(); L.dispose?.(); L.group.removeFromParent(); this.map.delete(L.id); G.bus.emit('level:drop', { level: L }); },
  update(dt) { G.world.update?.(dt); },
  frame() { const L = G.world; if (!L) return; L.terrain?.update(); L.water?.update(); },
  end() { for (const L of [...this.map.values()]) this.drop(L); G.world = null; G.terrain = null; this.back = null; },
});
export default levels;
