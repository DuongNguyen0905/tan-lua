// LỬA và các hình "sống" (quầng sáng, sao xoay, cổng xoáy, cột sáng): mỗi hình là một ô vuông có shader riêng, vẽ chung một lần.
import * as THREE from 'three';
import { G } from '../../core/g.js';
import { COMMON, U } from '../materials.js';
import { COLS } from './atlas.js';
import { FXLIB, fxMat, quad, show } from './particles.js';
export const FLAME = 0, GLOW = 1, SPRITE = 2, PORTAL = 3, SHAFT = 4;
const VS = /* glsl */`${COMMON}${FXLIB}
attribute vec4 b0, b1, b2, b3; varying vec2 vU; varying vec4 vC, vK; varying vec4 vF;
void main(){
  float kd = b0.w, sd = b1.z; vec2 c = position.xy; vec3 p = b0.xyz, R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), V = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); float bias = .3; vU = c + .5;
  if (kd < .5) { float y = c.y + .5, t = uTime, br = .90 + .13 * sin(t * 3.7 + sd * 31.) * sin(t * 2.3 + sd * 17.) + .05 * sin(t * 9.1 + sd * 53.); p += R * c.x * b1.x * (2. - br) + normalize(vec3(0., 1., 0.) + V * .55) * y * b1.y * br + vec3(b3.x, 0., b3.y) * y * y; bias = .12 + b1.x * .35; }
  else if (kd < 1.5) { p += (R * c.x * b1.x + V * c.y * b1.y); bias = b1.x * .45; }
  else if (kd < 2.5) { float s = sin(b3.z), o = cos(b3.z); c = mat2(o, s, -s, o) * c; p += R * c.x * b1.x + V * c.y * b1.y; vU = (vec2(mod(b3.w, ${COLS}.), floor(b3.w / ${COLS}.)) + position.xy + .5) / ${COLS}.; bias = .3 + b1.x * .4; }
  else if (kd < 3.5) { vec3 a = b3.w > .5 ? vec3(cos(b3.z), 0., -sin(b3.z)) : R, u = b3.w > 1.5 ? vec3(sin(b3.z), 0., cos(b3.z)) : b3.w > .5 ? vec3(0., 1., 0.) : normalize(vec3(0., 1., 0.) + V * .35); p += a * c.x * b1.x + u * c.y * b1.y; bias = .15; }
  else { p += R * c.x * b1.x + vec3(0., 1., 0.) * (c.y + .5) * b1.y; bias = .6; }
  gl_Position = pull(viewMatrix * vec4(p, 1.), bias); vC = vec4(b2.rgb, b1.w); vK = vec4(kd, sd, b2.w, b1.y / max(b1.x, .01)); vF = fogKeep(p);
}`;
const FS = /* glsl */`
uniform sampler2D tNoise, tAtlas; uniform float uTime; varying vec2 vU; varying vec4 vC, vK, vF;
float N(vec2 p){ return texture2D(tNoise, p).r; }
vec3 heat(vec3 c, float h){ return pow(max(c, vec3(.004)), vec3(mix(1.75, .20, h))) * mix(1.25, 3.3, h * h); }
void main(){
  float kd = vK.x, sd = vK.y, a = 0., add = vK.z; vec3 c = vC.rgb;
  if (kd < .5) {
    // lưỡi lửa: thân giọt nước uốn theo nhiễu cuộn lên, đỉnh bị xé thành nhiều ngọn, ba dải màu rõ như vẽ tay
    float y = vU.y, x = vU.x * 2. - 1., t = uTime * (.92 + .2 * sd), k = vK.w;
    float w1 = N(vec2(sd * 3.7 + x * .05, y * .15 * k - t * .235)) - .5, w2 = N(vec2(sd * 7.1 + .4, y * .33 * k - t * .47)) - .5; x += (w1 * 2.5 + w2 * 1.05) * smoothstep(.04, .95, y) * .92;
    float body = .74 * pow(smoothstep(-.05, .24, y), .62) * pow(max(1. - y, 0.), .60) + .02, d = abs(x) / body;
    float n = N(vec2(x * .17 + sd * 5.3, y * .20 * k - t * .40)), m = texture2D(tNoise, vec2(x * .21 - sd * 2.9, y * .21 * k - t * .62)).g;
    float h = 1. - d + ((n - .5) * 2.1 + (m - .5) * .9) * smoothstep(.02, .60, y) * (.36 + y * .95) - smoothstep(.62, 1., y) * .75;
    float e = .045 + .05 * y, o = smoothstep(0., e * 1.6, h), hh = h * (1.12 - y * .62) + (.30 - y) * .26;
    float b1 = smoothstep(.17, .17 + e, hh), b2 = smoothstep(.40, .40 + e, hh), b3 = smoothstep(.66, .66 + e * 2., hh); float q = .10 + b1 * .28 + b2 * .27 + b3 * .27 + hh * .07;
    c = heat(c, clamp(q, 0., 1.)); a = o * (.80 + .20 * b1) * smoothstep(0., .06, y) * vC.a; add = mix(.62, .22, b1);
  } else if (kd < 1.5) { float r = length(vU - .5) * 2.; a = pow(max(1. - r, 0.), 2.) * (1. - .2 * r); a *= vC.a * (.86 + .14 * sin(uTime * 9. + sd * 40.) * sin(uTime * 5.3 + sd * 11.)); }
  else if (kd < 2.5) { vec4 s = texture2D(tAtlas, vU); a = s.r * vC.a; c *= mix(.62, 1.3, s.g); float m = max(c.r, max(c.g, c.b)); c = mix(c, vec3(m) * 1.2, s.b * .8); }
  else if (kd < 3.5) {
    // cổng xoáy: nhánh xoắn ốc cuốn vào tâm tối, vành sáng gợn
    vec2 q = vU * 2. - 1.; float r = length(q), an = atan(q.y, q.x) / 6.2832, t = uTime * .16; float sw = an + .34 / (r + .22) + t; float n = N(vec2(sw * 2., r * .55 - t * 1.6)) * .62 + texture2D(tNoise, vec2(sw * 3. + .3, r * .9 - t * 2.3)).g * .38;
    float wob = (N(vec2(an, t * .8 + sd)) - .5) * .13, rim = .86 + wob, in_ = smoothstep(rim + .02, rim - .05, r); float arm = smoothstep(.44, .66, n) * smoothstep(.04, .5, r);
    vec3 deep = c * c * .20 + c * .03; vec3 col = deep + c * arm * 1.7 + pow(max(c, .01), vec3(.45)) * pow(arm, 3.) * 1.5; float g = exp(-pow((r - rim + .03) * 17., 2.)); col += pow(max(c, .01), vec3(.5)) * g * 3.0; col *= mix(.35, 1., smoothstep(0., .34, r)); float halo = smoothstep(1., rim, r) * (1. - in_);
    a = max(in_ * .94, g); c = mix(col, c * 1.6, halo * (1. - a)); add = mix(.12, 1., halo * (1. - a)); a = max(a, halo * halo * .55) * vC.a;
  } else { float y = vU.y, x = abs(vU.x * 2. - 1.); float n = N(vec2(vU.x * .5 + sd, y * .10 - uTime * .22)); a = pow(max(1. - x, 0.), 1.7) * smoothstep(0., .04, y) * pow(1. - y, 1.4) * (.55 + .8 * n) + exp(-x * x * 60.) * pow(1. - y, 2.) * .7; a *= vC.a; }
  if (a < .004) discard; gl_FragColor = vec4((c * vF.w + vF.rgb * (1. - add)) * a, a * (1. - add));
}`;
const S = 16, CAP = 420;
export class Flames {
  constructor(tex) {
    this.d = new Float32Array(CAP * S); this.buf = new THREE.InstancedInterleavedBuffer(this.d, S, 1); this.buf.setUsage(THREE.DynamicDrawUsage); const g = this.g = quad(); for (let i = 0; i < 4; i++) g.setAttribute('b' + i, new THREE.InterleavedBufferAttribute(this.buf, 4, i * 4));
    return Object.assign(this, { n: 0, tex });
  }
  build(lu) { this.mesh = show(new THREE.Mesh(this.g, fxMat(VS, FS, { ...U, ...lu, tAtlas: { value: this.tex } })), 7); }
  begin() { this.n = 0; const e = G.gfx.camera.matrixWorld.elements; this.rx = e[0]; this.rz = e[2]; }
  /** Thêm một hình cho khung hình này. */
  put(kind, x, y, z, w, h, seed, int, r, g, b, add, lx = 0, lz = 0, rot = 0, spr = 0) {
    if (this.n >= CAP) return; const d = this.d, o = this.n++ * S; d[o] = x; d[o + 1] = y; d[o + 2] = z; d[o + 3] = kind; d[o + 4] = w; d[o + 5] = h; d[o + 6] = seed; d[o + 7] = int; d[o + 8] = r; d[o + 9] = g; d[o + 10] = b; d[o + 11] = add; d[o + 12] = lx; d[o + 13] = lz; d[o + 14] = rot; d[o + 15] = spr;
  }
  end() { this.mesh.visible = this.n > 0; this.g.instanceCount = this.n; if (this.n) { this.buf.clearUpdateRanges(); this.buf.addUpdateRange(0, this.n * S); this.buf.needsUpdate = true; } }
}
