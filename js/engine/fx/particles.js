// HẠT GPU: hai kho (mờ và sáng), mỗi kho một lần vẽ. JS chỉ ghi dữ liệu lúc hạt sinh ra; quỹ đạo, nảy, màu, cỡ, ánh sáng, sương đều tính trong vertex shader.
import * as THREE from 'three';
import { G } from '../../core/g.js';
import { BIOMES } from '../../data/biomes.js';
import { COMMON, U } from '../materials.js';
import { COLS, SPR } from './atlas.js';
export const NL = 6; // số đèn điểm chiếu lên hạt
const F = 24, CW = 64, KW = CW + 2, { random, sqrt, sin, cos, min, max, PI } = Math, TAU = PI * 2;
/** Đoạn GLSL dùng chung: ánh sáng tại một điểm, sương theo hệ số, kéo điểm về phía máy quay để không cắt vào đất. */
export const FXLIB = /* glsl */`
uniform vec3 uAmb; uniform vec4 uLP[${NL}]; uniform vec3 uLC[${NL}];
vec3 lightAt(vec3 p){ vec3 L = uAmb; for (int i = 0; i < ${NL}; i++) { vec4 q = uLP[i]; if (q.w > 0.) { float r = distance(q.xyz, p), c = clamp(1. - pow(r / q.w, 4.), 0., 1.); L += uLC[i] * c * c / max(pow(r, 1.6), .55); } } return L; }
vec4 fogKeep(vec3 p){ vec3 f = fogApply(vec3(0.), p); return vec4(f, 1. - dot(f, vec3(1.)) / max(dot(uFogCol, vec3(1.)), 1e-4)); }
vec4 pull(vec4 mv, float b){ vec4 c = projectionMatrix * mv, q = projectionMatrix * vec4(mv.xyz * (1. - b / max(length(mv.xyz), .1)), 1.); c.z = q.z / q.w * c.w; return c; }
`;
const VS = /* glsl */`${COMMON}${FXLIB}
uniform float uNow; uniform sampler2D tCurve; uniform vec2 uCv;
attribute vec4 a0, a1, a2, a3, a4, a5; varying vec2 vU; varying vec4 vC, vK; varying vec3 vF;
void main(){
  float age = uNow - a0.w, k = age / a1.w; if (k < 0. || k >= 1.) { gl_Position = vec4(2., 2., 2., 1.); vU = vec2(0.); vC = vK = vec4(0.); vF = vec3(0.); return; }
  int row = int(a4.y + .5) * 2; vec2 cu = vec2((k * ${CW - 1}. + .5) * uCv.x, (float(row) + .5) * uCv.y); vec4 C = texture2D(tCurve, cu), D = texture2D(tCurve, cu + vec2(0., uCv.y)), K0 = texelFetch(tCurve, ivec2(${CW}, row), 0), K1 = texelFetch(tCurve, ivec2(${CW + 1}, row), 0), K2 = texelFetch(tCurve, ivec2(${CW}, row + 1), 0);
  float sd = abs(a5.w), g = a3.x, d = a3.y, fl = a3.z, e = d > .001 ? (1. - exp(-d * age)) / d : age, sz = a2.x * D.w, tm = age, lift = sz * .32; vec3 p = a0.xyz, v = a1.xyz, vel = v * exp(-d * age); p.xz += v.xz * e;
  if (a3.w > 0.) { float T = age, y = p.y, vy = v.y, tt = 0.; bool rest = true; for (int i = 0; i < 3; i++) { float tl = (vy + sqrt(vy * vy + 2. * g * max(y - fl, 0.))) / g; if (T < tl) { y += vy * T - .5 * g * T * T; vel.y = vy - g * T; tt += T; rest = false; break; } T -= tl; tt += tl; y = fl; vy = (g * tl - vy) * a3.w; } if (rest) { y = fl; vel = vec3(0.); } tm = tt; p.y = y + lift; }
  else { p.y += d > .001 ? v.y * e - g * (age - e) / d : v.y * age - .5 * g * age * age; vel.y = d > .001 ? (v.y + g / d) * exp(-d * age) - g / d : v.y - g * age; }
  float air = smoothstep(0., .45, p.y - fl - lift); vec3 q = sin(vec3(1., .83, 1.13) * age * K0.w + sd * vec3(41., 73., 97.)) + .5 * sin(vec3(2.3, 1.9, 2.1) * age * K0.w + sd * vec3(13., 57., 31.)); p += q * vec3(1., .5, 1.) * a4.z * min(1., age * 2.) * air;
  p.xz += uWind.xy * (.25 + uWind.z * 1.7) * K0.z * (age - (1. - exp(-2. * age)) * .5) * mix(1., air, step(-900., fl)); if (a3.w <= 0.) p.y = max(p.y, fl + lift);
  vec4 mv = viewMatrix * vec4(p, 1.); vec2 c = position.xy; float gl = 1.;
  if (K1.z > 0.) { vec3 w = (viewMatrix * vec4(vel, 0.)).xyz; float s = length(w.xy); vec2 dv = s > .001 ? w.xy / s : vec2(0., 1.); mv.xy += (vec2(dv.y, -dv.x) * c.x + dv * (c.y - .22) * (1. + K1.z * s)) * sz; }
  else { float r = a2.y + a2.z * tm; if (K1.x > 0.) { float f = cos(sd * 40. + tm * K1.x * (.7 + .6 * sd)); f = mix(1., f, mix(.35, 1., air)); c.x *= max(abs(f), .16); gl = .72 + .42 * f + .9 * K2.x * pow(abs(f), 12.); } float s = sin(r), o = cos(r); mv.xy += mat2(o, s, -s, o) * (c * vec2(a2.w, 1.)) * sz; }
  gl_Position = pull(mv, K1.y * sz + .10);
  vec3 col = a5.w < 0. ? vec3(max(C.r, max(C.g, C.b))) * a5.rgb : C.rgb * a5.rgb; if (D.y > 0.) col = mix(col, col * lightAt(p), D.y); vec4 fg = fogKeep(p);
  float cell = a4.x; vU = (vec2(mod(cell, ${COLS}.), floor(cell / ${COLS}.)) + position.xy + .5) / ${COLS}.; vC = vec4(col * fg.w * gl, C.a * a4.w); vF = fg.rgb; vK = vec4(D.x, D.z, K0.x, K0.y);
}`;
const FS = /* glsl */`
uniform sampler2D tAtlas; varying vec2 vU; varying vec4 vC, vK; varying vec3 vF;
void main(){
  vec4 t = texture2D(tAtlas, vU); float a = t.r; if (vK.y > .002) a *= smoothstep(vK.y - .04, vK.y + .14, t.b); a *= vC.a; if (a < .004) discard;
  vec3 c = vC.rgb * mix(1. - vK.z, 1. + vK.z * .5, t.g); float m = max(vC.r, max(vC.g, vC.b)); c = mix(c, vec3(m, m * .97, m * .9) * 1.15, t.b * vK.w);
  gl_FragColor = vec4((c + vF * (1. - vK.x)) * a, a * (1. - vK.x));
}`;

