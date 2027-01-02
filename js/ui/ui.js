// GIAO DIỆN: khung chung, mở và đóng bảng, phím tắt, thông báo. HUD ở hud.js, nút chạm ở touch.js, các bảng ở bag.js, panels.js, title.js.
import { G } from '../core/g.js';
import { cls, h } from './dom.js';
import { hud } from './hud.js';
import * as BAG from './bag.js';
import * as PAN from './panels.js';
import { title } from './title.js';
import { stage } from './stage.js';
const P = { bag: BAG.bag, box: BAG.box, craft: BAG.craft, cook: BAG.cook, merchant: BAG.merchant, build: BAG.build, map: PAN.map, journal: PAN.journal, perks: PAN.perks, career: PAN.career, pause: PAN.pause, friends: PAN.friends, settings: PAN.settings, settler: PAN.settler, pets: PAN.pets, choice: PAN.choice, dead: PAN.dead, win: PAN.win, title }, KEYS = ['bag', 'craft', 'build', 'map', 'journal', 'perks', 'career'];
const ui = G.register({
  id: 'ui', panel: null, params: null, cur: null, seen: new Set(), root: null, hints: [],
  init() {
    const r = this.root = document.getElementById('ui'); r.append(this.hudEl = h('div#hud'), this.modal = h('div', { id: 'modal' }), this.pop = h('div', { id: 'pop' })); this.hudEl.id = 'hud'; hud.make(this.hudEl); hud.root = r; if (new URLSearchParams(location.search).has('noui')) r.classList.add('off');
    this.coarse = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0 && !matchMedia('(hover:hover)').matches; this.layout(); G.bus.on('resize', () => this.layout()); const vv = window.visualViewport; vv?.addEventListener('resize', () => this.layout()); vv?.addEventListener('scroll', () => this.kbFit()); addEventListener('focusin', () => this.layout()); addEventListener('focusout', () => setTimeout(() => this.layout(), 80)); G.bus.on('settings', ({ k }) => { if (['uiScale', 'leftHand'].includes(k)) this.layout(); if (k === 'fps') hud.t = 0; });
    addEventListener('pointerdown', (e) => { const t = e.pointerType !== 'mouse'; if (t !== this.touching) { this.touching = t; this.layout(); if (G.state === 'play') hud.buildBar(); } }, true); G.bus.on('inv:change', () => (this.sync = true)); G.bus.on('equip:change', () => (this.sync = true)); G.bus.on('perk', () => (this.sync = true)); G.bus.on('build:mode', () => cls(this.root, 'building', !!G.build.mode)); G.bus.on('player:death', () => { if (this.panel && this.panel !== 'dead') this.close(true); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && G.state === 'play' && !this.panel && this.coarse) this.open('pause'); });
  },
  /** Đang gõ chữ vào một ô của giao diện: bàn phím điện thoại có thể đang che nửa dưới màn hình. */
  typing() { const a = document.activeElement; return !!a && this.root.contains(a) && (a.tagName === 'TEXTAREA' || a.tagName === 'INPUT' && !/^(button|checkbox|radio|range|file|submit|reset|image|color)$/.test(a.type)); },
  /** Cỡ chữ gốc và các lớp bố cục theo màn hình. Bàn phím đang mở (lớp kb) thì giữ nguyên bố cục, chỉ co bảng đang mở vào phần màn hình còn thấy (--kbh, --kbt). */
  layout() {
    const w = innerWidth, q = innerHeight, typing = this.typing(), vh = Math.min(q, window.visualViewport?.height ?? q); if (!typing || w !== this.fw) { this.fw = w; this.fh = q; }
    const shrunk = vh < this.fh * .8, kb = typing && (shrunk || G.app === 1), wasKb = this._kb; this.kbH = kb ? (shrunk ? vh : this.fh * (w > this.fh ? .42 : .56)) : 0; cls(this.root, 'kb', kb); this.kbFit(); if (kb && !wasKb) requestAnimationFrame(() => document.activeElement?.scrollIntoView?.({ block: 'nearest' })); this._kb = kb; if (kb && this.laid) return; this.laid = true; // ứng dụng bản 1 không co trang theo bàn phím: đoán phần còn thấy
    const land = w > q, s = G.settings.uiScale, b = Math.max(14.5, Math.min(24, land ? Math.min(w / 84, q / 48) : Math.min(w / 24.5, q / 46))) * s, r = this.root, T = this.touching ?? this.coarse; document.documentElement.style.fontSize = b.toFixed(2) + 'px'; const W = w / b, H = q / b; for (const [k, v] of [['touch', T], ['mouse', !T], ['lefty', G.settings.leftHand], ['tall', !land], ['short', H < 34], ['narrow', W < 44], ['wide', W >= 62], ['mini-w', W < 27], ['mini-h', H < 24]]) r.classList.toggle(k, !!v); this.tip(null);
  },
  kbFit() { const s = this.root.style; if (this.kbH) { s.setProperty('--kbh', Math.round(this.kbH) + 'px'); s.setProperty('--kbt', Math.round(window.visualViewport?.offsetTop ?? 0) + 'px'); } else { s.removeProperty('--kbh'); s.removeProperty('--kbt'); } },
  /** Trình duyệt trên điện thoại đang cầm dọc: vào game thì bật toàn màn hình và khoá xoay ngang (Chrome, Samsung, Firefox trên Android cho làm). Không được (iPhone) thì nhắc xoay máy. Ứng dụng Android tự mở ngang nên bỏ qua. */
  landscape() {
    if (G.app || !this.coarse || Math.min(screen.width, screen.height) > 600) return; const lock = () => screen.orientation?.lock?.('landscape');
    try { const p = document.fullscreenEnabled && !document.fullscreenElement ? document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }) : null; Promise.resolve(p).then(lock, () => {}).catch(() => {}); } catch { /* trình duyệt chặn: vẫn chơi được, chỉ không tự xoay */ }
    if (innerWidth > innerHeight) return;
    if (!this.rot) { this.rot = true; const until = G.real + 30; const chk = () => { if (G.state === 'title' && G.real < until) return setTimeout(chk, 300); if (G.state !== 'play') return; if (!document.getElementById('boot')?.classList.contains('off')) return setTimeout(chk, 300); if (innerHeight > innerWidth) this.hint('rotate', 'Xoay ngang điện thoại để chơi rộng hơn'); }; setTimeout(chk, 1500); }
  },
  open(name, params = {}) {
    const D = P[name]; if (!D) { console.warn('Chưa có bảng', name); return; } const game = !['title', 'settings', 'dead', 'win'].includes(name); if (game && G.state !== 'play') return; if (G.build?.mode && name !== 'title') G.build.cancel(); const was = this.panel; if (this.cur) this.drop(); this.panel = name; this.params = params; const c = D.make(params, () => this.close()), T = typeof D.title === 'function' ? D.title(params) : D.title;
    if (D.raw) this.lay = h('div.layer' + (D.veil === false ? '' : '.veil'), c.el); else { const H = h('header.hd', h('span.g', { html: '' }), h('h2', T), c.head, D.noclose ? null : h('button.btn.cut.icon.ghost.cls', { onclick: () => (c.back ? c.back() : this.close()), 'aria-label': 'Đóng', title: 'Đóng (Esc)' })); H.firstChild.replaceWith(PAN.icon(c.icon ?? D.icon)); H.querySelector('.cls')?.append(PAN.icon('close')); this.lay = h('div.layer.veil', { onpointerdown: (e) => { if (e.target === this.lay && !D.noclose) (this.down = true); }, onclick: (e) => { if (e.target === this.lay && this.down) this.close(); this.down = false; } }, h('section.win.' + (D.size ?? '').split(' ').filter(Boolean).join('.'), { role: 'dialog', 'aria-label': T }, h('div.cut', H, h('div.bd' + (D.scroll ? '.scroll' : ''), c.el), c.foot && h('div.ft', c.foot)))); }
    this.cur = c; this.D = D; this.modal.append(this.lay); G.input.lock = true; G.input.reset(); if (G.state === 'play') G.setPaused(true); cls(this.root, 'open', true); cls(this.root, 'intitle', name === 'title' || G.state === 'title'); if (was !== name || name === 'choice') G.bus.emit('ui:open', { panel: name }); c.on?.();
  },
  drop() { this.tip(null); this.cur?.off?.(); this.lay?.remove(); this.pop.replaceChildren(); this.cur = this.lay = null; this.panel = null; },
  close(quiet) { if (!this.panel) return; const n = this.panel; this.drop(); G.input.lock = false; G.input.reset(); G.setPaused(false); cls(this.root, 'open', false); cls(this.root, 'intitle', false); if (quiet !== true) G.bus.emit('ui:close', { panel: n }); }, toggle(k) { if (this.panel === k) this.close(); else if (k === 'build' && (!G.rules.build || G.world.id !== G.build.levelId)) this.toast(G.rules.build ? 'Chỉ xây được trên mặt đất' : 'Chế độ này không xây dựng', { icon: 'hammer' }); else this.open(k); },
  toast: (t, o) => hud.toast(t, o), banner: (t, s, o) => hud.banner(t, s, o), say: (w, t) => hud.say(w, t), bossBar(e) { hud.bossB = e; }, fishing() {},
  /** Mỗi lời nhắc chỉ hiện một lần trong mỗi ván. */
  hint(id, text) { if (this.seen.has(id)) return; this.seen.add(id); hud.hint(text); },
  tip(card, at) { this.tipE?.remove(); this.tipE = null; if (!card || !at) return; const t = this.tipE = h('div.tip.cut', card); this.pop.append(t); const a = at.getBoundingClientRect(), b = t.getBoundingClientRect(); let x = a.right + 10, y = Math.max(8, Math.min(innerHeight - b.height - 8, a.top - 8)); if (x + b.width > innerWidth - 8) x = a.left - b.width - 10; if (x < 8) { x = Math.max(8, Math.min(innerWidth - b.width - 8, a.left)); y = a.bottom + 8; if (y + b.height > innerHeight - 8) y = Math.max(8, a.top - b.height - 8); } t.style.transform = `translate(${x}px, ${y}px)`; },
  newGame() { this.seen = new Set(); this.rot = false; if (this.panel) this.close(true); stage.hide(); }, save() { return [...this.seen]; }, load(d) { this.seen = new Set(d.ui ?? []); },
  frame(rdt) {
    const I = G.input, play = G.state === 'play'; cls(this.root, 'playing', play || G.state === 'dead' || G.state === 'win'); cls(this.root, 'cine', !!I.cineLock); cls(this.root, 'nobuild', !!G.rules && !G.rules.build); cls(this.root, 'ended', this.panel === 'dead' || this.panel === 'win'); if (stage.L) stage.frame(rdt);
    if (I.edge.has('pause')) { I.eat('pause'); if (this.panel) { if (this.cur?.back) this.cur.back(); else if (!this.D.noclose) this.close(); } else if (play) { if (G.build.mode) G.build.cancel(); else if (G.fishing.state.phase) G.fishing.cancel(); else if (!I.cineLock) this.open('pause'); } }
    else if (play && !I.cineLock) for (const k of KEYS) if (I.edge.has(k)) { I.eat(k); if (k === 'build' && G.build.mode) G.build.cancel(); else if (!this.panel || KEYS.includes(this.panel) || ['box', 'cook', 'merchant'].includes(this.panel)) this.toggle(this.panel && !KEYS.includes(this.panel) ? this.panel : k); break; }
    if (this.sync) { this.sync = false; this.cur?.sync?.(); } this.cur?.tick?.(rdt); if (play || G.state === 'dead') hud.update(rdt); if (play && !this.panel) this.teach(rdt);
  },
  /** Chỉ dẫn mở đầu, chỉ hiện khi đúng lúc cần. */
  teach(dt) {
    if ((this.tt = (this.tt ?? 0) - dt) > 0) return; this.tt = 1; const T = this.root.classList.contains('touch'), H = (i, a, b) => this.hint(i, T ? b : a), p = G.player, R = G.rules; if (G.now > 1.5) H('move', 'Đi bằng W A S D hoặc phím mũi tên, giữ Shift để chạy. Chuột trái để đánh và khai thác, Space để né.', 'Kéo ngón cái bên trái để đi, kéo xa hơn để chạy. Nút lớn bên phải để đánh và khai thác.'); if (G.now > 14 && G.interact.cur) H('act', 'Thấy chữ hiện trên đồ vật thì bấm E. Bánh xe chuột hoặc phím 1–8 để đổi đồ cầm tay.', 'Thấy bàn tay sáng lên thì bấm để nhặt, mở hoặc nói chuyện. Chạm ô đồ phía dưới để đổi đồ cầm tay.');
    if (R.survive && G.now > 40 && (G.inv.count('stone') >= 2 || G.inv.count('stick') >= 3)) H('craft', 'Đủ đồ chế tác rồi. Bấm C để làm dụng cụ, B để dựng Lửa Trại.', 'Đủ đồ chế tác rồi. Bấm biểu tượng cái đe để làm dụng cụ, cái búa để dựng Lửa Trại.'); if (p.shield) H('block', 'Có khiên rồi: giữ chuột phải để đỡ. Đỡ đúng khoảnh khắc trúng đòn sẽ phản công.', 'Có khiên rồi: giữ nút khiên để đỡ. Đỡ đúng khoảnh khắc trúng đòn sẽ phản công.'); if (G.perks.points > 0) H('perk', 'Lên cấp! Bấm K để chọn thiên phú.', 'Lên cấp! Chạm vòng cấp ở góc trái để chọn thiên phú.'); if (R.dark && G.time.hour > 17.6 && !G.world.indoor) H('dusk', 'Trời sắp tối. Bấm F để đốt đuốc, và đừng rời xa ánh lửa.', 'Trời sắp tối. Bấm nút đuốc để thắp sáng, và đừng rời xa ánh lửa.');
  },
  end() { hud.q.length = hud.bq.length = 0; if (this.panel) this.close(true); G.sky.titleHour = null; },
});
export default ui;
