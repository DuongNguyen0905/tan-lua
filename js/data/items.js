// VẬT PHẨM. id -> định nghĩa. Trường dùng chung:
//  name, cat, desc, stack, tier (0 thường, 1 tốt, 2 hiếm, 3 sử thi, 4 huyền thoại), m (mô hình rơi ra + dựng icon), value (giá xu)
//  food {hunger, thirst, hp, stam, mana, warm, buff, dur, poison}, tags [..] cho nồi nấu, cook 'id' (nướng trên lửa ra món gì)
//  tool {kind, tier, power}, weapon {type, dmg, rate, range, arc, kb, stam, crit, el, mana, shots}, shield {block, parry}, light {r, color}
//  armor {def, warm, outfit}, mods {...} (xem systems/stats.js), dur (độ bền), fuel (giây cháy), held {m, slot}
export const TIER_COLOR = ['#cfd6c4', '#7fd06a', '#5bb6ff', '#c98bff', '#ffb23e'];
export const TIER_NAME = ['Thường', 'Tốt', 'Hiếm', 'Sử thi', 'Huyền thoại'];
export const CAT_NAME = { res: 'Nguyên liệu', food: 'Thức ăn', dish: 'Món nấu', potion: 'Thuốc', tool: 'Dụng cụ', weapon: 'Vũ khí', off: 'Tay trái', ammo: 'Đạn & bom', armor: 'Áo giáp', hat: 'Mũ', charm: 'Bùa', back: 'Ba lô', seed: 'Hạt giống', rune: 'Rune', misc: 'Khác' };
export const ITEMS = {};
const I = (id, name, cat, m, desc, o = {}) => { ITEMS[id] = { id, name, cat, m, desc, stack: { res: 84, food: 84, dish: 84, potion: 84, ammo: 84, seed: 84, misc: 84 }[cat] ?? 1, tier: 0, value: 1, ...o }; };

// ---------- Nguyên liệu ----------
I('stick', 'Cành Khô', 'res', 'i_stick', 'Nhặt được khắp rừng. Mọi thứ đều bắt đầu từ đây.', { fuel: 18 });
I('log', 'Khúc Gỗ', 'res', 'i_log', 'Đốn cây mà có. Cháy lâu và chắc tay.', { fuel: 55 });
I('plank', 'Ván Gỗ', 'res', 'i_plank', 'Gỗ đã xẻ phẳng, dùng để dựng nhà và đồ đạc.', { fuel: 40, value: 2 });
I('stone', 'Đá', 'res', 'i_stone', 'Nặng, cứng, và luôn thiếu khi cần xây tường.');
I('flint', 'Đá Lửa', 'res', 'i_flint', 'Mảnh đá sắc, đập vào nhau tóe lửa.', { value: 2 });
I('fiber', 'Sợi Cỏ', 'res', 'i_fiber', 'Cỏ cao vò lại, bện được thành dây.', { fuel: 6 });
I('rope', 'Dây Thừng', 'res', 'i_rope', 'Bện từ sợi cỏ. Buộc được gần như mọi thứ.', { value: 3 });
I('resin', 'Nhựa Cây', 'res', 'i_resin', 'Dính, thơm và bắt lửa rất nhanh.', { fuel: 80, value: 2 });
I('coal', 'Than Đá', 'res', 'i_coal', 'Nhiên liệu bền bỉ cho lò rèn.', { fuel: 150, value: 3 });
I('iron_ore', 'Quặng Sắt', 'res', 'i_iron_ore', 'Vệt đỏ trong đá. Cần lò rèn để nung chảy.', { value: 4 });
I('iron', 'Thỏi Sắt', 'res', 'i_iron', 'Kim loại tốt cho vũ khí và dụng cụ.', { tier: 1, value: 9 });
I('star_ore', 'Mảnh Sao Băng', 'res', 'i_star_ore', 'Vẫn còn ấm từ bầu trời.', { tier: 2, value: 18 });
I('star_ingot', 'Thỏi Tinh Thiết', 'res', 'i_star_ingot', 'Thép rèn từ sao, lấp lánh trong đêm.', { tier: 3, value: 45 });
I('ice_crystal', 'Tinh Thể Băng', 'res', 'i_ice_crystal', 'Lạnh buốt, không bao giờ tan.', { tier: 2, value: 14, tags: ['crystal'] });
I('fire_crystal', 'Tinh Thể Lửa', 'res', 'i_fire_crystal', 'Bên trong có ngọn lửa nhỏ đang ngủ.', { tier: 2, value: 14, tags: ['crystal'], fuel: 300 });
I('hide', 'Da Thú', 'res', 'i_hide', 'Da thô, cần thuộc lại mới bền.', { value: 3 });
I('leather', 'Da Thuộc', 'res', 'i_leather', 'Mềm, dai, giữ ấm tốt.', { tier: 1, value: 7 });
I('wool', 'Lông Thú', 'res', 'i_wool', 'Dày và ấm. Alpaca cho nhiều nhất.', { value: 4 });
I('cloth', 'Vải Dệt', 'res', 'i_cloth', 'Dệt từ sợi và lông thú.', { value: 5 });
I('bone', 'Xương', 'res', 'i_bone', 'Có của thú, có của thứ không nên sống lại.', { value: 2 });
I('feather', 'Lông Vũ', 'res', 'i_feather', 'Gắn đuôi tên thì bay thẳng.', { value: 2 });
I('antler', 'Gạc Hươu', 'res', 'i_antler', 'Cứng và đẹp, thương nhân rất thích.', { tier: 1, value: 12 });
I('gel', 'Chất Nhầy', 'res', 'i_gel', 'Rung rinh. Đừng nếm thử.', { value: 2, fuel: 20 });
I('venom', 'Nọc Độc', 'res', 'i_venom', 'Một giọt là đủ. Dùng tẩm vũ khí và chế thuốc.', { tier: 1, value: 6 });
I('sau', 'Sâu Hại', 'res', 'i_gel', 'Bắt được khi nhổ sâu khỏi cây trồng. Gà rất thích ăn.', { value: 1 });
I('shadow', 'Tinh Chất Bóng Tối', 'res', 'i_shadow', 'Khói đen đặc lại. Nó trốn ánh sáng.', { tier: 2, value: 16 });
I('ember', 'Tàn Lửa', 'res', 'i_ember', 'Mảnh nhỏ của mặt trời cũ. Dùng để thắp Đài Lửa và nâng cấp Lò Sưởi Tổ.', { tier: 2, value: 20, fuel: 600 });
I('essence', 'Tinh Hoa Chức Nghiệp', 'misc', 'i_shadow', 'Kết tinh sức mạnh của hai con trùm. Mở bảng Nghề Nghiệp (N) để Kiếm Sĩ hoặc Triệu Hồi Sư nâng vai trò.', { tier: 3, value: 150 });
I('scroll_morph', 'Sớ Biến Hoá', 'misc', 'i_map', 'Sớ ma thuật rất hiếm, cất trong Cổng Ẩn hiếm của các hầm mộ. Đổi sang vai trò khác cùng dòng, hoặc đổi vai trò của một người được cứu.', { tier: 4, value: 240 });
I('heartwood', 'Lõi Cổ Thụ', 'res', 'i_heartwood', 'Trái tim gỗ của Thụ Vương, vẫn đập khẽ.', { tier: 4, value: 150 });
I('deep_eye', 'Mắt Đầm Sâu', 'res', 'i_deep_eye', 'Nó vẫn nhìn theo ngươi.', { tier: 4, value: 150 });
I('frost_heart', 'Tim Băng', 'res', 'i_frost_heart', 'Trái tim của Yeti Cổ Đại, lạnh đến rát tay.', { tier: 4, value: 150 });
I('dragon_scale', 'Vảy Hoả Long', 'res', 'i_dragon_scale', 'Lửa không để lại vết xước nào trên nó.', { tier: 4, value: 150 });
I('coin', 'Xu Cổ', 'misc', 'i_coin', 'Tiền của một vương quốc đã quên tên. Thương nhân vẫn nhận.', { stack: 9999999 });
I('bone_key', 'Chìa Khoá Xương', 'misc', 'i_key', 'Mở cửa phòng khoá trong hầm ngục.', { tier: 1 });
I('key_root', 'Chìa Rễ Cổ', 'misc', 'i_key', 'Rơi 1 lần từ Thụ Vương. Mở Hầm Rễ Già; mang trong túi tăng +12% tốc độ thu hoạch.', { stack: 1, tier: 3, iconFilter: 'hue-rotate(85deg) saturate(1.4)', tint: 0x8ad86a });
I('key_swamp', 'Chìa Đầm Sâu', 'misc', 'i_key', 'Rơi 1 lần từ Mẹ Đầm Lầy. Mở Mỏ Bỏ Hoang; mang trong túi tăng +6 giáp và giảm độc.', { stack: 1, tier: 3, iconFilter: 'hue-rotate(120deg) saturate(1.5) brightness(.95)', tint: 0x6ad8a0 });
I('key_frost', 'Chìa Băng Vĩnh Cửu', 'misc', 'i_key', 'Rơi 1 lần từ Yeti Cổ Đại. Mở Hang Băng Vĩnh Cửu; mang trong túi tăng +8° giữ ấm.', { stack: 1, tier: 4, iconFilter: 'hue-rotate(185deg) saturate(1.4) brightness(1.1)', tint: 0x8ad8ff });
I('key_ember', 'Chìa Tàn Lửa', 'misc', 'i_key', 'Rơi 1 lần từ Hoả Long. Mở Hầm Mộ Cổ; mang trong túi giảm 20% sát thương bóng tối.', { stack: 1, tier: 4, iconFilter: 'hue-rotate(-25deg) saturate(1.6) brightness(1.08)', tint: 0xff9a4a });
I('map_scrap', 'Mảnh Bản Đồ', 'misc', 'i_map', 'Dùng để hé lộ một địa điểm chưa biết.', { tier: 1, value: 15, use: 'reveal' });

