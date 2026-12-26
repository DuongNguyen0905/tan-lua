// HIỆU ỨNG: hạt, lửa, vòng sóng, vùng cảnh báo, đường chém, số bay. API trong docs/CONTRACT.md §3.
import * as THREE from 'three';
import { G } from '../core/g.js';
import { drawAtlas, SPR } from './fx/atlas.js';
import { Particles } from './fx/particles.js';
import { FLAME, GLOW, Flames, PORTAL, SHAFT, SPRITE } from './fx/flames.js';
import { BURST, LOOP } from './fx/presets.js';
import { Ground, Ribbons, Slashes } from './fx/ground.js';
const c0 = new THREE.Color(), c1 = new THREE.Color(), NOP = { set() {}, int() {}, stop() {} }, DC = { scorch: [0x120c0a, 0, .8], crack: [0x1a1412, 0, .85], puddle: [0x3a6a7a, 0, .45], slime: [0x7fd65a, 0, .6], blood_moon: [0xff3a2a, .8, .7], print: [0x3a2c20, 0, .3], frost: [0xd8f0ff, .3, .7], poison: [0x7fae3a, .1, .55] }, CELLOF = { puddle: 'pool', slime: 'splat', blood_moon: 'sigil', poison: 'pool' };
const fx = G.register({
  id: 'fx', loops: [], ready: false, txt: [], ti: 0,
  async init() {
    const a = await drawAtlas(() => new Promise((r) => setTimeout(r))), t = new THREE.DataTexture(a.data, a.size, a.size, THREE.RGBAFormat); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; this.tex = t;
    this.P = new Particles(t, [BURST, LOOP]); this.F = new Flames(t); this.F.build(this.P.lu); this.gr = new Ground(t, this.P.lu); this.sl = new Slashes(this.P.lu); this.rb = new Ribbons(this.P.lu); this.P.resize(G.gfx.quality); G.bus.on('quality', () => this.P.resize(G.gfx.quality)); this.ready = true;
    const box = this.box = document.createElement('div'); box.id = 'fxt'; document.body.appendChild(box); for (let i = 0; i < 26; i++) { const e = document.createElement('div'); box.appendChild(e); this.txt.push({ e, t: 9, d: 1 }); } this.k = [0, .45, .7, 1, 1][G.gfx.quality + 1] ?? 1;
  },
  far(x, z, d = 46) { const f = G.cam.focus; return Math.abs(x - f.x) > d || Math.abs(z - f.z) > d; },
  emit(name, x, y, z, o = {}) {
    const b = BURST[name]; if (!b || !this.ready || this.far(x, z)) return; const tint = o.color != null ? c0.set(o.color) : null, sc = o.scale ?? 1, base = b.parts[0].n || 1, k = o.n != null ? o.n / base : 1;
    for (const L of b.L) { const one = L.src.s === 'flash' || L.src.s === 'ring', n = one ? L.n : Math.max(1, Math.round(L.n * k * (.55 + .45 * this.kq()))); this.P.spawn(L, Math.min(60, n), x, y, z, o.dir ?? null, tint, sc, o.spread ?? 0); }
  },
  kq() { return [.35, .65, 1, 1][G.gfx.quality]; },
  loop(name, x, y, z, o = {}) { const d = LOOP[name]; if (!d || !this.ready) return NOP; const l = { d, x, y, z, s: o.scale ?? 1, r: o.r ?? 1, c: o.color != null ? new THREE.Color(o.color) : null, k: 1, seed: Math.random(), acc: d.L.map(() => Math.random()), yaw: o.yaw, w: o.w, h: o.h, set(a, b, c) { l.x = a; l.y = b; l.z = c; }, int(v) { l.k = v; }, stop() { const i = fx.loops.indexOf(l); if (i >= 0) fx.loops.splice(i, 1); } }; this.loops.push(l); return l; },
  text(x, y, z, str, o = {}) {
    if (!this.ready || this.far(x, z, 30)) return; const t = this.txt[this.ti = (this.ti + 1) % this.txt.length], e = t.e; t.x = x + (Math.random() - .5) * .5; t.y = y; t.z = z; t.t = 0; t.d = o.dur ?? (o.crit ? 1 : .8); t.vx = (Math.random() - .5) * .9; t.s = o.size ?? 1; t.crit = !!o.crit; e.textContent = str; if (o.icon) { const i = document.createElement('span'); i.innerHTML = G.assets.icon(o.icon); e.prepend(i); } e.style.color = typeof o.color === 'number' ? '#' + o.color.toString(16).padStart(6, '0') : o.color ?? '#fff'; e.className = o.crit ? 'on crit' : 'on';
  },
  ring(x, z, r, o = {}) { if (!this.ready || this.far(x, z, 60)) return; this.gr.add('ring', { x, z, hx: r, hz: r, y: o.y, dur: o.dur ?? .5, col: o.color ?? 0xffd8a0, add: .9, ease: (k) => 1 - (1 - k) ** 2.4 }); },
  decal(name, x, z, o = {}) { const d = DC[name] ?? DC.scorch; if (!this.ready) return; const r = o.r ?? 1; this.gr.add('decal', { x, z, hx: r, hz: r, yaw: o.yaw ?? Math.random() * 6.28, dur: o.dur ?? 9, col: o.color ?? d[0], add: d[1], a: d[2], cell: CELLOF[name] ?? name, fade: (k) => Math.min(1, (1 - k) * 4) * Math.min(1, k * 40 + .3) }); },
  telegraph(kind, o) {
    if (!this.ready) return NOP; const r = o.r ?? 2, col = o.color ?? 0xff4a2a, m = kind === 'line' ? { hx: (o.w ?? 1.4) / 2, hz: (o.len ?? 6) / 2, oz: (o.len ?? 6) / 2 } : { hx: r, hz: r }, s = this.gr.add(kind, { x: o.x, z: o.z, yaw: o.yaw ?? 0, ...m, arc: (o.arc ?? 90) * Math.PI / 180, dur: o.dur ?? 1, col, add: .25, follow: o.follow, turn: o.turn, fade: (k) => Math.min(1, k * 12) }); s.stop = () => { s.dead = true; }; s.set = (x, z, yaw) => { s.x = x; s.z = z; if (yaw != null) s.yaw = yaw; this.gr.drape(s); }; s.int = () => {}; return s;
  },
  rune(x, z, r, o = {}) { if (!this.ready) return NOP; const s = this.gr.add('rune', { x, z, hx: r, hz: r, dur: o.dur ?? 4, col: o.color ?? 0xffb84a, add: .85, cell: o.cell ?? 'rune', follow: o.follow, fade: (k) => Math.min(1, k * 8, (1 - k) * 6) }); s.stop = () => { s.dead = true; }; return s; },
  slash(e, o = {}) { if (this.ready && !this.far(e.x, e.z)) this.sl.add(e, o); },
  bolt(a, b, o) { if (this.ready && !this.far(a[0], a[2])) this.rb.bolt(a, b, o); },
  trail(src, o) { return this.ready ? this.rb.trail(src, o) : NOP; },
  hitstop(s) { G.hit = Math.max(G.hit, s); },
  ghosts(e, o = {}) { const c = c1.set(o.color ?? 0x9fd8ff); for (let i = 0; i < (o.n ?? 4); i++) this.P.spawn(BURST.dust.L[0], 1, e.x, (e.y ?? 0) + .5 + i * .35, e.z, null, c, .9, .3, .5); },
  frame(rdt) {
    if (!this.ready || !G.world) { if (this.ready) for (const t of this.txt) if (t.t < t.d) { t.t = 9; t.e.className = ''; } if (!this.ready) return; } const dt = G.paused ? 0 : rdt * (G.hit > 0 ? .06 : G.timeScale), F = this.F, P = this.P; P.tick(dt); F.begin(); const f = G.cam.focus, q = this.kq();
    for (const l of this.loops) {
      if (l.k <= 0 || Math.abs(l.x - f.x) > 34 || Math.abs(l.z - f.z) > 34) continue; const d = l.d, s = l.s, c = l.c ?? (d.col != null ? c1.set(d.col) : null), k = l.k;
      if (d.fl) for (let i = 0; i < d.fl.length; i++) { const e = d.fl[i], w = Math.sqrt(k); F.put(FLAME, l.x + F.rx * e[2] * s, l.y, l.z + F.rz * e[2] * s, e[0] * s * w, e[1] * s * w, l.seed + i * .37, e[3], c.r, c.g, c.b, 0, (G.weather?.wind ?? 0) * (G.world?.indoor ? 0 : .22) * s, 0); }
      if (d.glow) F.put(GLOW, l.x, l.y + .5 * s, l.z, d.glow[0] * s, d.glow[0] * s, l.seed, d.glow[1] * k, c.r, c.g, c.b, 1); if (d.portal) F.put(PORTAL, l.x, l.y, l.z, l.w ?? 2.6 * s, l.h ?? 3.2 * s, l.seed, k, c.r, c.g, c.b, .4, 0, 0, l.yaw ?? 0, l.yaw != null ? 1 : 0);
      if (d.spin) { const [n, m, R, z, col, sp] = d.spin; c1.set(col); for (let i = 0; i < m; i++) { const a = G.real * sp + i / m * 6.283; F.put(SPRITE, l.x + Math.sin(a) * R * s, l.y + Math.sin(a * 2) * .06, l.z + Math.cos(a) * R * s, z * s * 1.5, z * s * 1.5, i, 1, c1.r * 1.6, c1.g * 1.6, c1.b * 1.6, .3, 0, 0, a, SPR[n]); } }
      if (dt) for (let i = 0; i < d.L.length; i++) { const L = d.L[i]; l.acc[i] += L.rate * dt * k * q * (l.r > 1.5 ? l.r * .7 : 1); if (l.acc[i] >= 1) { const n = l.acc[i] | 0; l.acc[i] -= n; P.spawn(L, Math.min(6, n), l.x, l.y, l.z, null, l.c, s, l.r > 1 ? l.r - 1 : 0); } }
    }
    for (const h of this.shafts ?? []) { c1.set(h.color); F.put(SHAFT, h.x, h.y, h.z, h.w, h.h, .3, h.k ?? 1, c1.r, c1.g, c1.b, 1); }
    F.end(); this.gr.frame(dt); this.sl.frame(dt); this.rb.frame(dt); P.frame();
    for (const t of this.txt) { if (t.t >= t.d) continue; t.t += rdt; if (t.t >= t.d) { t.e.className = ''; continue; } const k = t.t / t.d, u = 1 - (1 - k) ** 3, p = G.cam.project(t.x + t.vx * u, t.y + u * 1.25, t.z), s = t.s * (t.crit ? 1.35 : 1) * (k < .14 ? .6 + k / .14 * .65 : k < .26 ? 1.25 - (k - .14) / .12 * .25 : 1); t.e.style.transform = `translate(-50%,-50%) translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) scale(${s.toFixed(2)})`; t.e.style.opacity = k > .65 ? ((1 - k) / .35).toFixed(2) : 1; }
  },
  /** Cột sáng đứng: trả về vật có thể chỉnh k, stop(). */
  shaft(x, y, z, o = {}) { const h = { x, y, z, w: o.w ?? 2, h: o.h ?? 9, color: o.color ?? 0xffc060, k: o.k ?? .6, stop: () => { const i = this.shafts.indexOf(h); if (i >= 0) this.shafts.splice(i, 1); } }; (this.shafts ??= []).push(h); return h; },
  levelOut() { this.gr?.clear(); this.P?.clear(); for (const r of this.rb?.live ?? []) r.end = true; }, end() { this.levelOut(); this.loops.length = 0; if (this.shafts) this.shafts.length = 0; },
});
export default fx;
