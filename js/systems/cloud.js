// TÀI KHOẢN VÀ ĐỒNG BỘ: đăng nhập bằng email, lượt chơi lưu lên Firestore để máy nào đăng nhập cũng chơi tiếp được.
// Chỉ bật khi trang có cloud-config.json (bản dựng trên GitHub tạo file này từ bí mật của kho). Không có thì game chỉ lưu trong máy như cũ.
// Dữ liệu: players/{uid} giữ thành tựu và kỷ lục; players/{uid}/slots/s0..s2 giữ ba ô lưu { at, data, dev }. data null là ô đã xoá.
import { G } from '../core/g.js';
import { storeDel, storeGet, storePut } from './save.js';

const OWNER = 'tanlua.owner', DEV = 'tanlua.dev', EM = 'tanlua.email', SEEN = 'tanlua.cloud', N = 3;
const AUTH_ERR = {
  'auth/invalid-credential': 'Sai email hoặc mật khẩu.', 'auth/wrong-password': 'Sai email hoặc mật khẩu.', 'auth/user-not-found': 'Sai email hoặc mật khẩu.',
  'auth/invalid-email': 'Email chưa đúng, ví dụ: ten@gmail.com', 'auth/missing-email': 'Nhập email.', 'auth/missing-password': 'Nhập mật khẩu.', 'auth/weak-password': 'Mật khẩu cần ít nhất 6 ký tự.',
  'auth/email-already-in-use': 'Email này đã có tài khoản Tàn Lửa. Nhập mật khẩu của tài khoản đó rồi bấm Đăng nhập. Quên thì bấm Quên mật khẩu?', 'auth/network-request-failed': 'Không nối được máy chủ tài khoản. Kiểm tra mạng (Wi-Fi hoặc 4G) rồi thử lại.',
  'auth/too-many-requests': 'Thử sai nhiều lần quá nên máy chủ tạm chặn. Đợi vài phút, hoặc bấm Quên mật khẩu? để đặt lại.', 'auth/operation-not-allowed': 'Máy chủ chưa bật đăng nhập bằng email.',
  'auth/user-disabled': 'Tài khoản này đã bị khoá.', 'auth/password-does-not-meet-requirements': 'Mật khẩu chưa đủ mạnh theo yêu cầu của máy chủ.',
};
let F = null;
const run = (s) => `${s.opts?.mode}|${s.opts?.seed}|${s.opts?.name}|${s.opts?.cls}`;
const parse = (t) => { try { return JSON.parse(t); } catch { return null; } };

