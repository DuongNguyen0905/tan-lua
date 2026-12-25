// ĐIỀU KHIỂN: bàn phím, chuột, chạm và tay cầm ảo gộp thành các hành động chung.
import { G } from '../core/g.js';
import { clamp } from '../core/util.js';
const KEYS = { KeyW: 'up', ArrowUp: 'up', KeyS: 'dn', ArrowDown: 'dn', KeyA: 'lf', ArrowLeft: 'lf', KeyD: 'rt', ArrowRight: 'rt', Space: 'dodge', KeyE: 'interact', KeyF: 'torch', KeyR: 'skill', KeyQ: 'rotL', KeyZ: 'rotR', ShiftLeft: 'sprint', ShiftRight: 'sprint', Tab: 'bag', KeyI: 'bag', KeyC: 'craft', KeyB: 'build', KeyM: 'map', KeyJ: 'journal', KeyK: 'perks', KeyX: 'use', Escape: 'pause', Digit1: 'hot1', Digit2: 'hot2', Digit3: 'hot3', Digit4: 'hot4', Digit5: 'hot5', Digit6: 'hot6', Digit7: 'hot7', Digit8: 'hot8' };
const UI_OK = new Set(['bag', 'craft', 'build', 'map', 'journal', 'perks', 'pause']);
const input = G.register({
  id: 'input', device: 'mouse', move: { x: 0, y: 0 }, aim: { x: 0, z: 0, on: false }, px: 0, py: 0, held: new Set(), edge: new Set(), rel: new Set(), lock: false, cineLock: false, st: null, keys: new Set(), wheel: 0,
  init() {
    const cv = G.gfx.canvas, typing = (e) => /INPUT|TEXTAREA|SELECT/.test(e.target?.tagName ?? '') || e.target?.isContentEditable;
    addEventListener('keydown', (e) => { if (typing(e)) return; const a = KEYS[e.code]; if (!a) return; if (e.ctrlKey || e.metaKey || e.altKey) return; if (G.state === 'play' || a === 'pause') e.preventDefault(); if (e.repeat) return; this.device = 'mouse'; this.keys.add(a); this.press(a); });
    addEventListener('keyup', (e) => { const a = KEYS[e.code]; if (a) { this.keys.delete(a); this.release(a); } }); addEventListener('blur', () => this.reset());
    cv.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { this.device = 'mouse'; this.px = e.clientX; this.py = e.clientY; this.aim.on = true; } });
    cv.addEventListener('pointerdown', (e) => { G.audio?.unlock?.(); if (e.pointerType !== 'mouse') { this.device = 'touch'; return; } this.device = 'mouse'; this.px = e.clientX; this.py = e.clientY; this.aim.on = true; this.press(e.button === 2 ? 'block' : e.button === 1 ? 'skill' : 'attack'); });
    addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') this.release(e.button === 2 ? 'block' : e.button === 1 ? 'skill' : 'attack'); });
    cv.addEventListener('contextmenu', (e) => e.preventDefault()); addEventListener('contextmenu', (e) => { if (!typing(e)) e.preventDefault(); });
    cv.addEventListener('wheel', (e) => { e.preventDefault(); if (e.ctrlKey || e.altKey || e.shiftKey) G.cam.zoom(Math.sign(e.deltaY || e.deltaX)); else { this.wheel += e.deltaY; if (Math.abs(this.wheel) > 40) { this.press(this.wheel > 0 ? 'hotNext' : 'hotPrev'); this.release(this.wheel > 0 ? 'hotNext' : 'hotPrev'); this.wheel = 0; } } }, { passive: false });
  },
  reset() { for (const a of [...this.held]) this.release(a); this.keys.clear(); this.st = null; },
  press(a) { this.held.add(a); this.edge.add(a); }, release(a) { if (this.held.delete(a)) this.rel.add(a); },
  virtual(a, on) { this.device = 'touch'; if (on) this.press(a); else this.release(a); }, stick(x, y) { this.device = 'touch'; this.st = Math.hypot(x, y) > .12 ? { x, y } : null; }, aimStick(x, y) { this.as = Math.hypot(x, y) > .2 ? { x, y } : null; },
  ok(a) { return !((this.lock || this.cineLock) && !UI_OK.has(a)) && !(this.cineLock && a !== 'pause'); },
  down(a) { return this.ok(a) && this.held.has(a); }, pressed(a) { return this.ok(a) && this.edge.has(a); }, released(a) { return this.rel.has(a); }, eat(a) { this.edge.delete(a); },
  begin() {
    let x = 0, y = 0; if (this.st) { x = this.st.x; y = this.st.y; } else { const k = this.keys; x = (k.has('rt') ? 1 : 0) - (k.has('lf') ? 1 : 0); y = (k.has('up') ? 1 : 0) - (k.has('dn') ? 1 : 0); } if (this.lock || this.cineLock) x = y = 0; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } this.move.x = clamp(x, -1, 1); this.move.y = clamp(y, -1, 1);
    if (this.device === 'mouse') { if (this.aim.on && G.world) G.cam.ground(this.px, this.py, this.aim); } else if (this.as && G.player) { const a = Math.atan2(this.as.x, -this.as.y) , yaw = G.cam.yaw; const wx = Math.sin(a) , wy = Math.cos(a); this.aim.on = true; this.aim.x = G.player.x + (Math.cos(yaw) * wx - Math.sin(yaw) * wy) * 8; this.aim.z = G.player.z + (-Math.sin(yaw) * wx - Math.cos(yaw) * wy) * 8; } else this.aim.on = false;
    if (this.pressed('rotL')) G.cam.rotate(-1); if (this.pressed('rotR')) G.cam.rotate(1);
  },
  /** Hướng di chuyển trong thế giới theo góc máy quay. */
  worldMove(out) { const { x, y } = this.move, a = G.cam.yaw; out.x = Math.cos(a) * x - Math.sin(a) * y; out.z = -Math.sin(a) * x - Math.cos(a) * y; return out; },

});
input.end = function () { this.edge.clear(); this.rel.clear(); };
export default input;
