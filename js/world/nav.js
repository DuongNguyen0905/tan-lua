// DẪN ĐƯỜNG (bản tạm: đi thẳng). API trong docs/CONTRACT.md §4.
import { G } from '../core/g.js';
export class Nav {
  constructor(level) { this.level = level; }
  dir(goal, x, z, out) { const g = goal === 'player' ? G.player : goal === 'hearth' ? G.build?.hearth ?? G.player : goal; if (!g) return false; const dx = g.x - x, dz = g.z - z, l = Math.hypot(dx, dz) || 1; out.x = dx / l; out.z = dz / l; return true; }
  path(ax, az, bx, bz) { return [{ x: bx, z: bz }]; }
  near(x, z, a, b) { for (let i = 0; i < 12; i++) { const t = Math.random() * 6.283, d = a + Math.random() * (b - a), px = x + Math.sin(t) * d, pz = z + Math.cos(t) * d; if (this.level.walkable(px, pz)) return { x: px, z: pz }; } return null; }
  dirty() {} update() {}
}