// ---------- Thức ăn thô ----------
I('berry', 'Quả Mọng', 'food', 'i_berry', 'Ngọt chua, ăn vội cũng ngon.', { food: { hunger: 7, thirst: 3 }, tags: ['fruit'], value: 1 });
I('apple', 'Táo Rừng', 'food', 'i_apple', 'Giòn và mọng nước.', { food: { hunger: 11, thirst: 6 }, tags: ['fruit'], value: 2 });
I('coconut', 'Dừa', 'food', 'i_coconut', 'Nước dừa mát, cùi béo.', { food: { hunger: 10, thirst: 24 }, tags: ['fruit'], value: 3 });
I('mushroom', 'Nấm Nâu', 'food', 'i_mushroom', 'An toàn. Gần như chắc chắn.', { food: { hunger: 6 }, tags: ['mushroom', 'veg'], cook: 'roast_mushroom' });
I('redcap', 'Nấm Đỏ', 'food', 'i_redcap', 'Đẹp nhưng độc. Nhà giả kim lại rất quý.', { food: { hunger: 3, hp: -12, poison: 6 }, tags: ['mushroom', 'toxic'], value: 2 });
I('herb', 'Thảo Dược', 'food', 'i_herb', 'Nhai sống thì đắng, nấu thuốc thì tuyệt.', { food: { hunger: 1, hp: 6 }, tags: ['herb'], value: 2 });
I('moonflower', 'Hoa Nguyệt', 'food', 'i_moonflower', 'Chỉ nở trong đêm, phát sáng dịu.', { food: { hunger: 1, mana: 20 }, tags: ['herb', 'magic'], tier: 1, value: 8 });
I('honey', 'Mật Ong', 'food', 'i_honey', 'Vàng óng, bổ dưỡng.', { food: { hunger: 9, hp: 10 }, tags: ['sweet'], tier: 1, value: 6 });
I('egg', 'Trứng', 'food', 'i_egg', 'Trứng tươi còn ấm.', { food: { hunger: 5 }, tags: ['egg'], value: 2, cook: 'fried_egg' });
I('milk', 'Sữa Tươi', 'food', 'i_milk', 'Của một cô bò tin tưởng ngươi.', { food: { hunger: 8, thirst: 18, hp: 5 }, tags: ['milk'], value: 5 });
I('cactus_fruit', 'Quả Xương Rồng', 'food', 'i_cactus_fruit', 'Gỡ gai cẩn thận, bên trong mọng nước.', { food: { hunger: 6, thirst: 16 }, tags: ['fruit'], value: 3 });
I('carrot', 'Cà Rốt', 'food', 'i_carrot', 'Ngựa và lừa cũng mê.', { food: { hunger: 9 }, tags: ['veg'], value: 2 });
I('tomato', 'Cà Chua', 'food', 'i_tomato', 'Chín đỏ, nấu canh chua là nhất.', { food: { hunger: 8, thirst: 6 }, tags: ['veg', 'sour'], value: 2 });
I('corn', 'Bắp', 'food', 'i_corn', 'Bắp ngọt, nướng lên thơm lừng.', { food: { hunger: 9 }, tags: ['veg', 'grain'], value: 2, cook: 'roast_corn' });
I('pumpkin', 'Bí Ngô', 'food', 'i_pumpkin', 'Nấu súp được, làm mũ cũng được.', { food: { hunger: 12 }, tags: ['veg'], value: 4 });
I('melon', 'Dưa Hấu', 'food', 'i_melon', 'Mát lịm giữa trưa nắng.', { food: { hunger: 10, thirst: 26 }, tags: ['fruit'], value: 4 });
I('wheat', 'Lúa Mì', 'food', 'i_wheat', 'Xay ra làm bánh.', { food: { hunger: 2 }, tags: ['grain'], value: 2 });
I('rice', 'Lúa Gạo', 'food', 'i_rice', 'Hạt ngọc của trời. Nấu cơm, nấu phở đều cần.', { food: { hunger: 2 }, tags: ['grain', 'rice'], value: 2 });
I('meat', 'Thịt Sống', 'food', 'i_meat', 'Nên nướng chín trước khi ăn.', { food: { hunger: 10, hp: -6, poison: 3 }, tags: ['meat'], value: 3, cook: 'cooked_meat' });
I('crab_meat', 'Thịt Cua', 'food', 'i_crab', 'Ngọt thịt, chỉ tiếc cái càng.', { food: { hunger: 8, hp: -3 }, tags: ['fish', 'crab'], value: 4, cook: 'cooked_fish' });
I('fish', 'Cá Suối', 'food', 'i_fish', 'Con cá quen thuộc của mọi con nước.', { food: { hunger: 8, hp: -4 }, tags: ['fish'], value: 3, cook: 'cooked_fish' });
I('salmon', 'Cá Hồi', 'food', 'i_salmon', 'Cá vùng nước lạnh, thịt cam béo.', { food: { hunger: 11, hp: -3 }, tags: ['fish'], tier: 1, value: 7, cook: 'cooked_fish' });
I('bluefish', 'Cá Lam', 'food', 'i_bluefish', 'Chỉ cắn câu khi trời tối.', { food: { hunger: 11, hp: -3 }, tags: ['fish'], tier: 1, value: 8, cook: 'cooked_fish' });
I('clownfish', 'Cá Hề', 'food', 'i_clownfish', 'Sặc sỡ, sống gần bờ biển.', { food: { hunger: 9, hp: -3 }, tags: ['fish'], tier: 1, value: 8, cook: 'cooked_fish' });
I('goldfish', 'Cá Chép Vàng', 'food', 'i_goldfish', 'Truyền thuyết kể nó từng hoá rồng.', { food: { hunger: 20, hp: 30 }, tags: ['fish', 'golden'], tier: 4, value: 80, cook: 'cooked_fish' });
I('carp', 'Cá Chép', 'food', 'i_fish', 'Cá nước ngọt béo thịt, hay gặp ở sông hồ hiền.', { food: { hunger: 10, hp: -3 }, tags: ['fish'], value: 5, cook: 'cooked_fish', iconFilter: 'hue-rotate(-28deg) saturate(1.45) brightness(1.06)', tint: 0xd89452 });
I('catfish', 'Cá Trê', 'food', 'i_bluefish', 'Râu dài, trốn dưới đáy bùn đầm lầy.', { food: { hunger: 11, hp: -3 }, tags: ['fish'], tier: 1, value: 6, cook: 'cooked_fish', iconFilter: 'hue-rotate(-145deg) saturate(.6) brightness(.72)', tint: 0x5c5848 });
I('eel', 'Lươn Đầm', 'food', 'i_bluefish', 'Trơn tuột và khoẻ, nướng hay om thảo dược đều bổ sức.', { food: { hunger: 11, hp: -2, stam: 10 }, tags: ['fish', 'eel'], tier: 1, value: 10, cook: 'grilled_eel', iconFilter: 'hue-rotate(55deg) saturate(1.5) brightness(.88)', tint: 0x7c58b8 });
I('tuna', 'Cá Ngừ Biển', 'food', 'i_salmon', 'Thịt đỏ săn chắc, vùng vẫy mạnh ngoài bãi cát.', { food: { hunger: 14, hp: -2 }, tags: ['fish', 'ocean'], tier: 2, value: 14, cook: 'grilled_tuna', iconFilter: 'hue-rotate(195deg) saturate(1.35) brightness(.95)', tint: 0x4b7cb8 });
I('puffer', 'Cá Nóc', 'food', 'i_clownfish', 'Phồng tròn khi sợ; ăn sống có độc nhưng nấu kỹ lại ngon.', { food: { hunger: 8, hp: -10, poison: 5 }, tags: ['fish', 'toxic'], tier: 2, value: 12, cook: 'cooked_fish', iconFilter: 'hue-rotate(38deg) saturate(1.5) brightness(1.12)', tint: 0xd8c848 });
I('ice_trout', 'Cá Hồi Băng', 'food', 'i_salmon', 'Vảy ánh xanh băng, sống ở hồ lạnh vùng tuyết.', { food: { hunger: 12, hp: -2, mana: 8 }, tags: ['fish', 'cold'], tier: 2, value: 13, cook: 'cooked_fish', iconFilter: 'hue-rotate(165deg) saturate(1.3) brightness(1.22)', tint: 0x8ee0ff });
I('lava_perch', 'Cá Dung Nham', 'food', 'i_clownfish', 'Da đỏ rực, ăn nóng rẫy. Hợp kho cay sưởi ấm.', { food: { hunger: 12, hp: -2, warm: 1 }, tags: ['fish', 'spicy'], tier: 2, value: 15, cook: 'cooked_fish', iconFilter: 'hue-rotate(-18deg) saturate(1.85) brightness(1.08)', tint: 0xff5a2a });
I('sand_loach', 'Cá Chạch Cát', 'food', 'i_fish', 'Ẩn trong ốc đảo cồn cát, thịt ngọt dịu.', { food: { hunger: 10, hp: -2, thirst: 4 }, tags: ['fish'], tier: 1, value: 9, cook: 'cooked_fish', iconFilter: 'hue-rotate(18deg) saturate(1.3) brightness(1.16)', tint: 0xe0c078 });
I('ghost_koi', 'Cá Ma Đêm', 'food', 'i_goldfish', 'Phát sáng xanh ngọc trong sương nghĩa địa, giàu linh lực.', { food: { hunger: 10, mana: 24 }, tags: ['fish', 'magic'], tier: 3, value: 24, cook: 'cooked_fish', iconFilter: 'hue-rotate(125deg) saturate(1.25) brightness(1.18)', tint: 0x78f0d4 });
I('silver_arowana', 'Cá Rồng Bạc', 'food', 'i_goldfish', 'Vảy bạc lấp lánh, rất hiếm và quý giá.', { food: { hunger: 18, hp: 20 }, tags: ['fish', 'golden'], tier: 3, value: 48, cook: 'grilled_tuna', iconFilter: 'saturate(.2) brightness(1.28) contrast(1.1)', tint: 0xdce8f4 });

