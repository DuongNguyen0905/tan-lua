// LƯU GAME: ba ô lưu trong trình duyệt, tự lưu mỗi sáng và mỗi 90 giây. Nơi nào chặn bộ nhớ thì giữ tạm trong phiên.
import { G } from '../core/g.js';
const K = 'tanlua.save.', GONE = 'tanlua.gone.', mem = {}, get = (k) => { try { return localStorage.getItem(k) ?? mem[k] ?? null; } catch { return mem[k] ?? null; } }, put = (k, v) => { mem[k] = v; try { localStorage.setItem(k, v); return true; } catch { return false; } }, del = (k) => { delete mem[k]; try { localStorage.removeItem(k); } catch { /* bỏ qua */ } };
const S = G.register({
  id: 'save', time: 0, t: 90, temp: false,
  newGame(o) { this.time = o.data?.meta?.time ?? 0; this.t = 90; },
  init() { G.bus.on('time:dawn', () => setTimeout(() => this.auto(), 1200)); G.bus.on('level:enter', () => { if (G.now > 5) this.t = Math.min(this.t, 3); }); addEventListener('visibilitychange', () => { if (document.hidden) this.auto(); }); addEventListener('pagehide', () => this.auto()); },
  slots() { return [0, 1, 2].map((i) => { try { const d = JSON.parse(get(K + i) ?? 'null'); return d?.meta ? { ...d.meta, slot: i } : null; } catch { return null; } }); },
  read(i) { try { return JSON.parse(get(K + i) ?? 'null'); } catch { return null; } }, erase(i) { del(K + i); put(GONE + i, String(Date.now())); G.bus.emit('save:erase', { slot: i }); },
  /** Cho đồng bộ tài khoản: chữ thô và mốc thời gian của một ô (ô đã xoá thì mốc là lúc xoá). */
  raw(i) { const text = get(K + i); let at = 0; if (text) { try { at = JSON.parse(text)?.meta?.at ?? 0; } catch { /* hỏng */ } } else at = +(get(GONE + i) ?? 0) || 0; return { text, at }; },
  /** Ghi đè một ô bằng bản từ tài khoản (text null là ô đã bị xoá ở máy khác). Không phát sự kiện lưu để khỏi đẩy ngược lên. */
  store(i, text, at) { if (text) { put(K + i, text); del(GONE + i); } else { del(K + i); put(GONE + i, String(at || Date.now())); } },
  /** Gỡ mọi ô khỏi máy này (khi đăng xuất), không để lại dấu xoá. */
  wipe() { for (let i = 0; i < 3; i++) { del(K + i); del(GONE + i); } },
  pack() { if (!G.player || !G.world) return null; const o = G.opts, out = { v: 1, opts: { mode: o.mode, diff: o.diff, cls: o.cls, name: o.name, seed: o.seed }, meta: { name: o.name, cls: o.cls, mode: o.mode, diff: o.diff, day: G.siege.on ? G.siege.night : G.depths.on ? G.depths.floor : G.time.day, lvl: G.player.lvl, time: Math.round(this.time), at: Date.now() } }; for (const s of G.systems) if (s.save && s !== this) { const v = s.save(); if (v !== undefined) out[s.id] = v; } return out; },
  write(i = G.opts?.slot) {
    if (!(i >= 0) || !G.player?.alive || G.state !== 'play' || G.levels.busy) return false;
    const d = this.pack(); if (!d) return false;
    const txt = JSON.stringify(d), ok = put(K + i, txt);
    if (ok) del(GONE + i);
    // Cảnh báo sớm khi dữ liệu tiến gần ngưỡng 900KB của Firestore (không đổi cấu trúc 3 ô save cũ).
    if (txt.length > 750000 && !this.warnBig) { this.warnBig = true; G.ui?.toast?.('Lượt chơi đang khá nặng, nên hạn chế xây thêm quá nhiều công trình.', { icon: 'info' }); }
    this.temp = !ok; this.last = G.real; G.bus.emit('saved', { ok, slot: i }); return ok;
  },
  auto() { if (G.state === 'play' && G.player?.alive && !(G.siege.on && G.siege.phase === 'night') && !G.bosses.cur) { this.write(); this.t = 90; } },
  autoIdle() {
    if (this.idleQ) return; this.idleQ = true;
    const run = () => { this.idleQ = false; this.auto(); };
    if (typeof requestIdleCallback === 'function') requestIdleCallback(run, { timeout: 1500 });
    else setTimeout(run, 0);
  },
  resume(i) { const d = this.read(i); if (d) G.startGame({ ...d.opts, slot: i, data: d }); return !!d; },
  /** Gói một ô lưu thành file JSON để mang sang trình duyệt hoặc máy khác. */
  file(i) { const d = this.read(i); if (!d?.meta) return null; const m = d.meta, safe = (m.name ?? 'luot').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) || 'luot'; return { name: `tan-lua_${safe}_ngay-${m.day}.json`, text: JSON.stringify({ game: 'tan-lua', ...d }) }; },
  /** Đọc file lưu. Trả về { ok, slot, why }: ghi vào ô `slot` (mặc định ô trống đầu tiên). */
  take(text, slot) { let d; try { d = JSON.parse(text); } catch { return { why: 'File này không phải file lưu của Tàn Lửa.' }; } if (!d || d.game !== 'tan-lua' || d.v !== 1 || !d.meta || !d.opts?.mode) return { why: 'File này không phải file lưu của Tàn Lửa.' }; delete d.game; const i = slot ?? this.slots().findIndex((s) => !s); if (!(i >= 0)) return { why: 'Cả 3 ô đã đầy. Xoá bớt một lượt rồi nhập lại.' }; const ok = put(K + i, JSON.stringify(d)); if (ok) { del(GONE + i); G.bus.emit('saved', { ok, slot: i }); } return ok ? { ok: true, slot: i } : { why: 'Trình duyệt không cho ghi bộ nhớ (có thể đang ở chế độ ẩn danh).' }; },
  best(k, v) { const id = 'tanlua.best.' + k, b = +(get(id) ?? 0) || 0; if (v == null) return b; if (v > b) put(id, String(v)); return Math.max(b, v); },
  update(dt) { this.time += dt; if ((this.t -= dt) <= 0) { this.t = 20; this.autoIdle(); } },
});
G.gameOver = (info = {}) => { if (G.state !== 'play' && G.state !== 'dead') return; const o = G.opts, r = { over: true, mode: o.mode, lvl: G.player?.lvl ?? 1, day: G.time.day, time: S.time, floor: G.depths.floor, ...info }; if (o.mode === 'siege') { r.best = S.best('siege'); r.isBest = r.night > r.best; S.best('siege', r.night); } if (o.mode === 'depths') r.best = S.best('depths'); G.state = 'dead'; if (o.slot >= 0) S.erase(o.slot); setTimeout(() => G.ui.open('dead', r), 300); };
export { get as storeGet, put as storePut, del as storeDel };
export default S;
