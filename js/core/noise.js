// Nhiễu simplex 2D + các biến thể fbm, ridged, worley (tất định theo seed).
import { RNG } from './rng.js';
const F2 = .5 * (Math.sqrt(3) - 1), G2 = (3 - Math.sqrt(3)) / 6;
const GR = new Float32Array([1, 1, -1, 1, 1, -1, -1, -1, 1, 0, -1, 0, 0, 1, 0, -1, .7071, .7071, -.7071, .7071, .7071, -.7071, -.7071, -.7071]);
export class Noise {
  constructor(seed) { const r = new RNG(seed), p = new Uint8Array(256); for (let i = 0; i < 256; i++) p[i] = i; r.shuffle(p); this.p = new Uint8Array(512); for (let i = 0; i < 512; i++) this.p[i] = p[i & 255]; }
  s2(x, y) { // [-1, 1]
    const p = this.p, s = (x + y) * F2, i = Math.floor(x + s), j = Math.floor(y + s), t = (i + j) * G2, x0 = x - i + t, y0 = y - j + t, a = x0 > y0 ? 1 : 0, b = 1 - a;
    const x1 = x0 - a + G2, y1 = y0 - b + G2, x2 = x0 - 1 + 2 * G2, y2 = y0 - 1 + 2 * G2, ii = i & 255, jj = j & 255; let n = 0, q, g;
    q = .5 - x0 * x0 - y0 * y0; if (q > 0) { g = (p[ii + p[jj]] % 12) * 2; q *= q; n += q * q * (GR[g] * x0 + GR[g + 1] * y0); }
    q = .5 - x1 * x1 - y1 * y1; if (q > 0) { g = (p[ii + a + p[jj + b]] % 12) * 2; q *= q; n += q * q * (GR[g] * x1 + GR[g + 1] * y1); }
    q = .5 - x2 * x2 - y2 * y2; if (q > 0) { g = (p[ii + 1 + p[jj + 1]] % 12) * 2; q *= q; n += q * q * (GR[g] * x2 + GR[g + 1] * y2); }
    return 70 * n;
  }
  fbm(x, y, oct = 4, lac = 2, gain = .5) { let a = 1, f = 1, s = 0, m = 0; for (let i = 0; i < oct; i++) { s += a * this.s2(x * f + i * 17.3, y * f - i * 9.1); m += a; a *= gain; f *= lac; } return s / m; }
  ridged(x, y, oct = 4) { let a = 1, f = 1, s = 0, m = 0; for (let i = 0; i < oct; i++) { const v = 1 - Math.abs(this.s2(x * f + i * 5.7, y * f + i * 3.9)); s += a * v * v; m += a; a *= .5; f *= 2; } return s / m; }
}