const BL = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, premultipliedAlpha: true, toneMapped: false, side: THREE.DoubleSide };
/** Vật liệu hiệu ứng: màu đã nhân alpha, nên một lần vẽ chứa được cả phần phủ mờ lẫn phần cộng sáng. */
export const fxMat = (vs, fs, u, o = {}) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, ...BL, ...o });
export const quad = () => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-.5, -.5, 0, .5, -.5, 0, -.5, .5, 0, .5, .5, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3]); return g; };
export const show = (m, order) => { m.frustumCulled = false; m.renderOrder = order; m.visible = false; m.matrixAutoUpdate = false; G.gfx.scene.add(m); return m; };

class Pool {
  constructor(cap, mat, order) {
    this.cap = this.lim = cap; this.data = new Float32Array(cap * F); this.buf = new THREE.InstancedInterleavedBuffer(this.data, F, 1); this.buf.setUsage(THREE.DynamicDrawUsage); const g = quad(); for (let i = 0; i < 6; i++) g.setAttribute('a' + i, new THREE.InterleavedBufferAttribute(this.buf, 4, i * 4)); this.g = g;
    this.mesh = show(new THREE.Mesh(g, mat), order); this.clear();
  }
  clear() { this.head = this.used = this.d0 = this.dn = 0; this.last = -1; this.mesh.visible = false; }
  next() { const i = this.head; if (!this.dn) this.d0 = i; this.dn++; this.head = i + 1 >= this.lim ? 0 : i + 1; if (i >= this.used) this.used = i + 1; return i * F; }
  flush(now) {
    if (now > this.last) { if (this.mesh.visible) { this.head = this.used = 0; this.mesh.visible = false; } if (!this.dn) return; } this.mesh.visible = this.last >= now; this.g.instanceCount = this.used; if (!this.dn) return;
    const b = this.buf, n = min(this.dn, this.lim), e = this.d0 + n; if (e <= this.lim) b.addUpdateRange(this.d0 * F, n * F); else { b.addUpdateRange(this.d0 * F, (this.lim - this.d0) * F); b.addUpdateRange(0, (e - this.lim) * F); } b.needsUpdate = true; this.dn = 0;
  }
  shift(t) { for (let i = 0; i < this.used; i++) this.data[i * F + 3] -= t; this.last -= t; this.d0 = 0; this.dn = this.lim; }
}

