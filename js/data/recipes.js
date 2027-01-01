// CÔNG THỨC. at: null (tay không) | workbench | forge | campfire | alchemy | altar. cost {id:n}. n: số lượng tạo ra. t: giây chế.
import { ITEMS } from './items.js';
export const STATION_NAME = { workbench: 'Bàn Chế Tác', forge: 'Lò Rèn', campfire: 'Lửa Trại', cookpot: 'Bếp Nồi', alchemy: 'Bàn Giả Kim', altar: 'Bàn Khắc Rune' };
export const RECIPES = [];
const R = (out, n, at, cost, t = .8) => RECIPES.push({ id: out + (RECIPES.some((r) => r.out === out) ? '_' + RECIPES.length : ''), out, n, at, cost, t });
// Tay không
R('torch', 1, null, { stick: 1, fiber: 2 }); R('rope', 1, null, { fiber: 3 }, .5); R('axe_stone', 1, null, { stick: 2, stone: 2, fiber: 1 }); R('pick_stone', 1, null, { stick: 2, stone: 3, fiber: 1 });
R('club', 1, null, { stick: 3 }); R('spear', 1, null, { stick: 3, flint: 1, fiber: 2 }); R('bandage', 2, null, { fiber: 4, herb: 1 }); R('armor_fiber', 1, null, { fiber: 12 }); R('hat_nonla', 1, null, { fiber: 8, stick: 1 });
// Bàn chế tác
R('plank', 2, 'workbench', { log: 1 }, .5); R('hoe', 1, 'workbench', { stick: 2, flint: 2, rope: 1 }); R('waterskin', 1, 'workbench', { hide: 2, rope: 1 }); R('rod', 1, 'workbench', { stick: 3, rope: 2, bone: 1 });
R('leather', 1, 'workbench', { hide: 2 }, .6); R('cloth', 1, 'workbench', { fiber: 4, wool: 1 }, .6); R('shield_wood', 1, 'workbench', { plank: 4, rope: 1 }); R('arrow', 8, 'workbench', { stick: 2, flint: 1, feather: 1 }); R('arrow', 6, 'workbench', { stick: 2, bone: 1 });
R('arrow_fire', 5, 'workbench', { arrow: 5, resin: 1 }); R('crossbow', 1, 'workbench', { plank: 3, rope: 2, iron: 1 }); R('armor_leather', 1, 'workbench', { leather: 6, rope: 1 }); R('armor_fur', 1, 'workbench', { leather: 4, wool: 8 }); R('pack_cloth', 1, 'workbench', { cloth: 3, rope: 2 }); R('pack_leather', 1, 'workbench', { leather: 5, rope: 3, cloth: 2 });
R('hat_bear', 1, 'workbench', { leather: 3, wool: 4 }); R('hat_pumpkin', 1, 'workbench', { pumpkin: 2 }); R('staff', 1, 'workbench', { log: 2, resin: 2, bone: 2 }); R('bomb', 3, 'workbench', { resin: 2, coal: 2, fiber: 2 }); R('sapling', 1, 'workbench', { stick: 2, herb: 1 });
// Lửa trại: nướng chín mọi đồ sống có ghi món nướng (cook) trong items.js
for (const i of Object.values(ITEMS)) if (i.cook && ITEMS[i.cook]) R(i.cook, 1, 'campfire', { [i.id]: 1 }, .6);
for (const r of RECIPES) if (r.at === 'campfire' && RECIPES.filter((q) => q.at === 'campfire' && q.out === r.out).length > 1) r.label = `${ITEMS[r.out].name} (${ITEMS[Object.keys(r.cost)[0]].name})`;
// Lò rèn
R('iron', 1, 'forge', { iron_ore: 2, coal: 1 }, 1.2); R('axe_iron', 1, 'forge', { iron: 3, plank: 2 }); R('pick_iron', 1, 'forge', { iron: 3, plank: 2 }); R('sword_iron', 1, 'forge', { iron: 4, leather: 1 }); R('dagger', 1, 'forge', { iron: 2, leather: 1 });
R('battleaxe', 1, 'forge', { iron: 6, log: 2 }); R('shield_iron', 1, 'forge', { iron: 5, plank: 2 }); R('hat_iron', 1, 'forge', { iron: 4, leather: 1 }); R('armor_iron', 1, 'forge', { iron: 10, leather: 3 }); R('lantern', 1, 'forge', { iron: 2, resin: 3 });
R('crossbow_heavy', 1, 'forge', { iron: 6, plank: 4, rope: 3 }); R('greatsword', 1, 'forge', { iron: 9, antler: 1, leather: 2 }); R('star_ingot', 1, 'forge', { star_ore: 2, coal: 2, ember: 1 }, 1.6); R('axe_star', 1, 'forge', { star_ingot: 2, plank: 3 }); R('pick_star', 1, 'forge', { star_ingot: 2, plank: 3 });
R('sword_star', 1, 'forge', { star_ingot: 4, leather: 2 }); R('armor_star', 1, 'forge', { star_ingot: 7, cloth: 4 }); R('shield_sun', 1, 'forge', { star_ingot: 3, ember: 5 }); R('hammer_frost', 1, 'forge', { frost_heart: 1, star_ingot: 3, ice_crystal: 6 }); R('armor_dragon', 1, 'forge', { dragon_scale: 1, star_ingot: 5, leather: 6 }); R('bow_heartwood', 1, 'forge', { heartwood: 1, star_ingot: 2, rope: 4 });
// Giả kim
R('salve', 1, 'alchemy', { herb: 2, honey: 1 }); R('potion_heal', 1, 'alchemy', { redcap: 2, herb: 2, honey: 1 }); R('potion_mana', 1, 'alchemy', { moonflower: 2, berry: 3 }); R('potion_stam', 1, 'alchemy', { honey: 1, berry: 4 }); R('potion_warm', 1, 'alchemy', { fire_crystal: 1, herb: 1 });
R('potion_cool', 1, 'alchemy', { ice_crystal: 1, cactus_fruit: 2 }); R('potion_night', 1, 'alchemy', { moonflower: 1, mushroom: 3 }); R('antidote', 1, 'alchemy', { herb: 2, venom: 1 }); R('potion_rage', 1, 'alchemy', { redcap: 3, venom: 1, meat: 1 }); R('arrow_ice', 5, 'alchemy', { arrow: 5, ice_crystal: 1 }); R('phoenix', 1, 'alchemy', { feather: 5, fire_crystal: 3, ember: 6 });
// Bàn khắc rune
R('rune_fire', 1, 'altar', { fire_crystal: 10, star_ingot: 2, shadow: 4, ember: 6 }); R('rune_ice', 1, 'altar', { ice_crystal: 10, star_ingot: 2, shadow: 4, ember: 6 }); R('rune_zap', 1, 'altar', { star_ore: 8, star_ingot: 3, shadow: 5, ember: 6 }); R('rune_root', 1, 'altar', { herb: 20, venom: 6, star_ingot: 2, shadow: 4, ember: 6 }); R('rune_light', 1, 'altar', { ember: 14, moonflower: 10, star_ingot: 2, shadow: 5 });
R('essence', 1, 'altar', { heartwood: 1, frost_heart: 1 }); R('essence', 1, 'altar', { deep_eye: 1, frost_heart: 1 }); R('essence', 1, 'altar', { heartwood: 1, dragon_scale: 1 });
R('armor_robe', 1, 'altar', { cloth: 6, shadow: 3, moonflower: 2 }); R('hat_mage', 1, 'altar', { cloth: 3, shadow: 1 }); R('staff_star', 1, 'altar', { staff: 1, star_ingot: 3, shadow: 4 }); R('staff_deep', 1, 'altar', { staff: 1, deep_eye: 1, star_ingot: 2, venom: 6 });
R('charm_ember', 1, 'altar', { ember: 4, fire_crystal: 2, rope: 1 }); R('charm_wolf', 1, 'altar', { bone: 8, leather: 2, shadow: 1 }); R('charm_wind', 1, 'altar', { feather: 10, shadow: 2, rope: 1 }); R('charm_life', 1, 'altar', { honey: 4, herb: 8, ember: 2 }); R('charm_luck', 1, 'altar', { coin: 60, shadow: 2 }); R('charm_moon', 1, 'altar', { moonflower: 6, shadow: 3 });
export const recipesFor = (at) => RECIPES.filter((r) => r.at === at);
