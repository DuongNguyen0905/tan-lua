// BẠN BÈ: mã bạn bè, lời mời, danh sách bạn (cấp, đang online). Dùng chung tài khoản Firebase của cloud.js.
// Firestore: profiles/{uid} {name,lvl,seen,code}; codes/{code} {uid}; players/{uid}/requests/{from} {name,at}; players/{uid}/friends/{fid} {name,st:'ok'|'x',at}.
import { G } from '../core/g.js';
import { storeGet, storePut } from './save.js';

const AB = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', ONLINE = 4 * 60e3;
const mk = () => Array.from({ length: 6 }, () => AB[Math.floor(Math.random() * AB.length)]).join('');
const F = () => G.cloud?.F, db = () => G.cloud?.db, me = () => G.cloud?.user?.uid;
const name = () => (G.opts?.name || G.cloud?.user?.email?.split('@')[0] || 'Người chơi').slice(0, 24);

const Fr = G.register({
  id: 'friends', code: '', t: 0,
  ok() { return !!(G.cloud?.on && me() && F() && db()); },
  /** Tạo hồ sơ và mã bạn bè (một lần), sau đó cập nhật tên, cấp, mốc online. */
  async beat(force) {
    if (!this.ok() || this.busy) return; this.busy = true; const f = F(), u = me();
    try {
      const pr = f.doc(db(), 'profiles', u); let code = storeGet('tanlua.fc.' + u) || '';
      if (!code) { const s = (await f.getDoc(pr)).data(); code = s?.code || ''; }
      for (let i = 0; !code && i < 6; i++) { const c = mk(); try { await f.setDoc(f.doc(db(), 'codes', c), { uid: u }); code = c; } catch { /* mã đã có người dùng */ } }
      if (!code) throw new Error('code');
      storePut('tanlua.fc.' + u, code); this.code = code;
      await f.setDoc(pr, { name: name(), lvl: G.player?.lvl ?? 1, seen: Date.now(), code });
      this.t = 0;
    } catch (e) { console.warn('[friends]', e); this.err = e?.code === 'permission-denied' ? 'Máy chủ chưa cập nhật luật Firestore cho bạn bè.' : 'Chưa nối được máy chủ bạn bè.'; } finally { this.busy = false; }
    return force;
  },
  update(dt) { if (G.state !== 'play' || !this.ok()) return; if ((this.t += dt) > 150) { this.t = -1e9; this.beat().then(() => { this.t = 0; }); } },
  /** Gửi lời mời theo mã bạn bè. */
  async invite(raw) {
    if (!this.ok()) return { why: 'Cần đăng nhập tài khoản để kết bạn.' }; const code = String(raw ?? '').trim().toUpperCase(), f = F(), u = me();
    if (code.length !== 6) return { why: 'Mã gồm 6 ký tự.' };
    try {
      await this.beat(); const c = (await f.getDoc(f.doc(db(), 'codes', code))).data(); if (!c) return { why: 'Không có ai dùng mã này.' }; if (c.uid === u) return { why: 'Đó là mã của chính bạn.' };
      const own = (await f.getDoc(f.doc(db(), 'players', u, 'friends', c.uid))).data(); if (own?.st === 'ok') return { why: 'Hai bạn đã là bạn bè.' };
      await f.setDoc(f.doc(db(), 'players', c.uid, 'requests', u), { name: name(), at: Date.now() });
      const pn = (await f.getDoc(f.doc(db(), 'profiles', c.uid))).data()?.name ?? 'bạn ấy';
      return { ok: true, text: 'Đã gửi lời mời tới ' + pn + '.' };
    } catch (e) { console.warn('[friends]', e); return { why: e?.code === 'permission-denied' ? 'Máy chủ chưa cập nhật luật Firestore.' : 'Không gửi được, thử lại sau.' }; }
  },
  async accept(fid, nm) {
    const f = F(), u = me(), at = Date.now();
    try { await f.setDoc(f.doc(db(), 'players', u, 'friends', fid), { name: nm, st: 'ok', at }); const pn = (await f.getDoc(f.doc(db(), 'profiles', u))).data()?.name ?? name(); await f.setDoc(f.doc(db(), 'players', fid, 'friends', u), { name: pn, st: 'ok', at }); return true; } catch (e) { console.warn('[friends]', e); return false; }
  },
  async remove(fid) {
    const f = F(), u = me(), at = Date.now();
    try { await f.setDoc(f.doc(db(), 'players', u, 'friends', fid), { name: '', st: 'x', at }); try { await f.setDoc(f.doc(db(), 'players', fid, 'friends', u), { name: '', st: 'x', at }); } catch { /* bạn đã tự xoá */ } return true; } catch (e) { console.warn('[friends]', e); return false; }
  },
  /** Tải danh sách bạn và lời mời chờ. */
  async load() {
    if (!this.ok()) return null; const f = F(), u = me();
    const [fs, rs] = await Promise.all([f.getDocs(f.collection(db(), 'players', u, 'friends')), f.getDocs(f.collection(db(), 'players', u, 'requests'))]);
    const fm = new Map(); fs.forEach((d) => fm.set(d.id, d.data()));
    const list = await Promise.all([...fm].filter(([, v]) => v.st === 'ok').map(async ([id, v]) => { const p = (await f.getDoc(f.doc(db(), 'profiles', id))).data() ?? {}; return { id, name: p.name || v.name, lvl: p.lvl ?? 1, on: Date.now() - (p.seen ?? 0) < ONLINE, seen: p.seen ?? 0 }; }));
    const req = []; rs.forEach((d) => { const r = d.data(), c = fm.get(d.id); if (!c || (r.at ?? 0) > (c.at ?? 0)) req.push({ id: d.id, name: r.name }); });
    list.sort((a, b) => (b.on - a.on) || (b.seen - a.seen)); return { list, req };
  },
});
export default Fr;
