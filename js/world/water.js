// NƯỚC và DUNG NHAM: một tấm phẳng y = 0 bám theo máy quay; độ sâu đọc từ ảnh độ cao, có bọt bờ, gợn sóng, ánh nắng lấp lánh.
import * as THREE from 'three';
import { G } from '../core/g.js';
import { patch, U } from '../engine/materials.js';
const PARS = 'uniform sampler2D tH, tWat, tCol; uniform vec4 uMap; uniform vec3 uSky; uniform float uLite; varying vec3 vWPos; float wdep, lavaK; vec3 wn; vec3 wcol;\n';
const COL = /* glsl */`
vec2 p = vWPos.xz, uv = (p - uMap.xy + .5) * uMap.z, uq = (p - uMap.xy) / uMap.w; float hh = texture2D(tH, uv).r; vec4 wt = texture2D(tWat, uq); lavaK = smoothstep(.45, .55, wt.a); wcol = pow(wt.rgb, vec3(2.2)); if (uv.x < 0. || uv.y < 0. || uv.x > 1. || uv.y > 1.) hh = -4.;
wdep = max(0., -hh); float edge = smoothstep(.03, -.02, hh); float t = uTime;
vec2 a = p * .055 + vec2(t * .010, t * .006), b = p * .083 - vec2(t * .007, -t * .011), e = vec2(.006, 0.);
float A = texture2D(tNoise, a).g, B2 = texture2D(tNoise, b).g; float n = A * .5 + B2 * .5;
if (uLite > .5) { wn = normalize(vec3((A - B2) * 1.3, 1., (B2 - A) * 1.1)); }
else { vec2 gr = vec2(texture2D(tNoise, a + e).g - A + texture2D(tNoise, b + e).g - B2, texture2D(tNoise, a + e.yx).g - A + texture2D(tNoise, b + e.yx).g - B2); wn = normalize(vec3(-gr.x * 3.4, 1., -gr.y * 3.4)); }
if (lavaK > .5) { float cr = texture2D(tNoise, p * .035 + vec2(t * .004, -t * .003) + (n - .5) * .12).g * .6 + texture2D(tNoise, p * .11 - t * .006).b * .4; float hot = smoothstep(.40, .62, cr); diffuseColor.rgb = mix(vec3(.05, .02, .015), vec3(.9, .25, .04), hot); diffuseColor.a = edge; lavaK = 1. + hot * 3.; }
else {
  lavaK = 0.; vec3 bed = texture2D(tCol, uv + wn.xz * .0012).rgb; vec3 deep = wcol * .55, shal = mix(wcol * 1.45 + .02, bed, .25); float k = 1. - exp(-wdep * 1.15); vec3 c = mix(shal, deep, k); float ca = pow(1. - abs(A - B2) * 5.5, 6.); c += max(ca, 0.) * .10 * (1. - k) * (wcol + .2);
  float fo = 0.; if (uLite > .5) { fo = smoothstep(.13, .02, wdep + (n - .5) * .10); } else { float w = sin(wdep * 10. - t * 1.25 + n * 9.); fo = smoothstep(.72, .95, w) * smoothstep(.62, .12, wdep) * smoothstep(.36, .56, texture2D(tNoise, p * .16 + t * .01).g); fo = max(fo * .75, smoothstep(.11, .02, wdep + (n - .5) * .12)); }
  diffuseColor.rgb = mix(c, vec3(.86, .93, .92), fo * .78); diffuseColor.a = max(mix(.30, .95, 1. - exp(-wdep * 2.1)), fo * .8) * edge;
  if (uLite < .5 && uWet > .1) { vec2 g2 = floor(p * 1.6), f2 = fract(p * 1.6) - .5; float r2 = h21(g2 + floor(t * 1.7 + h21(g2) * 9.)), ph = fract(t * 1.7 + h21(g2) * 9.); float rg = abs(length(f2) - ph * .45); if (r2 < uWet * .5) diffuseColor.rgb += smoothstep(.05, .0, rg) * (1. - ph) * .22; }
}
`;
const OUT = /* glsl */`
{ vec3 vd = normalize(cameraPosition - vWPos);
  if (lavaK > .5) outgoingLight = diffuseColor.rgb * (.5 + (lavaK - 1.) * 2.2) + totalEmissiveRadiance;
  else { float fr = pow(1. - saturate(dot(wn, vd)), 4.); vec3 h = normalize(vd + uSunW); float sp = pow(saturate(dot(wn, h)), 340.) * 3.2 * smoothstep(.25, 1.4, wdep) + pow(saturate(dot(wn, h)), 36.) * .14; outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + uSky * (.10 + fr * .9) + uSunC * sp; diffuseColor.a = min(1., diffuseColor.a + (fr * .5 + sp * .3) * step(.001, diffuseColor.a)); }
  outgoingLight = fogApply(outgoingLight, vWPos); }
#include <opaque_fragment>`;
export class Water {
  constructor(level, terrain) {
    this.sky = { value: new THREE.Color(.5, .7, .9) }; this.lite = { value: G.gfx.q.waterLite ? 1 : 0 }; const u = { ...terrain.u, uSky: this.sky, uLite: this.lite };
    const m = patch(new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, depthWrite: false }), { key: 'water', wrap: .3, uniforms: u, vertPars: 'varying vec3 vWPos;\n', vertProj: 'vec4 wPos = modelMatrix * vec4(transformed, 1.); vWPos = wPos.xyz; vec4 mvPosition = viewMatrix * wPos; gl_Position = projectionMatrix * mvPosition;', fragPars: PARS, fragColor: COL, fragNormal: 'normal = normalize((viewMatrix * vec4(wn, 0.)).xyz);', fragOut: OUT });
    const g = new THREE.PlaneGeometry(190, 190, 1, 1); g.rotateX(-Math.PI / 2); this.mesh = new THREE.Mesh(g, m); this.mesh.receiveShadow = !G.gfx.q.waterLite; this.mesh.renderOrder = 2; this.mesh.frustumCulled = false; level.group.add(this.mesh);
    this.off = G.bus.on('quality', () => { this.lite.value = G.gfx.q.waterLite ? 1 : 0; this.mesh.receiveShadow = !G.gfx.q.waterLite; });
  }
  update() { const f = G.cam.focus; this.mesh.position.set(Math.round(f.x), -.02, Math.round(f.z)); this.mesh.updateMatrixWorld(); }
  dispose() { this.off?.(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); this.mesh.removeFromParent(); }
}
