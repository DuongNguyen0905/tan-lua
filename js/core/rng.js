// Số ngẫu nhiên có hạt giống (sfc32) để cùng seed ra cùng thế giới.
export function hashSeed(str) { let h = 1779033703 ^ String(str).length; for (const c of String(str)) { h = Math.imul(h ^ c.codePointAt(0), 3432918353); h = (h << 13) | (h >>> 19); } return (h ^ (h >>> 16)) >>> 0; }
export class RNG {
  constructor(seed = 1) { const s = typeof seed === 'number' ? seed >>> 0 : hashSeed(seed); this.seed = s; this.a = s ^ 0x9e3779b9; this.b = Math.imul(s, 0x85ebca6b) | 0; this.c = Math.imul(s ^ 0xc2b2ae35, 0x27d4eb2f) | 0; this.d = 1; for (let i = 0; i < 16; i++) this.next(); }
  next() { let { a, b, c, d } = this; a |= 0; b |= 0; c |= 0; d |= 0; const t = (a + b | 0) + d | 0; d = d + 1 | 0; a = b ^ b >>> 9; b = c + (c << 3) | 0; c = c << 21 | c >>> 11; c = c + t | 0; this.a = a; this.b = b; this.c = c; this.d = d; return (t >>> 0) / 4294967296; }
  range(a, b) { return a + this.next() * (b - a); }
  int(a, b) { return a + Math.floor(this.next() * (b - a + 1)); }
  chance(p) { return this.next() < p; }
  pick(arr) { return arr[Math.floor(this.next() * arr.length)]; }
  weighted(list, w = (x) => x.w) { let s = 0; for (const x of list) s += w(x); let t = this.next() * s; for (const x of list) { t -= w(x); if (t <= 0) return x; } return list[list.length - 1]; }
  shuffle(arr) { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(this.next() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; }
  fork(key) { return new RNG(hashSeed(this.seed + ':' + key)); }
}