// ---------- Nướng nhanh trên lửa ----------
I('cooked_meat', 'Thịt Nướng', 'dish', 'i_cooked_meat', 'Cháy cạnh, thơm khói.', { food: { hunger: 28, hp: 8 }, value: 5 });
I('cooked_fish', 'Cá Nướng', 'dish', 'i_cooked_fish', 'Nướng mọi, chấm muối.', { food: { hunger: 24, hp: 10 }, value: 5 });
I('grilled_eel', 'Lươn Nướng', 'dish', 'i_cooked_fish', 'Thơm béo, hồi nhiều thể lực.', { food: { hunger: 30, hp: 16, stam: 35, buff: 'energetic', dur: 120 }, tier: 1, value: 14, iconFilter: 'hue-rotate(-20deg) saturate(1.35) brightness(.85)', tint: 0x8a5838 });
I('grilled_tuna', 'Cá Ngừ Áp Chảo', 'dish', 'i_cooked_fish', 'Thịt dày mềm ngọt, tăng sức đánh.', { food: { hunger: 38, hp: 24, buff: 'strong', dur: 150 }, tier: 2, value: 20, iconFilter: 'hue-rotate(-12deg) saturate(1.45) brightness(1.05)', tint: 0xd87a4a });
I('roast_mushroom', 'Nấm Nướng', 'dish', 'i_roast_mushroom', 'Đơn giản mà ngon.', { food: { hunger: 13, hp: 3 }, value: 2 });
I('roast_corn', 'Bắp Nướng', 'dish', 'i_roast_corn', 'Bắp nướng bên bếp lửa đêm.', { food: { hunger: 20, stam: 20 }, value: 4 });
I('fried_egg', 'Trứng Ốp', 'dish', 'i_fried_egg', 'Lòng đào vừa tới.', { food: { hunger: 16, hp: 5 }, value: 4 });

