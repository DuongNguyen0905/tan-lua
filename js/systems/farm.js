// TRỒNG TRỌT: cuốc luống, gieo hạt, tưới, lớn theo thời gian thật trong game, thu hoạch, trồng cây non.
import { G } from '../core/g.js';
import { rand, randInt } from '../core/util.js';
import { CROPS } from '../data/crops.js';
import { ITEMS } from '../data/items.js';
// Đất giữ ẩm độc lập với thời gian chín (tưới/mưa không còn mặc định phủ cả ngày); đất khô vẫn lớn nhưng chậm hơn hẳn.
const WET_DECAY = 420, DRY_RATE = .32, PEST_DAY_WET = .08, PEST_DAY_DRY = .18, PEST_SCARECROW = .5, PEST_GRACE_HOURS = 8;
const F = G.register({
  id: 'farm', n: 0, trees: 0,
  newGame() { this.n = this.trees = 0; this.at = 0; }, save() { return { n: this.n, trees: this.trees }; }, load(d) { this.n = d.farm?.n ?? 0; this.trees = d.farm?.trees ?? 0; },
  init() { G.bus.on('item:use', ({ id, ref }) => { const d = ITEMS[id]; if (d.crop) { const p = G.player, b = G.build.near(p.x + Math.sin(p.yaw), p.z + Math.cos(p.yaw), 2.6, (b) => b.def.kind === 'farm' && !b.data.crop)[0]; if (b) this.plant(b, ref); else G.ui.toast('Cần một luống đất trống. Dùng cuốc trên nền đất', { icon: 'leaf' }); } else if (d.plant) this.sapling(ref); }); G.bus.on('time:dawn', () => { for (const w of G.build.list) if (w.def.kind === 'well') for (const b of G.build.near(w.x, w.z, w.def.aura.r, (b) => b.def.kind === 'farm')) this.wet(b, 1); }); },
  till(p) {
    if (this.tilling) return true;
    const x = Math.floor((p.x + Math.sin(p.yaw) * 1.7) / 2) * 2 + 1, z = Math.floor((p.z + Math.cos(p.yaw) * 1.7) / 2) * 2 + 1, c = G.build.check('plot', x, z, 0);
    if (!c.ok) { G.ui.toast(c.why, { icon: 'leaf' }); G.audio.play('ui_error'); return true; }
    const s = G.world.surface(x, z); if (s === 'sand' || s === 'stone' || s === 'snow') { G.ui.toast('Đất ở đây không trồng được', { icon: 'leaf' }); return true; }
    if (p.stam < 6) { G.fx.text(p.x, p.y + 2.4, p.z, 'Hết sức', { color: '#ffd27a', size: .75 }); return true; }
    p.busy = 'till'; p.yaw = Math.atan2(x - p.x, z - p.z);
    this.tilling = { x, z, y: G.world.height(x, z), t: 0, dur: 5, swing: 0, hitAt: p.hitT ?? -9, slot: G.inv.active, px: p.x, pz: p.z, level: G.world.id };
    return true;
  },
  cancelTill(why) {
    if (!this.tilling) return;
    this.tilling = null;
    if (G.player?.busy === 'till') { G.player.busy = null; G.player.view.play('Idle', { loop: true }); }
    if (why) { G.audio.play('ui_error'); G.ui.toast(why, { icon: 'leaf', color: '#ff8a6a' }); }
  },
  tickTill(dt) {
    const st = this.tilling, p = G.player; if (!st) return;
    const sl = G.inv.slots[st.slot];
    if (!p?.alive || p.busy !== 'till' || G.world?.id !== st.level || G.build.mode || G.inv.active !== st.slot || ITEMS[sl?.id]?.tool?.kind !== 'hoe' || G.inv.isBroken(sl)) return this.cancelTill();
    if ((p.hitT ?? -9) > st.hitAt) return this.cancelTill('Bị tấn công, đã ngắt cuốc đất!');
    if (Math.hypot(p.x - st.px, p.z - st.pz) > .8 || G.input.pressed('dodge') || G.input.pressed('jump')) return this.cancelTill();
    p.yaw = Math.atan2(st.x - p.x, st.z - p.z);
    st.t += dt;
    if ((st.swing -= dt) <= 0) {
      st.swing = .75;
      p.clip('1H_Melee_Attack_Chop', { loop: false, dur: .65 });
      G.fx.emit('dig', st.x, st.y + .2, st.z, { n: 5 });
      G.audio.play('gather', { vol: .45 });
    }
    if (st.t >= st.dur) {
      const { x, z, y, slot } = st;
      this.tilling = null;
      if (p.busy === 'till') p.busy = null;
      if (G.build.check('plot', x, z, 0).ok) {
        G.build.add('plot', x, z, 0);
        p.stam = Math.max(0, p.stam - 6);
        G.fx.emit('dig', x, y + .2, z, { n: 16 });
        G.audio.play('gather');
        G.inv.wear(slot, 1);
      }
    }
  },
  plant(b, ref) { const s = G.inv.at(ref), k = s && ITEMS[s.id].crop; if (!k || b.data.crop) return false; G.inv.takeAt(ref, 1); b.data.crop = k; b.data.g = 0; this.show(b); G.audio.play('gather'); G.fx.emit('dig', b.x, b.y + .2, b.z, { n: 6 }); G.bus.emit('plant', { id: k }); G.ui.hint('farm_water', 'Tưới nước hoặc hứng mưa để cây lớn nhanh hơn. Để đất khô lâu dễ sinh sâu.'); return true; },
  sapling(ref) { const p = G.player, x = p.x + Math.sin(p.yaw) * 1.6, z = p.z + Math.cos(p.yaw) * 1.6, W = G.world; if (W.kind !== 'island' || !G.col.free(x, z, .7) || W.waterDepth(x, z) > .02) { G.ui.toast('Chỗ này không trồng cây được', { icon: 'leaf' }); return; } const b = W.biomeAt(x, z), id = { meadow: 'tree_apple', forest: 'tree_round', autumn: 'tree_box', snow: 'tree_pine', swamp: 'tree_round', dunes: 'tree_palm', sea: 'tree_palm' }[b] ?? 'tree_round'; if (!G.inv.takeAt(ref, 1)) return; G.props.add(id, x, z, { grow: 1.6, yaw: rand(0, 6) }) ?? G.props.add('tree_round', x, z, { grow: 1.6 }); this.trees++; G.fx.emit('dig', x, W.height(x, z) + .2, z, { n: 10 }); G.audio.play('gather'); G.bus.emit('plant', { id: 'tree' }); if (this.trees >= 20) G.achieve?.('noburn'); },
  wet(b, k) { b.data.wet = Math.max(b.data.wet ?? 0, k); this.show(b); }, stage(b) { const c = CROPS[b.data.crop]; return c ? Math.min(c.stages, 1 + Math.floor((b.data.g ?? 0) * (c.stages - 1) + 1e-6)) : 0; }, ripe(b) { return !!b.data.crop && b.data.g >= 1; },
  show(b) { const w = b.data.wet > .02 ? 'plot_wet' : 'plot_dirt'; if (b.it && b.it.m !== w) { G.build.swap(b, w); } const s = this.stage(b); if (s !== b.cs) { b.cs = s; if (b.ci) G.build.batch.remove(b.ci); b.ci = s ? G.build.batch.add({ m: `crop_${CROPS[b.data.crop].m}_${s}`, x: b.x, y: b.y + .1, z: b.z, yaw: b.rot, s: .86, ph: b.x }) : null; } },
  hide(b) { if (b.ci) G.build.batch.remove(b.ci); b.ci = null; b.cs = 0; this.clearPestFx(b); },
  harvest(b) { const c = CROPS[b.data.crop]; if (!c || !this.ripe(b)) return; const gold = Math.random() < .06 + G.stats.get('luck') * .1, y = Math.round(randInt(c.give[1], c.give[2]) * (gold ? 3 : 1) * (1 + (G.stats.get('growth') - 1) * .3)); G.drops.spawn(c.give[0], y, b.x, b.z); const sd = randInt(c.seed[1], c.seed[2]); if (sd) G.drops.spawn(c.seed[0], sd, b.x, b.z); if (gold) { G.fx.text(b.x, b.y + 1.6, b.z, 'Bội thu!', { color: '#ffd24a', crit: true }); G.fx.emit('crit', b.x, b.y + 1, b.z); } this.n += 1; G.xp(4, b.x, b.y + 1, b.z); G.audio.play('gather'); G.fx.emit('leaf', b.x, b.y + .8, b.z, { n: 12 }); const k = b.data.crop; if (c.again) { b.data.g = (c.again - 1) / (c.stages - 1); } else { b.data.crop = null; b.data.g = 0; } this.show(b); G.bus.emit('crop:harvest', { id: k, n: y }); const i = G.inv.slots.findIndex((s) => s && ITEMS[s.id].crop === k); if (!b.data.crop && i >= 0) this.plant(b, i); },
  water(b) { const s = G.inv.slots.find((s) => s?.id === 'waterskin' && s.charge > 0); if (!s) return false; s.charge--; for (const q of G.build.near(b.x, b.z, 1.6, (q) => q.def.kind === 'farm')) this.wet(q, 1); G.audio.play('splash', { vol: .5 }); G.fx.emit('splash', b.x, b.y + .5, b.z, { n: 14 }); G.inv.changed(); return true; },
  /** Trôi qua el giây: cây lớn, đất khô, có thể sinh sâu. */
  tick(el) { const GD = G.time.dayLen, rain = G.weather.def.wet > .6 && G.weather.cur !== 'snow' && G.weather.cur !== 'blizzard'; for (const b of G.build.list) { if (b.def.kind !== 'farm') continue; const d = b.data; if (rain && !G.build.roofAt?.(b.x, b.z)) d.wet = 1; if (d.crop && !d.pest) { const c = CROPS[d.crop], w = Math.min(el, (d.wet ?? 0) * WET_DECAY), sc = G.build.near(b.x, b.z, 9, (q) => q.def.aura?.growth).length ? 1.2 : 1; d.g = Math.min(1, d.g + (w * (c.wetBonus ?? 1) + (el - w) * DRY_RATE) / GD / c.days * G.rules.growth * G.stats.get('growth') * sc); } d.wet = Math.max(0, (d.wet ?? 0) - el / WET_DECAY); this.pestTick(b, el); this.show(b); } },
  /** Sâu: đất khô lâu dễ sinh hơn, bù nhìn giảm một nửa; để lâu không bắt thì cây lùi một bước (không chết). */
  pestTick(b, el) { const d = b.data; if (!d.crop || d.g >= 1) return; if (!d.pest) { const pDay = ((d.wet ?? 0) > .3 ? PEST_DAY_WET : PEST_DAY_DRY) * (G.build.near(b.x, b.z, 9, (q) => q.def.aura?.growth).length ? PEST_SCARECROW : 1); if (Math.random() > Math.pow(1 - pDay, el / G.time.dayLen)) { d.pest = true; d.pestSince = G.now; this.pestFx(b); } } else if (!d.dmg && G.now - d.pestSince > PEST_GRACE_HOURS / 24 * G.time.dayLen) { d.dmg = true; d.g = Math.max(0, d.g - .15); } },
  pestFx(b) { b.pestIt = G.build.batch.add({ m: 'i_gel', x: b.x + rand(-.3, .3), y: b.y + .35, z: b.z + rand(-.3, .3), yaw: rand(0, 6), s: .35 }); b.pestFxH = G.fx.loop?.('poison', b.x, b.y + .4, b.z, { scale: .35, r: .3 }); },
  clearPestFx(b) { if (b.pestIt) { G.build.batch.remove(b.pestIt); b.pestIt = null; } b.pestFxH?.stop(); b.pestFxH = null; },
  unpest(b) { if (!b.data.pest) return false; b.data.pest = false; b.data.pestSince = 0; b.data.dmg = false; this.clearPestFx(b); G.drops.spawn('sau', randInt(1, 2), b.x, b.z); G.audio.play('gather'); G.fx.emit('leaf', b.x, b.y + .6, b.z, { n: 8 }); return true; },
  update(dt) { this.tickTill(dt); this.t = (this.t ?? 0) + dt; if (this.t > 2 && G.build.batch && G.world.id === G.build.levelId) { this.tick(this.t); this.t = 0; } },
  levelOut() { this.cancelTill(); },
  end() { this.cancelTill(); },
});
export default F;
