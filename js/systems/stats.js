// CHỈ SỐ NGƯỜI CHƠI. G.stats.get(khoá) = gốc + tổng mods từ mọi nguồn (lớp, thiên phú, đồ mặc, bùa, hiệu ứng, thú, công trình gần).
//  Nguồn đăng ký bằng G.stats.set('tên nguồn', {khoá: số}) và gỡ bằng G.stats.set('tên nguồn', null).
import { G } from '../core/g.js';
export const BASE = {
  maxHp: 100, maxStam: 100, maxMana: 50, hpRegen: 0 /* máu/giây */, stamRegen: 1 /* hệ số ×22/giây */, manaRegen: .8 /* /giây */, speed: 1 /* ×5.2 m/s */,
  allDmg: 1, meleeDmg: 1, rangedDmg: 1, magicDmg: 1, crit: .05, critDmg: 1.6, atkSpeed: 1, armor: 0 /* giảm = a/(a+60) */, blockPow: 0, knock: 1,
  fireRes: 0, coldRes: 0, heatRes: 0, poisonRes: 0, darkRes: 0, rainRes: 0, warmth: 0 /* độ, + ấm */, harvest: 1, hungerRate: 1, thirstRate: 1,
  lightRadius: 0 /* mét cộng thêm */, xpMul: 1, luck: 0, petDmg: 1, petHp: 1, petSlots: 1, buildHp: 1, buildCost: 1, trapDmg: 1, turretDmg: 1, cookBonus: 0,
  dodgeCost: 1, dodgeDist: 1, lifesteal: 0, thorns: 0, fishLuck: 0, growth: 1, carry: 0 /* ô túi */, stealth: 0, nightsight: 0, cdr: 0, elemDur: 1, fuelEff: 1, craftSave: 0,
};
const MIN = { speed: .25, hungerRate: .2, thirstRate: .2, buildCost: .4, dodgeCost: .3, atkSpeed: .4, maxHp: 20 }, MAX = { cdr: .6, stealth: .8, fireRes: .9, darkRes: 1, coldRes: 1, heatRes: 1, poisonRes: 1, lifesteal: .3, crit: .8, allDmg: 3, meleeDmg: 3, rangedDmg: 3, magicDmg: 3, critDmg: 3.2, atkSpeed: 2.2, armor: 180, thorns: .8 };
export const stats = {
  src: new Map(), cache: { ...BASE }, ver: 0,
  set(name, mods) { if (mods) this.src.set(name, { ...mods }); else if (!this.src.delete(name)) return; this.recalc(); },
  recalc() { const c = { ...BASE }; for (const m of this.src.values()) for (const k in m) if (typeof m[k] === 'number') c[k] = (c[k] ?? 0) + m[k]; for (const k in MIN) c[k] = Math.max(MIN[k], c[k]); for (const k in MAX) c[k] = Math.min(MAX[k], c[k]); this.cache = c; this.ver++; G.bus.emit('stats:change', c); },
  get(k) { return this.cache[k] ?? 0; },
  clear() { this.src.clear(); this.recalc(); },
};
G.stats = stats;
// Chữ mô tả chỉ số cho ô thông tin vật phẩm. pct: hiện phần trăm; inv: số âm là tốt.
export const STAT_TEXT = {
  maxHp: ['Máu tối đa'], maxStam: ['Thể lực tối đa'], maxMana: ['Linh lực tối đa'], hpRegen: ['Hồi máu mỗi giây'], stamRegen: ['Hồi thể lực', 'pct'], manaRegen: ['Hồi linh lực mỗi giây'], speed: ['Tốc độ', 'pct'], allDmg: ['Mọi sát thương', 'pct'], meleeDmg: ['Sát thương cận chiến', 'pct'], rangedDmg: ['Sát thương tầm xa', 'pct'], magicDmg: ['Sát thương phép', 'pct'],
  crit: ['Tỉ lệ chí mạng', 'pct'], critDmg: ['Sát thương chí mạng', 'pct'], atkSpeed: ['Tốc độ đánh', 'pct'], armor: ['Giáp'], blockPow: ['Sức đỡ khiên', 'pct'], fireRes: ['Kháng lửa', 'pct'], coldRes: ['Chịu lạnh', 'pct'], heatRes: ['Chịu nóng', 'pct'], poisonRes: ['Kháng độc', 'pct'], darkRes: ['Kháng bóng tối', 'pct'], rainRes: ['Che mưa', 'pct'], warmth: ['Độ ấm'], harvest: ['Sức khai thác', 'pct'], hungerRate: ['Tốc độ đói', 'pct', 'inv'], thirstRate: ['Tốc độ khát', 'pct', 'inv'],
  lightRadius: ['Tầm sáng (mét)'], xpMul: ['Kinh nghiệm', 'pct'], luck: ['May mắn', 'pct'], petDmg: ['Sát thương thú cưng', 'pct'], petHp: ['Máu thú cưng', 'pct'], petSlots: ['Chỗ cho thú cưng'], buildHp: ['Độ bền công trình', 'pct'], buildCost: ['Chi phí xây', 'pct', 'inv'], trapDmg: ['Sát thương bẫy', 'pct'], turretDmg: ['Sát thương tháp', 'pct'], cookBonus: ['Món ăn hiệu quả', 'pct'], dodgeCost: ['Thể lực khi né', 'pct', 'inv'], dodgeDist: ['Quãng né', 'pct'],
  lifesteal: ['Hút máu', 'pct'], thorns: ['Phản sát thương', 'pct'], fishLuck: ['Vận câu cá', 'pct'], growth: ['Cây lớn nhanh', 'pct'], carry: ['Ô túi đồ'], stealth: ['Ẩn mình', 'pct'], nightsight: ['Nhìn đêm'], cdr: ['Hồi kỹ năng', 'pct'], elemDur: ['Hiệu ứng nguyên tố', 'pct'], fuelEff: ['Đuốc bền', 'pct'],
};
