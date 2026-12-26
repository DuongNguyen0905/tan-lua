// NƯỚNG NHÂN VẬT ĐỘNG (chạy trong trình duyệt): đọc glb/fbx nguồn, rút khớp thừa, đổi về mét + hướng +z, lấy mẫu chuyển động, gộp màu, AO, rồi mã hoá.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { bytesToB64 } from '/js/engine/pack.js';
import { Bytes, encodeClip, encodeMesh } from './encode.js';
import { BEASTS, HUMAN, PARTS } from './defs.js';
const MON = 'packs/quaternius-quaternius-textured-cute-monster-pack/Cute Animated Monsters - Aug 2020/';
const DIR = { a: 'packs/quaternius-quaternius-animated-animals/', m: MON + 'FBX/', o: 'packs/quaternius-quaternius-lowpoly-animated-monsters/Animated Monster Pack by @Quaternius/FBX/', f: 'packs/quaternius-quaternius-animated-fish/Animated Fish Pack by @Quaternius/FBX/', k: 'KayKit-Character-Pack-Adventures-1.0/addons/kaykit_character_pack_adventures/Characters/gltf/', s: 'KayKit-Character-Pack-Skeletons-1.0/addons/kaykit_character_pack_skeletons/Characters/gltf/' };
const EXT = { a: '.glb', m: '.fbx', o: '.fbx', f: '.fbx', k: '.glb', s: '.glb' };
const urlOf = (p) => '/src/' + p.split('/').map(encodeURIComponent).join('/');
const M4 = () => new THREE.Matrix4(), V3 = (x, y, z) => new THREE.Vector3(x, y, z), Q4 = () => new THREE.Quaternion(), D2R = Math.PI / 180;
const cache = new Map();
/** Một nguồn đã tải: cây gốc, chuyển động theo tên gọn, khớp theo tên và ma trận gắn da nghịch đảo. */
export class Src {
  static load(ref) { if (!cache.has(ref)) cache.set(ref, (async () => { const [g, n] = ref.split(':'), url = urlOf(DIR[g] + n + EXT[g]); let root, clips; if (EXT[g] === '.fbx') { root = await new FBXLoader().loadAsync(url); clips = root.animations; } else { const q = await new GLTFLoader().loadAsync(url); root = q.scene; clips = q.animations; } return new Src(ref, root, clips); })()); return cache.get(ref); }
  constructor(ref, root, clips) {
    this.ref = ref; this.fbx = EXT[ref[0]] === '.fbx'; this.root = root; this.clips = new Map(); for (const c of clips) { const n = c.name.split('|').pop(); if (!this.clips.has(n) || !c.name.includes('|')) this.clips.set(n, c); }
    this.rest = []; root.traverse((o) => this.rest.push([o, o.position.clone(), o.quaternion.clone(), o.scale.clone()])); root.updateMatrixWorld(true); this.mixer = new THREE.AnimationMixer(root);
    this.meshes = []; this.bone = new Map(); this.ib = new Map(); root.traverse((o) => { if (o.isBone && !this.bone.has(o.name)) this.bone.set(o.name, o); }); root.traverse((o) => { if (o.isMesh) this.meshes.push(o); if (o.isSkinnedMesh) o.skeleton.bones.forEach((b, i) => { if (!this.ib.has(b.name)) this.ib.set(b.name, o.skeleton.boneInverses[i].clone()); }); });
  }
  start(name) { this.mixer.stopAllAction(); for (const [o, p, q, s] of this.rest) { o.position.copy(p); o.quaternion.copy(q); o.scale.copy(s); } const c = this.clips.get(name); if (!c) throw new Error(this.ref + ' thiếu clip ' + name); const a = this.act = this.mixer.clipAction(c); a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; a.play(); return c; }
  at(t) { this.act.reset().play(); this.mixer.update(Math.min(t, this.act.getClip().duration - 1e-5)); this.root.updateMatrixWorld(true); }
  rigidBone(m) { let p = m.parent; while (p && !p.isBone) p = p.parent; return p; }
}
/** Khớp cần giữ: khớp có gắn da, khớp trong danh sách keep, và tổ tiên là khớp của chúng. Trả về [{name, parent, bone}] cha trước con. */
function pickJoints(srcs, keep = [], drop = []) {
  const src = srcs[0], use = new Set(keep.map((n) => THREE.PropertyBinding.sanitizeNodeName(n))); for (const s of srcs) for (const m of s.meshes) { if (m.isSkinnedMesh) { const J = m.geometry.attributes.skinIndex, W = m.geometry.attributes.skinWeight; for (let i = 0; i < J.count; i++) for (let k = 0; k < 4; k++) if (W.getComponent(i, k) > .02) use.add(m.skeleton.bones[J.getComponent(i, k)].name); } else { const b = s.rigidBone(m); if (b) use.add(b.name); } }
  const anc = (b) => { let p = b.parent; while (p && !(p.isBone && src.bone.get(p.name) === p)) p = p.parent; return p?.isBone ? p : null; }; for (const n of [...use]) { let b = anc(src.bone.get(n)); while (b) { use.add(b.name); b = anc(b); } } for (const d of drop) use.delete(d);
  const out = [], idx = new Map(); src.root.traverse((o) => { if (!o.isBone || src.bone.get(o.name) !== o || !use.has(o.name)) return; let p = anc(o); while (p && !use.has(p.name)) p = anc(p); idx.set(o.name, out.length); out.push({ name: o.name, parent: p ? idx.get(p.name) : -1 }); }); return { list: out, idx };
}
/** Khung xương chuẩn hoá: S đổi thế giới nguồn về mét; mỗi khớp có ma trận nghỉ (bind) không còn tỉ lệ. */
class Rig {
  constructor(src, J, S) {
    this.J = J; this.S = S; this.C = []; this.bind = []; this.inv = []; const p = V3(), q = Q4(), s = V3(), k0 = new THREE.Vector3().setFromMatrixScale(S).x; // một số thú có khung phóng ×100 so với lưới: gộp tỉ lệ đó vào lưới
    const j0 = J.list[0], ib0 = src.ib.get(j0.name), sc = (m) => new THREE.Vector3().setFromMatrixScale(m).x; let g = ib0 ? sc(src.bone.get(j0.name).matrixWorld) / sc(ib0.clone().invert()) : 1; if (g > .5 && g < 2) g = 1; this.Sb = S.clone().multiply(M4().makeScale(g, g, g)); const k = k0 * g; for (const j of J.list) { const ib = src.ib.get(j.name), W = ib ? ib.clone().invert() : src.bone.get(j.name).matrixWorld.clone(); W.decompose(p, q, s); if (W.determinant() < 0) console.log('gương', src.ref, j.name); const c = M4().makeScale(1 / (k * s.x), 1 / (k * s.y), 1 / (k * s.z)); this.C.push(c); const B = this.Sb.clone().multiply(W).multiply(c); this.bind.push(B); this.inv.push(B.clone().invert()); }
    this.loc = J.list.map((j, i) => { const L = j.parent < 0 ? this.bind[i].clone() : this.inv[j.parent].clone().multiply(this.bind[i]); L.decompose(p, q, s); return { p: p.clone(), q: q.clone(), s: s.clone() }; });
  }
  /** Tư thế hiện tại của nguồn → mảng {p,q,s} cục bộ. */
  local(src) { const W = this.J.list.map((j, i) => this.S.clone().multiply(src.bone.get(j.name).matrixWorld).multiply(this.C[i])); return this.J.list.map((j, i) => { const L = j.parent < 0 ? W[i].clone() : W[j.parent].clone().invert().multiply(W[i]), p = V3(), q = Q4(), s = V3(); L.decompose(p, q, s); return { p, q, s }; }); }
  world(loc) { const W = []; this.J.list.forEach((j, i) => { const L = M4().compose(loc[i].p, loc[i].q, loc[i].s); W.push(j.parent < 0 ? L : W[j.parent].clone().multiply(L)); }); return W; }
  palette(loc) { return this.world(loc).map((w, i) => w.multiply(this.inv[i])); }
}
const texCache = new Map();
async function loadImg(url) { if (texCache.has(url)) return texCache.get(url); const im = await createImageBitmap(await (await fetch(url)).blob()), c = new OffscreenCanvas(im.width, im.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const r = { w: im.width, h: im.height, d: x.getImageData(0, 0, im.width, im.height).data, im }; texCache.set(url, r); return r; }
function mapData(t) { if (t.userData.px) return t.userData.px; const im = t.image, c = new OffscreenCanvas(im.width, im.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); return t.userData.px = { w: im.width, h: im.height, d: x.getImageData(0, 0, im.width, im.height).data, flip: t.flipY }; }
const soup = () => ({ pos: [], nrm: [], col: [], uv: [], glow: [], tint: [], skin: [], idx: [] });
/** Gom lưới của nguồn (đã đưa về không gian gắn da chuẩn). matOf(tên vật liệu, màu) → {c, glow, tint}. */
function gather(src, rig, o, filter, colorOf, uvOf) {
  const v = V3(), n = V3(), c = new THREE.Color(); for (const m of src.meshes) {
    if (filter && !filter(m)) continue; const g = m.geometry, P = g.attributes.position, N = g.attributes.normal, UV = g.attributes.uv, VC = g.attributes.color, J = g.attributes.skinIndex, W = g.attributes.skinWeight; let B, names, one = -1;
    if (m.isSkinnedMesh) { B = rig.Sb.clone().multiply(m.bindMatrix); names = m.skeleton.bones.map((b) => rig.J.idx.get(b.name) ?? -1); } else { const b = src.rigidBone(m); one = rig.J.idx.get(b.name); const W0 = src.ib.has(b.name) ? src.ib.get(b.name).clone().invert() : b.matrixWorld.clone(), L = M4(); L.copy(m.matrix); let p = m.parent; while (p !== b) { L.premultiply(p.matrix); p = p.parent; } B = rig.Sb.clone().multiply(W0).multiply(L); }
    const nm = new THREE.Matrix3().getNormalMatrix(B), flip = B.determinant() < 0, mats = [].concat(m.material), groups = g.groups.length && mats.length > 1 ? g.groups : [{ start: 0, count: Infinity, materialIndex: 0 }], I = g.index, total = I ? I.count : P.count;
    for (const gr of groups) { const mt = mats[gr.materialIndex] ?? mats[0], base = new Map(), end = Math.min(total, gr.start + gr.count); const vert = (i) => { let j = base.get(i); if (j !== undefined) return j; j = o.pos.length / 3; base.set(i, j); v.fromBufferAttribute(P, i).applyMatrix4(B); o.pos.push(v.x, v.y, v.z); n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); o.nrm.push(n.x, n.y, n.z); const u = UV ? [UV.getX(i), UV.getY(i)] : [0, 0]; const q = colorOf(mt, u, c, m, VC, i); o.col.push(q.r, q.g, q.b); o.glow.push(q.glow ?? 0); o.tint.push(q.tint ?? 0); if (uvOf) o.uv.push(...uvOf(u)); let s = []; if (one >= 0) s = [[one, 1]]; else { const acc = new Map(); for (let k = 0; k < 4; k++) { const w = W.getComponent(i, k); if (w > 0) { const b = names[J.getComponent(i, k)]; if (b >= 0) acc.set(b, (acc.get(b) ?? 0) + w); } } s = [...acc]; } o.skin.push(s); return j; };
      for (let i = gr.start; i < end; i += 3) { const a = vert(I ? I.getX(i) : i), b = vert(I ? I.getX(i + 1) : i + 1), d = vert(I ? I.getX(i + 2) : i + 2); flip ? o.idx.push(a, d, b) : o.idx.push(a, b, d); } }
  } return o;
}
/** Làm mượt pháp tuyến theo góc gãy (độ), tính theo vị trí trùng nhau. */
function smooth(o, deg) {
  const cos = Math.cos(deg * D2R), n = o.idx.length / 3, F = [], at = new Map(), key = (i) => o.pos.slice(i * 3, i * 3 + 3).map((x) => Math.round(x * 2e4)).join(), a = V3(), b = V3(), c = V3(), P = (i) => V3(o.pos[i * 3], o.pos[i * 3 + 1], o.pos[i * 3 + 2]); const keys = []; for (let i = 0; i < o.pos.length / 3; i++) keys.push(key(i));
  for (let t = 0; t < n; t++) { a.copy(P(o.idx[t * 3])); b.copy(P(o.idx[t * 3 + 1])).sub(a); c.copy(P(o.idx[t * 3 + 2])).sub(a); const x = b.clone().cross(c), ar = x.length(); F.push({ n: x.normalize(), ar }); for (let k = 0; k < 3; k++) { const q = keys[o.idx[t * 3 + k]]; if (!at.has(q)) at.set(q, []); at.get(q).push(t); } }
  const r = soup(); r.uv = []; for (let t = 0; t < n; t++) for (let k = 0; k < 3; k++) { const i = o.idx[t * 3 + k], s = V3(0, 0, 0); for (const f of at.get(keys[i])) if (F[f].n.dot(F[t].n) >= cos) s.addScaledVector(F[f].n, F[f].ar); s.normalize(); r.idx.push(r.pos.length / 3); r.pos.push(...o.pos.slice(i * 3, i * 3 + 3)); r.nrm.push(s.x, s.y, s.z); r.col.push(...o.col.slice(i * 3, i * 3 + 3)); r.glow.push(o.glow[i]); r.tint.push(o.tint[i]); if (o.uv.length) r.uv.push(o.uv[i * 2], o.uv[i * 2 + 1]); r.skin.push(o.skin[i]); } return r;
}
/** AO: chiếu bóng từ nhiều hướng nửa trên, đo phần bị che. occ: các lưới che thêm. Kết quả ghi vào o.ao. */
function bakeAO(o, k = .8, occ = []) {
  const all = [o, ...occ], n = o.pos.length / 3, sum = new Float32Array(n), wt = new Float32Array(n), R = 96, box = new THREE.Box3(), v = V3(); for (const a of all) for (let i = 0; i < a.pos.length; i += 3) box.expandByPoint(v.set(a.pos[i], a.pos[i + 1], a.pos[i + 2])); const c = box.getCenter(V3()), rad = box.getSize(V3()).length() / 2 || 1, D = 44, buf = new Float32Array(R * R), u = V3(), w = V3(), d = V3();
  for (let s = 0; s < D; s++) { const y = 1 - (s + .5) / D * 1.35, a = s * 2.39996, r = Math.sqrt(Math.max(0, 1 - y * y)); d.set(Math.cos(a) * r, y, Math.sin(a) * r); u.set(d.z, 0, -d.x); if (u.lengthSq() < 1e-4) u.set(1, 0, 0); u.normalize(); w.crossVectors(d, u); buf.fill(-1e9); const pr = (q, i) => { const x = q.pos[i * 3] - c.x, yy = q.pos[i * 3 + 1] - c.y, z = q.pos[i * 3 + 2] - c.z; return [((x * u.x + yy * u.y + z * u.z) / rad * .5 + .5) * (R - 1), ((x * w.x + yy * w.y + z * w.z) / rad * .5 + .5) * (R - 1), (x * d.x + yy * d.y + z * d.z) / rad]; };
    for (const q of all) { const p = []; for (let i = 0; i < q.pos.length / 3; i++) p.push(pr(q, i)); for (let t = 0; t < q.idx.length; t += 3) { const A = p[q.idx[t]], B = p[q.idx[t + 1]], E = p[q.idx[t + 2]], ar = (B[0] - A[0]) * (E[1] - A[1]) - (E[0] - A[0]) * (B[1] - A[1]); if (Math.abs(ar) < 1e-6) continue; const x0 = Math.max(0, Math.floor(Math.min(A[0], B[0], E[0]))), x1 = Math.min(R - 1, Math.ceil(Math.max(A[0], B[0], E[0]))), y0 = Math.max(0, Math.floor(Math.min(A[1], B[1], E[1]))), y1 = Math.min(R - 1, Math.ceil(Math.max(A[1], B[1], E[1]))); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const w1 = ((x - A[0]) * (E[1] - A[1]) - (E[0] - A[0]) * (y - A[1])) / ar, w2 = ((B[0] - A[0]) * (y - A[1]) - (x - A[0]) * (B[1] - A[1])) / ar; if (w1 < -.02 || w2 < -.02 || w1 + w2 > 1.02) continue; const z = A[2] + (B[2] - A[2]) * w1 + (E[2] - A[2]) * w2, i = y * R + x; if (z > buf[i]) buf[i] = z; } } }
    for (let i = 0; i < n; i++) { const f = Math.max(0, o.nrm[i * 3] * d.x + o.nrm[i * 3 + 1] * d.y + o.nrm[i * 3 + 2] * d.z) + .05, q = pr(o, i), z = buf[Math.round(q[1]) * R + Math.round(q[0])]; wt[i] += f; if (z < q[2] + .055) sum[i] += f; } }
  o.ao = new Float32Array(n); for (let i = 0; i < n; i++) o.ao[i] = Math.max(.25, 1 - (1 - Math.pow(sum[i] / Math.max(1e-4, wt[i]), .85)) * k); return o;
}
/** Tư thế → hộp bao của lưới. */
function skinBox(o, pal, box = new THREE.Box3()) { const v = V3(), a = V3(), t = V3(); for (let i = 0; i < o.pos.length / 3; i++) { v.set(o.pos[i * 3], o.pos[i * 3 + 1], o.pos[i * 3 + 2]); a.set(0, 0, 0); let s = 0; for (const [j, w] of o.skin[i]) { a.addScaledVector(t.copy(v).applyMatrix4(pal[j]), w); s += w; } box.expandByPoint(a.divideScalar(s || 1)); } return box; }
const FPS = { a: 24, m: 24, o: 24, f: 24, k: 30, s: 30 };
/** Lấy mẫu một chuyển động thành mảng theo khớp. */
function sample(src, rig, name, o = {}) {
  const c = src.start(name), fps = o.fps ?? FPS[src.ref[0]], t0 = o.from ?? 0, t1 = o.to ?? c.duration, n = Math.max(2, Math.min(255, Math.round((t1 - t0) * fps) + 1)), F = []; for (let f = 0; f < n; f++) { src.at(t0 + (t1 - t0) * f / (n - 1)); F.push(rig.local(src)); } return { n, dur: t1 - t0, F };
}
const fixSign = (F) => { for (let j = 0; j < F[0].length; j++) for (let f = 1; f < F.length; f++) if (F[f][j].q.dot(F[f - 1][j].q) < 0) { const q = F[f][j].q; q.set(-q.x, -q.y, -q.z, -q.w); } };
function gap(F) { let m = 0; const a = F[0], b = F[F.length - 1]; for (let j = 0; j < a.length; j++) m = Math.max(m, a[j].q.angleTo(b[j].q), a[j].p.distanceTo(b[j].p) * 2); return m; }
function putClip(w, rig, C, R, tolK = 1) {
  fixSign(C.F); const tr = [], n = C.n; rig.J.list.forEach((j, i) => { const q = new Float32Array(n * 4), p = new Float32Array(n * 3), s = new Float32Array(n * 3); C.F.forEach((L, f) => { L[i].q.toArray(q, f * 4); L[i].p.toArray(p, f * 3); L[i].s.toArray(s, f * 3); }); const r = rig.loc[i]; tr.push({ j: i, kind: 'q', a: q, rest: r.q.toArray(), tol: .006 * tolK }, { j: i, kind: 'p', a: p, rest: r.p.toArray(), tol: .0025 * tolK * (R / 2) }, { j: i, kind: 's', a: s, rest: r.s.toArray(), tol: .008 }); }); return encodeClip(w, tr, n, R);
}
const R4 = (a) => [...a].map((v) => +v.toFixed(4));
function putRig(w, rig) { w.align(4); const o = w.p; for (const l of rig.loc) { for (const v of l.p.toArray()) w.f32(v); for (const v of l.q.toArray()) w.f32(v); } return { j: rig.J.list.map((j) => j.name).join(), p: rig.J.list.map((j) => j.parent), o }; }
export { M4, V3, Q4, D2R, Rig, pickJoints, gather, smooth, bakeAO, skinBox, sample, gap, putClip, putRig, loadImg, mapData, soup, urlOf, MON, R4, Bytes, encodeMesh, bytesToB64, FPS };
