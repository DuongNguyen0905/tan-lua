// VAI TRÒ NGHỀ NGHIỆP. ROLES: bậc nâng cao của người chơi (đợt thử: Kiếm Sĩ và Triệu Hồi Sư). NPC_ROLES: vai trò chiến đấu của người được cứu.
const set = (id, o = {}) => ({ body: id, head: id, hat: id, cape: id, ...o });

export const ROLES = {
  dark_blade: { cls: 'swordsman', name: 'Hắc Kiếm Sĩ', color: '#e0455a', short: 'Đánh càng đau càng hút máu.', look: set('hk'), mods: { meleeDmg: .2, lifesteal: .04, stealth: .1 }, trait: 'Hút 4% sát thương thành máu, chém mạnh hơn 20%.',
    skill: { id: 'bloodslash', name: 'Huyết Nguyệt Trảm', desc: 'Chém một vòng trăng máu quanh mình, hồi lại một phần sát thương gây ra.', cd: 11, mana: 0, stam: 25, icon: 'moon' } },
  holy_blade: { cls: 'swordsman', name: 'Thánh Kiếm Sĩ', color: '#ffd76a', short: 'Vững vàng, khắc chế xương và bóng đêm.', look: set('tk', { head: 'knight' }), mods: { armor: 8, maxHp: 25, darkRes: .25, lightRadius: .15 }, trait: 'Giáp +8, máu +25, chịu bóng tối tốt hơn.',
    skill: { id: 'holyslash', name: 'Phán Quyết Thánh Quang', desc: 'Bung vòng sáng gây sát thương thánh (xương và bóng đêm chịu thêm) và hồi máu.', cd: 14, mana: 20, stam: 10, icon: 'sun' } },
  necro: { cls: 'summoner', name: 'Tử Linh Sư', color: '#8ee06a', short: 'Dựng cả một đội quân xương.', look: set('tl', { head: 'sk_mage' }), mods: { petDmg: .35, petHp: .3, darkRes: .2 }, trait: 'Quái gọi ra đánh mạnh hơn 35% và dai hơn 30%.',
    skill: { id: 'bones', name: 'Đội Quân Xương', desc: 'Gọi hai chiến binh xương và một pháp sư xương đánh cho ngươi trong 30 giây.', cd: 24, mana: 35, stam: 0, icon: 'skull' } },
  saint: { cls: 'summoner', name: 'Thánh Quang Sư', color: '#8fd4ff', short: 'Gọi linh quang vừa đánh vừa chữa.', look: set('tq', { hat: null }), mods: { maxMana: 30, manaRegen: .8, hpRegen: .6, lightRadius: .2 }, trait: 'Linh lực nhiều hơn, máu tự hồi.',
    skill: { id: 'angels', name: 'Hộ Linh', desc: 'Gọi hai linh quang bắn tia sáng và chữa cho ngươi trong 25 giây.', cd: 22, mana: 35, stam: 0, icon: 'gift' } },
};

/** Lớp nào nâng được, và lên những vai trò nào. */
export const UPGRADE = { swordsman: ['dark_blade', 'holy_blade'], summoner: ['necro', 'saint'] };

/** Lớp của người chơi thuộc dòng nào: người được cứu không bao giờ trùng dòng này. */
export const LINE_OF = { warrior: 'kiem', guardian: 'do', sage: 'phap', shadow: 'thich', ranger: 'xa', swordsman: 'kiem', summoner: 'trieu' };

const swing = (dmg = 1, cd = 1.5, range = 1.9, clip = '1H_Melee_Attack_Chop') => ({ id: 'hit', type: 'swing', clip, range, cd, wind: .4, dmg });
export const NPC_ROLES = {
  kiem: { name: 'Kiếm Sĩ', desc: 'Chém cận chiến đều tay.', icon: 'sword', color: '#5ec8d8', look: { body: 'ks', head: 'rogue', hat: null, cape: 'ks' }, hands: ['w_sword_iron', null], hp: 160, dmg: 12, atk: [swing(1, 1.3, 2.1, '1H_Melee_Attack_Slice_Diagonal')] },
  do: { name: 'Đỡ Đòn', desc: 'Máu dày, kéo quái về phía mình.', icon: 'shield', color: '#6fa8dc', look: { body: 'knight', head: 'knight', hat: 'knight', cape: null }, hands: ['w_sword_iron', 'w_shield_iron'], hp: 320, dmg: 8, taunt: 8, atk: [swing(1, 1.7)] },
  xa: { name: 'Xạ Thủ', desc: 'Bắn nỏ từ xa.', icon: 'bow', color: '#d8c06a', look: { body: 'rogue', head: 'hood', hat: null, cape: 'rogue' }, hands: ['w_crossbow', null], hp: 110, dmg: 12, keep: 9, atk: [{ id: 'shot', type: 'shoot', clip: '2H_Ranged_Shoot', proj: 'arrow', range: 12, cd: 2, wind: .6, dmg: 1 }] },
  phap: { name: 'Pháp Sư', desc: 'Ném cầu lửa.', icon: 'wand', color: '#b58aff', look: set('mage'), hands: ['w_staff', null], hp: 100, dmg: 15, keep: 8, atk: [{ id: 'fire', type: 'shoot', clip: 'Spellcast_Shoot', proj: 'fireball', el: 'fire', range: 11, cd: 2.6, wind: .7, dmg: 1 }] },
  y: { name: 'Thầy Thuốc', desc: 'Chữa cho ngươi và đồng đội khi bị thương.', icon: 'heart', color: '#7dff9a', look: { body: 'tq', head: 'mage', hat: null, cape: 'tq' }, hands: ['w_staff', null], hp: 120, dmg: 6, heal: 6, atk: [swing(1, 1.8)] },
  thich: { name: 'Thích Khách', desc: 'Đâm nhanh liên tục.', icon: 'crit', color: '#7fd6a8', look: { body: 'rogue', head: 'rogue', hat: null, cape: 'rogue' }, hands: ['w_dagger', 'w_dagger'], hp: 120, dmg: 10, atk: [swing(1, .8, 1.7, 'Dualwield_Melee_Attack_Slice')] },
  trieu: { name: 'Triệu Hồi Sư', desc: 'Thỉnh thoảng gọi một bộ xương đánh cùng.', icon: 'ghost', color: '#e77fc4', look: { body: 'th', head: 'th', hat: null, cape: 'th' }, hands: ['w_staff', null], hp: 110, dmg: 8, keep: 7, call: 16, atk: [swing(1, 1.8)] },
};