// ---------- Món nấu nồi (xem data/dishes.js) ----------
const D = (id, name, m, desc, food, tier, value, o = {}) => I(id, name, 'dish', m, desc, { food, tier, value, ...o });
D('mixed_stew', 'Nồi Thập Cẩm', 'i_mixed_stew', 'Không ai biết trong đó có gì.', { hunger: 26, thirst: 8, hp: 4 }, 0, 4);
D('burnt', 'Món Cháy Khét', 'i_burnt', 'Có cố gắng.', { hunger: 5, hp: -5 }, 0, 1);
D('meat_stew', 'Thịt Hầm', 'i_meat_stew', 'Hầm nhừ, ấm bụng cả đêm.', { hunger: 48, thirst: 12, hp: 20, warm: 1, buff: 'warm', dur: 240 }, 1, 14);
D('veg_soup', 'Canh Rau Củ', 'i_veg_soup', 'Thanh đạm, hồi sức đều.', { hunger: 32, thirst: 26, hp: 12, buff: 'regen', dur: 90 }, 1, 9);
D('sour_fish', 'Canh Chua Cá', 'i_sour_fish', 'Chua ngọt đúng điệu, ăn xong muốn chạy một vòng.', { hunger: 42, thirst: 34, hp: 18, buff: 'swift', dur: 180 }, 2, 18);
D('fish_porridge', 'Cháo Cá', 'i_crab_rice', 'Nóng hổi, dễ tiêu, hồi máu đều đặn.', { hunger: 54, thirst: 28, hp: 26, buff: 'regen', dur: 180 }, 2, 22, { iconFilter: 'hue-rotate(140deg) saturate(.7) brightness(1.1)' });
D('eel_stew', 'Lươn Om Thảo Dược', 'i_meat_stew', 'Thơm lừng thảo mộc, chạy nhẹ như gió.', { hunger: 56, thirst: 16, hp: 30, stam: 60, buff: 'swift', dur: 240 }, 2, 28, { iconFilter: 'hue-rotate(55deg) saturate(1.15)' });
D('spicy_fish', 'Cá Kho Cay', 'i_dragon_hotpot', 'Cay nồng ấm người, tăng sức chiến đấu.', { hunger: 58, thirst: 14, hp: 28, warm: 1, buff: 'strong', dur: 220 }, 2, 30, { iconFilter: 'hue-rotate(-10deg) saturate(1.2)' });
D('moon_fish_soup', 'Canh Cá Nguyệt', 'i_mushroom_soup', 'Nước canh ánh xanh, hồi nhiều linh lực và sáng mắt trong đêm.', { hunger: 44, thirst: 30, mana: 55, buff: 'nightsight', dur: 300 }, 3, 36, { iconFilter: 'hue-rotate(175deg) saturate(1.3) brightness(1.12)' });
D('mushroom_soup', 'Súp Nấm', 'i_mushroom_soup', 'Thơm mùi rừng sau mưa.', { hunger: 30, thirst: 18, mana: 30, buff: 'focus', dur: 180 }, 1, 10);
D('pumpkin_soup', 'Súp Bí Đỏ', 'i_pumpkin_soup', 'Ngọt, mịn, mắt sáng hơn trong đêm.', { hunger: 36, thirst: 20, buff: 'nightsight', dur: 240 }, 1, 12);
D('fruit_salad', 'Trái Cây Trộn', 'i_fruit_salad', 'Mát lạnh, nhẹ người.', { hunger: 24, thirst: 32, stam: 60, buff: 'energetic', dur: 150 }, 1, 9);
D('honey_meat', 'Thịt Nướng Mật Ong', 'i_honey_meat', 'Vàng ươm, sánh mật.', { hunger: 52, hp: 40, buff: 'strong', dur: 150 }, 2, 20);
D('broken_rice', 'Cơm Tấm Sườn', 'i_broken_rice', 'Sườn nướng, trứng ốp, cơm nóng. Đủ sức đánh trùm.', { hunger: 70, thirst: 8, hp: 35, buff: 'strong', dur: 260 }, 3, 34);
D('pho', 'Phở Rừng', 'i_pho', 'Nước trong, hành thơm. Cả khu trại im lặng khi ăn.', { hunger: 62, thirst: 40, hp: 45, warm: 1, buff: 'hearty', dur: 300 }, 3, 36);
D('crab_rice', 'Cơm Cua', 'i_crab_rice', 'Cua chắc thịt, cơm dẻo.', { hunger: 56, hp: 25, buff: 'tough', dur: 240 }, 2, 24);
D('bread', 'Bánh Mì', 'i_bread', 'Giòn vỏ, mềm ruột.', { hunger: 30 }, 1, 6);
D('omelette', 'Trứng Cuộn', 'i_omelette', 'Cuộn cùng rau, ăn sáng là hết ý.', { hunger: 34, hp: 15, buff: 'energetic', dur: 150 }, 1, 10);
D('apple_pie', 'Bánh Táo', 'i_apple_pie', 'Mùi của một căn nhà mà ngươi từng có.', { hunger: 44, hp: 20, buff: 'happy', dur: 300 }, 2, 20);
D('dragon_hotpot', 'Lẩu Rồng', 'i_dragon_hotpot', 'Cay xé lưỡi. Ngươi thở ra khói.', { hunger: 80, thirst: 20, hp: 60, warm: 1, buff: 'dragon', dur: 240 }, 4, 70);
D('golden_feast', 'Đại Tiệc Cá Vàng', 'i_golden_feast', 'Mỗi miếng là một điều ước.', { hunger: 100, thirst: 60, hp: 100, buff: 'golden', dur: 420 }, 4, 120);

