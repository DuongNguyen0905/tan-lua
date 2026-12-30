// VẬT THỂ THẾ GIỚI: cây, đá, bụi, đồ nhặt và đồ trang trí địa danh. API trong docs/CONTRACT.md §4.
import * as THREE from 'three';
import { G } from '../core/g.js';
import { BIOMES } from '../data/biomes.js';
import { PROPS } from '../data/props.js';
import { hash2, rand, randInt, smooth } from '../core/util.js';
import { Batch } from './batch.js';
const C = 8, Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), AX = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), col = new THREE.Color(), DECO = { id: 'deco', name: '', deco: true, tool: 'none', drops: [], snd: 'wood', r: 0 };
const BURST = { wood: 'wood', stone: 'stone', plant: 'leaf', crystal: 'crit', metal: 'metal', bone: 'bone' }, SND = { wood: 'chop', stone: 'mine', plant: 'gather', crystal: 'mine', metal: 'mine', bone: 'gather' }, END = { wood: 'chop', stone: 'rock_break', plant: 'gather', crystal: 'crystal_break', metal: 'rock_break', bone: 'gather' };
// mô hình trang trí tự phát sáng: r bán kính, y chỗ đặt lửa, f cỡ ngọn lửa, o đẩy ra trước mặt tường
const FIRE = { campfire: { r: 9, y: .25, f: .95 }, d_brazier: { r: 8, y: 1.12, f: .7 }, d_torch_wall: { r: 7.5, y: .55, f: .5, o: .34 }, d_candles: { r: 3.6, y: .8, f: 0 }, lantern_post: { r: 7, y: 2.6, f: 0 }, lamp_grave: { r: 5, y: 1.6, f: 0 }, d_mushroom_a: { r: 4, y: 1, f: 0, color: 0x6fe0c0 }, d_ice_a: { r: 4, y: 1, f: 0, color: 0x7fd0ff } };
class Store {
  constructor(L) {
    this.L = L; this.list = []; this.cells = new Map(); this.batch = new Batch(L); this.anim = new Set(); this.night = false; this.lit = new Set();
    for (const o of L.deco ?? []) this.deco(o); let i = 0; for (const o of L.placed ?? []) this.make(o.id, o.x, o.z, o, i++); this.base = i; L.placed = null;
  }
  tint(x, z, i) { const b = BIOMES[this.L.biomeAt(x, z)] ?? BIOMES.forest, h = hash2(i, Math.round(x * 7), Math.round(z * 7)); col.set(b.leaf[(h * 2.999) | 0]); const v = .88 + hash2(i, 9, 3) * .24; return [col.r * v, col.g * v, col.b * v]; }
  make(id, x, z, o = {}, i = this.list.length) {
    const d = PROPS[id], L = this.L, p = { i, id, def: d, x, z, y: 0, yaw: o.yaw ?? rand(6.28), s: o.s ?? rand(d.s[0], d.s[1]), r: 0, hp: d.hp, alive: true, back: 0, level: L.id, m: d.m[(hash2(i, 3, Math.round(x * 3)) * d.m.length) | 0], ph: hash2(i, 1, 5), snow: L.biomeAt(x, z) === 'snow' && !d.light ? 1 : 0, g: 1 };
    p.y = d.water ? Math.max(-.06, L.height(x, z)) : L.height(x, z) - (d.r ? .06 : .02); if (d.tint) p.col = this.tint(x, z, i); p.r = d.r * p.s; if (o.dyn) p.dyn = true; if (o.grow) { p.born = o.born ?? G.time.abs; p.gd = o.grow; this.age(p); }
    this.list.push(p); const k = this.batch.ck(x, z); (this.cells.get(k) ?? this.cells.set(k, []).get(k)).push(p); this.show(p); return p;
  }
  age(p) { const f = Math.min(1, (G.time.abs - p.born) / p.gd * G.stats.get('growth')); p.g = .3 + .7 * f; p.hp = Math.min(p.hp, p.def.hp * p.g); if (f >= 1) p.gd = 0; if (p.b) this.batch.touch(p); }
  body(p, on) { if (on && !p.h && p.r > 0) { const bh = G.assets?.box?.(p.m)?.size?.[1]; const top = bh ? Math.min(3.4, bh * p.s) : (p.def.tool === 'pick' ? Math.min(3, p.r * 1.7) : 3.4); p.h = this.L.col.addCircle(p.x, p.z, p.r, { kind: 'prop', ref: p, top }); } else if (!on && p.h) { this.L.col.remove(p.h); p.h = null; } }
  /** Đồng bộ phần nhìn và va chạm theo trạng thái. */
  show(p) {
    const d = p.def, on = p.alive || p.fall, alt = !p.alive && !p.fall && d.empty, vis = (on || alt) && !(d.nightOnly && !this.night); p.hide = !vis; const m = alt ? d.empty : (p.m0 ?? p.m); if (alt && !p.m0) p.m0 = p.m; p.m = m; if (!p.ck) this.batch.add(p); else this.batch.dirty = true; this.body(p, p.alive);
  }
  deco(o) {
    const L = this.L; if (!G.assets.has(o.m)) { console.warn('Thiếu mô hình trang trí', o.m); return null; } const p = { i: -1, id: 'deco', def: DECO, m: o.m, x: o.x, z: o.z, y: o.abs ?? L.height(o.x, o.z) - .04 + (o.y ?? 0), yaw: o.yaw ?? 0, s: o.s ?? 1, alive: true, ph: hash2(Math.round(o.x * 9), Math.round(o.z * 9)), snow: o.sn ?? (L.biomeAt(o.x, o.z) === 'snow' ? 1 : 0), sy: o.sy, lc: o.light, level: L.id }; if (o.leaf) p.col = this.tint(o.x, o.z, 5); if (o.col) p.col = o.col;
    if (o.tilt) { p.q = new THREE.Quaternion().setFromAxisAngle(UP, p.yaw).multiply(Q.setFromAxisAngle(AX.set(0, 0, 1), o.tilt)); }
    if (o.c === 'box' && L.col) { const b = G.assets.box(o.m), k = o.k ?? [.46, .46], cx = (b.min[0] + b.max[0]) / 2 * p.s, cz = (b.min[2] + b.max[2]) / 2 * p.s, c = Math.cos(p.yaw), s = Math.sin(p.yaw); p.h = L.col.addBox(p.x + cx * c + cz * s, p.z - cx * s + cz * c, Math.max(.12, b.size[0] * k[0] * p.s), Math.max(.12, b.size[2] * k[1] * p.s), p.yaw, { kind: 'wall', top: b.size[1] * p.s }); } else if (o.c > 0 && L.col) p.h = L.col.addCircle(p.x, p.z, o.c * p.s, { kind: 'wall', top: G.assets.box(o.m).size[1] * p.s });
    this.batch.add(p); return p;
  }
  near(x, z, r, out, f) { const i0 = Math.floor((x - r) / C), i1 = Math.floor((x + r) / C), j0 = Math.floor((z - r) / C), j1 = Math.floor((z + r) / C); for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const c = this.cells.get((i + 512) * 1024 + j + 512); if (c) for (const p of c) { if (!p.alive || p.hide) continue; const q = r + p.r; if ((p.x - x) ** 2 + (p.z - z) ** 2 < q * q && (!f || f(p))) out.push(p); } } return out; }
  /** Bóng đổ chân cây, dọn cỏ dưới đá. */
  ground() { const T = this.L.terrain; if (!T) return; for (const p of this.list) if (p.alive && p.r > 0) this.foot(T, p); for (const c of this.batch.cells.values()) for (const p of c) if (p.def === DECO && p.h) T.paint(p.x, p.z, (p.h.r ?? 1) + .9, { ao: .5, grass: false }); }
  foot(T, p) { const t = p.def.tool === 'pick'; T.paint(p.x, p.z, t ? p.r + .9 : 1.5 + p.s, { ao: t ? .5 : .42, ...(t ? { grass: false } : {}) }); }
}
const props = G.register({
  id: 'props', sets: new Map(), S: null, tmp: [], hi: null,
  get list() { return this.S?.list ?? []; },
  init() { G.bus.on('level:drop', ({ level }) => { const s = this.sets.get(level.id); if (s?.L === level) { s.batch.dispose(); this.sets.delete(level.id); } }); G.bus.on('time:dawn', () => this.regrow()); G.bus.on('time:night', () => this.nightly(true)); },
  ensure(L) { let s = this.sets.get(L.id); if (!s || s.L !== L) { this.sets.set(L.id, s = new Store(L)); s.night = G.time.isNight; for (const p of s.list) if (p.def.nightOnly) s.show(p); s.fresh = true; } return s; },
  levelIn(L) { const s = this.S = this.ensure(L); if (s.fresh) { s.fresh = false; s.ground(); } this.nightly(G.time.isNight); if (L.kind === 'island' || L.kind === 'arena') this.regrow(); },
  levelOut() { this.lights(null); },
  near(x, z, r, out = [], f) { out.length = 0; return this.S ? this.S.near(x, z, r, out, f) : out; },
  nearest(x, z, r, f) { let b = null, bd = 1e9; for (const p of this.near(x, z, r, this.tmp, f)) { const d = Math.hypot(p.x - x, p.z - z) - p.r; if (d < bd) { bd = d; b = p; } } return b; },
  shake(p, a = 1) { p.shake = Math.max(p.shake ?? 0, a); this.S.anim.add(p); },
  hit(p, { kind = 'any', tier = 0, power = 4, by } = {}) {
    const d = p.def; if (!p.alive || d.deco) return { ok: false }; const fx = (n) => { const a = by ? Math.atan2(by.x - p.x, by.z - p.z) : 0, R = p.r + .1; G.fx.emit(BURST[d.snd] ?? 'dust', p.x + Math.sin(a) * R, p.y + Math.min(1.1, .5 + p.r), p.z + Math.cos(a) * R, { n, dir: [Math.sin(a), .8, Math.cos(a)] }); };
    if (d.tool === 'hand') { this.gather(p, by); return { ok: true, broke: true }; }
    if (d.tier > tier && d.tool !== 'any') { fx(3); this.shake(p, .4); G.audio.play('block', { x: p.x, z: p.z, vol: .6 }); return { ok: false, why: 'tier' }; }
    const right = d.tool === 'any' || kind === d.tool; if (d.thorn && by && !right) G.combat.damage(by, { dmg: d.thorn, by: null, kind: 'env', noMods: true });
    p.hp -= power * (right ? 1 : .3); this.shake(p, right ? 1 : .5); fx(right ? 7 : 3); G.audio.play(SND[d.snd] ?? 'chop', { x: p.x, z: p.z, rate: rand(.92, 1.08), vol: right ? 1 : .6 }); if (d.tint) G.fx.emit('leaf', p.x, p.y + 2.2 * p.s, p.z, { n: 3, spread: 1 });
    if (p.hp <= 0) { this.break(p, by); return { ok: true, broke: true }; } return { ok: true, why: right ? null : 'tool' };
  },
  dead(p) { const d = p.def, extra = (G.player?.lvl ?? 0) > 5 && (p.id === 'stick_pile' || p.id === 'stone_pile') ? 2 : 0; p.alive = false; p.back = d.regrow ? G.time.day + Math.max(1, Math.round(d.regrow)) + extra : -1; if (p.dyn && p.back < 0) this.S.gone = (this.S.gone ?? 0) + 1; },
  drops(p, by, spots) { const lk = 1 + (by === G.player ? (G.stats.get('harvest') - 1) * .5 : 0); let i = 0; for (const [id, a, b, c] of p.def.drops) { if (Math.random() > (c ?? 1)) continue; let n = randInt(a, b) * (p.gd ? p.g * .6 : 1) * (by === G.player ? lk : 1); n = Math.floor(n + Math.random()); if (n <= 0) continue; if (spots) for (let q = n; q > 0; q -= 2) { const s = spots[i++ % spots.length]; G.drops.spawn(id, Math.min(2, q), s[0], s[1]); } else G.drops.spawn(id, n, p.x + rand(-.3, .3), p.z + rand(-.3, .3)); } if (p.def.loot) G.drops.loot(p.def.loot, p.x, p.z, { luck: G.stats.get('luck') }); },
  break(p, by) {
    const d = p.def, S = this.S; this.dead(p); G.bus.emit('prop:broke', { p, by }); G.bus.emit('harvest', { p, by, tool: d.tool }); if (by === G.player) G.xp?.(d.tier * 2 + (d.hp > 100 ? 4 : 2), p.x, p.y + 1, p.z); G.fx.hitstop(.03);
    if (d.fall) { let a = by ? Math.atan2(p.x - by.x, p.z - by.z) + rand(-.35, .35) : rand(6.28); p.fall = { t: 0, x: Math.sin(a), z: Math.cos(a), by, h: G.assets.box(p.m).size[1] * p.s * p.g }; S.anim.add(p); S.body(p, false); G.audio.play('tree_fall', { x: p.x, z: p.z }); return; }
    G.audio.play(END[d.snd] ?? 'chop', { x: p.x, z: p.z }); G.fx.emit(BURST[d.snd] ?? 'dust', p.x, p.y + .6, p.z, { n: 16, spread: p.r + .3 }); G.fx.emit('dust', p.x, p.y + .3, p.z, { n: 6, spread: p.r + .3 }); if (d.r > .7) G.cam.shake(.18, .2); this.drops(p, by); this.after(p, by); S.show(p);
  },
  after(p, by) { const d = p.def; if (d.after && !p.gd && this.S.L.kind !== 'dungeon') { const q = this.S.make(d.after, p.x, p.z, { yaw: p.yaw, s: Math.min(1.2, d.r * 2) }); q.of = p; p.stump = q; } if (p.of) { p.of.back = -1; p.of.stump = null; } if (d.haunt && Math.random() < d.haunt && by === G.player) { G.fx.emit('soul', p.x, p.y + .5, p.z, { n: 14 }); G.ents.spawn('sk_minion', p.x, p.z, { team: 'monster' }); } },
  /** Nhặt bằng tay (một lần bấm). */
  gather(p, by) {
    if (!p?.alive || p.def.deco) return false; const d = p.def; this.dead(p); G.audio.play(d.snd === 'crystal' ? 'crystal_break' : 'gather', { x: p.x, z: p.z, rate: rand(.92, 1.1) }); G.fx.emit(BURST[d.snd] ?? 'leaf', p.x, p.y + .35, p.z, { n: 8 }); this.drops(p, by);
    G.bus.emit('harvest', { p, by, tool: 'hand' }); if (by === G.player) G.xp?.(1, p.x, p.y + .6, p.z); if (d.guard && by === G.player) for (let i = 0; i < d.guard[1]; i++) { const e = G.ents.spawn(d.guard[0], p.x + rand(-1, 1), p.z + rand(-1, 1), {}); if (e?.ai) { e.ai.target = by; e.ai.aggro = true; e.ai.seen = G.now; } } this.S.show(p); return true;
  },
  /** Đào gốc cây lên: mất hẳn gốc (cây không mọc lại), ra chút gỗ, có khi được cây non, đất trống để xây. */
  dig(p, by) {
    if (!p?.alive || p.id !== 'stump') return false; const t = p.of; this.dead(p); p.back = -1; if (t) { t.back = -1; t.stump = null; } this.S.show(p); G.audio.play('chop', { x: p.x, z: p.z, rate: .8 }); G.audio.play('gather', { x: p.x, z: p.z });
    G.fx.emit('dig', p.x, p.y + .2, p.z, { n: 16 }); G.fx.emit('wood', p.x, p.y + .4, p.z, { n: 10 }); G.world.terrain?.paint(p.x, p.z, 1.2, { dirt: .5, grass: false });
    const D = [['log', 1], ['stick', randInt(1, 2)]]; if (Math.random() < .3) D.push(['resin', 1]); if (t && Math.random() < .4) D.push(['sapling', 1]); for (const [id, n] of D) G.drops.spawn(id, n, p.x + rand(-.4, .4), p.z + rand(-.4, .4));
    if (by === G.player) G.xp?.(2, p.x, p.y + 1, p.z); G.bus.emit('prop:dig', { p, by }); return true;
  },
  /** Hái quả trên cây mà không đốn. */
  canPick(p) { return p.alive && p.def.pick && !p.gd && (p.fruit ?? 0) <= G.time.day; },
  pick(p, by) { if (!this.canPick(p)) return false; p.fruit = G.time.day + 2; this.shake(p, .8); G.audio.play('gather', { x: p.x, z: p.z }); G.fx.emit('leaf', p.x, p.y + 2.4, p.z, { n: 10, spread: 1.2 }); for (const [id, a, b] of p.def.pick) G.drops.spawn(id, randInt(a, b), p.x + (by.x - p.x) * .7, p.z + (by.z - p.z) * .7); return true; },
  add(id, x, z, o = {}) { if (!this.S || !PROPS[id]) return null; const p = this.S.make(id, x, z, { ...o, dyn: true }); if (this.S.L.terrain && p.r) this.S.foot(this.S.L.terrain, p); return p; },
  remove(p) { p.alive = false; p.back = -1; if (p.dyn) p.gone = true; if (p.stump) { this.remove(p.stump); p.stump = null; } this.S.show(p); },
  /** Dọn cỏ hoa, gốc cây quanh chỗ dựng nhà; truyền hx/hz (nửa cạnh, theo yaw) để dọn đúng hình chữ nhật thay vì vòng tròn r (hụt góc). */
  clearArea(x, z, r, hx, hz, yaw = 0) {
    const list = this.near(x, z, r, []).filter((p) => p.def.tool === 'hand' || p.id === 'stump');
    if (hx == null) { for (const p of list) { if (p.of) { p.of.back = -1; p.of.stump = null; } this.remove(p); } return; }
    const c = Math.cos(yaw), s = Math.sin(yaw);
    for (const p of list) { const dx = p.x - x, dz = p.z - z, a = dx * c - dz * s, b = dx * s + dz * c; if (Math.abs(a) > hx + .5 || Math.abs(b) > hz + .5) continue; if (p.of) { p.of.back = -1; p.of.stump = null; } this.remove(p); }
  },
  highlight(p) { this.hi = p; },
  regrow() { const S = this.S; if (!S) return; const day = G.time.day, hi = (G.player?.lvl ?? 0) > 5; for (const p of S.list) { if (p.gd) S.age(p); if (p.alive || p.gone || p.back <= 0 || p.back > day || p.fall) continue; if (hi && (p.id === 'stick_pile' || p.id === 'stone_pile') && Math.random() < .35) { p.back = day + 1; continue; } if (p.r > 0 ? (G.build?.near?.(p.x, p.z, p.r + 1.2)?.length || S.L.col.query(p.x, p.z, p.r, []) > (p.stump ? 1 : 0)) : G.build?.covers?.(p.x, p.z)) { p.back = day + 1; continue; } if (p.stump) { p.stump.gone = true; p.stump.alive = false; S.show(p.stump); p.stump = null; } p.alive = true; p.hp = p.def.hp; p.q = null; p.dis = 0; p.g = .15; p.up = 1; S.anim.add(p); S.show(p); } },
  nightly(on) { const S = this.S; if (!S || S.night === on) return; S.night = on; for (const p of S.list) if (p.def.nightOnly) S.show(p); },
  update(dt) {
    const S = this.S; if (!S) return; if ((this.t = (this.t ?? 0) - dt) <= 0) { this.t = 6; this.nightly(G.time.isNight); for (const p of S.list) if (p.gd) S.age(p); }
    for (const p of S.anim) {
      let on = false; if (p.shake > 0) { p.shake = Math.max(0, p.shake - dt * 4.2); on = p.shake > 0; } if (p.up) { p.g = Math.min(1, p.g + dt * .8); on ||= p.g < 1; if (p.g >= 1) p.up = 0; }
      if (p.fall) {
        const f = p.fall; f.t += dt; const k = Math.min(1, f.t / 1.05), a = k * k * k * 1.5 + (f.t > 1.05 ? Math.sin(Math.min(1, (f.t - 1.05) * 5) * 3.14) * -.05 : 0); Q2.setFromAxisAngle(AX.set(f.z, 0, -f.x), a); p.q = (p.q ?? new THREE.Quaternion()).copy(Q2).multiply(Q.setFromAxisAngle(UP, p.yaw)); on = true;
        if (k >= 1 && !f.hit) { f.hit = true; const h = f.h, sp = []; for (let i = 1; i <= 4; i++) { const x = p.x + f.x * h * i * .22, z = p.z + f.z * h * i * .22; sp.push([x, z]); G.fx.emit('dust', x, p.y + .3, z, { n: 4, spread: .5 }); } G.fx.emit('leaf', p.x + f.x * h * .7, p.y + .8, p.z + f.z * h * .7, { n: 22, spread: 1.5 }); G.audio.play('hit_heavy', { x: p.x, z: p.z, rate: .7 }); G.cam.shake(.3, .3); this.drops(p, f.by, sp); this.after(p, f.by); for (const e of G.ents.near(p.x + f.x * h * .55, p.z + f.z * h * .55, h * .42, [], (e) => e.alive && e !== G.player && e.team !== 'pet')) G.combat.damage(e, { dmg: 25, by: f.by, kind: 'env', noMods: true, x: p.x, z: p.z, kb: 3 }); }
        if (f.t > 1.35) p.dis = Math.min(1, (f.t - 1.35) / .6); if (f.t > 2) { p.fall = null; p.q = null; p.dis = 0; S.show(p); on = false; }
      }
      S.batch.touch(p); if (!on) S.anim.delete(p);
    }
  },
  lights(S) { for (const s of this.sets.values()) if (s !== S) { for (const p of s.lit) p.li?.remove(), p.li = null, p.fxl?.stop(), p.fxl = null; s.lit.clear(); } },
  frame() {
    const S = this.S, h = this.hi, u = G.mat.u.uHi.value; if (!S || !G.world) return; if (h) u.set(h.x, h.y ?? 0, h.z, 1); else u.w = 0; S.batch.update(); if (!S.batch.changed) return; const keep = new Set();
    const src = (p) => p.def.light ?? (p.def === DECO && !p.off ? FIRE[p.m] : null); for (const k of S.batch.shown) for (const p of S.batch.cells.get(k) ?? []) if (!p.hide && src(p)) keep.add(p);
    for (const p of S.lit) if (!keep.has(p)) { p.li?.remove(); p.li = null; p.fxl?.stop(); p.fxl = null; S.lit.delete(p); }
    for (const p of keep) if (!p.li) { const l = src(p), fire = p.def === DECO, o = (l.o ?? 0), x = p.x + Math.sin(p.yaw) * o, z = p.z + Math.cos(p.yaw) * o, y = p.y + l.y * p.s; p.li = G.lights.add({ x, y: y + (fire ? .35 : 0), z, r: l.r * p.s, color: p.lc ?? l.color ?? 0xff9a4a, int: fire ? 1.05 : .6, flicker: l.f ? .2 : .05, kind: l.f > .8 ? 'fire' : l.f ? 'torch' : 'glow' }); if (l.f) p.fxl = G.fx.loop(l.f > .8 ? 'fire' : 'torch', x, y, z, { scale: l.f, color: p.lc && p.lc !== 0xffa04a ? p.lc : undefined }); S.lit.add(p); }
  },
  save() { const o = {}; for (const [id, S] of this.sets) { if (id !== 'island' && id !== 'arena') continue; const d = [], a = []; for (const p of S.list) { if (p.of) continue; if (p.dyn) { if (!p.gone && !(p.back < 0 && !p.alive)) a.push([p.id, +p.x.toFixed(2), +p.z.toFixed(2), +p.yaw.toFixed(2), +p.s.toFixed(2), p.gd ?? 0, p.born ?? 0, p.alive ? 0 : p.back]); } else if (!p.alive) d.push([p.i, p.back, p.stump ? 1 : 0]); else if (p.fruit > G.time.day) d.push([p.i, 0, p.fruit]); } o[id] = { d, a }; } return o; },
  load(data) { const v = data.props?.[G.world.id]; if (!v) return; const S = this.S = this.ensure(G.world); for (const [i, b, s] of v.d) { const p = S.list[i]; if (!p) continue; if (!b) { p.fruit = s; continue; } p.alive = false; p.back = b; if (s && p.def.after) { const q = S.make(p.def.after, p.x, p.z, { yaw: p.yaw, s: Math.min(1.2, p.def.r * 2) }); q.of = p; p.stump = q; } S.show(p); } for (const [id, x, z, yaw, s, gd, born, back] of v.a) { if (!PROPS[id]) continue; const p = S.make(id, x, z, { yaw, s, dyn: true, grow: gd || 0, born }); if (back) { p.alive = false; p.back = back; S.show(p); } } },
  end() { this.lights(null); for (const s of this.sets.values()) s.batch.dispose(); this.sets.clear(); this.S = null; this.hi = null; },
});
void smooth; export default props;
