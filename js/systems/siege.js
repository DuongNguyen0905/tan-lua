// ĐÊM VÂY HÃM: ban ngày gom đồ, dựng luỹ; ban đêm quái ra từ các cổng đá, nhắm vào Lò Sưởi. Tắt lò là hết.
import { G } from '../core/g.js';
import { WAVE_BOSS } from '../data/modes.js';
import { horde } from './raids.js';
const DAY = 95, NIGHT = 180, MAX_NIGHT = 10, FX_EL = ['fire', 'ice', 'poison', 'zap', 'dark'], FX_COL = { fire: 0xff7a3a, ice: 0x7ad8ff, poison: 0x98e64a, zap: 0xffe66a, dark: 0xb46aff };
const LEAD = ['wolf', 'sk_warrior', 'greendemon', 'demon', 'yeti'], GEN = ['sk_warrior', 'cyclops', 'shade_lord', 'demon', 'yeti'];
function tuneMob(e, mul, role, el) {
  if (!e) return null;
  const hpK = .35 * mul * (role === 'leader' ? 1.6 : role === 'general' ? 2.8 : role === 'super' ? 2.2 : 1);
  const dmgK = .28 * mul * (role === 'leader' ? 1.25 : role === 'general' ? 1.5 : role === 'super' ? 1.45 : 1);
  e.maxHp = e.hp = Math.max(10, Math.round(e.maxHp * hpK));
  e.dmg = Math.max(2, Math.round(e.dmg * dmgK));
  e.siegeEl = el ?? FX_EL[Math.random() * FX_EL.length | 0];
  e.ai.aggro = true; e.ai.up = true;
  if (role === 'leader') { e.name = 'Thủ Lĩnh · ' + e.name; e.view?.root?.scale?.multiplyScalar?.(1.15); e.view?.glow?.(0xffd24a, .45); }
  else if (role === 'general') { e.name = 'Tướng Quân · ' + e.name; e.view?.root?.scale?.multiplyScalar?.(1.28); e.view?.glow?.(0xff8a3a, .65); }
  else if (role === 'super') { e.name = 'Siêu Boss · ' + e.name; e.view?.root?.scale?.multiplyScalar?.(1.22); e.view?.glow?.(0xff2a4a, .85); }
  else if (FX_COL[e.siegeEl] && !e.boss) e.view?.tint?.(FX_COL[e.siegeEl], .28);
  return e;
}
const S = G.register({
  id: 'siege', on: false, night: 1, maxNight: MAX_NIGHT, phase: 'day', t: DAY, nt: NIGHT, wave: 0, waves: 3, tw: 0, left: 0, score: 0, mobs: [],
  newGame() { this.on = !!G.rules.waves; this.night = 1; this.phase = 'day'; this.t = DAY + 25; this.nt = NIGHT; this.wave = 0; this.waves = 3; this.tw = 0; this.mobs = []; this.score = 0; this.over = false; },
  save() { return this.on ? { n: this.night, s: this.score, tw: this.tw } : undefined; },
  load(d) { if (d.siege) { this.night = d.siege.n; this.score = d.siege.s; this.tw = d.siege.tw ?? 0; this.t = DAY; this.nt = NIGHT; } },
  start() { if (!this.on) return; if (!G.build.hearth) { G.build.add('hearth', 0, 0, 0, {}, { quiet: true }); G.build.hearth.maxHp *= 1.5; G.build.hearth.hp = G.build.hearth.maxHp; for (const [id, x, z] of [['workbench', 5, -3], ['chest', -5, -3]]) G.build.add(id, x, z, 0, {}, { quiet: true }); for (const [id, n] of [['log', 30], ['stone', 30], ['stick', 20], ['iron', 8], ['rope', 6], ['arrow', 30], ['cooked_meat', 6], ['bandage', 4], ['coin', 15], ['pick_stone', 1]]) if (!G.inv.has(id, n)) G.inv.add(id, n, { quiet: true }); } },
  init() { G.bus.on('game:start', () => { if (this.on) { G.ui.banner('Đêm Vây Hãm', '10 đêm thủ thành (3 phút/đêm) · Dựng luỹ quanh Lò Sưởi', { dur: 4 }); G.ui.hint('siege', 'Mỗi đêm quái mạnh gấp đôi, đủ 5 cấp quái và Siêu Boss mỗi 3 đợt. Bấm B để xây rào, bẫy và tháp.'); } }); G.bus.on('hearth:lost', () => { if (this.on && !this.over) { this.over = true; setTimeout(() => G.gameOver({ why: 'Lò Sưởi Tổ đã tắt', night: this.night, score: this.score, mode: 'siege' }), 1800); } }); G.bus.on('entity:death', ({ e, by }) => { if (this.on && e.team === 'monster' && by) this.score += Math.round(e.def.xp * (1 + e.lvl * .1)); }); },
  gates(n) { const L = G.world.landmarks.filter((l) => l.id.startsWith('wavegate')), k = Math.min(L.length, 1 + Math.floor(n / 2)), o = n % L.length; return L.map((_, i) => L[(i + o) % L.length]).slice(0, k).map((l) => ({ x: l.x, z: l.z })); },
  skip() { if (this.on && this.phase === 'day') this.t = Math.min(this.t, 3); },
  spawnWave() {
    this.wave++; this.tw++; this.t = 55;
    const n = this.night, mul = Math.pow(2, n - 1), G0 = this.gates(n), pt = (i) => G0[i % G0.length];
    const reg = horde((5.5 + n * 2.5) * (.85 + this.wave * .15) * (.75 + G.rules.spawn * .25), Math.max(4, n * 2 + this.wave), G0, { lvl: 0, elite: 0, cap: 14 });
    for (const e of reg) tuneMob(e, mul, 'normal');
    const elites = horde(3 + this.wave * 1.4, Math.max(5, n * 2 + 2), G0, { lvl: 0, elite: 1, cap: 2 });
    for (const e of elites) tuneMob(e, mul, 'elite');
    const gl = pt(this.wave), ld = tuneMob(G.ents.spawn(LEAD[(n + this.wave) % LEAD.length], gl.x * .86, gl.z * .86, { team: 'monster', raid: true, keep: true }), mul, 'leader');
    const gg = pt(this.wave + 1), gn = tuneMob(G.ents.spawn(GEN[(n + this.wave) % GEN.length], gg.x * .84, gg.z * .84, { team: 'monster', raid: true, keep: true }), mul, 'general');
    const isSuper = this.tw % 3 === 0, gb = pt(0);
    let boss = null;
    if (!G.bosses.cur || !G.bosses.cur.alive) {
      boss = G.bosses.spawn(WAVE_BOSS[(n + this.wave - 2) % WAVE_BOSS.length], gb.x * .74, gb.z * .74, { lvl: 0, engaged: true, quick: true });
      if (boss) tuneMob(boss, mul, isSuper ? 'super' : 'boss');
    } else {
      boss = tuneMob(G.ents.spawn('shade_lord', gb.x * .78, gb.z * .78, { team: 'monster', raid: true, keep: true, elite: isSuper }), mul, isSuper ? 'super' : 'general');
    }
    this.mobs.push(...reg, ...elites, ...[ld, gn, boss].filter(Boolean));
    G.bus.emit('wave:start', { n: this.wave, total: this.tw, super: isSuper });
    G.ui.banner(isSuper ? `SIÊU BOSS ĐỢT ${this.tw}!` : `Đêm ${n}/10 · Đợt ${this.wave}/${this.waves}`, isSuper ? 'Quái thường · Thủ lĩnh · Tinh anh · Tướng quân & Siêu Boss!' : 'Đủ 5 cấp quái đang tràn vào!', { color: isSuper ? '#ff3a5a' : '#ff8a5a', dur: 2.4 });
  },
  update(dt) {
    if (!this.on || this.over) return; const T = G.time; T.day = this.night;
    if (this.phase === 'day') { this.t -= dt; T.t = Math.min(.52, .06 + .47 * (1 - Math.max(0, this.t) / DAY)); if (this.t <= 0) { this.phase = 'night'; this.nt = NIGHT; T.t = .56; this.wave = 0; this.waves = 3; this.t = 3; G.audio.play('raid_horn'); G.ui.banner(`Đêm thứ ${this.night}/${MAX_NIGHT}`, `Trụ vững 3 phút · Quái mạnh ×${Math.pow(2, this.night - 1)}`, { color: '#ff6a5a', dur: 3 }); } return; }
    this.nt = Math.max(0, this.nt - dt); this.t -= dt; T.t = .56 + .36 * (1 - this.nt / NIGHT);
    this.mobs = this.mobs.filter((e) => e.alive && !e.gone); this.left = this.mobs.length;
    if (this.wave < this.waves && (this.t <= 0 || (this.wave && this.left < 2 && this.t > 3))) { if (this.t > 3) this.t = 3; if (this.t <= 0) this.spawnWave(); }
    if (this.nt <= 0 || (this.wave >= this.waves && !this.left)) this.dawn();
  },
  dawn() {
    const n = this.night, h = G.build.hearth;
    for (const e of this.mobs) if (e.alive) { e.opts.noDrop = true; G.combat.damage(e, { dmg: 999999, noMods: true, quiet: true }); }
    this.mobs = []; if (G.bosses.cur) G.bosses.reset();
    this.score += n * 80;
    if (n >= MAX_NIGHT) { this.over = true; G.save.best?.('siege', MAX_NIGHT); G.achieve?.('siege10'); G.win({ siege: true, night: MAX_NIGHT, score: this.score }); return; }
    this.phase = 'day'; this.t = DAY; this.nt = NIGHT; this.night++; G.time.t = .02; G.time.day = this.night;
    G.bus.emit('wave:clear', { n }); G.bus.emit('time:dawn', { day: this.night }); G.audio.play('win_jingle', { vol: .7 });
    G.ui.banner('Bình minh', `Đã trụ vững ${n}/${MAX_NIGHT} đêm`, { color: '#ffc860', dur: 3.4 }); if (n >= 10) G.achieve?.('siege10');
    if (h) { h.maxHp = Math.round(h.maxHp * 1.15); G.build.repair(h, h.maxHp * .45); const a = Math.random() * 6.28; G.chests.add({ id: '~sg' + n, x: h.x + Math.sin(a) * 4, z: h.z + Math.cos(a) * 4, yaw: a, kind: n % 3 === 0 ? 'gold' : 'iron', once: true, note: false, extra: [['log', 10 + n * 2], ['stone', 10 + n * 2], ['arrow', 20], ['iron', 4 + n], ['cooked_meat', 3], ['coin', 15 * n]] }); if (this.mer) G.ents.remove(this.mer); this.mer = null; if (n % 2 === 0) { this.mer = G.merchant.spawn(h.x - 5.5, h.z + 4.5, { id: 'siege' }); delete G.merchant.shops.siege; G.ui.toast('Thương nhân ghé qua trong hôm nay', { icon: 'coin' }); } }
    const p = G.player; p.hp = p.maxHp; G.save.write?.(G.opts.slot);
  },
  end() { this.on = false; this.mobs = []; },
});
export default S;