// ---------- Thuốc ----------
const P = (id, name, m, desc, o) => I(id, name, 'potion', m, desc, { tier: 1, value: 10, ...o });
P('bandage', 'Băng Gạc', 'i_bandage', 'Cầm máu, hồi 25 máu dần dần.', { tier: 0, value: 4, food: { hp: 25 } });
P('salve', 'Cao Thảo Dược', 'i_salve', 'Bôi lên vết thương, hồi 45 máu.', { food: { hp: 45 } });
P('potion_heal', 'Thuốc Hồi Máu', 'i_potion_red', 'Đỏ như lửa, hồi 80 máu tức thì.', { tier: 2, value: 22, food: { hp: 80 } });
P('potion_mana', 'Thuốc Linh Lực', 'i_potion_blue', 'Hồi 70 linh lực và tập trung hơn.', { value: 16, food: { mana: 70, buff: 'focus', dur: 60 } });
P('potion_stam', 'Thuốc Dẻo Dai', 'i_potion_yellow', 'Thể lực hồi nhanh gấp đôi.', { food: { stam: 100, buff: 'energetic', dur: 180 } });
P('potion_warm', 'Thuốc Giữ Ấm', 'i_potion_orange', 'Không sợ rét trong 5 phút.', { food: { warm: 1, buff: 'warm', dur: 300 } });
P('potion_cool', 'Thuốc Giải Nhiệt', 'i_potion_cyan', 'Đi giữa Đất Tro vẫn mát.', { food: { buff: 'cool', dur: 300 } });
P('potion_night', 'Thuốc Mắt Cú', 'i_potion_green', 'Nhìn rõ trong bóng tối 4 phút.', { food: { buff: 'nightsight', dur: 240 } });
P('antidote', 'Thuốc Giải Độc', 'i_potion_lime', 'Giải độc và kháng độc 3 phút.', { food: { hp: 10, buff: 'antidote', dur: 180, cure: ['poison'] } });
P('potion_rage', 'Thuốc Cuồng Lực', 'i_potion_purple', 'Sát thương tăng 40% trong 90 giây.', { tier: 2, value: 26, food: { buff: 'rage', dur: 90 } });
P('phoenix', 'Lông Phượng Hoàng', 'i_phoenix', 'Khi ngã xuống, tự đứng dậy một lần với nửa máu.', { tier: 4, value: 90, stack: 3, passive: 'revive' });

