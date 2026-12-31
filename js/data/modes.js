// CHẾ ĐỘ CHƠI và ĐỘ KHÓ. rules gộp: MODES[mode].rules rồi nhân/ghi đè bằng DIFFS[diff].
export const MODES = {
  journey: { name: 'Hành Trình', tag: 'Cốt truyện sinh tồn', desc: 'Thắp lại bốn Đài Lửa, mở Cổng Vực Thẳm và trả mặt trời về cho hòn đảo.', icon: 'compass', map: 'island', rules: { survive: true, dark: true, raids: true, quests: true, build: true, respawn: true, dayLen: 720 } },
  siege: { name: 'Đêm Vây Hãm', tag: 'Dựng luỹ, thủ thành', desc: '10 đêm thủ thành (3 phút/đêm). Mỗi đêm quái mạnh gấp đôi, đủ 5 cấp quái và Siêu Boss mỗi 3 đợt.', icon: 'tower', map: 'arena', rules: { survive: false, dark: false, raids: false, quests: false, build: true, respawn: true, dayLen: 180, waves: true, drops: 1.6 } },
  depths: { name: 'Hầm Sâu', tag: 'Leo hầm vô tận', desc: 'Mỗi tầng một mê cung mới, mỗi ba tầng một thương nhân, mỗi năm tầng một con trùm. Chết là hết.', icon: 'stairs', map: 'dungeon', rules: { survive: false, dark: true, raids: false, quests: false, build: false, respawn: false, dayLen: 1e9, endless: true, drops: 1.3 } },
  cozy: { name: 'An Nhàn', tag: 'Trồng trọt, câu cá, nuôi thú', desc: 'Đói chậm, đêm hiền, không có Trăng Máu. Xây trại đẹp và nấu cho đủ các món.', icon: 'leaf', map: 'island', rules: { survive: true, dark: false, raids: false, quests: true, build: true, respawn: true, dayLen: 900, drain: .4, hostile: .35, dmgIn: .5, growth: 1.5 } },
};
export const DIFFS = {
  easy: { name: 'Dễ', desc: 'Quái yếu hơn, đói chậm hơn. Ngã xuống giữ nguyên đồ.', mul: { enemyHp: .75, enemyDmg: .6, drain: .75, xp: 1.15, spawn: .8 }, keepItems: true },
  normal: { name: 'Thường', desc: 'Cân bằng. Ngã xuống rơi lại một phần nguyên liệu.', mul: { enemyHp: 1, enemyDmg: 1, drain: 1, xp: 1, spawn: 1 } },
  hard: { name: 'Khắc nghiệt', desc: 'Quái mạnh và đông, đói nhanh. Chỉ có một mạng.', mul: { enemyHp: 1.35, enemyDmg: 1.45, drain: 1.2, xp: 1.1, spawn: 1.3 }, permadeath: true },
};
const BASE = { survive: true, dark: true, raids: true, quests: true, build: true, respawn: true, waves: false, endless: false, dayLen: 720, drain: 1, hostile: 1, dmgIn: 1, growth: 1, drops: 1, enemyHp: 1, enemyDmg: 1, xp: 1, spawn: 1, keepItems: false, permadeath: false };
export function makeRules(mode, diff) {
  const r = { ...BASE, ...MODES[mode].rules }, d = DIFFS[diff];
  for (const [k, v] of Object.entries(d.mul)) r[k] = (r[k] ?? 1) * v;
  r.keepItems = !!d.keepItems; r.permadeath = !!d.permadeath && mode !== 'cozy'; if (r.permadeath) r.respawn = false; r.enemyDmg *= r.dmgIn; r.mode = mode; r.diff = diff; return r;
}
// Đợt quái của Đêm Vây Hãm và đêm Trăng Máu: [sinh vật, từ đợt, trọng số, giá điểm]
export const WAVE_POOL = [
  ['slime', 1, 5, 1], ['shade', 1, 4, 1.4], ['sk_minion', 1, 5, 1.4], ['wolf', 2, 4, 1.8], ['bat', 2, 2, .9], ['sk_archer', 3, 3, 2.4], ['shroom', 3, 2, 1.8], ['shade_hound', 3, 3, 1.8], ['skull', 4, 3, 2], ['slime_big', 4, 1.6, 3.2], ['greendemon', 5, 2.4, 2.8], ['sk_warrior', 5, 3.4, 3.4], ['ghost', 5, 2, 2.4], ['treant', 6, 1.4, 4], ['sk_rogue', 6, 2.4, 3], ['demon', 7, 2.4, 3.6], ['sk_mage', 7, 1.8, 4], ['yeti', 8, 1.4, 5], ['bandit_chief', 9, .6, 9], ['cyclops', 10, 1, 8], ['shade_lord', 11, .7, 9], ['alien_tall', 12, .7, 7], ['dragonling', 12, 1.2, 5],
];
export const WAVE_BOSS = ['boss_general', 'boss_tree', 'boss_cyclops', 'boss_yeti', 'boss_dragon'];
