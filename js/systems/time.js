// THỜI GIAN và THỜI TIẾT. t: 0 = 6h sáng, .5 = 18h. Đêm từ 19h tới 5h.
import { G } from '../core/g.js';
import { clamp, damp, rand, smooth, weighted } from '../core/util.js';
import { BIOMES, WEATHER } from '../data/biomes.js';
const time = G.register({
  id: 'time', day: 1, t: .06, dayLen: 720, bloodMoon: false, superMoon: false, moon: 0, mday: 0, lastBlood: 0, lastSuper: 0, isNight: false, nightF: 0,
  get hour() { return (this.t * 24 + 6) % 24; }, get abs() { return this.day - 1 + this.t; },
  newGame() { this.day = 1; this.t = .06; this.dayLen = G.rules.dayLen; this.bloodMoon = this.superMoon = false; this.moon = this.mday = this.lastBlood = this.lastSuper = 0; this.phase(true); },
  load(d) { const v = d.time; if (v) { this.day = v.day; this.t = v.t; this.moon = v.moon ?? 0; this.mday = v.mday ?? 0; this.lastBlood = v.lb ?? 0; this.lastSuper = v.ls ?? 0; this.phase(true); } }, save() { return { day: this.day, t: this.t, moon: this.moon, mday: this.mday, lb: this.lastBlood, ls: this.lastSuper }; },
  /** Mỗi ngày quyết định một lần lúc xế chiều: Siêu Trăng Máu (cấp 18+, rất hiếm), Trăng Máu thường (cấp 10+, lâu lâu), hoặc không. Ngẫu nhiên cố định theo hạt giống và ngày. */
  pick() { const d = this.day, lv = G.player?.lvl ?? 1, r = (k) => { let x = Math.imul((G.opts?.seedNum ?? 7) ^ Math.imul(d, 2654435761) ^ k, 2246822519); x ^= x >>> 13; x = Math.imul(x, 3266489917); x ^= x >>> 16; return (x >>> 0) / 4294967296; }; if (lv >= 18 && d - this.lastSuper >= 14 && r(1) < .1) { this.lastSuper = this.lastBlood = d; return 2; } if (lv >= 10 && d - this.lastBlood >= 5 && r(2) < .26) { this.lastBlood = d; return 1; } return 0; },
  update(dt) { if (G.world?.kind === 'dungeon' && G.rules.endless) return; this.advance(dt / this.dayLen); },
  advance(d) { this.t += d; while (this.t >= 1) { this.t -= 1; this.day++; G.bus.emit('time:day', { day: this.day }); } this.phase(); },
  phase(quiet) {
    const h = this.hour, was = this.isNight; this.isNight = h >= 19 || h < 5; this.nightF = h > 12 ? smooth(17.6, 20, h) : 1 - smooth(4, 6.6, h);
    if (h > 12 && this.mday !== this.day) { this.mday = this.day; this.moon = G.rules?.raids && !quiet ? this.pick() : 0; } const on = h > 12 || h < 5; this.bloodMoon = !!G.rules?.raids && this.moon > 0 && on; this.superMoon = this.bloodMoon && this.moon === 2;
    if (quiet) return;
    if (this.isNight && !was) { G.bus.emit('time:night', { day: this.day, blood: this.bloodMoon, sup: this.superMoon }); } if (!this.isNight && was) G.bus.emit('time:dawn', { day: this.day });
    const dusk = h >= 17.6 && h < 19; if (dusk && !this.dusk) G.bus.emit('time:dusk', { day: this.day, blood: this.bloodMoon, sup: this.superMoon }); this.dusk = dusk;
  },
  skipTo(hour) { let t = ((hour - 6 + 24) % 24) / 24, d = t - this.t; if (d <= 0) d += 1; const n = 24; for (let i = 0; i < n; i++) this.advance(d / n); },
});
G.register({
  id: 'weather', cur: 'clear', def: WEATHER.clear, wet: 0, left: 120, wind: .25, fogK: 1, vis: 1, forced: false, outN: 0,
  newGame() { this.set('clear', 170); this.wet = 0; }, load(d) { if (d.weather) { this.set(d.weather.cur, d.weather.left); this.wet = d.weather.wet; } }, save() { return { cur: this.cur, left: this.left, wet: this.wet }; },
  set(id, dur) { const w = WEATHER[id] ?? WEATHER.clear, ch = id !== this.cur; this.cur = id; this.def = w; this.left = dur ?? rand(w.dur[0], w.dur[1]); this.outN = 0; if (ch) G.bus.emit('weather:change', { id }); },
  update(dt) {
    const w = G.world; if (!w) return; const inside = w.indoor;
    if ((this.left -= dt) <= 0) { const b = BIOMES[w.biomeAt(G.player?.x ?? 0, G.player?.z ?? 0)] ?? BIOMES.forest; this.set(weighted(Object.entries(b.weather), (e) => e[1])[0]); }
    // Tuyết, tro, cát chỉ hợp vùng của nó: sang vùng khác ổn định (~8 giây) mới đổi để tránh nhấp nháy ở mép 2 vùng.
    if (!inside && (this.chk = (this.chk ?? 0) - dt) <= 0) {
      this.chk = 4; const b = BIOMES[w.biomeAt(G.player?.x ?? 0, G.player?.z ?? 0)];
      if (b && !(this.cur in b.weather)) { if (++this.outN >= 2) { const alt = { snow: 'rain', blizzard: 'storm', rain: 'snow', storm: 'blizzard', ash: 'cloud', sand: 'clear' }[this.cur]; this.set(alt in b.weather ? alt : Object.keys(b.weather)[0], Math.max(25, this.left)); } }
      else this.outN = 0;
    }
    this.wet = clamp(this.wet + (this.def.wet > .3 && !inside ? dt / 25 * this.def.wet : -dt / 60)); this.wind = damp(this.wind, this.def.wind, .5, dt); this.fogK = damp(this.fogK, this.def.fog, .35, dt); this.vis = damp(this.vis, this.def.vis, .35, dt);
  },
});
