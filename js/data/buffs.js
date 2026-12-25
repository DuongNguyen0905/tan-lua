// HIỆU ỨNG tạm thời. mods dùng khoá trong systems/stats.js. good=false là hiệu ứng xấu.
export const BUFFS = {
  warm: { name: 'Ấm Áp', icon: 'flame', mods: { coldRes: .8 } }, cool: { name: 'Mát Lành', icon: 'snow', mods: { heatRes: 1 } }, regen: { name: 'Hồi Phục', icon: 'heart', mods: { hpRegen: 1.2 } },
  swift: { name: 'Nhanh Nhẹn', icon: 'boot', mods: { speed: .15 } }, focus: { name: 'Tập Trung', icon: 'mana', mods: { manaRegen: 2, magicDmg: .15 } }, nightsight: { name: 'Mắt Cú', icon: 'eye', mods: { nightsight: 1, darkRes: .5 } },
  energetic: { name: 'Sảng Khoái', icon: 'bolt', mods: { stamRegen: .8 } }, strong: { name: 'Khoẻ Khoắn', icon: 'sword', mods: { allDmg: .2, harvest: .25 } }, hearty: { name: 'Dồi Dào', icon: 'heart', mods: { maxHp: 40, coldRes: .6, hpRegen: .5 } },
  tough: { name: 'Cứng Cáp', icon: 'shield', mods: { armor: 14 } }, happy: { name: 'Hạnh Phúc', icon: 'star', mods: { xpMul: .25, luck: .15 } }, dragon: { name: 'Hơi Thở Rồng', icon: 'flame', mods: { allDmg: .25, fireRes: .8, coldRes: 1 }, el: 'fire' },
  golden: { name: 'Hoá Rồng', icon: 'star', mods: { allDmg: .3, speed: .15, luck: .4, hpRegen: 2 } }, antidote: { name: 'Kháng Độc', icon: 'leaf', mods: { poisonRes: 1 } }, rage: { name: 'Cuồng Nộ', icon: 'sword', mods: { allDmg: .4, atkSpeed: .15 } },
  rested: { name: 'Khoan Khoái', icon: 'moon', mods: { xpMul: .1, stamRegen: .3 } }, aurora: { name: 'Phước Cực Quang', icon: 'star', mods: { manaRegen: 1.5, luck: .2, speed: .06 } }, warcry: { name: 'Chiến Ý', icon: 'shield', mods: { armor: 25, meleeDmg: .2 } },
  wet: { name: 'Ướt Sũng', icon: 'drop', good: false, mods: { warmth: -10 } }, cold: { name: 'Rét Run', icon: 'snow', good: false, mods: { speed: -.12, stamRegen: -.3 } }, hot: { name: 'Say Nắng', icon: 'sun', good: false, mods: { thirstRate: 1, stamRegen: -.25 } },
  hungry: { name: 'Đói Lả', icon: 'food', good: false, mods: { stamRegen: -.4, allDmg: -.15 } }, thirsty: { name: 'Khát Khô', icon: 'drop', good: false, mods: { stamRegen: -.4 } }, poison: { name: 'Trúng Độc', icon: 'skull', good: false, mods: {} }, burn: { name: 'Bốc Cháy', icon: 'flame', good: false, mods: {} },
  slow: { name: 'Chậm Chạp', icon: 'boot', good: false, mods: { speed: -.35 } }, cursed: { name: 'Bị Nguyền', icon: 'skull', good: false, mods: { maxHp: -20, hpRegen: -.4 } },
};