const c0 = new THREE.Color(), c1 = new THREE.Color(), arr = (v, d) => (v === undefined ? d : Array.isArray(v) ? v : [v, v]);
/** Nội suy một đường cong [[t, v…], …]; số đơn hoặc [a, b] cũng được. */
const curve = (c, t) => { if (typeof c === 'number') return c; if (typeof c[0] === 'number') return c[0] + (c[1] - c[0]) * (1 - (1 - t) * (1 - t)); let i = 0; while (i < c.length - 1 && c[i + 1][0] <= t) i++; const a = c[i], b = c[min(i + 1, c.length - 1)], k = b[0] > a[0] ? (t - a[0]) / (b[0] - a[0]) : 0; return a[1] + (b[1] - a[1]) * max(0, min(1, k)); };
const GROUND = { sand: 0xe2c690, snow: 0xf2f7fc, stone: 0xa39d95, mud: 0x8d7350, ash: 0x6d625d, grass: 0xb9a981, wood: 0xb59a72, water: 0xcfe9f2 };

export class Particles {
  constructor(atlasTex, presets) {
    this.now = 0; this.layers = []; this.lu = { uAmb: { value: new THREE.Color() }, uLP: { value: Array.from({ length: NL }, () => new THREE.Vector4()) }, uLC: { value: Array.from({ length: NL }, () => new THREE.Color()) } };
    for (const t of presets) for (const k in t) t[k].L = (t[k].parts ?? []).map((l) => this.compile(l));
    this.u = { ...U, ...this.lu, uNow: { value: 0 }, tAtlas: { value: atlasTex }, tCurve: { value: this.curves() }, uCv: { value: new THREE.Vector2(1 / KW, 1 / (this.layers.length * 2)) } };
    this.mat = fxMat(VS, FS, this.u); this.soft = new Pool(1600, this.mat, 5); this.glow = new Pool(2400, this.mat, 8);
  }
  compile(l) {
    const o = { src: l, row: this.layers.length, pool: l.add === 1 ? 'glow' : 'soft', spr: arr(l.s).map((n) => { if (!(n in SPR)) throw new Error('Không có hình hạt ' + n); return SPR[n]; }), n: l.n ?? 1, rate: l.rate ?? 0, life: arr(l.life, [.6, .9]), size: arr(l.size, [.3, .5]), v: arr(l.v, [0, 0]), up: arr(l.up, [0, 0]), d: l.d ?? [0, .35, 0], ball: l.ball ?? 1, cone: l.cone ?? .55, r: l.r ?? 0, rim: l.rim ?? 0, y: arr(l.y, [0, 0]), out: l.out ?? 0, tan: l.tan ?? 0, g: l.g ?? 0, drag: l.drag ?? 0, bounce: l.bounce ?? 0, floor: l.floor || l.bounce ? 1 : 0, rot: l.rot ?? PI, spin: l.spin ?? 0, asp: l.asp ?? 1, turb: l.turb?.[0] ?? 0, delay: arr(l.delay, [0, 0]), own: l.own ? 1 : 0, var: l.var ?? .14, pal: l.pal?.map((c) => new THREE.Color(c)) ?? null, by: l.by ?? null, dirK: l.dirK ?? 1 };
    this.layers.push(o); return o;
  }
  /** Mọi đường cong màu/cỡ/độ tan của các lớp hạt nén thành một ảnh nhỏ. */
  curves() {
    const n = this.layers.length, H = n * 2, d = new Uint16Array(KW * H * 4), h = THREE.DataUtils.toHalfFloat, put = (x, y, a, b, c, e) => { const i = (y * KW + x) * 4; d[i] = h(a); d[i + 1] = h(b); d[i + 2] = h(c); d[i + 3] = h(e); };
    this.layers.forEach(({ src: l }, r) => {
      const col = l.col ?? [[0, 0xffffff, 1, 1], [1, 0xffffff, 1, 0]], sz = l.sz ?? 1;
      for (let x = 0; x < CW; x++) { const t = x / (CW - 1); let i = 0; while (i < col.length - 1 && col[i + 1][0] <= t) i++; const a = col[i], b = col[min(i + 1, col.length - 1)], k = b[0] > a[0] ? max(0, min(1, (t - a[0]) / (b[0] - a[0]))) : 0, ia = a[2] ?? 1, ib = b[2] ?? 1; c0.set(a[1]).multiplyScalar(ia); c1.set(b[1]).multiplyScalar(ib); c0.lerp(c1, k); put(x, r * 2, c0.r, c0.g, c0.b, (a[3] ?? 1) + ((b[3] ?? 1) - (a[3] ?? 1)) * k); put(x, r * 2 + 1, curve(l.add ?? 0, t), curve(l.lit ?? 0, t), curve(l.er ?? 0, t), curve(sz, t)); }
      put(CW, r * 2, l.shade ?? 0, l.core ?? 0, l.wind ?? 0, l.turb?.[1] ?? 2); put(CW + 1, r * 2, l.flip ?? 0, l.bias ?? .5, l.stretch ?? 0, 0); put(CW, r * 2 + 1, l.shine ?? 0, 0, 0, 0);
    });
    const t = new THREE.DataTexture(d, KW, H, THREE.RGBAFormat, THREE.HalfFloatType); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
  }
  resize(q) { this.soft.lim = [600, 1000, 1600, 1600][q]; this.glow.lim = [900, 1500, 2400, 2400][q]; this.clear(); }
  clear() { this.soft.clear(); this.glow.clear(); }
  /** Sinh n hạt của lớp L quanh (x, y, z). dir: hướng ưu tiên hoặc null, tint: màu ép hoặc null, sc: cỡ, sp: bán kính vùng sinh thêm. */
  spawn(L, n, x, y, z, dir, tint, sc, sp, alpha = 1, r = 0) {
    const P = this[L.pool], D = P.data, W = G.world, sq = sqrt(sc); let gr = -1e3; if (L.floor && W?.height) gr = max(W.height(x, z), W.indoor ? -1e3 : -.02);
    let by = null; if (!tint && L.by) by = this.tone(L.by, x, z);
    for (let i = 0; i < n; i++) {
      const o = P.next(), a = random() * TAU, R = (L.rim ? L.rim * (r || 1) + (random() - .5) * L.r : sqrt(random()) * L.r) * sc + sqrt(random()) * sp, ox = sin(a) * R, oz = cos(a) * R; let vx, vy, vz;
      { const u = random() * 2 - 1, b = random() * TAU, s = sqrt(1 - u * u), D3 = dir && L.dirK ? dir : L.d, c = D3 === dir ? L.cone : L.ball, dx = D3[0] + s * cos(b) * c, dy = D3[1] + u * c + (D3 === dir ? .15 : 0), dz = D3[2] + s * sin(b) * c, l = (L.v[0] + random() * (L.v[1] - L.v[0])) * sq / (sqrt(dx * dx + dy * dy + dz * dz) || 1); vx = dx * l; vy = dy * l; vz = dz * l; }
      vy += (L.up[0] + random() * (L.up[1] - L.up[0])) * sq; if (L.out) { vx += sin(a) * L.out * sq; vz += cos(a) * L.out * sq; } if (L.tan) { vx += cos(a) * L.tan * sq; vz -= sin(a) * L.tan * sq; }
      const life = L.life[0] + random() * (L.life[1] - L.life[0]), birth = this.now + L.delay[0] + random() * (L.delay[1] - L.delay[0]), px = x + ox, pz = z + oz; let py = y + (L.y[0] + random() * (L.y[1] - L.y[0])) * sc, fl = -1e3;
      if (L.floor) { const lx = px + vx * .3, lz = pz + vz * .3; fl = i < 14 && W?.height ? max(W.height(lx, lz), gr - 1.2, W.indoor ? -1e3 : -.02) : gr; if (py < fl) py = fl + .02; }
      D[o] = px; D[o + 1] = py; D[o + 2] = pz; D[o + 3] = birth; D[o + 4] = vx; D[o + 5] = vy; D[o + 6] = vz; D[o + 7] = life;
      D[o + 8] = (L.size[0] + random() * (L.size[1] - L.size[0])) * sc; D[o + 9] = (random() * 2 - 1) * L.rot; D[o + 10] = (random() * 2 - 1) * L.spin; D[o + 11] = random() < .5 ? L.asp : -L.asp; D[o + 12] = L.g; D[o + 13] = L.drag; D[o + 14] = fl; D[o + 15] = L.bounce;
      D[o + 16] = L.spr[L.spr.length > 1 ? (random() * L.spr.length) | 0 : 0]; D[o + 17] = L.row; D[o + 18] = L.turb * sq; D[o + 19] = alpha; const c = tint && !L.own ? tint : by ?? (L.pal ? L.pal[(random() * L.pal.length) | 0] : null), b = 1 - L.var + random() * L.var * 2;
      D[o + 20] = c ? c.r * b : b; D[o + 21] = c ? c.g * b : b; D[o + 22] = c ? c.b * b : b; const sd = .02 + random() * .97; D[o + 23] = c ? -sd : sd; if (birth + life > P.last) P.last = birth + life;
    }
  }
  /** Màu theo chỗ đứng: lá của vùng đất, hoặc bụi của mặt đất. */
  tone(kind, x, z) { const W = G.world; if (kind === 'leaf') { const l = BIOMES[W?.biomeAt?.(x, z)]?.leaf ?? [0x6fae52]; return this.tc.set(l[(random() * l.length) | 0]); } return this.tc.set(GROUND[W?.surface?.(x, z)] ?? 0xb9a981); }
  tc = new THREE.Color();
  tick(dt) { this.now += dt; if (this.now > 3000) { const t = this.now - 8; this.now -= t; this.soft.shift(t); this.glow.shift(t); } }
  /** Mỗi khung hình: ánh sáng môi trường + đèn gần nhất cho hạt không tự sáng, rồi đẩy hạt mới lên GPU. */
  frame() {
    const L = G.lights, A = this.lu.uAmb.value, h = L?.hemi, s = L?.sun; if (h) { const a = h.intensity / PI, b = s.intensity / PI * .62; A.setRGB((h.color.r * .7 + h.groundColor.r * .3) * a + s.color.r * b, (h.color.g * .7 + h.groundColor.g * .3) * a + s.color.g * b, (h.color.b * .7 + h.groundColor.b * .3) * a + s.color.b * b); } else A.setRGB(1, 1, 1);
    const pl = L?.pool; for (let i = 0; i < NL; i++) { const p = pl?.[i], v = this.lu.uLP.value[i]; if (p && p.intensity > .01) { v.set(p.position.x, p.position.y, p.position.z, p.distance || 40); this.lu.uLC.value[i].copy(p.color).multiplyScalar(p.intensity * .75 / PI); } else v.w = 0; }
    this.u.uNow.value = this.now; this.soft.flush(this.now); this.glow.flush(this.now);
  }
}
