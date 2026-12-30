// BỐ CỤC NÚT: dời và đổi cỡ từng nút cảm ứng, thanh đồ, menu. Lưu trong cài đặt (layout), đơn vị rem nên theo cỡ chữ/nút chung.
import { G } from '../core/g.js';
import { btn, cls, h } from './dom.js';
export const ITEMS_LO = { stk: ['.stk', 'Cần di chuyển'], atk: ['.tb.atk', 'Nút đánh'], dod: ['.tb.dod', 'Nút né'], jmp: ['.tb.jmp', 'Nút nhảy'], skl: ['.tb.skl', 'Nút kỹ năng'], act: ['.tb.act', 'Nút tương tác'], tor: ['.tb.tor', 'Nút đuốc'], blk: ['.tb.blk', 'Nút đỡ khiên'], btm: ['.btm', 'Thanh đồ'], mnu: ['.mnu', 'Menu'] };
const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** Gắn các biến --lx --ly --ls lên từng phần tử theo cài đặt. */
export function applyLayout() {
  const root = G.ui?.root; if (!root) return; const L = G.settings.layout ?? {}, lefty = root.classList.contains('lefty');
  for (const [id, [sel]] of Object.entries(ITEMS_LO)) { const el = root.querySelector(sel); if (!el) continue; const o = L[id]; if (!o || !(o.x || o.y || (o.s && o.s !== 1))) { el.removeAttribute('data-lo'); el.style.removeProperty('--lx'); el.style.removeProperty('--ly'); el.style.removeProperty('--ls'); continue; } el.dataset.lo = id; el.style.setProperty('--lx', String((o.x ?? 0) * (lefty && sel.startsWith('.tb') ? -1 : 1))); el.style.setProperty('--ly', String(o.y ?? 0)); el.style.setProperty('--ls', String(o.s ?? 1)); }
}
let ed = null;
/** Vào chế độ chỉnh: kéo nút để dời, thanh trượt để đổi cỡ. */
export function startEdit() {
  if (ed || G.state !== 'play') return; const root = G.ui.root, was = false; G.ui.close?.(); G.setPaused(true); const L = (G.settings.layout = { ...(G.settings.layout ?? {}) }); let sel = null;
  const get = (id) => (L[id] ??= { x: 0, y: 0, s: 1 }), name = h('b.lyn', 'Chạm vào một nút'), sld = h('input', { type: 'range', min: .6, max: 1.7, step: .05, 'aria-label': 'Cỡ nút' }), out = h('output', ''), dim = h('div.lyo');
  const mark = () => { root.querySelectorAll('[data-lo],[data-ly]').forEach((e) => cls(e, 'lysel', e.dataset.ly === sel)); if (sel) { const o = get(sel); name.textContent = ITEMS_LO[sel][1]; sld.value = o.s ?? 1; out.textContent = Math.round((o.s ?? 1) * 100) + '%'; sld.disabled = false; } else { name.textContent = 'Chạm vào một nút'; sld.disabled = true; } };
  const tag = () => { for (const [id, [s]] of Object.entries(ITEMS_LO)) { const e = root.querySelector(s); if (e) e.dataset.ly = id; } };
  const pick = (x, y) => { for (const e of document.elementsFromPoint(x, y)) { const t = e.closest?.('[data-ly]'); if (t) return t.dataset.ly; } return null; };
  let drag = null; dim.addEventListener('pointerdown', (e) => { if (e.target.closest('.lybar')) return; const id = pick(e.clientX, e.clientY); sel = id ?? sel; mark(); if (id) { drag = { id, x: e.clientX, y: e.clientY, pid: e.pointerId }; dim.setPointerCapture(e.pointerId); } e.preventDefault(); });
  dim.addEventListener('pointermove', (e) => { if (!drag || e.pointerId !== drag.pid) return; const o = get(drag.id), k = rem(), sg = root.classList.contains('lefty') && ITEMS_LO[drag.id][0].startsWith('.tb') ? -1 : 1; o.x = +(o.x + (e.clientX - drag.x) / k * sg).toFixed(2); o.y = +(o.y + (e.clientY - drag.y) / k).toFixed(2); drag.x = e.clientX; drag.y = e.clientY; applyLayout(); const el = root.querySelector(ITEMS_LO[drag.id][0]), r = el?.getBoundingClientRect(); if (r) { const dx = r.left < 0 ? -r.left : r.right > innerWidth ? innerWidth - r.right : 0, dy = r.top < 0 ? -r.top : r.bottom > innerHeight ? innerHeight - r.bottom : 0; if (dx || dy) { o.x = +(o.x + dx / k * sg).toFixed(2); o.y = +(o.y + dy / k).toFixed(2); applyLayout(); } } });
  const end = (e) => { if (drag && e.pointerId === drag.pid) drag = null; }; dim.addEventListener('pointerup', end); dim.addEventListener('pointercancel', end);
  sld.oninput = () => { if (!sel) return; get(sel).s = +sld.value; out.textContent = Math.round(sld.value * 100) + '%'; applyLayout(); };
  const done = () => { for (const k of Object.keys(L)) { const o = L[k]; if (!o.x && !o.y && (!o.s || o.s === 1)) delete L[k]; } G.setSetting('layout', L); root.classList.remove('lyedit'); root.querySelectorAll('[data-ly]').forEach((e) => { delete e.dataset.ly; e.classList.remove('lysel'); }); dim.remove(); G.setPaused(was); ed = null; applyLayout(); };
  dim.append(h('div.lyt', 'Kéo nút để dời chỗ. Chạm vào nút rồi kéo thanh trượt để đổi cỡ.'), h('div.lybar', name, h('div.sld', sld, out), btn('Mặc định', { cls: 'small.ghost', on: () => { for (const k of Object.keys(L)) delete L[k]; applyLayout(); mark(); } }), btn('Xong', { cls: 'small.main', icon: 'check', on: done })));
  tag(); root.classList.add('lyedit'); root.append(dim); ed = { done }; mark();
}
G.bus.on('game:start', () => setTimeout(applyLayout, 0)); G.bus.on('resize', applyLayout); G.bus.on('settings', ({ k }) => { if (k === 'leftHand' || k === 'layout') applyLayout(); });
