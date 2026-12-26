// Dựng phần tử giao diện: h('div.lop', {thuộc tính}, con…), biểu tượng, ô đồ, thẻ vật phẩm.
import { G } from '../core/g.js';
import { CAT_NAME, ITEMS, TIER_NAME } from '../data/items.js';
import { STAT_TEXT as STAT_NAME } from '../systems/stats.js';
import { STRUCTS } from '../data/structures.js';
import { glyph, hasGlyph } from './glyphs.js';
export function h(sel, props, ...kids) {
  const [t, ...cls] = sel.split('.'), e = document.createElement(t || 'div'); if (cls.length) e.className = cls.join(' ');
  if (props != null && (typeof props !== 'object' || Array.isArray(props) || props.nodeType)) { kids.unshift(props); props = null; }
  for (const k in props) { const v = props[k]; if (v == null || v === false) continue; if (k === 'html') e.innerHTML = v; else if (k === 'text') e.textContent = v; else if (k === 'css') for (const s in v) s.startsWith('--') ? e.style.setProperty(s, v[s]) : (e.style[s] = v[s]); else if (k === 'data') Object.assign(e.dataset, v); else if (typeof v === 'function') e[k] = v; else e.setAttribute(k, v === true ? '' : v); }
  if (t === 'button' && !e.hasAttribute('type')) e.type = 'button'; put(e, kids); return e;
}
export function put(e, kids) { for (const c of kids.flat(3)) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c)); return e; }
export const fill = (e, ...kids) => { e.replaceChildren(); return put(e, kids); };
export const txt = (e, v) => { if (e._v !== v) { e._v = v; e.textContent = v; } }, cls = (e, c, on) => { const k = '_c' + c; if (e[k] !== !!on) { e[k] = !!on; e.classList.toggle(c, !!on); } }, sty = (e, k, v) => { const q = '_s' + k; if (e[q] !== v) { e[q] = v; e.style.setProperty(k, v); } };
/** Biểu tượng: tên ký hiệu, vật phẩm, công trình hoặc mã mô hình → phần tử. */
export function ico(name, c = '') { const s = h('span.gi' + (c ? '.' + c : '')); s.innerHTML = ITEMS[name] || STRUCTS[name] ? G.assets.icon(name) : hasGlyph(name) ? glyph(name) : G.assets.iconData?.(name) ? G.assets.icon(name) : glyph(ALIAS[name] ?? 'ember'); return s.firstElementChild; }
const ALIAS = { chev: 'next', spirit: 'ember' };
export const btn = (label, o = {}) => h('button.btn.cut' + (o.cls ? '.' + o.cls : ''), { onclick: (e) => { if (o.quiet !== true) G.audio.play('ui_click'); o.on?.(e); }, disabled: o.off, title: o.title, 'aria-label': o.title }, o.icon && ico(o.icon), o.sub ? h('span.lb', label, h('small', o.sub)) : label && h('span', label), o.key && h('kbd', o.key));
/** Ô đồ. s: ngăn trong túi hoặc null. */
export function slot(s, o = {}) {
  const d = s && ITEMS[s.id], e = h('button.slot' + (d?.tier ? '.t' + d.tier : '') + (o.cls ? '.' + o.cls : ''), { data: d?.tier ? { t: d.tier } : {}, 'aria-label': d ? d.name + (s.n > 1 ? ' ×' + s.n : '') : o.label ?? 'Ô trống' }); if (d) { e.append(ico(s.id)); if (s.n > 1 || o.n) e.append(h('span.n', String(o.n ?? s.n))); const m = s.dur != null ? s.dur / d.dur : s.burn != null && s.burn < d.burn ? s.burn / d.burn : s.charge != null ? s.charge / d.charges : null; if (m != null && m < 1) e.append(h('span.d' + (m < .15 ? '.xlo' : m < .4 ? '.lo' : ''), h('i', { css: { transform: `scaleX(${Math.max(.03, m)})` } }))); if (s.rune) { const r = ico('rune_' + s.rune); r.classList.add('rn'); e.append(r); } } else if (o.ghost) { e.classList.add('ghosted'); e.append(ico(o.ghost)); } if (o.k) e.append(h('span.k', o.k)); return e;
}
const WT = { '1h': 'Một tay', '2h': 'Hai tay', spear: 'Giáo', dagger: 'Dao', xbow1: 'Nỏ', xbow2: 'Nỏ', staff: 'Gậy phép' }, pc = (v) => (v > 0 ? '+' : '') + Math.round(v * 100) + '%', sg = (v) => (v > 0 ? '+' : '') + (Math.round(v * 10) / 10);
export const statLine = (k, v) => { const n = STAT_NAME[k]; if (!n) return null; const inv = n[2] === 'inv', good = inv ? v < 0 : v > 0; return h('li', n[0], h(good ? 'b' : 'b.bad', n[1] === 'pct' ? pc(v) : sg(v))); };
/** Chỉ số đáng nói của một vật phẩm. */
export function statsOf(id, s) {
  const d = ITEMS[id], L = [], add = (a, b) => L.push(h('li', a, h('b', b))), w = d.weapon, f = d.food; if (w) { add('Sát thương', Math.round(w.dmg) + (w.shots > 1 ? ` × ${w.shots}` : '')); add('Tốc độ', w.rate + ' đòn/giây'); if (w.range > 5) add('Tầm bắn', Math.round(w.range) + ' m'); if (w.el) add('Nguyên tố', { fire: 'Lửa', ice: 'Băng', zap: 'Sét', root: 'Rễ', light: 'Sáng', poison: 'Độc', shadow: 'Bóng' }[w.el] ?? w.el); if (w.mana) add('Tốn linh lực', w.mana); }
  if (d.tool && ['axe', 'pick'].includes(d.tool.kind)) add(d.tool.kind === 'axe' ? 'Đốn cây' : 'Đập đá', '×' + d.tool.power); if (d.armor) { if (d.armor.def) add('Giáp', '+' + d.armor.def); if (d.armor.warm) add('Giữ ấm', sg(d.armor.warm) + '°'); } if (d.shield) add('Đỡ đòn', Math.round(d.shield.block * 100) + '%'); if (d.light) add('Tầm sáng', d.light.r + ' m');
  if (f) { if (f.hunger) add('No bụng', sg(f.hunger)); if (f.thirst) add('Giải khát', sg(f.thirst)); if (f.hp) add('Máu', sg(f.hp)); if (f.mana) add('Linh lực', sg(f.mana)); if (f.stam) add('Thể lực', sg(f.stam)); } for (const k in d.mods) { const q = statLine(k, d.mods[k]); if (q) L.push(q); } if (s?.dur != null) add('Độ bền', `${Math.ceil(s.dur)}/${d.dur}`); if (s?.charge != null) add('Còn', `${s.charge}/${d.charges} ngụm`); if (s?.rune) add('Khảm', ITEMS['rune_' + s.rune]?.name ?? s.rune); return L;
}
export function itemCard(id, s, o = {}) { const d = ITEMS[id] ?? STRUCTS[id]; return h('div.card' + (d.tier ? '.t' + d.tier : ''), h('header', slot({ id, n: 1, ...(s?.rune ? { rune: s.rune } : {}) }, { cls: 'big' }), h('div', h('h3', d.name), h('p', (d.weapon ? (WT[d.weapon.type] ?? 'Vũ khí') + ' · ' : '') + (CAT_NAME[d.cat] ?? '') + (d.tier ? ' · ' + TIER_NAME[d.tier] : '')))), h('p.ds', d.desc ?? ''), h('ul', statsOf(id, s)), o.extra); }
export const need = (c, have = (i) => G.inv.count(i)) => h('div.cost', Object.entries(c).map(([i, n]) => h('span.need' + (have(i) < n ? '.no' : ''), { title: ITEMS[i]?.name }, ico(i), `${Math.min(have(i), 999)}/${n}`)));
export const ring = (v, c = '') => { const s = h('span.rg' + (c ? '.' + c : ''), { html: '<svg class="ring" viewBox="0 0 40 40"><circle class="tr" cx="20" cy="20" r="17.5"/><circle class="pr" cx="20" cy="20" r="17.5" pathLength="1" transform="rotate(-90 20 20)"/></svg>' }); s.pr = s.querySelector('.pr'); s.set = (k) => { k = Math.round(Math.max(0, Math.min(1, k)) * 200) / 200; if (s.k !== k) { s.k = k; s.pr.style.strokeDasharray = k + ' 2'; } }; s.set(v); return s; };
export const meter = (c, col) => { const e = h('div.meter.' + c, { css: { '--mc': col } }, h('i.lag'), h('i.fl')), [a, b] = e.children; let v = 0, l = 0; e.set = (k, dt = .016) => { k = Math.max(0, Math.min(1, k)); v += (k - v) * Math.min(1, dt * 14); l = k > l ? k : l + (k - l) * Math.min(1, dt * 2.4); b.style.transform = `scaleX(${v.toFixed(4)})`; a.style.transform = `scaleX(${l.toFixed(4)})`; }; return e; };
export const tabs = (L, cur, on) => h('div.tabs', { role: 'tablist' }, L.map(([id, label, icon, o = {}]) => h('button', { role: 'tab', 'aria-selected': String(id === cur), 'aria-label': label || o.title, title: o.title, onclick: () => { G.audio.play('ui_tab'); on(id); } }, icon && ico(icon), label && h('span', label), o.dot && h('i.dot'))));
export const fmtTime = (s) => { s = Math.max(0, Math.round(s)); const m = Math.floor(s / 60), H = Math.floor(m / 60); return H ? `${H} giờ ${m % 60} phút` : m ? `${m} phút` : `${s} giây`; };
