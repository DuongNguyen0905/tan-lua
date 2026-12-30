// TÀI NGUYÊN: tải gói mô hình tĩnh + ảnh icon, tạo mesh; nhân vật động nằm ở engine/char.js.
import * as THREE from 'three';
import { G } from '../core/g.js';
import { b64ToBytes, decodeModel, fetchJson } from './pack.js';
import { createChar, loadChars } from './char.js';
import { ITEMS } from '../data/items.js';
import { STRUCTS } from '../data/structures.js';
export const PACKS = ['world', 'build', 'dungeon', 'items', 'house']; // assets/m_<tên>.json
const base = new URL('../../assets/', import.meta.url).href;
const assets = G.register({
  id: 'assets', meta: new Map(), geos: new Map(), miss: new Set(), ic: null,
  async boot(prog = () => {}) {
    const got = {}, tot = {}, upd = () => { let a = 0, b = 0; for (const k in tot) { a += Math.min(got[k] ?? 0, tot[k]); b += tot[k]; } prog(b ? a / b : 0, 'Đang chở đồ lên đảo…'); }, sizes = await fetch(base + 'sizes.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
    const one = async (f) => { tot[f] = sizes[f] ?? 1e6; const j = await fetchJson(base + f, (n) => { got[f] = n; upd(); }); got[f] = tot[f]; upd(); return j; };
    const jobs = PACKS.map((n) => one(`m_${n}.json`).then((j) => { const b = b64ToBytes(j.data); for (const [id, m] of Object.entries(j.models)) this.meta.set(id, { m, b }); }).catch((e) => console.warn('Thiếu gói mô hình', n, e.message)));
    jobs.push(one('icons.json').then((j) => { this.ic = { ...j, url: base + 'icons.webp' }; const im = new Image(); im.src = this.ic.url; return im.decode().catch(() => {}); }).catch(() => {}), loadChars(one, base).catch((e) => console.warn('Thiếu gói nhân vật', e.message)));
    await Promise.all(jobs);
  },
  has(id) { return this.meta.has(id); },
  geo(id) {
    let g = this.geos.get(id); if (g) return g; const e = this.meta.get(id);
    if (e) { g = decodeModel(e.m, e.b, e.m.o); g.userData.solid = e.m.solid; } else { if (!this.miss.has(id)) { this.miss.add(id); console.warn('Thiếu mô hình', id); } g = crate(id); } this.geos.set(id, g); return g;
  },
  box(id) { const b = this.geo(id).boundingBox; return { min: b.min.toArray(), max: b.max.toArray(), size: b.getSize(new THREE.Vector3()).toArray() }; },
  mesh(id, o = {}) { const m = new THREE.Mesh(this.geo(id), o.single || o.tint != null || o.glow != null || o.snow || o.double || o.occlude === false ? G.mat.single(o) : G.mat.prop); m.castShadow = m.receiveShadow = o.shadow !== false; m.name = id; return m; },
  /** id = vật phẩm, công trình hoặc mã mô hình → ô trong ảnh icon */
  iconData(id) { const c = this.ic; if (!c) return null; let k = c.ids[id]; if (k === undefined && STRUCTS[id]) k = c.ids['s_' + id]; if (k === undefined) k = c.ids[ITEMS[id]?.m ?? STRUCTS[id]?.m]; if (k === undefined) return null; const s = c.size; return { url: c.url, x: k % c.cols * s, y: Math.floor(k / c.cols) * s, w: s, h: s, W: c.cols * s, H: c.rows * s }; },
  /** HTML một icon, co giãn theo cỡ chữ (1em). */
  icon(id, cls = '') { const d = this.iconData(id); if (!d) return `<i class="ico ico-x ${cls}"></i>`; const p = (a, W, w) => (W === w ? 0 : a / (W - w) * 100).toFixed(3), flt = ITEMS[id]?.iconFilter ? `;filter:${ITEMS[id].iconFilter}` : ''; return `<i class="ico ${cls}" style="background-image:url('${d.url}');background-size:${d.W / d.w * 100}% ${d.H / d.h * 100}%;background-position:${p(d.x, d.W, d.w)}% ${p(d.y, d.H, d.h)}%${flt}"></i>`; },
  char(m, o) { return createChar(m, o); },
});
function crate(id) { const s = /^(i_|w_)/.test(id) ? .35 : .9, g = new THREE.BoxGeometry(s, s, s); g.translate(0, s / 2, 0); const n = g.getAttribute('position').count, c = new Uint8Array(n * 4), a = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { c.set([150, 140, 124, 255], i * 4); a.set([0, 235, 0, 0], i * 4); } g.setAttribute('color', new THREE.BufferAttribute(c, 4, true)); g.setAttribute('aux', new THREE.BufferAttribute(a, 4, true)); g.deleteAttribute('uv'); g.computeBoundingBox(); g.computeBoundingSphere(); return g; }
export default assets;
