// VA CHẠM 2D (bản tạm: vét cạn). API trong docs/CONTRACT.md §4.
export class ColSpace {
  constructor(level) { this.level = level; this.list = new Set(); }
  addCircle(x, z, r, o = {}) { const h = { x, z, r, ...o }; this.list.add(h); return h; }
  addBox(x, z, hx, hz, yaw = 0, o = {}) { const h = { x, z, r: Math.max(hx, hz), hx, hz, yaw, ...o }; this.list.add(h); return h; }
  remove(h) { this.list.delete(h); } set(h, o) { Object.assign(h, o); }
  move(x, z, r, dx, dz, o = {}, out = {}) { out.hit = false; out.ref = null; let nx = x + dx, nz = z + dz; const L = this.level; if (!o.fly && !L.walkable(nx, nz)) { if (L.walkable(nx, z)) nz = z; else if (L.walkable(x, nz)) nx = x; else { nx = x; nz = z; } out.hit = true; } if (!o.phase) for (const h of this.list) { if (h.open) continue; const d = Math.hypot(nx - h.x, nz - h.z), m = r + h.r; if (d < m && d > 1e-4) { nx = h.x + (nx - h.x) / d * m; nz = h.z + (nz - h.z) / d * m; out.hit = true; out.ref = h.ref; } } out.x = nx; out.z = nz; return out; }
  ray() { return null; } los() { return true; } query() { return 0; } free(x, z) { return this.level.walkable(x, z); }
}
