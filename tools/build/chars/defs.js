// DANH SÁCH NHÂN VẬT ĐỘNG CẦN NƯỚNG.
//  src: 'nhóm:Tên' (a = thú glb, m = quái dễ thương fbx, o = quái cũ fbx, f = cá)   h: chiều cao (m) khi đứng yên ở tỉ lệ 1   ry: xoay thêm (độ) cho mặt hướng +z   dz: dời tâm (m)
//  clips: {tên trong game: 'tên gốc' | ['tên gốc', {from, to, rate}]}   borrow: {tên gốc: 'con cho mượn'}   crease: góc làm mượt (độ), bỏ trống = giữ pháp tuyến gốc
//  mat: {vật liệu: {c màu, glow, tint}}   re: {hsl:[h,s,l], mul:[r,g,b]} đổi màu ảnh vẽ   tex: cỡ ô trong ảnh chung
const QUAD = (kick = true) => ({ idle: 'Idle', idle2: 'Idle_2', walk: 'Walk', run: 'Gallop', jump: 'Gallop_Jump', attack: 'Attack_Headbutt', ...(kick ? { attack2: 'Attack_Kick' } : {}), eat: 'Eating', hit: 'Idle_HitReact_Left', hit2: 'Idle_HitReact_Right', death: 'Death', graze: 'Idle_Headlow' });
const DOG = { idle: 'Idle', idle2: 'Idle_2', walk: 'Walk', run: 'Gallop', jump: 'Gallop_Jump', attack: 'Attack', eat: 'Eating', hit: 'Idle_HitReact_Left', hit2: 'Idle_HitReact_Right', death: 'Death', graze: 'Idle_2_HeadLow' };
const CUTE = { idle: 'Idle', walk: 'Walk', jump: 'Jump', attack: 'Bite_Front', attack2: 'Bite_InPlace', hit: 'HitRecieve', death: 'Death', dance: 'Dance', yes: 'Yes', no: 'No' };
const FLY = { idle: 'Flying', attack: 'Bite_Front', hit: 'HitRecieve', death: 'Death' };
export const BEASTS = {
  c_wolf: { src: 'a:Wolf', h: 1.1, clips: DOG }, c_fox: { src: 'a:Fox', h: .9, clips: DOG }, c_husky: { src: 'a:Husky', h: 1, clips: DOG }, c_shiba: { src: 'a:Shiba_Inu', h: .9, clips: DOG },
  c_deer: { src: 'a:Deer', h: 1.7, clips: QUAD() }, c_stag: { src: 'a:Stag', h: 2.3, clips: QUAD() }, c_horse: { src: 'a:Horse', h: 2.2, clips: QUAD() }, c_white_horse: { src: 'a:White_Horse', h: 2.2, clips: QUAD() }, c_donkey: { src: 'a:Donkey', h: 1.8, clips: QUAD() }, c_cow: { src: 'a:Cow', h: 1.7, clips: QUAD() }, c_bull: { src: 'a:Bull', h: 1.8, clips: QUAD() }, c_alpaca: { src: 'a:Alpaca', h: 1.9, clips: QUAD() },
  c_chicken: { src: 'm:Chicken', h: .7, clips: CUTE }, c_pig: { src: 'm:Pig', h: 1, clips: CUTE }, c_penguin: { src: 'm:Penguin', h: .9, clips: CUTE }, c_mushroom: { src: 'm:Mushroom', h: 1.1, clips: CUTE },
  c_crab: { src: 'm:Crab', h: .9, clips: CUTE }, c_ghost: { src: 'm:Ghost', h: 1.4, clips: CUTE }, c_skull: { src: 'm:Skull', h: 1, clips: CUTE }, c_demon: { src: 'm:Demon', h: 1.5, clips: CUTE }, c_greendemon: { src: 'm:GreenDemon', h: 1.4, clips: CUTE }, c_tree: { src: 'm:Tree', h: 2, tex: 512, clips: CUTE }, c_cactus: { src: 'm:Cactus', h: 1.7, clips: CUTE }, c_yeti: { src: 'm:Yeti', h: 1.6, tex: 512, clips: CUTE }, c_cyclops: { src: 'm:Cyclops', h: 1.68, tex: 512, clips: CUTE }, c_alien: { src: 'm:Alien', h: 1.3, clips: CUTE }, c_alientall: { src: 'm:Alien_Tall', h: 1.83, clips: CUTE },
  c_bee: { src: 'm:Bee', h: .7, clips: FLY }, c_bat: { src: 'm:Bat', h: .7, clips: FLY }, c_cthulhu: { src: 'm:Cthulhu', h: 1.4, tex: 512, clips: { idle: 'Flying', hit: 'HitRecieve' } }, c_dragonling: { src: 'm:YellowDragon', h: 1.3, clips: FLY },
  c_slime: { src: 'o:Slime', h: .8, crease: 70, clips: { idle: 'Slime_Idle', walk: 'Slime_Walk', attack: 'Slime_Attack', death: 'Slime_Death' } },
  c_dragon: { src: 'o:Dragon', h: 5, rebind: { Eyes: 'Head' }, mat: { Eyes: { c: '#ffd23a', glow: 1 }, Black: { c: '#ffd23a', glow: 1 } }, clips: { idle: 'Dragon_Flying', attack: 'Dragon_Attack', attack2: 'Dragon_Attack2', hit: 'Dragon_Hit', death: 'Dragon_Death' } },
};
// ---------- Người & xương: chung một khung 41 khớp, tách thành mảnh ghép ----------
const K = (n, o = {}) => ({ src: 'k:' + n, ...o }), SK = (n, o = {}) => ({ src: 's:Skeleton_' + n, ...o });
const LIMBS = '(ArmLeft|ArmRight|Body|LegLeft|LegRight)$', SKH = '(Head|Skull|Jaw|Eyes)$';
// ---------- phối màu riêng cho Nghề Nghiệp: ảnh KayKit là bảng ô màu, đổi theo nhóm (da, thép, vải/vàng, da thuộc) ----------
//  Mỗi nhóm là [sắc độ (độ), độ đậm, sáng tối thiểu, hệ số sáng]; không khai 'skin' thì giữ nguyên màu da.
export const PAINT = {
  ks: { steel: [205, .24, .10, .80], cloth: [188, .70, .06, .80], leather: [212, .28, .05, .70] },
  hk: { steel: [266, .14, .03, .34], cloth: [352, .86, .05, .76], leather: [280, .14, .03, .36] },
  tk: { steel: [44, .34, .56, .58], cloth: [43, .92, .14, .92], leather: [36, .56, .22, .80] },
  th: { steel: [172, .26, .10, .72], cloth: [162, .58, .06, .74], leather: [190, .28, .06, .66] },
  tl: { steel: [112, .72, .08, .56], cloth: [278, .46, .04, .40], leather: [112, .66, .05, .50], skin: [88, .14, .30, .68] },
  tq: { steel: [48, .30, .62, .52], cloth: [212, .70, .24, .84], leather: [42, .66, .28, .80] },
};
const P = (set, ...slots) => Object.fromEntries(slots.map(([slot, name, re]) => [slot, K(name, { re, paint: set })]));
const KIT = {
  ks: P('ks', ['body', 'Knight', LIMBS], ['cape', 'Knight', '_Cape$']),
  hk: P('hk', ['body', 'Knight', LIMBS], ['head', 'Knight', '_Head$'], ['hat', 'Knight', '_Helmet$'], ['cape', 'Knight', '_Cape$']),
  tk: P('tk', ['body', 'Knight', LIMBS], ['hat', 'Knight', '_Helmet$'], ['cape', 'Knight', '_Cape$']),
  th: P('th', ['body', 'Mage', LIMBS], ['head', 'Rogue_Hooded', 'Head_Hooded$'], ['cape', 'Mage', '_Cape$']),
  tl: P('tl', ['body', 'Mage', LIMBS], ['hat', 'Mage', '_Hat$'], ['cape', 'Mage', '_Cape$']),
  tq: P('tq', ['body', 'Mage', LIMBS], ['head', 'Rogue_Hooded', 'Head_Hooded$'], ['cape', 'Mage', '_Cape$']),
};
export const PARTS = {
  body: { barbarian: K('Barbarian', { re: LIMBS }), knight: K('Knight', { re: LIMBS }), mage: K('Mage', { re: LIMBS }), rogue: K('Rogue', { re: LIMBS }), sk_minion: SK('Minion', { re: LIMBS + '|Cloak$' }), sk_warrior: SK('Warrior', { re: LIMBS }), sk_rogue: SK('Rogue', { re: LIMBS }), sk_mage: SK('Mage', { re: LIMBS }) },
  head: { barbarian: K('Barbarian', { re: '_Head$' }), knight: K('Knight', { re: '_Head$' }), mage: K('Mage', { re: '_Head$' }), rogue: K('Rogue', { re: '_Head$' }), hood: K('Rogue_Hooded', { re: 'Head_Hooded$' }), sk_minion: SK('Minion', { re: SKH }), sk_warrior: SK('Warrior', { re: SKH }), sk_rogue: SK('Rogue', { re: SKH }), sk_mage: SK('Mage', { re: SKH }) },
  hat: { barbarian: K('Barbarian', { re: '_Hat$' }), knight: K('Knight', { re: '_Helmet$' }), mage: K('Mage', { re: '_Hat$' }), sk_warrior: SK('Warrior', { re: '_Helmet$' }), sk_rogue: SK('Rogue', { re: '_Hood$' }), sk_mage: SK('Mage', { re: '_Hat$' }) },
  cape: { barbarian: K('Barbarian', { re: '_Cape$' }), knight: K('Knight', { re: '_Cape$' }), mage: K('Mage', { re: '_Cape$' }), rogue: K('Rogue', { re: '_Cape$' }), sk_warrior: SK('Warrior', { re: '_Cloak$' }), sk_rogue: SK('Rogue', { re: '_Cape$' }) },
};
for (const [set, slots] of Object.entries(KIT)) for (const [slot, d] of Object.entries(slots)) PARTS[slot][set] = d;
export const HUMAN = {
  src: 's:Skeleton_Warrior', keep: ['root', 'hips', 'spine', 'chest', 'upperarm.l', 'lowerarm.l', 'wrist.l', 'hand.l', 'handslot.l', 'upperarm.r', 'lowerarm.r', 'wrist.r', 'hand.r', 'handslot.r', 'head'],
  clips: ['1H_Melee_Attack_Chop', '1H_Melee_Attack_Jump_Chop', '1H_Melee_Attack_Slice_Diagonal', '1H_Melee_Attack_Slice_Horizontal', '1H_Melee_Attack_Stab', '1H_Ranged_Aiming', '1H_Ranged_Reload', '1H_Ranged_Shoot', '1H_Ranged_Shooting', '2H_Melee_Attack_Chop', '2H_Melee_Attack_Slice', '2H_Melee_Attack_Spin', '2H_Melee_Attack_Spinning', '2H_Melee_Attack_Stab', '2H_Melee_Idle', '2H_Ranged_Aiming', '2H_Ranged_Reload', '2H_Ranged_Shoot', '2H_Ranged_Shooting', 'Block', 'Block_Attack', 'Block_Hit', 'Blocking', 'Cheer', 'Death_A', 'Death_B', 'Death_C_Skeletons', 'Death_C_Skeletons_Resurrect', 'Dodge_Backward', 'Dodge_Forward', 'Dodge_Left', 'Dodge_Right', 'Dualwield_Melee_Attack_Chop', 'Dualwield_Melee_Attack_Slice', 'Dualwield_Melee_Attack_Stab', 'Hit_A', 'Hit_B', 'Idle', 'Idle_B', 'Idle_Combat', 'Interact', 'Jump_Full_Long', 'Jump_Full_Short', 'Jump_Idle', 'Jump_Land', 'Jump_Start', 'Lie_Down', 'Lie_Idle', 'Lie_StandUp', 'PickUp', 'Running_A', 'Running_B', 'Running_C', 'Running_Strafe_Left', 'Running_Strafe_Right', 'Sit_Chair_Down', 'Sit_Chair_Idle', 'Sit_Chair_StandUp', 'Sit_Floor_Down', 'Sit_Floor_Idle', 'Sit_Floor_StandUp', 'Skeletons_Awaken_Floor', 'Skeletons_Awaken_Floor_Long', 'Skeletons_Awaken_Standing', 'Skeletons_Inactive_Floor_Pose', 'Spawn_Air', 'Spawn_Ground', 'Spawn_Ground_Skeletons', 'Spellcast_Long', 'Spellcast_Raise', 'Spellcast_Shoot', 'Spellcast_Summon', 'Spellcasting', 'Taunt', 'Taunt_Longer', 'Throw', 'Unarmed_Idle', 'Unarmed_Melee_Attack_Kick', 'Unarmed_Melee_Attack_Punch_A', 'Unarmed_Melee_Attack_Punch_B', 'Use_Item', 'Walking_A', 'Walking_B', 'Walking_Backwards', 'Walking_C', 'Walking_D_Skeletons'],
};
