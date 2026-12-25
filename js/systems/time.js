// THỜI GIAN và THỜI TIẾT. t: 0 = 6h sáng, .5 = 18h. Đêm từ 19h tới 5h.
import { G } from '../core/g.js';
import { clamp, damp, rand, smooth, weighted } from '../core/util.js';
import { BIOMES, WEATHER } from '../data/biomes.js';
const time = G.register({
  id: 'time', day: 1, t: .06, dayLen: 720, bloodMoon: false, isNight: false, nightF: 0,
  get hour() { return (this.t * 24 + 6) % 24; }, get abs() { return this.day - 1 + this.t; },
  newGame() { this.day = 1; this.t = .06; this.dayLen = G.rules.dayLen; this.bloodMoon = false; this.phase(true); },
  load(d) { if (d.time) { this.day = d.time.day; this.t = d.time.t; this.phase(true); } }, save() { return { day: this.day, t: this.t }; },
  update(dt) { if (G.world?.kind === 'dungeon' && G.rules.endless) return; this.advance(dt / this.dayLen); },
  advance(d) { this.t += d; while (this.t >= 1) { this.t -= 1; this.day++; G.bus.emit('time:day', { day: this.day }); } this.phase(); },
  phase(quiet) {
    const h = this.hour, was = this.isNight; this.isNight = h >= 19 || h < 5; this.nightF = h > 12 ? smooth(17.6, 20, h) : 1 - smooth(4, 6.6, h);
    this.bloodMoon = G.rules?.raids && this.day % 5 === 0 && h > 12 || (this.bloodMoon && h < 5);
    if (quiet) return;
    if (this.isNight && !was) { G.bus.emit('time:night', { day: this.day, blood: this.bloodMoon }); } if (!this.isNight && was) G.bus.emit('time:dawn', { day: this.day });
    const dusk = h >= 17.6 && h < 19; if (dusk && !this.dusk) G.bus.emit('time:dusk', { day: this.day, blood: this.bloodMoon }); this.dusk = dusk;
  },
  skipTo(hour) { let t = ((hour - 6 + 24) % 24) / 24, d = t - this.t; if (d <= 0) d += 1; const n = 24; for (let i = 0; i < n; i++) this.advance(d / n); },
});
G.register({
  id: 'weather', cur: 'clear', def: WEATHER.clear, wet: 0, left: 120, wind: .25, fogK: 1, vis: 1, forced: false,
  newGame() { this.set('clear', 170); this.wet = 0; }, load(d) { if (d.weather) { this.set(d.weather.cur, d.weather.left); this.wet = d.weather.wet; } }, save() { return { cur: this.cur, left: this.left, wet: this.wet }; },
  set(id, dur) { const w = WEATHER[id] ?? WEATHER.clear, ch = id !== this.cur; this.cur = id; this.def = w; this.left = dur ?? rand(w.dur[0], w.dur[1]); if (ch) G.bus.emit('weather:change', { id }); },
  update(dt) {
    const w = G.world; if (!w) return; const inside = w.indoor;
    if ((this.left -= dt) <= 0) { const b = BIOMES[w.biomeAt(G.player?.x ?? 0, G.player?.z ?? 0)] ?? BIOMES.forest; this.set(weighted(Object.entries(b.weather), (e) => e[1])[0]); }
    // Tuyết, tro, cát chỉ hợp vùng của nó: sang vùng khác thì đổi về kiểu tương ứng.
    if (!inside && (this.chk = (this.chk ?? 0) - dt) <= 0) { this.chk = 3; const b = BIOMES[w.biomeAt(G.player?.x ?? 0, G.player?.z ?? 0)]; if (b && !(this.cur in b.weather)) { const alt = { snow: 'rain', blizzard: 'storm', rain: 'snow', storm: 'blizzard', ash: 'cloud', sand: 'clear' }[this.cur]; this.set(alt in b.weather ? alt : Object.keys(b.weather)[0], Math.max(25, this.left)); } }
    this.wet = clamp(this.wet + (this.def.wet > .3 && !inside ? dt / 25 * this.def.wet : -dt / 60)); this.wind = damp(this.wind, this.def.wind, .5, dt); this.fogK = damp(this.fogK, this.def.fog, .35, dt); this.vis = damp(this.vis, this.def.vis, .35, dt);
  },
});
