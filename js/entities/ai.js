// TRÍ KHÔN cơ bản theo def.ai. Mỗi hàm (e, dt) quyết định di chuyển và ra đòn; đòn đánh khai báo ở def.atk.
import { G } from '../core/g.js';
import { pick, rand } from '../core/util.js';
const v = {};
/** Tìm mục tiêu thù địch gần nhất trong tầm nhìn (người chơi rình rập thì khó thấy hơn). */
export function seek(e, r = e.def.sight) { return G.ents.nearest(e.x, e.z, r * (e.ai.aggro ? 1.8 : 1), (t) => t !== e && G.combat.hostile(e, t) && (t !== G.player || e.ai.aggro || e.distTo(t) < r * (1 - G.stats.get('stealth')))); }
export function wander(e, dt, R = 9) { const a = e.ai; a.t -= dt; if (a.state !== 'walk') { e.halt(dt); if (a.t <= 0) { const t = Math.random() * 6.283, d = rand(2, R); a.wx = e.home.x + Math.sin(t) * d; a.wz = e.home.z + Math.cos(t) * d; a.state = 'walk'; a.t = rand(2, 6); } return; } const dx = a.wx - e.x, dz = a.wz - e.z; if (a.t <= 0 || e.blocked || dx * dx + dz * dz < .6) { a.state = 'idle'; a.t = rand(1.5, 5); return; } e.go(dx, dz, e.spd[0], dt, 4); }
/** Đi tới mục tiêu, dùng trường dẫn đường khi bị che. */
export function chase(e, t, dt, sp = e.spd[1]) { let dx = t.x - e.x, dz = t.z - e.z; if (t === G.player && !(e.fy > .5) && e.distTo(t) > 2.5 && G.nav?.dir('player', e.x, e.z, v)) { dx = v.x; dz = v.z; } e.go(dx, dz, sp, dt); }
/** Vung một đòn: báo trước (wind), rồi gọi hit. Trả true khi đang bận. */
export function attack(e, t, dt) {
  const a = e.ai; if (a.act) { const k = a.act; k.t -= dt; e.halt(dt); if (!k.done) { e.face(t.x, t.z, dt, 5); if (k.t <= 0) { k.done = true; k.t = .35; strike(e, t, k.a); } } else if (k.t <= 0) { a.act = null; e.anim = false; } return true; }
  const d = e.distTo(t) - e.r - t.r; for (const q of e.def.atk) { if ((a.cd[q.id] ?? 0) > G.now || d > q.range) continue; a.cd[q.id] = G.now + q.cd * rand(.9, 1.2); a.act = { a: q, t: q.wind ?? .4 }; e.anim = true; e.view.play('attack', { loop: false, speed: .5 / Math.max(.25, q.wind ?? .4) }); return true; } return false;
}
function strike(e, t, q) { const dmg = e.dmg * (q.dmg ?? 1), el = q.el ?? e.def.el; if (q.type === 'shoot' || q.type === 'spit') G.combat.projectile(q.proj ?? 'venom', { by: e, x: e.x, y: e.y + e.h * .6, z: e.z, tx: t.x, ty: t.y + 1, tz: t.z, dmg, speed: q.speed ?? 12, range: q.range + 4, el }); else G.combat.meleeArc({ by: e, x: e.x, z: e.z, yaw: e.yaw, range: Math.min(q.range, 3) + e.r + .5, arc: 110, dmg, kb: q.kb ?? 5, el }); }
const fight = (e, dt) => { const a = e.ai; if (!a.target?.alive || a.target.level !== e.level || e.distTo(a.target) > e.def.sight * 2.4) { a.target = null; if ((a.look = (a.look ?? 0) - dt) <= 0) { a.look = .3; a.target = seek(e); if (a.target) a.aggro = true; } } const t = a.target; if (!t) return wander(e, dt); if (!attack(e, t, dt)) chase(e, t, dt); };
const flee = (e, dt) => { const p = G.player, a = e.ai; if (p?.alive && (e.distTo(p) < 6 * (1 - G.stats.get('stealth')) || a.scare > 0)) { a.scare = Math.max(a.scare ?? 0, .1) - dt; e.go(e.x - p.x, e.z - p.z, e.spd[1], dt); } else wander(e, dt); };
const neutral = (e, dt) => (e.ai.aggro ? fight(e, dt) : wander(e, dt));
export const AI = { hunter: fight, grazer: flee, skittish: flee, neutral, npc: (e, dt) => e.halt(dt), boss: fight };
void pick;
