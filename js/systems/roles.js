// NGHỀ NGHIỆP: nâng vai trò bằng Tinh Hoa, đổi vai trò bằng Sớ Biến Hoá, và quái được gọi ra (phe 'summon').
import { G } from '../core/g.js';
import { rand } from '../core/util.js';
import { CLASSES } from '../data/classes.js';
import { ROLES, UPGRADE } from '../data/roles.js';
import { attack, chase } from '../entities/ai.js';

const near = (e, x, z, r) => G.ents.nearest(x, z, r, (t) => G.combat.hostile(e, t) && !t.invul);
/** Trí khôn của quái được gọi: đánh kẻ địch quanh chủ, không có thì đi theo chủ, hết giờ thì tan. */
function minion(e, dt) {
  const o = e.owner?.alive ? e.owner : G.player, a = e.ai;
  if (G.now > e.until) return R.fade(e);
  if (e.mend && (e.mt = (e.mt ?? 1) - dt) <= 0) { e.mt = 2.5; if (o.hp < o.maxHp && e.distTo(o) < 9) G.combat.heal(o, e.mend); }
  if (a.act) { attack(e, a.act.tgt, dt); return; }
  if (e.distTo(o) > 24) { e.x = o.x + rand(-2, 2); e.z = o.z + rand(-2, 2); }
  const t = near(e, o.x, o.z, 13);
  if (t) { a.target = t; const d = e.distTo(t); if (!attack(e, t, dt)) { if (e.def.atk[0].type === 'shoot' && d < 7) { e.halt(dt); e.face(t.x, t.z, dt, 6); } else chase(e, t, dt); } e.anim = !!a.act; return; }
  if (e.distTo(o) > 3.2) chase(e, o, dt, Math.min(e.spd[1], e.distTo(o) * 2)); else e.halt(dt);
}

const R = G.register({
  id: 'roles', role: null, summons: [],
  newGame() { this.role = null; this.summons = []; this.saved = null; }, save() { return { r: this.role }; }, load(d) { this.saved = d.roles?.r ?? null; const r = ROLES[this.saved]; if (r?.cls === G.opts.cls) G.stats.set('role', r.mods); /* đặt sớm để máu và linh lực đã lưu không bị kẹp theo mức gốc */ },
  start() { if (ROLES[this.saved]?.cls === G.opts.cls) this.role = this.saved; this.saved = null; this.apply(); },
  get def() { return ROLES[this.role] ?? null; },
  get options() { return UPGRADE[G.opts.cls] ?? []; },
  title() { return this.def?.name ?? CLASSES[G.opts.cls].name; },
  /** Hình dáng và chiêu đang dùng: theo vai trò nếu đã nâng, không thì theo lớp gốc. */
  look(cls) { const d = this.def; return d && d.cls === cls ? d.look : CLASSES[cls]; },
  apply() {
    const d = this.def, p = G.player; G.stats.set('role', d?.mods ?? null); G.skill.set(d?.skill ?? CLASSES[G.opts.cls].skill);
    if (p) { p.fit = null; p.refit(); }
  },
  change(id, cost) {
    const p = G.player; if (!p?.alive || !this.options.includes(id) || id === this.role) return false;
    if (!G.inv.take(cost, 1)) { G.audio.play('ui_error'); return false; }
    this.role = id; this.clear(); this.apply(); const d = ROLES[id];
    G.fx.emit('levelup', p.x, p.y + 1.6, p.z, { n: 40 }); G.fx.ring(p.x, p.z, 4); G.audio.play('perk'); G.ui.banner(d.name, d.trait, { color: d.color }); G.bus.emit('role', { id }); return true;
  },
  /** Lần đầu: dùng Tinh Hoa, không có thì dùng Sớ Biến Hoá. */
  promote(id) { return !this.role && this.change(id, G.inv.has('essence') ? 'essence' : 'scroll_morph'); },
  /** Đã có vai trò: dùng Sớ Biến Hoá để sang vai trò khác cùng dòng. */
  swap(id) { return !!this.role && this.change(id, 'scroll_morph'); },

  /** Gọi n quái đánh giúp. owner: người chơi hoặc một người được cứu. */
  summon(type, n, o = {}) {
    const own = o.owner ?? G.player, out = [];
    for (let i = 0; i < n; i++) {
      const q = G.nav.near?.(own.x, own.z, 1.2, 3, Math.random) ?? own, e = G.ents.spawn(type, q.x, q.z, { team: 'summon', noDrop: true });
      if (!e) continue;
      const lv = G.player.lvl, hp = own === G.player ? G.stats.get('petHp') : 1;
      // bỏ đòn gọi thêm quân của sk_mage (quân con sẽ không bao giờ tan); linh quang thì bắn tia sáng
      e.def = { ...e.def, atk: o.atk ?? e.def.atk.filter((q) => q.type !== 'summon') };
      e.owner = own; e.until = G.now + (o.ttl ?? 20); e.brain = minion; e.spd = [2, 6]; e.maxHp = e.hp = Math.round((o.hp ?? 60) * (1 + lv * .08) * hp); e.dmg = (o.dmg ?? 8) + lv * 1.3; e.mend = o.mend ? o.mend + lv * .4 : 0;
      if (o.glow) e.view.glow(o.glow, .7);
      G.fx.emit(o.fx ?? 'shadow', e.x, e.y + .4, e.z, { n: 14 }); this.summons.push(e); out.push(e);
    }
    return out;
  },
  fade(e) { G.fx.emit('shadow', e.x, e.y + 1, e.z, { n: 8 }); const i = this.summons.indexOf(e); if (i >= 0) this.summons.splice(i, 1); G.ents.remove(e); },
  /** Tối đa một đợt của mỗi chủ: gọi mới thì đợt cũ tan. */
  clear(owner) { for (const e of [...this.summons]) if (!owner || e.owner === owner) this.fade(e); },
  update() { for (let i = this.summons.length - 1; i >= 0; i--) if (!this.summons[i].alive) this.summons.splice(i, 1); },
  levelOut() { this.clear(); },
  end() { this.summons = []; this.role = null; G.stats.set('role', null); },
});
export default R;
