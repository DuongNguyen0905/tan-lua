// CÂY TRỒNG. stages: số giai đoạn mô hình crop_<m>_1..stages; days: số ngày chín khi đủ nước; give [vật phẩm, ít, nhiều]; seed trả lại; again: hái xong mọc lại từ giai đoạn này
export const CROPS = {
  carrot: { name: 'Cà Rốt', m: 'carrot', stages: 4, days: 1.2, give: ['carrot', 2, 3], seed: ['seed_carrot', 1, 2] }, tomato: { name: 'Cà Chua', m: 'tomato', stages: 4, days: 1.8, give: ['tomato', 2, 4], seed: ['seed_tomato', 0, 1], again: 2 },
  corn: { name: 'Bắp', m: 'corn', stages: 4, days: 2, give: ['corn', 2, 4], seed: ['seed_corn', 1, 2] }, pumpkin: { name: 'Bí Ngô', m: 'pumpkin', stages: 4, days: 2.4, give: ['pumpkin', 1, 2], seed: ['seed_pumpkin', 1, 2] },
  wheat: { name: 'Lúa Mì', m: 'wheat', stages: 4, days: 1.5, give: ['wheat', 2, 4], seed: ['seed_wheat', 1, 3] }, rice: { name: 'Lúa Gạo', m: 'rice', stages: 4, days: 1.8, give: ['rice', 2, 4], seed: ['seed_rice', 1, 3], wetBonus: 1.5 }, melon: { name: 'Dưa Hấu', m: 'melon', stages: 4, days: 2.2, give: ['melon', 1, 2], seed: ['seed_melon', 1, 2] },
};
