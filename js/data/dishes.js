// MÓN NẤU NỒI. Xét từ trên xuống, món đầu tiên khớp sẽ ra. need: vật phẩm cụ thể; tags: số nguyên liệu có nhãn; max: nhãn không được vượt quá.
// Nồi có 4 ô. Thiếu nguyên liệu hợp lệ -> 'mixed_stew'; có 'toxic' mà không khớp món nào -> 'burnt'.
export const DISHES = [
  { id: 'golden_feast', need: {}, tags: { golden: 1, grain: 1, herb: 1 }, hint: 'Cá quý hiếm, hạt và lá thơm.' },
  { id: 'dragon_hotpot', need: { fire_crystal: 1 }, tags: { meat: 1, veg: 1 }, hint: 'Thịt, rau và thứ gì đó thật nóng.' },
  { id: 'moon_fish_soup', need: { moonflower: 1 }, tags: { fish: 1 }, hint: 'Cá và Hoa Nguyệt nở trong đêm.' },
  { id: 'eel_stew', need: { eel: 1 }, tags: { herb: 1 }, hint: 'Lươn Đầm om cùng thảo dược.' },
  { id: 'spicy_fish', need: { lava_perch: 1 }, tags: { veg: 1 }, hint: 'Cá Dung Nham kho cay cùng rau.' },
  { id: 'broken_rice', need: { rice: 1, meat: 1, egg: 1 }, tags: {}, hint: 'Gạo, thịt, trứng. Món của người thành phố cũ.' },
  { id: 'pho', need: { rice: 1, meat: 1, herb: 1 }, tags: {}, hint: 'Gạo, thịt và thảo dược, ninh thật kỹ.' },
  { id: 'crab_rice', need: { rice: 1, crab_meat: 1 }, tags: {}, hint: 'Hạt trắng gặp càng đỏ.' },
  { id: 'fish_porridge', need: { rice: 1 }, tags: { fish: 1 }, hint: 'Gạo nấu nhừ cùng cá tươi.' },
  { id: 'sour_fish', need: { tomato: 1 }, tags: { fish: 1 }, hint: 'Cá và quả chín đỏ, chua chua.' },
  { id: 'honey_meat', need: { honey: 1 }, tags: { meat: 1 }, hint: 'Thịt phết thứ vàng óng của loài ong.' },
  { id: 'apple_pie', need: { apple: 2, wheat: 1 }, tags: {}, hint: 'Táo gói trong bột mì.' },
  { id: 'omelette', need: { egg: 2 }, tags: { veg: 1 }, hint: 'Trứng, nhiều trứng, thêm chút rau.' },
  { id: 'pumpkin_soup', need: { pumpkin: 1 }, tags: { veg: 1 }, hint: 'Quả to màu cam nấu nhừ.' },
  { id: 'mushroom_soup', need: { mushroom: 2 }, tags: {}, max: { toxic: 0 }, hint: 'Hai cây nấm lành trở lên.' },
  { id: 'bread', need: { wheat: 2 }, tags: {}, hint: 'Hai bó lúa mì.' },
  { id: 'fruit_salad', need: {}, tags: { fruit: 3 }, hint: 'Ba loại quả bất kỳ.' },
  { id: 'meat_stew', need: {}, tags: { meat: 2 }, hint: 'Hai phần thịt, thêm gì tuỳ thích.' },
  { id: 'veg_soup', need: {}, tags: { veg: 2 }, max: { toxic: 0 }, hint: 'Hai loại rau củ.' },
];
