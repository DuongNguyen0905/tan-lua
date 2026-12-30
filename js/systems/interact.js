// TƯƠNG TÁC: các hệ thống khác đăng ký hàm trả về việc có thể làm quanh người chơi; ở đây chọn việc hợp nhất và xử lý phím E (bấm hoặc giữ).
//  Việc = {id, label, icon, x, y, z, dist, prio, hold (giây giữ), act(player)}
import { G } from '../core/g.js';
const HOLD = .28, DBL = .32; // giữ lâu hơn chừng này thì thành việc phụ; bấm 2 lần trong chừng này thì dời
const it = G.register({
  id: 'interact', prov: [], cur: null, all: [], k: 0, t: 0, mv: null, mvAt: 0, mvOf: null,
  add(fn) { this.prov.push(fn); return () => { const i = this.prov.indexOf(fn); if (i >= 0) this.prov.splice(i, 1); }; },
  scan() { const p = G.player, L = this.all; L.length = 0; for (const f of this.prov) { try { const r = f(p); if (r) Array.isArray(r) ? L.push(...r) : L.push(r); } catch (e) { if (!this.err) console.error('[interact]', e); this.err = true; } } let b = null, s = -1e9; for (const a of L) { a.dist ??= Math.hypot(a.x - p.x, a.z - p.z); const f = (a.x - p.x) * Math.sin(p.yaw) + (a.z - p.z) * Math.cos(p.yaw), v = (a.prio ?? 0) * 3 - a.dist * 1.6 + (f > 0 ? .7 : 0) + (this.cur?.id === a.id ? .35 : 0); if (v > s) { s = v; b = a; } } if (b?.id !== this.cur?.id) { this.k = 0; this.hd = false; this.mvAt = 0; this.mvOf = null; } this.cur = b; this.alt = b?.of && !b.hold && !b.rep && !b.alt ? L.find((a) => a.alt && a.of === b.of) ?? null : null; this.mv = b ? (b.move ? b : b.of ? L.find((a) => a.move && a.of === b.of) ?? null : null) : null; },
  update(dt) { const p = G.player; if (!p?.alive || p.busy || G.input.cineLock) { this.cur = null; this.k = 0; return; } if ((this.t -= dt) <= 0) { this.t = .08; this.scan(); } const c = this.cur; if (!c) return; const a = this.alt; if (a) { // bấm nhả: việc chính; giữ: việc phụ (vd. dời công trình)
      if (G.input.pressed('interact')) { this.hk = 0; this.hd = true; } if (!this.hd) return; if (G.input.down('interact')) { this.hk += dt; this.k = Math.max(0, (this.hk - HOLD) / a.hold); if (this.k >= 1) { this.k = 0; this.hd = false; this.fire(a); } } else { this.hd = false; this.k = 0; if (this.hk < HOLD) this.fire(); } return; }
    if (c.hold) { if (G.input.down('interact')) { if (this.k <= 0) this.hAt = G.now; const why = (p.hitT ?? -9) > this.hAt ? 'Bị tấn công, dịch chuyển đã bị ngắt!' : c.guard?.(p); if (why) { this.k = 0; G.input.eat?.('interact'); G.audio?.play?.('ui_error'); G.ui?.toast?.(why, { icon: c.icon ?? 'gate', color: '#ff8a6a' }); return; } this.k += dt / c.hold; if (this.k >= 1) { this.k = 0; this.fire(); } } else this.k = Math.max(0, this.k - dt * 4); } else if (G.input.pressed('interact')) { this.rp = .42; this.fire(); } else if (c.rep && G.input.down('interact') && (this.rp = (this.rp ?? 0) - dt) <= 0) { this.rp = .26; this.fire(); } },
  fire(c = this.cur) { if (!c) return; const mv = this.mv, key = c.move ? c.of ?? c.id : mv ? mv.of ?? mv.id : null, dbl = key && this.mvOf === key && G.now - this.mvAt < DBL;
    if (dbl) { this.mvOf = null; this.mvAt = 0; const m = c.move ? c : mv; this.cur = this.alt = this.mv = null; this.t = .12; G.input.eat?.('interact'); m.act(G.player); G.audio?.play?.('ui_click', { vol: .5 }); return; }
    this.mvOf = key ?? null; this.mvAt = G.now; if (c.move) return;
    this.cur = this.alt = this.mv = null; this.t = .12; G.input.eat?.('interact'); c.act(G.player); G.audio?.play?.('ui_click', { vol: .5 }); }, end() { this.cur = null; },
});
export default it;
