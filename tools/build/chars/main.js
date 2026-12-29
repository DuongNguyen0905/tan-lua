// Dựng trọn gói nhân vật: khung người + mảnh ghép, thú, quái, ảnh vẽ chung. Trả về {json, atlas, report}.
import * as THREE from 'three';
import { Bytes, D2R, FPS, MON, M4, R4, Rig, Src, V3, bakeAO, bytesToB64, encodeMesh, gap, gather, loadImg, mapData, pickJoints, putClip, putRig, sample, skinBox, smooth, soup, urlOf } from './bake.js';
import { BEASTS, HUMAN, PAINT, PARTS } from './defs.js';
const srgb = (c) => c.convertLinearToSRGB();
function texel(t, u, v) { u -= Math.floor(u); v -= Math.floor(v); if (t.flip) v = 1 - v; const x = Math.min(t.w - 1, u * t.w | 0), y = Math.min(t.h - 1, v * t.h | 0), k = (y * t.w + x) * 4; return [t.d[k] / 255, t.d[k + 1] / 255, t.d[k + 2] / 255]; }
const HSL = new THREE.Color(), H = {};
/** Đổi màu một điểm theo nhóm ô của bảng màu KayKit (xem PAINT trong defs.js). */
function paint(P, c) {
  HSL.setRGB(c.r, c.g, c.b).getHSL(H); const h = H.h * 360, skin = h > 14 && h < 40 && H.s > .45 && H.l > .56, g = skin ? P.skin : H.s < .2 ? P.steel : h > 14 && h < 40 ? P.leather : P.cloth;
  if (g) { HSL.setHSL(g[0] / 360, g[1], Math.min(.94, g[2] + H.l * g[3])); c.r = HSL.r; c.g = HSL.g; c.b = HSL.b; } return c;
}
const similarity = (k, ry, dx = 0, dy = 0, dz = 0) => M4().makeTranslation(dx, dy, dz).multiply(M4().makeRotationY(ry * D2R)).multiply(M4().makeScale(k, k, k));
export async function bakeAll(only) {
  const w = new Bytes(4 << 20), out = { v: 1, rigs: {}, parts: {} }, rep = { log: [], size: {} }, want = (id) => !only || new RegExp(only).test(id);
  if (want('human')) await human(w, out, rep);
  const atlas = await layoutAtlas(); for (const [id, d] of Object.entries(BEASTS)) if (want(id)) { const p0 = w.p; await beast(w, out, rep, id, d, atlas); rep.size[id] = w.p - p0; }
  const img = atlas.cv ? await atlas.cv.convertToBlob({ type: 'image/webp', quality: .82 }) : null;
  return { json: JSON.stringify({ ...out, data: bytesToB64(w.bytes) }), atlas: img ? bytesToB64(new Uint8Array(await img.arrayBuffer())) : null, rep, bytes: w.p };
}
async function human(w, out, rep) {
  const p0 = w.p, src = await Src.load(HUMAN.src), J = pickJoints([src], HUMAN.keep), rig = new Rig(src, J, M4()), R = 3, meta = { ...putRig(w, rig), R, fps: FPS.s, c: {} }; rep.log.push('người: ' + J.list.length + ' khớp');
  for (const n of HUMAN.clips) { const C = sample(src, rig, n), e = putClip(w, rig, C, R); meta.c[n] = [+C.dur.toFixed(4), C.n, e.at, e.m, gap(C.F) < .12 ? 1 : 0]; } rep.size.human_clips = w.p - p0;
  src.start('Idle'); src.at(0); const idle = rig.local(src), pal = rig.palette(idle), box = new THREE.Box3(); out.rigs.human = meta; const p1 = w.p;
  const cols = (mt, u, c) => { if (mt.name === 'Glow') return { r: 1, g: .93, b: .35, glow: 1 }; const t = texel(mapData(mt.map), u[0], u[1]); return { r: t[0], g: t[1], b: t[2] }; };
  for (const [slot, L] of Object.entries(PARTS)) for (const [id, d] of Object.entries(L)) { const s = await Src.load(d.src), re = new RegExp(d.re), JJ = { list: J.list, idx: J.idx }, rg = new Rig(s, JJ, M4()), o = gather(s, rg, soup(), (m) => re.test(m.name), d.paint ? (...a) => { const c = cols(...a); return c.glow ? c : paint(PAINT[d.paint], c); } : cols), occ = gather(s, rg, soup(), (m) => m.isSkinnedMesh && !re.test(m.name), cols); bakeAO(o, .75, [occ]); if (slot === 'body') skinBox(o, pal, box); out.parts[slot + ':' + id] = encodeMesh(w, o); }
  meta.box = [R4(box.min.toArray()), R4(box.max.toArray())]; rep.size.human_parts = w.p - p1;
}
const ATLAS = { W: 2048, H: 1024 };
async function layoutAtlas() {
  const cv = new OffscreenCanvas(ATLAS.W, ATLAS.H), x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, ATLAS.W, ATLAS.H); const cell = {}; let bx = 0, sx = 0, sy = 512; const list = Object.entries(BEASTS).filter(([, d]) => d.src[0] === 'm'); list.sort((a, b) => (b[1].tex ?? 256) - (a[1].tex ?? 256));
  for (const [id, d] of list) { const s = d.tex ?? 256, n = d.src.slice(2), im = await loadImg(urlOf(MON + `Textures/${n}_Texture.png`)); let cx, cy; if (s === 512) { cx = bx; cy = 0; bx += 512; } else { cx = sx; cy = sy; sx += 256; if (sx >= ATLAS.W) { sx = 0; sy += 256; } } x.imageSmoothingQuality = 'high'; x.drawImage(im.im, cx, cy, s, s); cell[id] = { x: cx, y: cy, s, im }; }
  return { cv, cell };
}
async function beast(w, out, rep, id, d, atlas) {
  const src = await Src.load(d.src); for (const [mn, bn] of Object.entries(d.rebind ?? {})) for (const m of src.meshes) if (m.name === mn) { m.skeleton = { bones: [src.bone.get(bn)], boneInverses: [] }; const k = 0, J = m.geometry.attributes.skinIndex, W = m.geometry.attributes.skinWeight; for (let i = 0; i < J.count; i++) { J.setXYZW(i, k, 0, 0, 0); W.setXYZW(i, 1, 0, 0, 0); } }
  const J = pickJoints([src], d.keep, d.drop); src.start(src.clips.has(d.clips.idle) ? d.clips.idle : [...src.clips.keys()][0]); src.at(0);
  // đo chiều cao đứng yên rồi mới định tỉ lệ
  const raw = new Rig(src, J, M4()), g0 = gather(src, raw, soup(), null, () => ({ r: 1, g: 1, b: 1 })), b0 = skinBox(g0, raw.palette(raw.local(src))), k = d.h / (b0.max.y - b0.min.y), S = similarity(k, d.ry ?? 0, 0, -b0.min.y * k, d.dz ?? 0), rig = new Rig(src, J, S), R = Math.max(2, d.h * 2.5), meta = { ...putRig(w, rig), R, fps: FPS[d.src[0]], c: {} };
  const cell = atlas.cell[id], c = new THREE.Color(), tex = cell?.im; const cols = (mt, u, _c, m, VC, i) => { if (tex) { const t = texel({ ...tex, flip: true }, u[0], u[1]); return { r: 1, g: 1, b: 1, glow: d.glowAt?.(t, u) ?? 0 }; } c.copy(mt.color); if (src.fbx) srgb(c); srgb(c); const o = d.mat?.[mt.name]; if (o?.c != null) srgb(c.set(o.c)); return { r: c.r, g: c.g, b: c.b, glow: o?.glow ?? 0, tint: o?.tint ?? 0 }; };
  const uvOf = tex ? (u) => { const e = .5 / cell.s, f = (v) => Math.min(1 - e, Math.max(e, v)); return [(cell.x + f(u[0]) * cell.s) / ATLAS.W, (cell.y + f(1 - u[1]) * cell.s) / ATLAS.H]; } : null;
  let o = gather(src, rig, soup(), null, cols, uvOf); if (d.crease) o = smooth(o, d.crease); if (!uvOf) o.uv = null; else if (!o.uv.length) o.uv = null; bakeAO(o, d.ao ?? .7); const m = out.parts[id] = encodeMesh(w, o); out.rigs[id] = meta;
  const p1 = w.p, gaps = []; for (const [nm, ref] of Object.entries(d.clips)) { const n = Array.isArray(ref) ? ref[0] : ref; if (!src.clips.has(n)) continue; const C = sample(src, rig, n, ref[1]?.fps ? ref[1] : {}), e = putClip(w, rig, C, R); const gp = gap(C.F); meta.c[nm] = [+C.dur.toFixed(4), C.n, e.at, e.m, gp < .12 ? 1 : 0]; gaps.push(nm + ':' + gp.toFixed(2)); }
  src.start(d.clips.idle); src.at(0); const bx = skinBox(o, rig.palette(rig.local(src))); meta.box = [R4(bx.min.toArray()), R4(bx.max.toArray())];
  rep.log.push(`${id}: ${J.list.length} khớp, ${m.n} đỉnh, ${m.i / 3} tam giác, k=${m.k}, tỉ lệ ${k.toFixed(4)}, chuyển động ${(w.p - p1) / 1024 | 0} KB, hộp ${meta.box[0].map((v) => v.toFixed(2))} → ${meta.box[1].map((v) => v.toFixed(2))} | ${gaps.join(' ')}`);
}
