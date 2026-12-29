// VAI TRÒ NGHỀ NGHIỆP. ROLES: bậc nâng cao của người chơi, mỗi lớp hai vai. NPC_ROLES: vai trò chiến đấu của người được cứu.
const set = (id, o = {}) => ({ body: id, head: id, hat: id, cape: id, ...o });

const suit = (base, paint, o = {}) => ({ body: `${base}~${paint}`, head: base, hat: `${base}~${paint}`, cape: `${base}~${paint}`, ...o });
const skill = (id, name, cd, mana, stam, icon, desc) => ({ id, name, desc, cd, mana, stam, icon });
const role = (cls, name, color, look, mods, short, trait, sk) => ({ cls, name, color, look, mods, short, trait, skill: sk });

export const ROLES = {
  berserker: role('warrior', 'Cuồng Chiến Binh', '#ff5a3a', suit('barbarian', 'bk'), { meleeDmg: .12, atkSpeed: .12, lifesteal: .03 }, 'Càng đánh càng nhanh, hút máu mà sống.', 'Chém mạnh và nhanh hơn 12%, hút 3% máu.',
    skill('rampage', 'Huyết Cuồng', 20, 0, 25, 'claw', 'Gầm đẩy lùi kẻ địch, rồi 8 giây đánh nhanh hơn, mạnh hơn và hút máu.')),
  warlord: role('warrior', 'Thánh Chiến Binh', '#ffc14a', suit('barbarian', 'wk', { hat: 'knight~wk' }), { maxHp: 40, armor: 6, darkRes: .2 }, 'Cả người là một bức tường vàng.', 'Máu +40, giáp +6, chịu bóng tối.',
    skill('smite', 'Thiên Chùy', 14, 0, 30, 'smite', 'Giáng đòn thánh xuống chỗ ngắm, nổ sáng và làm choáng.')),
  darkguard: role('guardian', 'Hắc Giáp Vệ', '#a06aff', suit('knight', 'dg'), { armor: 10, thorns: .3, darkRes: .35 }, 'Ai đánh vào sẽ tự đau.', 'Giáp +10, phản 30% đòn cận chiến.',
    skill('abyss', 'Vực Hút', 16, 0, 30, 'vortex', 'Kéo mọi kẻ địch quanh mình lại, gây sát thương bóng tối, rồi giảm 40% sát thương nhận vào 5 giây.')),
  paladin: role('guardian', 'Thánh Khiên Vệ', '#ffe28a', suit('knight', 'pd', { hat: null }), { armor: 6, blockPow: .15, hpRegen: .8, lightRadius: .15 }, 'Che chở cả đội bằng ánh sáng.', 'Đỡ khiên tốt hơn, máu tự hồi.',
    skill('sanctuary', 'Thánh Địa', 22, 30, 0, 'holyshield', 'Dựng vòng sáng 8 giây: hồi máu cho mình và đồng đội đứng trong, thiêu kẻ địch bước vào.')),
  pyro: role('sage', 'Hỏa Pháp Sư', '#ff7a2a', suit('mage', 'py'), { magicDmg: .2, elemDur: .3, fireRes: .4 }, 'Đốt sạch mọi thứ trên đường.', 'Phép mạnh hơn 20%, lửa cháy lâu hơn.',
    skill('inferno', 'Biển Lửa', 18, 35, 0, 'fireball', 'Biến một vùng quanh chỗ ngắm thành biển lửa.')),
  cryo: role('sage', 'Băng Pháp Sư', '#7fd8ff', suit('mage', 'cr'), { magicDmg: .12, maxMana: 30, armor: 5, coldRes: .5 }, 'Đóng băng rồi đập vỡ.', 'Linh lực +30, giáp +5, chịu rét giỏi.',
    skill('blizzard', 'Bão Tuyết', 18, 35, 0, 'snow', 'Bão tuyết nổ tại chỗ ngắm, gây sát thương và đóng băng cả cụm.')),
  nightblade: role('shadow', 'Thích Khách Bóng Đêm', '#8a9aff', suit('rogue', 'nb', { head: 'hood~nb', hat: null }), { crit: .1, critDmg: .3, stealth: .2 }, 'Một nhát, rồi biến mất.', 'Chí mạng +10%, đòn chí mạng đau hơn.',
    skill('vanish', 'Tàng Ảnh', 16, 0, 20, 'daggers', 'Biến mất 5 giây: quái mất dấu, chạy nhanh hơn, đòn đánh chắc chắn chí mạng.')),
  venom: role('shadow', 'Độc Thủ Khách', '#9ae04a', suit('rogue', 'vn', { head: 'rogue', hat: null }), { allDmg: .1, poisonRes: .7, speed: .05 }, 'Để chất độc làm nốt việc.', 'Mọi sát thương +10%, gần như miễn độc.',
    skill('daggerfan', 'Vạn Độc Tiêu', 14, 0, 25, 'fang', 'Phóng độc tiêu ra khắp bốn phía, kẻ trúng bị nhiễm độc.')),
  nightarcher: role('ranger', 'Xạ Thủ Bóng Đêm', '#b47aff', suit('rogue', 'na', { head: 'hood~na', hat: null }), { rangedDmg: .15, crit: .1, stealth: .2 }, 'Mũi tên đến trước tiếng động.', 'Bắn mạnh hơn 15%, chí mạng +10%.',
    skill('voidshot', 'U Minh Tiễn', 12, 0, 22, 'voidarrow', 'Bắn ba mũi tên bóng tối cực nặng, xuyên qua cả hàng địch.')),
  holyarcher: role('ranger', 'Xạ Thủ Thánh Quang', '#ffe066', suit('rogue', 'ha', { head: 'rogue', hat: null, cape: 'knight~ha' }), { rangedDmg: .15, darkRes: .3, hpRegen: .5, lightRadius: .3 }, 'Gọi sao sáng rơi xuống đầu địch.', 'Bắn mạnh hơn 15%, sáng rộng, máu tự hồi.',
    skill('starfall', 'Mưa Sao Thánh', 16, 20, 15, 'starfall', 'Sáu luồng sáng lần lượt giáng xuống quanh chỗ ngắm.')),
  bishop: role('healer', 'Thánh Tu Sĩ', '#fff0a8', suit('mage', 'bp'), { hpRegen: 1, maxMana: 30, manaRegen: .5, lightRadius: .2 }, 'Cả đội không ai phải ngã.', 'Máu tự hồi, linh lực +30.',
    skill('miracle', 'Phép Màu', 24, 45, 0, 'cross', 'Hồi nửa máu cho mình và đồng đội, xoá mọi trạng thái xấu và bung vòng sáng.')),
  hexer: role('healer', 'Huyết Tu Sĩ', '#e04a7a', suit('mage', 'hx', { head: 'hood~hx', hat: null }), { magicDmg: .2, lifesteal: .08, darkRes: .3 }, 'Lấy máu địch nuôi đồng đội.', 'Phép mạnh hơn 20%, hút 8% máu.',
    skill('drain', 'Hút Sinh Lực', 14, 30, 0, 'chalice', 'Rút sinh lực mọi kẻ địch quanh mình, chia cho mình và đồng đội.')),
  dark_blade: { cls: 'swordsman', name: 'Hắc Kiếm Sĩ', color: '#e0455a', short: 'Đánh càng đau càng hút máu.', look: suit('knight', 'hk'), mods: { meleeDmg: .2, lifesteal: .04, stealth: .1 }, trait: 'Hút 4% sát thương thành máu, chém mạnh hơn 20%.',
    skill: { id: 'bloodslash', name: 'Huyết Nguyệt Trảm', desc: 'Chém một vòng trăng máu quanh mình, hồi lại một phần sát thương gây ra.', cd: 11, mana: 0, stam: 25, icon: 'darksword' } },
  holy_blade: { cls: 'swordsman', name: 'Thánh Kiếm Sĩ', color: '#ffd76a', short: 'Vững vàng, khắc chế xương và bóng đêm.', look: suit('knight', 'tk', { head: 'knight', hat: 'knight~tk' }), mods: { armor: 8, maxHp: 25, darkRes: .25, lightRadius: .15 }, trait: 'Giáp +8, máu +25, chịu bóng tối tốt hơn.',
    skill: { id: 'holyslash', name: 'Phán Quyết Thánh Quang', desc: 'Bung vòng sáng gây sát thương thánh (xương và bóng đêm chịu thêm) và hồi máu.', cd: 14, mana: 20, stam: 10, icon: 'holysword' } },
  necro: { cls: 'summoner', name: 'Tử Linh Sư', color: '#8ee06a', short: 'Dựng cả một đội quân xương.', look: suit('mage', 'tl', { head: 'sk_mage' }), mods: { petDmg: .35, petHp: .3, darkRes: .2 }, trait: 'Quái gọi ra đánh mạnh hơn 35% và dai hơn 30%.',
    skill: { id: 'bones', name: 'Đội Quân Xương', desc: 'Gọi hai chiến binh xương và một pháp sư xương đánh cho ngươi trong 30 giây.', cd: 24, mana: 35, stam: 0, icon: 'skull' } },
  saint: { cls: 'summoner', name: 'Thánh Quang Sư', color: '#8fd4ff', short: 'Gọi linh quang vừa đánh vừa chữa.', look: suit('mage', 'tq', { head: 'hood~tq', hat: null }), mods: { maxMana: 30, manaRegen: .8, hpRegen: .6, lightRadius: .2 }, trait: 'Linh lực nhiều hơn, máu tự hồi.',
    skill: { id: 'angels', name: 'Hộ Linh', desc: 'Gọi hai linh quang bắn tia sáng và chữa cho ngươi trong 25 giây.', cd: 22, mana: 35, stam: 0, icon: 'halo' } },
};

