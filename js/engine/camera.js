// MÁY QUAY: góc nghiêng từ trên xuống, bám người chơi mềm, xoay, phóng to, rung, và cảnh phim ngắn.
import * as THREE from 'three';
import { G } from '../core/g.js';
import { clamp, damp, dampAngle, easeInOut, lerp } from '../core/util.js';
const v = new THREE.Vector3(), v2 = new THREE.Vector3(), R = new THREE.Raycaster();
const ZL = [.6, .8, 1, 1.22, 1.45], PEEK = 17;
const cam = G.register({
  id: 'cam', yaw: 0, yawT: 0, pitch: .87, dist: 27, distT: 27, zoomK: 1, pk: { x: 0, z: 0 }, focus: new THREE.Vector3(), look: new THREE.Vector3(), focusV: .5, target: null, sh: 0, shD: 1, kx: 0, kz: 0, cineS: null,
  get forwardYaw() { return this.yaw + Math.PI; },
  init() { G.bus.on('resize', () => {}); },
  newGame() { this.yaw = this.yawT = 0; this.zoomK = ZL[this.lv()]; this.pk.x = this.pk.z = 0; this.cineS = null; this.sh = 0; }, start() { this.target = G.player; this.snap(); }, levelIn() { this.snap(); },
  follow(o) { this.target = o; }, snap() { const t = this.target ?? G.player; if (t) { this.focus.set(t.x, t.y ?? 0, t.z); this.look.set(0, 0, 0); } },
  shake(a = .3, dur = .3) { if (!G.settings.shake) return; if (a >= this.sh) { this.sh = a; this.shD = dur; } }, kick(x, z) { this.kx += x; this.kz += z; },
  rotate(d) { this.yawT += d * Math.PI / 4; }, /** 5 mức góc nhìn: 1 gần nhất, 3 là mức cũ, 5 xa và cao nhất. */
  lv() { return clamp(Math.round(G.settings.zoomLv ?? 3), 1, 5) - 1; }, zoom(d, abs) { const n = abs ? clamp(abs, 1, 5) : clamp(this.lv() + 1 + Math.sign(d), 1, 5); G.setSetting('zoomLv', n); this.zoomK = ZL[n - 1]; G.ui?.toast?.(`Góc nhìn ${n}/5`, { icon: 'camera' }); },
  /** Cảnh phim: bay tới điểm, dừng, rồi trả về người chơi. */
  cine(o) { return new Promise((ok) => { this.cineS = { ...o, t: 0, dur: o.dur ?? 1.2, hold: o.hold ?? 1.5, back: o.back ?? 1, from: this.focus.clone(), d0: this.dist, ok }; G.input.cineLock = true; }); },
  base() { const a = G.gfx.camera.aspect, need = 6.8 / (Math.tan(G.gfx.camera.fov * Math.PI / 360) * a); return Math.max(G.world?.indoor ? 24 : 27, Math.min(need, G.gfx.q.dist ?? 44)) * this.zoomK; },
  frame(rdt) {
    const c = G.gfx.camera, t = this.target; this.yaw = dampAngle(this.yaw, this.yawT, 7, rdt); let pitch = .87, dist = this.base();
    if (this.cineS) {
      const s = this.cineS; s.t += rdt; const k = s.t < s.dur ? easeInOut(s.t / s.dur) : s.t < s.dur + s.hold ? 1 : 1 - easeInOut(Math.min(1, (s.t - s.dur - s.hold) / s.back)); const tx = t?.x ?? s.from.x, ty = t?.y ?? s.from.y, tz = t?.z ?? s.from.z;
      this.focus.set(lerp(tx, s.x, k), lerp(ty, s.y ?? G.world?.height(s.x, s.z) ?? 0, k), lerp(tz, s.z, k)); this.dist = lerp(this.base(), s.dist ?? 22, k); pitch = lerp(.87, s.pitch ?? .7, k); if (s.yaw != null) this.yaw = lerp(this.yawT, s.yaw, k);
      if (s.t >= s.dur + s.hold + s.back) { this.cineS = null; G.input.cineLock = false; s.ok(); }
    } else if (t) {
      const aim = G.input.aim, mv = Math.hypot(t.vx ?? 0, t.vz ?? 0); let lx = (t.vx ?? 0) * .22, lz = (t.vz ?? 0) * .22; if (aim.on && G.input.device === 'mouse' && G.state === 'play') { lx += clamp((aim.x - t.x) * .13, -2.4, 2.4); lz += clamp((aim.z - t.z) * .13, -2.4, 2.4); }
      this.look.x = damp(this.look.x, lx, 2.6, rdt); this.look.z = damp(this.look.z, lz, 2.6, rdt); const pk = G.input.peek; let qx = 0, qz = 0; if (pk && G.state === 'play' && !G.paused) { const S = Math.min(G.gfx.size.w, G.gfx.size.h) * .38, l = Math.hypot(pk.x, pk.y), m = Math.min(1, l / S) * PEEK * Math.max(.7, this.zoomK); if (l > 4) { const sx = pk.x / l, sy = -pk.y / l, a = this.yaw; qx = (Math.cos(a) * sx - Math.sin(a) * sy) * m; qz = (-Math.sin(a) * sx - Math.cos(a) * sy) * m; } } this.pk.x = damp(this.pk.x, qx, qx || qz ? 7 : 4, rdt); this.pk.z = damp(this.pk.z, qz, qx || qz ? 7 : 4, rdt);
      this.focus.x = damp(this.focus.x, t.x + this.look.x + this.pk.x, 9, rdt); this.focus.z = damp(this.focus.z, t.z + this.look.z + this.pk.z, 9, rdt); this.focus.y = damp(this.focus.y, t.y ?? 0, 5, rdt); this.dist = damp(this.dist, dist + mv * .12, 3.5, rdt);
    } else this.dist = damp(this.dist, dist, 3, rdt);
    if (this.over) this.over(this, rdt); // màn hình chính tự lái máy quay
    this.pitch = this.over ? this.pitch : pitch; this.sh = Math.max(0, this.sh - rdt * this.sh / Math.max(.05, this.shD) * 1.6 - rdt * .02); this.kx = damp(this.kx, 0, 12, rdt); this.kz = damp(this.kz, 0, 12, rdt); const s = this.sh, n = G.real * 34, cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    v.set(this.focus.x + this.kx, this.focus.y + 1, this.focus.z + this.kz); c.position.set(v.x + Math.sin(this.yaw) * cp * this.dist, v.y + sp * this.dist, v.z + Math.cos(this.yaw) * cp * this.dist); v.x += Math.sin(n) * s * .5; v.y += Math.sin(n * 1.31 + 2) * s * .4; v.z += Math.cos(n * .87) * s * .5; c.position.x += Math.sin(n * 1.7) * s * .3; c.position.y += Math.cos(n * 1.1) * s * .3; c.lookAt(v); c.updateMatrixWorld();
    if (t) { v2.set(t.x, (t.y ?? 0) + 1, t.z).project(c); this.focusV = clamp(v2.y * .5 + .5, .25, .75); }
    const o = G.mat.u.uOcc.value; if (t && G.state !== 'title') o.set(t.x, t.y ?? 0, t.z, 2.5); else o.w = 0;
  },
  project(x, y, z) { v2.set(x, y, z).project(G.gfx.camera); const s = G.gfx.size; return { x: (v2.x * .5 + .5) * s.w, y: (-v2.y * .5 + .5) * s.h, ok: v2.z < 1 && Math.abs(v2.x) < 1.15 && Math.abs(v2.y) < 1.15 }; },
  ground(px, py, out = { x: 0, z: 0 }) { const s = G.gfx.size; R.setFromCamera(v2.set(px / s.w * 2 - 1, -(py / s.h) * 2 + 1, .5), G.gfx.camera); const o = R.ray.origin, d = R.ray.direction; let y = (this.target?.y ?? this.focus.y) + .3; for (let i = 0; i < 4; i++) { const k = (y - o.y) / Math.min(-.05, d.y); out.x = o.x + d.x * k; out.z = o.z + d.z * k; if (!G.world?.height) break; y = Math.max(0, G.world.height(out.x, out.z)) + .3; } return out; },
});
export default cam;