const C = G.register({
  id: 'cloud', on: false, user: null, state: 'off', last: 0, err: '', busy: false, seenAt: {}, wait: {}, booting: false, want: false, why: '', seen: false,
  init() {
    this.dev = storeGet(DEV) ?? Math.random().toString(36).slice(2, 10); storePut(DEV, this.dev); this.seen = storeGet(SEEN) === '1';
    addEventListener('online', () => (this.on ? this.pull() : this.boot())); document.addEventListener('visibilitychange', () => { if (!document.hidden && !this.on && this.why) this.boot(); }); this.boot();
  },
  /**
   * Nối máy chủ tài khoản. Không nối được (mất mạng, không tải được bộ Firebase) thì ghi lý do vào why: màn hình chính hiện nút thử lại,
   * có mạng lại hoặc quay lại game thì tự thử lần nữa. want: trang có cấu hình tài khoản; seen: máy này từng nối được.
   */
  async boot() {
    if (this.on || this.booting) return; this.booting = true; this.why = ''; this.emit();
    try {
      let cfg = null; try { const r = await fetch(new URL('../../cloud-config.json', import.meta.url), { cache: 'no-store' }); if (r.ok) cfg = await r.json(); else if (r.status !== 404) throw new Error('HTTP ' + r.status); } catch (e) { console.warn('[cloud]', e); this.why = navigator.onLine === false ? 'Máy đang mất mạng.' : 'Không tải được cấu hình tài khoản.'; this.want = true; return; } // chưa biết bản dựng có tài khoản hay không: cứ hiện nút thử lại, đừng im lặng mất nút
      this.want = !!(cfg?.apiKey && cfg?.projectId); if (!this.want) return; // bản dựng không có tài khoản: chỉ lưu trong máy
      try { F ??= await import('../../vendor/firebase.min.js'); } catch (e) { console.warn('[cloud] không tải được bộ Firebase', e); this.why = 'Không tải được bộ đăng nhập (mạng chập chờn hoặc trình duyệt quá cũ).'; return; }
      try {
        this.app ??= F.initializeApp({ apiKey: cfg.apiKey, authDomain: cfg.authDomain, projectId: cfg.projectId, appId: cfg.appId });
        if (!this.auth) { const a = F.initializeAuth(this.app, { persistence: [F.indexedDBLocalPersistence, F.browserLocalPersistence] }); if (cfg.emulator) F.connectAuthEmulator(a, cfg.emulator.auth, { disableWarnings: true }); this.auth = a; }
        if (!this.db) { const d = F.getFirestore(this.app); if (cfg.emulator) F.connectFirestoreEmulator(d, cfg.emulator.host, cfg.emulator.port); this.db = d; }
      } catch (e) { console.warn('[cloud]', e); this.why = 'Không khởi động được tài khoản (' + (e?.code ?? e?.message ?? e) + ').'; return; }
      this.on = true; this.state = 'out'; this.seen = true; storePut(SEEN, '1');
      F.onAuthStateChanged(this.auth, (u) => { const was = this.user?.uid; this.user = u ? { uid: u.uid, email: u.email } : null; this.state = u ? 'ok' : 'out'; this.emit(); if (u && u.uid !== was) this.pull(true); });
      G.bus.on('saved', ({ ok, slot }) => { if (ok && slot >= 0) this.queue(slot); }); G.bus.on('save:erase', ({ slot }) => this.queue(slot, 300)); G.bus.on('title', () => this.pull());
      document.addEventListener('visibilitychange', () => { if (document.hidden) this.flush(); else if (G.state === 'title') this.pull(); else if (G.state === 'play') this.check(); });
    } finally { this.booting = false; this.emit(); }
  },
  emit() { G.bus.emit('cloud', { state: this.state }); },
  fail(e) { this.state = 'err'; this.err = e?.code === 'permission-denied' ? 'Máy chủ từ chối (kiểm tra luật Firestore).' : e?.code === 'unavailable' || !navigator.onLine ? 'Chưa đồng bộ được vì mất mạng. Game vẫn lưu trong máy.' : 'Chưa đồng bộ được: ' + (e?.code ?? e?.message ?? e); console.warn('[cloud]', e); this.emit(); },
  ref(i) { return F.doc(this.db, 'players', this.user.uid, 'slots', 's' + i); },
  // ---------- tài khoản ----------
  async signIn(email, pw, create) { if (!this.on) return { why: this.why || 'Chưa nối được máy chủ tài khoản. Thử lại sau.' }; const em = String(email ?? '').trim(); try { await (create ? F.createUserWithEmailAndPassword : F.signInWithEmailAndPassword)(this.auth, em, pw); storePut(EM, em); return { ok: true }; } catch (e) { return { why: AUTH_ERR[e?.code] ?? 'Không đăng nhập được (' + (e?.code ?? e?.message) + ').', code: e?.code }; } },
  /** Email đăng nhập lần trước trên máy này (đăng xuất thì quên). */
  email() { return storeGet(EM) ?? ''; },
  async reset(email) { if (!email?.trim()) return { why: 'Nhập email trước, rồi bấm Quên mật khẩu.' }; try { await F.sendPasswordResetEmail(this.auth, email.trim()); return { ok: true }; } catch (e) { return { why: AUTH_ERR[e?.code] ?? 'Không gửi được thư (' + (e?.code ?? e?.message) + ').' }; } },
  /** Đăng xuất: đẩy nốt lên tài khoản rồi gỡ lượt chơi khỏi máy này, để người sau dùng máy không thấy. */
  async signOut() { if (!this.user) return; await this.flush(); await this.pull(); if (this.state === 'err') return { why: this.err + ' Lượt chơi chưa lên tài khoản nên chưa đăng xuất.' }; G.save.wipe(); storeDel(OWNER); storeDel(EM); await F.signOut(this.auth); return { ok: true }; },
  // ---------- đồng bộ ----------
  /** Lấy bản trên tài khoản về và gộp với máy này: ô nào mới hơn thì thắng. Lần đầu đăng nhập trên máy, lượt chơi khác nhau được dời sang ô trống thay vì đè. */
  async pull(first) {
    if (!this.user || this.busy) return; this.busy = true; this.state = 'sync'; this.emit(); const uid = this.user.uid;
    try {
      const snap = await F.getDocs(F.collection(this.db, 'players', uid, 'slots')), cloud = []; snap.forEach((d) => { const i = +d.id.slice(1); if (i >= 0 && i < N) cloud[i] = d.data(); });
      if (this.user?.uid !== uid) return; const adopt = storeGet(OWNER) !== uid; const local = [...Array(N)].map((_, i) => G.save.raw(i)), up = [];
      if (adopt) { // máy này có lượt chơi từ trước khi đăng nhập: giữ cả hai nếu là hai lượt khác nhau
        const moved = []; for (let i = 0; i < N; i++) { const l = local[i], c = cloud[i]; if (!l.text || !c?.data) continue; const a = parse(l.text), b = parse(c.data); if (!a || !b || run(a) === run(b)) continue; const j = [...Array(N).keys()].find((k) => !cloud[k]?.data && !local[k].text && !moved.includes(k)); if (j == null) continue; moved.push(j); local[j] = { text: l.text, at: l.at }; local[i] = { text: null, at: 0 }; G.save.store(j, l.text); storeDel('tanlua.gone.' + i); storeDel('tanlua.save.' + i); }
        storePut(OWNER, uid);
      }
      for (let i = 0; i < N; i++) { const l = local[i], c = cloud[i] ?? { at: 0, data: null }; if ((c.at ?? 0) > l.at) { G.save.store(i, c.data, c.at); this.seenAt[i] = c.at; } else if (l.at > (c.at ?? 0)) up.push(i); else this.seenAt[i] = c.at ?? 0; }
      for (const i of up) await this.push(i);
      await this.syncMeta(uid); this.state = 'ok'; this.last = Date.now(); this.emit(); G.bus.emit('cloud:pulled', {}); if (first && G.state === 'title') G.ui.toast(adopt && up.length ? 'Đã cất lượt chơi của máy này lên tài khoản' : 'Đã lấy lượt chơi từ tài khoản', { icon: 'save' });
    } catch (e) { this.fail(e); } finally { this.busy = false; }
  },
  async push(i) { if (!this.user) return; const { text, at } = G.save.raw(i); if (text && text.length > 900000) { G.ui.toast('Lượt chơi quá lớn để đưa lên tài khoản', { icon: 'info' }); return; } await F.setDoc(this.ref(i), { at, data: text ?? null, dev: this.dev, v: 1 }); this.seenAt[i] = at; },
  queue(i, ms = 2500) { if (!this.user || !(i >= 0)) return; clearTimeout(this.wait[i]); this.wait[i] = setTimeout(() => { delete this.wait[i]; this.send(i); }, ms); },
  async send(i) { this.state = 'sync'; this.emit(); try { await this.push(i); this.state = 'ok'; this.last = Date.now(); this.emit(); } catch (e) { this.fail(e); } },
  async flush() { const L = Object.keys(this.wait).map(Number); for (const i of L) { clearTimeout(this.wait[i]); delete this.wait[i]; } for (const i of L) await this.send(i); },
  /** Quay lại game sau khi để máy này một lúc: nếu lượt đang chơi vừa được chơi tiếp ở máy khác thì hỏi dùng bản nào. */
  async check() {
    const i = G.opts?.slot; if (!this.user || !(i >= 0)) return; let c; try { c = (await F.getDoc(this.ref(i))).data(); } catch { return; }
    if (!c || c.dev === this.dev || !(c.at > (this.seenAt[i] ?? 0)) || !c.data || G.state !== 'play' || this.asked === c.at) return; const m = parse(c.data)?.meta; this.asked = c.at;
    G.ui.open('choice', { title: 'Lượt này vừa chơi ở máy khác', icon: 'save', text: `Trên tài khoản có bản mới hơn${m ? ` (${m.mode === 'siege' ? 'đêm' : m.mode === 'depths' ? 'tầng' : 'ngày'} ${m.day}, cấp ${m.lvl})` : ''}. Dùng bản nào?`, cancel: 'Giữ bản ở máy này', onCancel: () => { this.seenAt[i] = c.at; if (G.save.write()) this.queue(i, 10); },
      options: [{ label: 'Tải bản trên tài khoản', sub: 'Tiến độ chơi ở máy này từ lúc đó sẽ bỏ đi', icon: 'down', act: () => { G.save.store(i, c.data, c.at); this.seenAt[i] = c.at; G.save.resume(i); } }] });
  },
  /** Thành tựu và kỷ lục: gộp hai phía (hợp các thành tựu, lấy số lớn nhất). */
  async syncMeta(uid) {
    const r = F.doc(this.db, 'players', uid), c = (await F.getDoc(r)).data() ?? {}, A = G.achievements; let changed = false;
    for (const g of c.ach?.g ?? []) if (!A.got.has(g)) { A.got.add(g); changed = true; } for (const [k, v] of Object.entries(c.ach?.n ?? {})) if (v > (A.n[k] ?? 0)) { A.n[k] = v; changed = true; } if (changed) A.write();
    const best = {}; for (const k of ['siege', 'depths']) best[k] = G.save.best(k, c.best?.[k] ?? 0);
    if (changed || [...A.got].length !== (c.ach?.g ?? []).length || ['siege', 'depths'].some((k) => best[k] !== (c.best?.[k] ?? 0))) await F.setDoc(r, { ach: { g: [...A.got], n: A.n }, best, at: Date.now() });
  },
  label() { return { off: '', out: 'Chưa đăng nhập', sync: 'Đang đồng bộ…', ok: 'Đã đồng bộ', err: this.err }[this.state] ?? ''; },
});
export default C;
