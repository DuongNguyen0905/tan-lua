// TÚI ĐỒ. 24 ô + ô thêm (chỉ số carry); ô 0–7 là thanh nhanh. Ô = null | {id, n, dur, burn, charge, rune}.
//  Địa chỉ ô (ref): số = ô trong túi; 'off'|'armor'|'hat'|'charm1'|'charm2'|'rune' = đang mặc; {box, i} = ô trong rương.
import { G } from '../core/g.js';
import { ITEMS } from '../data/items.js';
import { CLASSES } from '../data/classes.js';
import { runeMods, runeSeed } from '../data/runes.js';
const HOT = 8, BASE = 31, ORDER = ['weapon', 'tool', 'off', 'ammo', 'potion', 'dish', 'food', 'armor', 'hat', 'charm', 'rune', 'seed', 'res', 'misc'];
const EQ = { off: ['off'], armor: ['armor'], hat: ['hat'], charm: ['charm1', 'charm2'], rune: ['rune'], back: ['back'] };
const cost = (c, n) => (typeof c === 'string' ? { [c]: n ?? 1 } : c), same = (a, b) => a.id === b.id && ITEMS[a.id].stack > 1 && !a.rune && !b.rune;
const KEY_MODS = { key_root: { harvest: .12 }, key_swamp: { armor: 6 }, key_frost: { warmth: 8 }, key_ember: { darkRes: .2 } };
const inv = G.register({
  id: 'inv', HOT, slots: new Array(BASE).fill(null), active: 0, equip: {}, boxes: new Map(),
  init() { G.bus.on('stats:change', () => this.resize()); },
  newGame(o) { this.slots = new Array(BASE).fill(null); this.active = 0; this.equip = {}; this.boxes.clear(); if (o.data) return; for (const [id, n] of CLASSES[o.cls].kit) this.add(id, n, { quiet: true }); for (let i = 0; i < this.slots.length; i++) { const s = this.slots[i], c = s && ITEMS[s.id].cat; if ((c === 'off' && s.id !== 'torch') || c === 'rune') this.equipItem(i); } this.select(Math.max(0, this.slots.findIndex((s) => s && ITEMS[s.id].cat === 'weapon'))); },
  load(d) { const v = d.inv; if (!v) return; const ok = (s) => { if (!s || !ITEMS[s.id]) return null; if (ITEMS[s.id].dur && s.dur == null) s.dur = ITEMS[s.id].dur; if (ITEMS[s.id].cat === 'rune' && s.rs == null) { s.rs = runeSeed(); s.rl = 0; } return s; }; this.slots = v.slots.map(ok); while (this.slots.length < BASE) this.slots.push(null); this.active = v.active ?? 0; this.equip = {}; for (const k in v.equip) if (ok(v.equip[k])) this.equip[k] = v.equip[k]; this.boxes = new Map(v.boxes.map(([k, b]) => [k, { slots: b.map(ok) }])); this.changed(true); },
  save() { return { slots: this.slots, active: this.active, equip: this.equip, boxes: [...this.boxes].map(([k, b]) => [k, b.slots]) }; },
  end() { for (const k of Object.values(EQ).flat()) G.stats.set('eq:' + k, null); G.stats.set('bosskeys', null); },
  resize() { const n = BASE + Math.max(0, Math.round(G.stats.get('carry'))); while (this.slots.length < n) this.slots.push(null); while (this.slots.length > n && !this.slots.at(-1)) this.slots.pop(); },
  isRare: (id) => (ITEMS[id]?.tier ?? 0) >= 3,
  isBroken: (s) => !!(s && ITEMS[s.id]?.dur && s.dur != null && s.dur <= 0),
  /** Tạo ô mới cho một vật phẩm. */
  make(id, n = 1) { const d = ITEMS[id], s = { id, n }; if (d.cat === 'rune') { s.rs = runeSeed(); s.rl = 0; } if (d.dur) s.dur = d.dur; if (d.burn) s.burn = d.burn; if (d.charges) s.charge = d.charges; return s; },
  changed(eq) { if (eq) { for (const k of Object.values(EQ).flat()) { const s = this.equip[k], d0 = s && !this.isBroken(s) && ITEMS[s.id], d = d0 && d0.cat === 'rune' ? { ...d0, mods: runeMods(s) } : d0; G.stats.set('eq:' + k, d && (d.mods || d.armor) ? { ...d.mods, ...(d.armor ? { armor: (d.mods?.armor ?? 0) + (d.armor.def ?? 0), warmth: (d.mods?.warmth ?? 0) + (d.armor.warm ?? 0) } : {}) } : null); } G.bus.emit('equip:change', {}); } const km = {}; for (const s of this.slots) if (s && KEY_MODS[s.id]) for (const [k, v] of Object.entries(KEY_MODS[s.id])) km[k] = (km[k] ?? 0) + v; G.stats.set('bosskeys', Object.keys(km).length ? km : null); G.bus.emit('inv:change', {}); },
  item() { const s = this.slots[this.active]; return s ? ITEMS[s.id] : null; },
  at(r) { return (typeof r === 'number' ? this.slots[r] : typeof r === 'string' ? this.equip[r] : this.box(r.box).slots[r.i]) ?? null; },
  put(r, s) { if (typeof r === 'number') this.slots[r] = s; else if (typeof r === 'string') { if (s) this.equip[r] = s; else delete this.equip[r]; } else this.box(r.box).slots[r.i] = s; },
  fits(r, s) { return !s || typeof r !== 'string' || (EQ[ITEMS[s.id].cat] ?? []).includes(r); },
  /** Thêm đồ, trả về số còn dư. o: {quiet, from, slot: ô mẫu giữ độ bền} */
  add(id, n = 1, o = {}) {
    const d = ITEMS[id]; if (!d) { console.warn('Không có vật phẩm', id); return 0; } const n0 = n, S = this.slots, t = o.slot;
    if (d.stack > 1 && !t?.rune) { const e = this.equip.off; if (e?.id === id && e.n < d.stack) { const k = Math.min(n, d.stack - e.n); e.n += k; n -= k; } for (const s of S) if (n > 0 && s?.id === id && s.n < d.stack) { const k = Math.min(n, d.stack - s.n); s.n += k; n -= k; } }
    const hot = ['weapon', 'tool', 'off'].includes(d.cat) || ((d.food || d.cat === 'potion' || d.thrown) && S.slice(0, HOT).filter(Boolean).length < 6); while (n > 0) { let i = -1; if (hot) for (let q = 0; q < HOT && i < 0; q++) if (!S[q]) i = q; for (let q = HOT; q < S.length && i < 0; q++) if (!S[q]) i = q; for (let q = 0; q < HOT && i < 0; q++) if (!S[q]) i = q; if (i < 0) break; const k = Math.min(n, d.stack); S[i] = t ? { ...t, n: k } : this.make(id, k); n -= k; }
    if (n < n0) { this.changed(); if (!o.quiet) G.bus.emit('item:gain', { id, n: n0 - n, from: o.from }); } return n;
  },
  count(id) { let c = 0; for (const s of this.slots) if (s?.id === id) c += s.n; for (const k in this.equip) if (this.equip[k]?.id === id) c += this.equip[k].n; return c; },
  has(c, n) { c = cost(c, n); for (const k in c) if (this.count(k) < c[k]) return false; return true; },
  take(c, n) { c = cost(c, n); if (!this.has(c)) return false; let eq = false; for (const k in c) { let left = c[k]; for (let i = this.slots.length - 1; i >= 0 && left > 0; i--) { const s = this.slots[i]; if (s?.id !== k) continue; const q = Math.min(left, s.n); left -= q; if (!(s.n -= q)) this.slots[i] = null; } for (const e in this.equip) { const s = this.equip[e]; if (left > 0 && s?.id === k) { const q = Math.min(left, s.n); left -= q; if (!(s.n -= q)) { delete this.equip[e]; eq = true; } } } } this.changed(eq); return true; },
  /** Bớt n món ở đúng một ô. */
  takeAt(r, n = 1) { const s = this.at(r); if (!s) return false; if ((s.n -= n) <= 0) this.put(r, null); this.changed(typeof r === 'string'); return true; },
  select(i, toggle) {
    if (i < 0) { if (this.active === -1) return; this.active = -1; G.bus.emit('inv:select', { i: -1 }); G.bus.emit('inv:change', {}); return; }
    i = ((i % HOT) + HOT) % HOT;
    if (i === this.active) { if (!toggle) return; this.active = -1; G.bus.emit('inv:select', { i: -1 }); G.bus.emit('inv:change', {}); return; }
    this.active = i; G.bus.emit('inv:select', { i }); G.bus.emit('inv:change', {});
  },
  /** Dùng một ô: ăn uống, mặc vào, hoặc cầm lên tay. */
  use(r) { const s = this.at(r), d = s && ITEMS[s.id]; if (!d) return false; if (typeof r === 'string') return this.unequip(r); if (d.food || d.cat === 'potion' || d.cat === 'dish' || d.charges) return G.survival?.eat?.(r) ?? false; if (EQ[d.cat]) return this.equipItem(r); if (d.use || d.crop || d.plant) { G.bus.emit('item:use', { id: s.id, ref: r }); return true; } if (typeof r === 'number') { if (r < HOT) this.select(r); else { const to = this.active >= 0 ? this.active : 0; this.move(r, to); this.select(to); } return true; } return false; },
  /** Chuyển đồ giữa hai ô bất kỳ (gộp nếu cùng loại, không thì tráo). n: chỉ chuyển một phần. */
  move(a, b, n) {
    const A = this.at(a), B = this.at(b); if (!A || (typeof a === typeof b && typeof a !== 'object' && a === b)) return false; if (!this.fits(b, A)) return false; const eq = typeof a === 'string' || typeof b === 'string';
    if (B && same(A, B)) { const k = Math.min(n ?? A.n, ITEMS[A.id].stack - B.n); if (k <= 0) return false; B.n += k; if (!(A.n -= k)) this.put(a, null); } else if (n && n < A.n) { if (B) return false; this.put(b, { ...A, n }); A.n -= n; } else { if (!this.fits(a, B)) return false; this.put(b, A); this.put(a, B); }
    this.changed(eq); G.audio?.play?.(eq ? 'equip' : 'ui_tab'); return true;
  },
  /** Bấm nhanh: từ rương vào túi hoặc ngược lại, trả số còn dư. */
  quick(r, boxId) { const s = this.at(r); if (!s) return 0; if (typeof r === 'object') { const left = this.add(s.id, s.n, { slot: s, quiet: true }); s.n = left; if (!left) this.put(r, null); this.changed(); return left; } const b = this.box(boxId).slots, d = ITEMS[s.id]; let n = s.n; for (const q of b) if (n > 0 && q && same(q, s) && q.n < d.stack) { const k = Math.min(n, d.stack - q.n); q.n += k; n -= k; } for (let i = 0; i < b.length && n > 0; i++) if (!b[i]) { b[i] = { ...s, n }; n = 0; } s.n = n; if (!n) this.put(r, null); this.changed(typeof r === 'string'); return n; },
  split(r) { const s = this.at(r); if (!s || s.n < 2) return false; const i = this.slots.findIndex((q, k) => !q && k >= HOT); if (i < 0) return false; return this.move(r, i, Math.floor(s.n / 2)); },
  sort() { const L = []; for (let i = HOT; i < this.slots.length; i++) { const s = this.slots[i]; if (!s) continue; const d = ITEMS[s.id], q = d.stack > 1 && L.find((x) => same(x, s) && x.n < d.stack); if (q) { const k = Math.min(s.n, d.stack - q.n); q.n += k; s.n -= k; } if (s.n > 0) L.push(s); } const o = (s) => ORDER.indexOf(ITEMS[s.id].cat); L.sort((a, b) => o(a) - o(b) || ITEMS[b.id].tier - ITEMS[a.id].tier || (a.id < b.id ? -1 : 1) || b.n - a.n); for (let i = HOT; i < this.slots.length; i++) this.slots[i] = L[i - HOT] ?? null; this.changed(); },
  drop(r, n) { const s = this.at(r), p = G.player; if (!s || !p) return; n = Math.min(n ?? s.n, s.n); G.drops.spawn(s.id, n, p.x + Math.sin(p.yaw) * 1.2, p.z + Math.cos(p.yaw) * 1.2, { slot: { ...s, n }, wait: 1.6 }); this.takeAt(r, n); },
  equipItem(r) { const s = this.at(r), d = s && ITEMS[s.id], k = d && EQ[d.cat]; if (!k) return false; const to = k.find((q) => !this.equip[q]) ?? k[0]; if (this.equip[to] && same(this.equip[to], s)) return this.move(r, to); const old = this.equip[to]; this.equip[to] = s; this.put(r, null); if (old) { if (typeof r === 'number') this.slots[r] = old; else this.add(old.id, old.n, { slot: old, quiet: true }); } this.changed(true); G.audio?.play?.('equip'); return true; },
  unequip(k) { const s = this.equip[k]; if (!s) return false; const i = this.slots.findIndex((q, j) => !q && j >= HOT), j = i < 0 ? this.slots.indexOf(null) : i; if (j < 0) { G.ui?.toast?.('Túi đã đầy'); return false; } this.slots[j] = s; delete this.equip[k]; this.changed(true); G.audio?.play?.('equip'); return true; },
  /** Mòn đồ. Đồ thường hết độ bền sẽ vỡ; đồ hiếm/Boss giữ lại ở trạng thái hỏng (0) để sửa ở Lò Rèn. */
  wear(r, n = 1) {
    const s = this.at(r), d = s && ITEMS[s.id]; if (!s || !d?.dur) return;
    if (s.dur == null) s.dur = d.dur;
    if (s.dur <= 0) return;
    const prev = s.dur; s.dur = Math.max(0, s.dur - n);
    if (prev / d.dur >= .2 && s.dur > 0 && s.dur / d.dur < .2) G.ui?.toast?.(`${d.name} sắp hỏng (${Math.ceil(s.dur)}/${d.dur})!`, { icon: s.id, color: '#ffb36a' });
    if (s.dur <= 0) {
      const id = s.id;
      if (this.isRare(id)) {
        s.dur = 0; this.changed(typeof r === 'string'); G.bus.emit('item:break', { id, kept: true }); G.audio?.play?.('demolish');
        G.ui?.toast?.(`${d.name} đã hỏng — sửa lại ở Lò Rèn`, { icon: id, color: '#ff8a6a' });
      } else {
        this.put(r, null); this.changed(typeof r === 'string'); G.bus.emit('item:break', { id }); G.audio?.play?.('demolish');
        G.ui?.toast?.(`${d.name} đã hỏng`, { icon: id });
      }
    } else if (Math.floor(s.dur) !== Math.floor(prev)) G.bus.emit('inv:change', {});
  },
  box(id, n = 20) { let b = this.boxes.get(id); if (!b) this.boxes.set(id, b = { slots: new Array(n).fill(null) }); return b; },
  /** Xoá rương và trả lại danh sách ô có đồ (khi rương vỡ). */
  spill(id) { const b = this.boxes.get(id); this.boxes.delete(id); return b ? b.slots.filter(Boolean) : []; },
});
export default inv;