// ---------- Dụng cụ ----------
const T = (id, name, m, desc, tool, o) => I(id, name, 'tool', m, desc, { tool, held: { m, slot: 'r' }, dur: 80, ...o });
T('axe_stone', 'Rìu Đá', 'w_axe_stone', 'Đốn cây nhanh hơn nhiều so với tay không.', { kind: 'axe', tier: 1, power: 10 }, { dur: 90, value: 4, weapon: { type: '1h', dmg: 9, rate: 1.35, range: 2.3, arc: 95, kb: 3, stam: 6 } });
T('axe_iron', 'Rìu Sắt', 'w_axe_iron', 'Hai nhát là đổ một cây non.', { kind: 'axe', tier: 2, power: 20 }, { dur: 220, tier: 1, value: 16, weapon: { type: '1h', dmg: 17, rate: 1.4, range: 2.4, arc: 100, kb: 4, stam: 6 } });
T('axe_star', 'Rìu Tinh Thiết', 'w_axe_star', 'Gỗ như tự tách ra.', { kind: 'axe', tier: 3, power: 38 }, { dur: 700, tier: 3, value: 70, weapon: { type: '1h', dmg: 28, rate: 1.55, range: 2.5, arc: 105, kb: 4, stam: 5 } });
T('pick_stone', 'Cuốc Chim Đá', 'w_pick_stone', 'Phá đá, moi than.', { kind: 'pick', tier: 1, power: 10 }, { dur: 90, value: 4, weapon: { type: '1h', dmg: 8, rate: 1.2, range: 2.3, arc: 70, kb: 3, stam: 7 } });
T('pick_iron', 'Cuốc Chim Sắt', 'w_pick_iron', 'Đào được tinh thể và sao băng.', { kind: 'pick', tier: 2, power: 20 }, { dur: 220, tier: 1, value: 16, weapon: { type: '1h', dmg: 14, rate: 1.25, range: 2.4, arc: 70, kb: 3, stam: 7 } });
T('pick_star', 'Cuốc Chim Tinh Thiết', 'w_pick_star', 'Đá tan như bánh quy.', { kind: 'pick', tier: 3, power: 38 }, { dur: 700, tier: 3, value: 70, weapon: { type: '1h', dmg: 24, rate: 1.4, range: 2.5, arc: 75, kb: 3, stam: 6 } });
T('hoe', 'Cuốc Đất', 'w_hoe', 'Xới đất thành luống để gieo hạt.', { kind: 'hoe', tier: 1, power: 1 }, { dur: 120, value: 5, weapon: { type: '1h', dmg: 6, rate: 1.1, range: 2.4, arc: 70, kb: 2, stam: 6 } });
T('rod', 'Cần Câu', 'w_rod', 'Đứng cạnh nước rồi quăng câu.', { kind: 'rod', tier: 1, power: 1 }, { dur: 60, value: 8 });
T('waterskin', 'Bầu Nước', 'i_waterskin', 'Đựng 5 ngụm. Lấy nước ở suối hồ, đứng gần lửa thì nước tự sôi sạch.', { kind: 'water', tier: 1, power: 1 }, { dur: null, charges: 5, value: 6, held: { m: 'i_waterskin', slot: 'r' } });

// ---------- Tay trái: đuốc, đèn, khiên ----------
I('torch', 'Đuốc', 'off', 'w_torch', 'Giữ bóng tối ở ngoài tầm tay. Cháy khoảng 3 phút, mưa làm cháy nhanh hơn.', { stack: 10, light: { r: 9, color: 0xff9a4a }, burn: 180, held: { m: 'w_torch', slot: 'l' }, value: 2 });
I('lantern', 'Đèn Lồng', 'off', 'w_lantern', 'Sáng ổn định, không sợ mưa. Châm bằng nhựa cây hoặc chất nhầy.', { light: { r: 11, color: 0xffc56b }, burn: 900, refuel: { resin: 300, gel: 150 }, held: { m: 'w_lantern', slot: 'l' }, tier: 1, value: 20 });
I('shield_wood', 'Khiên Gỗ', 'off', 'w_shield_wood', 'Đỡ 55% sát thương phía trước. Giơ đúng lúc sẽ phản đòn.', { shield: { block: .55, parry: .22 }, held: { m: 'w_shield_wood', slot: 'l' }, dur: 120, value: 6 });
I('shield_iron', 'Khiên Sắt', 'off', 'w_shield_iron', 'Đỡ 75% sát thương phía trước.', { shield: { block: .75, parry: .26 }, held: { m: 'w_shield_iron', slot: 'l' }, dur: 320, tier: 1, value: 24 });
I('shield_sun', 'Khiên Mặt Trời', 'off', 'w_shield_sun', 'Đỡ 85% và loé sáng làm choáng quái bóng tối.', { shield: { block: .85, parry: .32, flash: true }, light: { r: 6, color: 0xffd27a }, held: { m: 'w_shield_sun', slot: 'l' }, dur: 800, tier: 3, value: 80 });

