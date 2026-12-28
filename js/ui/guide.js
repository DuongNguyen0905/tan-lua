// SÁCH TRA CỨU (tab "Tra cứu" trong Sổ tay): tìm vật phẩm theo tên hoặc theo nơi, xem lấy ở đâu và dùng để làm gì.
import { G } from '../core/g.js';
import { ITEMS, CAT_NAME } from '../data/items.js';
import { STRUCTS } from '../data/structures.js';
import { KIND, EASE, sources, uses, ease } from '../data/sources.js';
import { h, fill, ico, slot, itemCard, tabs } from './dom.js';

const CI = { res: 'log', food: 'food', dish: 'pot', potion: 'potion', tool: 'pick', weapon: 'sword', off: 'shield', ammo: 'arrow', armor: 'armor', hat: 'hat', charm: 'charm', seed: 'seed', rune: 'rune', misc: 'dots' };
const EC = ['none', 'rare', 'mid', 'easy'], IDS = Object.keys(ITEMS);
const fold = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase();
const pct = (p) => String(p >= .1 ? Math.round(p * 100) : Math.round(p * 1000) / 10).replace('.', ',') + '%';
const face = (id) => { const e = slot({ id, n: 1 }), s = h('span.' + [...e.classList].join('.')); if (e.dataset.t) s.dataset.t = e.dataset.t; s.append(...e.childNodes); return s; };
/** Một món đã có hay đã từng có trong túi/trang bị (ảnh hưởng ô mờ trong sách). */
export const seen = (id) => !!G.guide?.seen?.has(id) || G.inv.count(id) > 0;
const S = { q: '', cat: 'all', sel: null }; let F = null; // F: id -> [tên không dấu, nơi không dấu, tên có dấu]
/** Bỏ dòng nguồn không hợp chế độ hiện tại (Trăng Máu khi tắt cướp đêm, hạt giống khi chế độ không trồng được lại). */
const okMode = (s) => !(s.raid && !G.rules.raids) && !(s.seed && G.rules.endless);

/** Nội dung tab Tra cứu. o.id: mở sẵn món đó. */
export function guideView(o = {}) {
  if (o.id && ITEMS[o.id]) Object.assign(S, { sel: o.id, q: '', cat: 'all' });
  F ??= Object.fromEntries(IDS.map((id) => [id, [' ' + fold(ITEMS[id].name), ' ' + fold(sources(id).map((s) => `${s.t} ${s.w ?? ''}`).join(' ')).replace(/[^a-z0-9]+/g, ' '), ' ' + ITEMS[id].name.toLowerCase()]])); // so khớp từ đầu mỗi chữ
  const L = h('div.cgrid.scroll'), D = h('div.cdet.scroll.gd'), cnt = h('small.mut.gc'), cats = h('div');
  const inp = h('input', { type: 'search', value: S.q, placeholder: 'Tìm tên hoặc nơi: sắt, hạt, Đầm Lầy…', 'aria-label': 'Tìm vật phẩm', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'search' });
  inp.addEventListener('input', () => { S.q = inp.value; drawL(); }); inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') inp.blur(); });
  const go = (id) => { S.sel = id; drawL(); drawD(); D.scrollTop = 0; W.classList.add('dv'); }; // dv: điện thoại xem chi tiết toàn bảng
  // khớp tên trước (gõ có dấu thì so có dấu), rồi tới món lấy được ở nơi khớp (từ 3 chữ cái)
  const list = () => { const raw = S.q.trim().toLowerCase(), q = fold(raw), A = IDS.filter((id) => S.cat === 'all' || ITEMS[id].cat === S.cat); if (!q) return [A, []]; const nm = (id) => (raw !== q ? F[id][2].includes(' ' + raw) : F[id][0].includes(' ' + q)); return [A.filter(nm), q.length >= 3 ? A.filter((id) => !nm(id) && F[id][1].includes(' ' + q)) : []]; };
  const drawC = () => { fill(cats, tabs([['all', '', 'book', { title: 'Tất cả' }], ...Object.keys(CI).map((c) => [c, '', CI[c], { title: CAT_NAME[c] }])], S.cat, (k) => { S.cat = k; drawC(); drawL(); L.scrollTop = 0; })); cats.firstChild.classList.add('icons', 'fit'); };
  const pick = (id) => h('button.pick' + (id === S.sel ? '.on' : '') + (seen(id) ? '' : '.unk'), { onclick: () => { G.audio.play('ui_tab', { vol: .5 }); go(id); } }, face(id), h('span', ITEMS[id].name));
  const drawL = () => { const [a, b] = list(); cnt.textContent = `${S.cat === 'all' ? 'Tất cả' : CAT_NAME[S.cat]} · ${a.length + b.length} món · đã có ${IDS.filter(seen).length}/${IDS.length}`; fill(L, a.map(pick), b.length ? h('p.gdv', `Lấy được ở nơi có chữ "${S.q.trim()}"`) : null, b.map(pick), a.length + b.length ? null : h('p.mut', 'Không thấy món nào khớp.')); };
  const chip = (i, n) => h('button.need' + (G.inv.count(i) < n ? '.no' : ''), { title: 'Xem ' + ITEMS[i].name, onclick: () => go(i) }, ico(i), `${n} ${ITEMS[i].name}`);
  const row = (s) => h('li.gs.e' + s.e, h('span.gk', ico(s.ic)), h('div', h('b', s.t + (s.n ? ` ×${s.n}` : '')), s.w && h('small', s.w), s.x && h('small.gx', s.x), s.need && h('div.cost', Object.entries(s.need).map(([i, n]) => chip(i, n)))), h('span.gp', s.p != null && s.p < .995 ? pct(s.p) : s.once ? 'Một lần' : ''));
  const drawD = () => {
    const id = S.sel; if (!id) { fill(D, h('div.det.none', ico('search'), h('p', 'Chọn một món để xem lấy ở đâu và dùng làm gì.'))); return; }
    const e = ease(id), U = [], k = new Set(); for (const u of uses(id)) { const key = u.k + (u.id ?? ''); if (!k.has(key)) { k.add(key); U.push(u); } }
    const use = (u) => (u.id && ITEMS[u.id] ? h('button.need', { title: KIND[u.k]?.[0], onclick: () => go(u.id) }, ico(u.id), ITEMS[u.id].name) : h('span.need', ico(u.k === 'fuel' ? 'flame' : u.id), u.k === 'fuel' ? 'Làm củi' : STRUCTS[u.id]?.name ?? ''));
    const rows = sources(id).filter(okMode);
    fill(D, h('button.btn.cut.small.ghost.gbk', { onclick: () => { W.classList.remove('dv'); L.querySelector('.pick.on')?.scrollIntoView({ block: 'nearest' }); } }, ico('back'), h('span', 'Danh sách')), itemCard(id, null, { extra: h('p.ge.' + EC[e], ico(seen(id) ? 'check' : 'eye'), EASE[e] + (seen(id) ? '' : ' · chưa có')) }), h('b.sect', 'Lấy ở đâu'), rows.length ? h('ul.gsl', rows.map(row)) : h('p.mut', 'Hiện chưa có cách nào lấy được món này.'), U.length ? h('b.sect', 'Dùng để') : null, U.length ? h('div.gu', U.map(use)) : null);
  };
  const W = h('div.crw.gw' + (o.id ? '.dv' : ''), h('div.gsr', h('label.fld', ico('search'), inp), cnt), cats, h('div.crb', L, D));
  drawC(); drawL(); drawD();
  return { el: W, on() { L.querySelector('.pick.on')?.scrollIntoView({ block: 'nearest' }); } };
}
