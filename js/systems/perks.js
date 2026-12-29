// THIÊN PHÚ: mỗi cấp được một điểm, chọn một trong ba thẻ. Chỉ số cộng qua G.stats, cờ đặc biệt đọc bằng has(id).
import { G } from '../core/g.js';
import { weighted } from '../core/util.js';
import { PERKS, PERK_WEIGHT } from '../data/perks.js';
const D = Object.fromEntries(PERKS.map((p) => [p.id, p]));
const perks = G.register({
  id: 'perks', points: 0, got: {}, cards: null,
  init() { G.bus.on('entity:death', ({ e, by }) => { const p = G.player; if (by !== p || !p || e.team === 'wild') return; if (this.has('nova') && Math.random() < .25) G.combat.explode(e.x, e.z, 3.4, { by: p, dmg: 22 + p.lvl * 2, el: 'fire', kb: 6 }); if (this.has('w_blood')) { this.bl = Math.min(8, (this.bl ?? 0) + 1); this.blT = 8; G.stats.set('w_blood', { allDmg: this.bl * .05 }); } }); G.bus.on('prop:broke', ({ p, by }) => { if (by === G.player && this.has('midas') && Math.random() < .08) G.drops.spawn('coin', 1 + (Math.random() * 4 | 0), p.x, p.z); }); },
  newGame() { this.points = 0; this.got = {}; this.cards = null; this.bl = 0; }, load(d) { if (d.perks) { this.points = d.perks.p; this.got = d.perks.g ?? {}; this.apply(); } }, save() { return { p: this.points, g: this.got }; }, start() { this.apply(); },
  has(id) { return !!this.got[id]; }, n(id) { return this.got[id] ?? 0; },
  apply() { for (const p of PERKS) { const n = this.n(p.id); G.stats.set('perk:' + p.id, n && p.mods ? Object.fromEntries(Object.entries(p.mods).map(([k, v]) => [k, v * n])) : null); } },
  /** Ba thẻ khác nhau, giữ nguyên cho tới khi chọn. */
  offer() { if (this.cards) return this.cards; const L = PERKS.filter((p) => (!p.cls || p.cls === G.opts.cls) && this.n(p.id) < p.max && !(G.rules.mode === 'siege' && ['stomach', 'farmer', 'warmth', 'cook'].includes(p.id)) && !(G.rules.endless && ['stomach', 'farmer', 'builder', 'trapper', 'warmth', 'cook'].includes(p.id))), out = []; while (out.length < 3 && L.length) { const p = weighted(L, (q) => PERK_WEIGHT[q.r] * (q.cls ? 2.2 : 1) * (1 + (q.r > 0 ? G.stats.get('luck') : 0))); out.push(p); L.splice(L.indexOf(p), 1); } return this.cards = out; },
  take(id) { if (this.points <= 0 || !D[id]) return false; this.points--; this.got[id] = this.n(id) + 1; this.cards = null; this.apply(); G.audio.play('perk'); const p = G.player; G.fx.emit('light', p.x, p.y + 1.2, p.z); G.bus.emit('perk', { id }); return true; },
  update(dt) { if (this.bl && (this.blT -= dt) <= 0) { this.bl = 0; G.stats.set('w_blood', null); } const p = G.player; if ((this.t = (this.t ?? 0) - dt) > 0) return; this.t = .5; if (this.has('g_oath')) { const l = G.lights.nearest(p.x, p.z, 9, 'fire') ?? G.lights.nearest(p.x, p.z, 12, 'hearth'); G.stats.set('g_oath', l ? { armor: 15, hpRegen: 1.2 } : null); } if (this.has('sunheart')) for (const e of G.ents.near(p.x, p.z, 7, [], (e) => e.kind === 'shadow')) G.combat.status(e, 'burn', 1.5, 2, p); },
  end() { for (const p of PERKS) G.stats.set('perk:' + p.id, null); for (const k of ['w_blood', 'g_oath']) G.stats.set(k, null); },
});
export default perks;
