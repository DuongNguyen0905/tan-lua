// Vẽ bản đồ nhìn từ trên xuống để soát bộ sinh đảo (chạy trong node, không cần trình duyệt).
//  node tools/mapview.mjs <seed> <out.png> [--kind island|arena|abyss] [--scale 2] [--props] [--crop x,z,r] [--grid]
import zlib from 'node:zlib'; import fs from 'node:fs'; import { registerHooks } from 'node:module'; import { pathToFileURL, fileURLToPath } from 'node:url'; import path from 'node:path';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), THREE_URL = pathToFileURL(path.join(ROOT, 'vendor/three.module.min.js')).href;
registerHooks({ resolve: (s, c, next) => (s === 'three' ? { url: THREE_URL, shortCircuit: true } : next(s, c)) });
export const load = (p) => import(pathToFileURL(path.join(ROOT, 'js', p)).href);
/** PNG RGB 8 bit. */
export function png(w, h, rgb) {
  const crcT = new Int32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; }), crc = (b) => { let c = -1; for (const v of b) c = crcT[(c ^ v) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; }, chunk = (t, d) => { const o = Buffer.alloc(12 + d.length); o.writeUInt32BE(d.length, 0); o.write(t, 4, 'latin1'); d.copy(o, 8); o.writeUInt32BE(crc(o.subarray(4, 8 + d.length)), 8 + d.length); return o; };
  const raw = Buffer.alloc(h * (w * 3 + 1)); for (let y = 0; y < h; y++) Buffer.from(rgb.buffer, rgb.byteOffset + y * w * 3, w * 3).copy(raw, y * (w * 3 + 1) + 1); const hd = Buffer.alloc(13); hd.writeUInt32BE(w, 0); hd.writeUInt32BE(h, 4); hd[8] = 8; hd[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hd), chunk('IDAT', zlib.deflateSync(raw, { level: 6 })), chunk('IEND', Buffer.alloc(0))]);
}
const FONT = { A: 'eaeaa', B: 'cacac', C: '68886', D: 'caaac', E: 'e8c8e', F: 'e8c88', G: '68aa6', H: 'aaeaa', I: 'e444e', J: '222a4', K: 'aacaa', L: '8888e', M: 'aeeaa', N: 'caaaa', O: 'eaaae', P: 'eae88', Q: 'eaae2', R: 'eacaa', S: '68e2c', T: 'e4444', U: 'aaaae', V: 'aaaa4', W: 'aaeea', X: 'aa4aa', Y: 'aa444', Z: 'e248e', 0: 'eaaae', 1: '4c44e', 2: 'e2e8e', 3: 'e2e2e', 4: 'aae22', 5: 'e8e2e', 6: 'e8eae', 7: 'e2222', 8: 'eaeae', 9: 'eae2e', _: '0000e', '-': '00e00', '.': '00004', ' ': '00000' };
export class Img {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8Array(w * h * 3); }
  set(x, y, c, a = 1) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = (y * this.w + x) * 3; for (let k = 0; k < 3; k++) this.d[i + k] += (c[k] - this.d[i + k]) * a; }
  dot(x, y, r, c, a = 1) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + .5) this.set(x + i, y + j, c, a); }
  ring(x, y, r, c, a = 1) { const n = Math.ceil(r * 7); for (let i = 0; i < n; i++) this.set(x + Math.cos(i / n * 6.283) * r, y + Math.sin(i / n * 6.283) * r, c, a); }
  text(x, y, s, c, z = 2) { s = s.toUpperCase(); const w = s.length * 4 * z; x = Math.max(1, Math.min(this.w - w, x - w / 2)) | 0; y |= 0; for (let j = -1; j <= 5 * z; j++) for (let i = -1; i < w; i++) this.set(x + i, y + j, [10, 14, 12], .55); for (let q = 0; q < s.length; q++) { const g = FONT[s[q]] ?? FONT['-']; for (let j = 0; j < 5; j++) { const v = parseInt(g[j], 16); for (let i = 0; i < 4; i++) if (v & (8 >> i)) for (let a = 0; a < z; a++) for (let b = 0; b < z; b++) this.set(x + (q * 4 + i) * z + a, y + j * z + b, c); } } }
  save(f) { fs.writeFileSync(f, png(this.w, this.h, this.d)); }
}
const hex = (v) => [v >> 16 & 255, v >> 8 & 255, v & 255], mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** Vẽ một màn có lưới độ cao. */
export async function draw(L, { scale = 2, crop, props, grid } = {}) {
  const { BIOMES, BIOME_LIST } = await load('data/biomes.js'), s = L.size, r = crop?.[2] ?? s / 2, cx = crop?.[0] ?? 0, cz = crop?.[1] ?? 0, W = Math.round(r * 2 * scale), I = new Img(W, W), SEA = hex(0x2b7f9c), DEEP = hex(0x14506e);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const wx = cx - r + (x + .5) / scale, wz = cz - r + (y + .5) / scale, h = L.height(wx, wz), id = L.biomeAt(wx, wz), b = BIOMES[id], k = L.idx(wx, wz); let c = mix(hex(b.col.a), hex(b.col.b), .35);
    const nx = L.height(wx + 1, wz) - L.height(wx - 1, wz), nz = L.height(wx, wz + 1) - L.height(wx, wz - 1), sh = 1 - Math.max(-.5, Math.min(.5, (nx * .45 + nz * .45))) * .75; c = mix(c, hex(b.col.path), L.roads[k] / 255 * .9); if (L.solid[k]) c = mix(c, hex(b.col.cliff), .75); c = c.map((v) => v * sh * (.86 + Math.min(.3, Math.max(0, h) * .022)));
    if (h < 0) c = id === 'ash' ? mix([255, 120, 30], [190, 40, 10], Math.min(1, -h)) : id === 'sea' ? mix(SEA, DEEP, Math.min(1, -h / 4)) : mix(mix(hex(0x6fc3cf), hex(id === 'swamp' ? 0x4c5a34 : 0x2b7f9c), .4), DEEP, Math.min(.8, -h / 2)); if (h < 0 && h > -.85 && id !== 'ash') c = mix(c, [190, 220, 200], .22); for (let q = 0; q < 3; q++) I.d[(y * W + x) * 3 + q] = Math.max(0, Math.min(255, c[q]));
  }
  const X = (x) => (x - cx + r) * scale, Z = (z) => (z - cz + r) * scale;
  if (grid) for (let g = -240; g <= 240; g += 40) for (let q = 0; q < W; q++) { I.set(X(g), q, [0, 0, 0], .18); I.set(q, Z(g), [0, 0, 0], .18); }
  if (props) { const { PROPS } = await load('data/props.js'); for (const p of props) { const d = PROPS[p.id], c = d.fall ? [30, 80, 30] : d.tool === 'pick' ? [120, 120, 130] : d.light ? [255, 240, 120] : d.r > 0 ? [120, 80, 50] : p.id === 'flower_a' ? [240, 130, 190] : [150, 190, 80]; I.dot(X(p.x), Z(p.z), Math.max(0, Math.round((d.fall ? 1.5 : d.r || .3) * scale * .7)), c, .85); } }
  const COL = { start: [255, 255, 255], beacon: [255, 170, 60], gate: [200, 120, 255], dungeon: [120, 200, 255], camp: [255, 90, 80], village: [255, 230, 150], merchant: [140, 255, 170] };
  for (const l of L.landmarks) { const c = COL[l.type] ?? [235, 235, 220]; I.ring(X(l.x), Z(l.z), (l.pad ?? 4) * scale, c, .8); I.dot(X(l.x), Z(l.z), 3, c); I.set(X(l.x), Z(l.z), [0, 0, 0]); for (let q = 0; q < 7 * scale; q++) I.set(X(l.x) + Math.sin(l.yaw) * q, Z(l.z) + Math.cos(l.yaw) * q, c); }
  for (const l of L.landmarks) I.text(X(l.x), Z(l.z) + 6, l.id, COL[l.type] ?? [235, 235, 220], scale > 2.5 ? 2 : W > 800 ? 2 : 1);
  return I;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const A = { kind: 'island', scale: '2' }, pos = []; for (let i = 2; i < process.argv.length; i++) { const k = process.argv[i]; if (k.startsWith('--')) { const v = process.argv[i + 1]; A[k.slice(2)] = v === undefined || v.startsWith('--') ? '1' : (i++, v); } else pos.push(k); }
  const [seed = '7', out = 'map.png'] = pos, mk = { island: ['world/island.js', 'makeIsland'], arena: ['world/arena.js', 'makeArena'], abyss: ['world/abyss.js', 'makeAbyss'] }[A.kind], t0 = performance.now(), L = await (await load(mk[0]))[mk[1]]({ seedNum: +seed, mode: 'journey' }, {}, () => {}), t1 = performance.now(); let props;
  if (A.props) props = (await load('world/gen/scatter.js')).scatter(L, +seed); const I = await draw(L, { scale: +A.scale, crop: A.crop?.split(',').map(Number), props, grid: !!A.grid }); I.save(out);
  const area = {}; for (let k = 0; k < L.h.length; k++) if (L.h[k] > 0) area[L.bio[k]] = (area[L.bio[k]] ?? 0) + 1; const { BIOME_LIST } = await load('data/biomes.js');
  console.log(`seed ${seed}: sinh ${(t1 - t0).toFixed(0)} ms`, props ? `${props.length} vật` : '', JSON.stringify(Object.fromEntries(Object.entries(area).map(([k, v]) => [BIOME_LIST[k], v])))); if (L.stats) console.log(JSON.stringify(L.stats)); if (A.list) for (const l of L.landmarks) console.log(l.id.padEnd(16), l.type.padEnd(9), `${l.x.toFixed(0)},${l.z.toFixed(0)}`.padEnd(10), l.name, JSON.stringify(l.data ?? {}));
}