// ---------- Vũ khí ----------
const W = (id, name, m, desc, weapon, o) => I(id, name, 'weapon', m, desc, { weapon: { crit: .05, kb: 3, stam: 7, ...weapon }, held: { m, slot: 'r' }, dur: 160, ...o });
W('club', 'Gậy Gỗ', 'w_club', 'Thô sơ nhưng đau.', { type: '1h', dmg: 10, rate: 1.3, range: 2.3, arc: 100 }, { dur: 70, value: 2 });
W('spear', 'Giáo Xương', 'w_spear', 'Đâm xa, giữ khoảng cách với thú dữ.', { type: 'spear', dmg: 15, rate: 1.15, range: 3.4, arc: 38, kb: 4 }, { dur: 120, value: 8 });
W('dagger', 'Dao Găm', 'w_dagger', 'Nhanh, chí mạng cao. Đâm sau lưng gấp ba.', { type: 'dagger', dmg: 12, rate: 2.3, range: 1.9, arc: 80, kb: 1, stam: 4, crit: .22, back: 3 }, { dur: 160, tier: 1, value: 14 });
W('sword_iron', 'Kiếm Sắt', 'w_sword_iron', 'Cân bằng, đáng tin.', { type: '1h', dmg: 21, rate: 1.5, range: 2.5, arc: 115, kb: 4 }, { dur: 240, tier: 1, value: 22 });
W('battleaxe', 'Rìu Chiến', 'w_battleaxe', 'Bổ xuống là đất rung. Cần hai tay.', { type: '2h', dmg: 42, rate: .85, range: 2.9, arc: 130, kb: 8, stam: 13 }, { dur: 260, tier: 1, value: 30 });
W('greatsword', 'Đại Kiếm', 'w_greatsword', 'Quét một vòng, dọn cả bầy.', { type: '2h', dmg: 50, rate: .92, range: 3.2, arc: 160, kb: 7, stam: 13 }, { dur: 420, tier: 2, value: 55 });
W('sword_star', 'Kiếm Tinh Tú', 'w_sword_star', 'Lưỡi kiếm để lại vệt sao.', { type: '1h', dmg: 38, rate: 1.65, range: 2.7, arc: 120, kb: 4, crit: .12, el: 'light' }, { dur: 800, tier: 3, value: 95, light: { r: 4, color: 0x9fd8ff } });
W('crossbow', 'Nỏ Gỗ', 'w_crossbow', 'Bắn xa, cần mũi tên.', { type: 'xbow1', dmg: 24, rate: 1.05, range: 17, kb: 3, stam: 4, ammo: true, speed: 30 }, { dur: 200, tier: 1, value: 20 });
W('crossbow_heavy', 'Nỏ Nặng', 'w_crossbow_heavy', 'Xuyên qua nhiều mục tiêu.', { type: 'xbow2', dmg: 46, rate: .7, range: 21, kb: 7, stam: 7, ammo: true, speed: 38, pierce: 2 }, { dur: 320, tier: 2, value: 48 });
W('staff', 'Trượng Rune', 'w_staff', 'Bắn phép theo rune đang gắn. Hết linh lực thì gõ đầu quái cũng được.', { type: 'staff', dmg: 24, rate: 1.1, range: 15, mana: 6, kb: 2, stam: 0 }, { dur: 260, tier: 1, value: 26 });
W('staff_star', 'Trượng Tinh Vân', 'w_staff_star', 'Phép mạnh hơn và tốn ít linh lực hơn.', { type: 'staff', dmg: 40, rate: 1.25, range: 18, mana: 5, kb: 3, stam: 0 }, { dur: 800, tier: 3, value: 95 });
W('bow_heartwood', 'Nỏ Cổ Thụ', 'w_rootbow', 'Mỗi phát bắn ba mũi. Ngắm xoè như cành cây.', { type: 'xbow2', dmg: 30, rate: .95, range: 19, kb: 4, stam: 6, ammo: true, speed: 32, shots: 3, el: 'root' }, { dur: 900, tier: 4, value: 200 });
W('staff_deep', 'Trượng Mắt Đầm', 'w_deepstaff', 'Phóng cầu độc nổ lan, để lại vũng nước độc.', { type: 'staff', dmg: 44, rate: .95, range: 17, mana: 8, kb: 2, stam: 0, el: 'poison' }, { dur: 900, tier: 4, value: 200 });
W('hammer_frost', 'Búa Băng Giá', 'w_frosthammer', 'Mỗi cú nện đóng băng mặt đất quanh ngươi.', { type: '2h', dmg: 62, rate: .78, range: 3, arc: 170, kb: 10, stam: 15, el: 'ice', slam: 3.4 }, { dur: 900, tier: 4, value: 200 });

// ---------- Đạn & bom ----------
I('arrow', 'Mũi Tên', 'ammo', 'i_arrow', 'Đầu đá, đuôi lông vũ.', { ammo: { dmg: 0 } });
I('arrow_fire', 'Tên Lửa', 'ammo', 'i_arrow_fire', 'Tẩm nhựa, châm lửa. Gây cháy.', { ammo: { dmg: 4, el: 'fire' }, tier: 1, value: 2 });
I('arrow_ice', 'Tên Băng', 'ammo', 'i_arrow_ice', 'Làm chậm rồi đóng băng.', { ammo: { dmg: 4, el: 'ice' }, tier: 1, value: 2 });
I('bomb', 'Bom Nhựa', 'ammo', 'i_bomb', 'Châm ngòi rồi ném. Nổ rộng, phá được đá.', { thrown: { dmg: 70, r: 3.6, el: 'fire' }, held: { m: 'i_bomb', slot: 'r' }, tier: 1, value: 9 });