/** Lớp nào nâng được, và lên những vai trò nào. */
export const UPGRADE = { warrior: ['berserker', 'warlord'], guardian: ['darkguard', 'paladin'], sage: ['pyro', 'cryo'], shadow: ['nightblade', 'venom'], ranger: ['nightarcher', 'holyarcher'], swordsman: ['dark_blade', 'holy_blade'], summoner: ['necro', 'saint'], healer: ['bishop', 'hexer'] };

/** Lớp của người chơi thuộc dòng nào: người được cứu không bao giờ trùng dòng này. */
export const LINE_OF = { warrior: 'kiem', guardian: 'do', sage: 'phap', shadow: 'thich', ranger: 'xa', swordsman: 'kiem', summoner: 'trieu', healer: 'y' };

const swing = (dmg = 1, cd = 1.5, range = 1.9, clip = '1H_Melee_Attack_Chop') => ({ id: 'hit', type: 'swing', clip, range, cd, wind: .4, dmg });
export const NPC_ROLES = {
  kiem: { name: 'Kiếm Sĩ', desc: 'Chém cận chiến đều tay.', icon: 'sword', color: '#5ec8d8', look: { body: 'knight~ks', head: 'rogue', hat: null, cape: 'knight~ks' }, hands: ['w_sword_iron', null], hp: 160, dmg: 12, atk: [swing(1, 1.3, 2.1, '1H_Melee_Attack_Slice_Diagonal')] },
  do: { name: 'Đỡ Đòn', desc: 'Máu dày, kéo quái về phía mình.', icon: 'shield', color: '#6fa8dc', look: { body: 'knight', head: 'knight', hat: 'knight', cape: null }, hands: ['w_sword_iron', 'w_shield_iron'], hp: 320, dmg: 8, taunt: 8, atk: [swing(1, 1.7)] },
  xa: { name: 'Xạ Thủ', desc: 'Bắn nỏ từ xa.', icon: 'bow', color: '#d8c06a', look: { body: 'rogue', head: 'hood', hat: null, cape: 'rogue' }, hands: ['w_crossbow', null], hp: 110, dmg: 12, keep: 9, atk: [{ id: 'shot', type: 'shoot', clip: '2H_Ranged_Shoot', proj: 'voidarrow', range: 12, cd: 2, wind: .6, dmg: 1 }] },
  phap: { name: 'Pháp Sư', desc: 'Ném cầu lửa.', icon: 'wand', color: '#b58aff', look: set('mage'), hands: ['w_staff', null], hp: 100, dmg: 15, keep: 8, atk: [{ id: 'fire', type: 'shoot', clip: 'Spellcast_Shoot', proj: 'fireball', el: 'fire', range: 11, cd: 2.6, wind: .7, dmg: 1 }] },
  y: { name: 'Thầy Thuốc', desc: 'Chữa cho ngươi và đồng đội khi bị thương.', icon: 'heart', color: '#7dff9a', look: { body: 'mage~tq', head: 'mage', hat: null, cape: 'mage~tq' }, hands: ['w_staff', null], hp: 120, dmg: 6, heal: 6, atk: [swing(1, 1.8)] },
  thich: { name: 'Thích Khách', desc: 'Đâm nhanh liên tục.', icon: 'crit', color: '#7fd6a8', look: { body: 'rogue', head: 'rogue', hat: null, cape: 'rogue' }, hands: ['w_dagger', 'w_dagger'], hp: 120, dmg: 10, atk: [swing(1, .8, 1.7, 'Dualwield_Melee_Attack_Slice')] },
  trieu: { name: 'Triệu Hồi Sư', desc: 'Thỉnh thoảng gọi một bộ xương đánh cùng.', icon: 'ghost', color: '#e77fc4', look: { body: 'mage~th', head: 'hood~th', hat: null, cape: 'mage~th' }, hands: ['w_staff', null], hp: 110, dmg: 8, keep: 7, call: 16, atk: [swing(1, 1.8)] },
};
