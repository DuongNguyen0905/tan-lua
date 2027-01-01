// RUNE: mỗi viên chỉ lưu hạt giống roll (rs) và cấp nâng (rl, 0–5). Chỉ số suy ra từ hạt giống nên save rất nhỏ.
// Cùng một hệ nhưng mỗi viên chọn 3 chỉ số khác nhau từ kho của hệ đó, với phẩm chất (0.7–1.4) riêng.
export const RUNE_MAX = 5;
const POOL = {
  fire: [['magicDmg', .08], ['crit', .03], ['fireRes', .12], ['allDmg', .03], ['manaRegen', .25], ['meleeDmg', .05]],
  ice: [['magicDmg', .08], ['coldRes', .15], ['elemDur', .1], ['cdr', .04], ['manaRegen', .25], ['armor', 3]],
  zap: [['crit', .04], ['atkSpeed', .05], ['critDmg', .12], ['magicDmg', .08], ['speed', .03], ['rangedDmg', .05]],
  root: [['maxHp', 12], ['armor', 3], ['poisonRes', .15], ['elemDur', .12], ['hpRegen', .15], ['harvest', .06]],
  light: [['manaRegen', .4], ['darkRes', .15], ['lightRadius', 1], ['lifesteal', .015], ['maxMana', 10], ['xpMul', .03]],
};
const INT = new Set(['armor', 'maxHp', 'maxMana']);
export const runeSeed = () => (Math.random() * 0x7fffffff) | 0;
const rng = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const runeEl = (id) => id.replace('rune_', '');
/** Danh sách [khoá chỉ số, giá trị, phẩm chất] của một viên. */
export function runeRoll(s) {
  const P = POOL[runeEl(s.id)]; if (!P) return [];
  const r = rng(s.rs ?? 1), idx = P.map((_, i) => i); for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  const lv = 1 + .22 * (s.rl ?? 0);
  return idx.slice(0, 3).map((k, i) => { const q = .7 + r() * .7, [st, base] = P[k]; let v = base * q * (i ? .6 : 1) * lv; v = INT.has(st) ? Math.max(1, Math.round(v)) : Math.round(v * 1000) / 1000; return [st, v, q]; });
}
export function runeMods(s) { const m = {}; for (const [k, v] of runeRoll(s)) m[k] = (m[k] ?? 0) + v; return m; }
export const runeGrade = (s) => { const q = runeRoll(s)[0]?.[2] ?? 1; return q < .85 ? 'Sơ phẩm' : q < 1.05 ? 'Thường phẩm' : q < 1.25 ? 'Thượng phẩm' : 'Tuyệt phẩm'; };
/** Nâng cấp: nguyên liệu hệ + Tàn Lửa + Mảnh Bóng + Thỏi Tinh Thiết + xu; tỉ lệ thành công giảm dần. */
const CRYSTAL = { fire: 'fire_crystal', ice: 'ice_crystal', zap: 'star_ore', root: 'venom', light: 'moonflower' };
const STEPS = [[4, 3, 2, 0, 0, 120, .85], [6, 5, 3, 1, 0, 250, .7], [8, 7, 4, 2, 0, 450, .55], [10, 10, 6, 3, 1, 800, .4], [14, 14, 8, 5, 2, 1500, .25]];
export function runeUpCost(s) {
  const lv = s.rl ?? 0; if (lv >= RUNE_MAX) return null; const [c, e, sh, si, es, coin, rate] = STEPS[lv], cost = { [CRYSTAL[runeEl(s.id)]]: c, ember: e, shadow: sh, coin };
  if (si) cost.star_ingot = si; if (es) cost.essence = es; return { cost, rate: Math.min(.95, rate + (s.rp ?? 0) * .1) };
}