// ---------- Áo giáp (đổi hình trên người) & mũ ----------
const A = (id, name, m, desc, armor, o) => I(id, name, 'armor', m, desc, { armor, dur: 200, ...o });
A('armor_fiber', 'Áo Cỏ Bện', 'i_armor_fiber', 'Ít nhất gai không đâm thẳng vào da.', { def: 4, warm: 3, outfit: 'rogue~hl' }, { value: 5 });
A('armor_leather', 'Áo Da', 'i_armor_leather', 'Nhẹ và dẻo, hợp với người thích chạy.', { def: 10, warm: 8, outfit: 'rogue' }, { dur: 300, tier: 1, value: 22, mods: { speed: .03 } });
A('armor_fur', 'Áo Lông Gấu', 'i_armor_fur', 'Băng tuyết cũng phải nể.', { def: 9, warm: 26, outfit: 'barbarian' }, { dur: 320, tier: 1, value: 28 });
A('armor_robe', 'Áo Choàng Rune', 'i_armor_robe', 'Dệt chú văn, tăng linh lực.', { def: 7, warm: 8, outfit: 'mage' }, { dur: 320, tier: 2, value: 40, mods: { maxMana: 40, magicDmg: .12 } });
A('armor_iron', 'Giáp Sắt', 'i_armor_iron', 'Nặng nhưng rất an tâm.', { def: 22, warm: 4, outfit: 'knight' }, { dur: 520, tier: 2, value: 52, mods: { speed: -.05 } });
A('armor_star', 'Giáp Tinh Tú', 'i_armor_star', 'Nhẹ như mây, cứng như sao.', { def: 34, warm: 10, outfit: 'knight~cr', tint: 0x9fc6ff }, { dur: 1200, tier: 3, value: 130, mods: { maxStam: 20 } });
A('armor_dragon', 'Giáp Vảy Rồng', 'i_armor_dragon', 'Lửa và dung nham chỉ còn là hơi ấm.', { def: 40, warm: 16, outfit: 'knight~py', tint: 0xff7a5a }, { dur: 1600, tier: 4, value: 260, mods: { fireRes: .8, allDmg: .08 } });
const H = (id, name, m, desc, hat, armor, o) => I(id, name, 'hat', m, desc, { hat, armor, dur: 260, ...o });
H('hat_nonla', 'Nón Lá', 'i_hat_nonla', 'Che nắng, che mưa, quạt lửa đều tiện.', 'nonla', { def: 1, warm: 0 }, { value: 5, mods: { rainRes: 1, heatRes: .4 } });
H('hat_bear', 'Mũ Đầu Gấu', 'i_hat_bear', 'Ấm tai. Sói cũng phải nhìn lại.', 'barbarian', { def: 4, warm: 14 }, { tier: 1, value: 20 });
H('hat_mage', 'Mũ Phù Thuỷ', 'i_hat_mage', 'Càng nhọn càng nhiều phép.', 'mage', { def: 2, warm: 3 }, { tier: 1, value: 24, mods: { maxMana: 25, manaRegen: .5 } });
H('hat_iron', 'Mũ Giáp Sắt', 'i_hat_iron', 'Kêu boong boong khi bị gõ.', 'knight', { def: 9, warm: 2 }, { tier: 2, dur: 420, value: 30 });
H('hat_horn', 'Mũ Sừng Tướng Xương', 'i_hat_horn', 'Chiến lợi phẩm từ hầm ngục.', 'horn', { def: 13, warm: 3 }, { tier: 3, dur: 700, value: 70, mods: { meleeDmg: .1 } });
H('hat_pumpkin', 'Đầu Bí Ngô', 'i_hat_pumpkin', 'Quái vật tưởng ngươi là đồng loại, nên phát hiện chậm hơn.', 'pumpkin', { def: 3, warm: 5 }, { tier: 1, value: 18, mods: { stealth: .3 } });

// ---------- Bùa (2 ô) ----------
const C = (id, name, m, desc, mods, o) => I(id, name, 'charm', m, desc, { mods, tier: 2, value: 40, ...o });
C('charm_ember', 'Bùa Than Hồng', 'i_charm_ember', 'Luôn ấm. Phát sáng nhẹ.', { warmth: 18, lightRadius: 1.5 }, { light: { r: 4, color: 0xff8a3a } });
C('charm_wolf', 'Bùa Nanh Sói', 'i_charm_wolf', 'Bạn đồng hành mạnh hơn 35%.', { petDmg: .35, petHp: .35 });
C('charm_wind', 'Bùa Chân Gió', 'i_charm_wind', 'Chạy nhanh hơn 12%, né tốn ít sức hơn.', { speed: .12, dodgeCost: -.25 });
C('charm_life', 'Bùa Sinh Mệnh', 'i_charm_life', 'Thêm 30 máu tối đa và hồi máu đều.', { maxHp: 30, hpRegen: .4 });
C('charm_luck', 'Bùa Đồng Xu', 'i_charm_luck', 'Rơi nhiều đồ hơn, câu được cá lạ.', { luck: .25, fishLuck: .3 });
C('charm_blood', 'Bùa Huyết Nguyệt', 'i_charm_blood', 'Hút 8% máu theo sát thương gây ra.', { lifesteal: .08 }, { tier: 3, value: 80 });
C('charm_moon', 'Bùa Trăng Non', 'i_charm_moon', 'Bóng tối tìm thấy ngươi chậm hơn một nửa.', { darkRes: .5 }, { tier: 2, value: 45 });

// ---------- Ba lô (đeo sau lưng, thêm ô túi đồ) ----------
const BK = (id, name, m, desc, carry, o) => I(id, name, 'back', m, desc, { mods: { carry }, dur: 999, ...o });
BK('pack_cloth', 'Túi Vải', 'i_pack_cloth', 'May từ vải thô, buộc dây thừng. Mang thêm được 15 ô.', 15, { tier: 0, value: 20 });
BK('pack_leather', 'Balo Da', 'i_pack_leather', 'Da thuộc dày dặn, khoá đồng chắc chắn. Mang thêm được 19 ô.', 19, { tier: 2, value: 55 });

// ---------- Hạt giống ----------
const S = (id, name, crop) => I(id, name, 'seed', 'i_' + id, 'Gieo vào luống đất đã xới, nhớ tưới nước.', { crop, value: 2 });
S('seed_carrot', 'Hạt Cà Rốt', 'carrot'); S('seed_tomato', 'Hạt Cà Chua', 'tomato'); S('seed_corn', 'Hạt Bắp', 'corn'); S('seed_pumpkin', 'Hạt Bí Ngô', 'pumpkin');
S('seed_wheat', 'Hạt Lúa Mì', 'wheat'); S('seed_rice', 'Thóc Giống', 'rice'); S('seed_melon', 'Hạt Dưa Hấu', 'melon');
I('sapling', 'Cây Non', 'seed', 'i_sapling', 'Trồng xuống đất, vài ngày sau thành cây lớn.', { plant: 'tree', value: 3 });

// ---------- Rune (gắn vào trượng) ----------
const R = (id, name, el, desc) => I(id, name, 'rune', 'i_' + id, desc + ' Mỗi viên có chỉ số riêng, nâng cấp được tới +5 ở Bàn Khắc Rune.', { rune: el, tier: 3, value: 160 });
R('rune_fire', 'Rune Lửa', 'fire', 'Cầu lửa nổ và thiêu cháy.');
R('rune_ice', 'Rune Băng', 'ice', 'Mũi băng xuyên qua, làm chậm rồi đóng băng.');
R('rune_zap', 'Rune Sét', 'zap', 'Tia sét nhảy qua nhiều kẻ địch, mạnh hơn khi trời mưa.');
R('rune_root', 'Rune Rễ', 'root', 'Rễ cây trồi lên trói chân cả nhóm.');
R('rune_light', 'Rune Sáng', 'light', 'Cầu sáng xua bóng tối và hồi máu khi chạm.');

export const item = (id) => ITEMS[id];
