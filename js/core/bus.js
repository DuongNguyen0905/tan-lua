// Kênh sự kiện: on / once / off / emit. Lỗi trong một người nghe không làm hỏng những người khác.
export class Bus {
  constructor() { this.m = new Map(); }
  on(name, fn) { let a = this.m.get(name); if (!a) this.m.set(name, a = []); a.push(fn); return () => this.off(name, fn); }
  once(name, fn) { const off = this.on(name, (p) => { off(); fn(p); }); return off; }
  off(name, fn) { const a = this.m.get(name); if (!a) return; const i = a.indexOf(fn); if (i >= 0) a.splice(i, 1); }
  emit(name, payload = {}) {
    const a = this.m.get(name); if (!a) return payload;
    for (const fn of a.slice()) { try { fn(payload); } catch (e) { console.error('[bus]', name, e); } }
    return payload;
  }
}
