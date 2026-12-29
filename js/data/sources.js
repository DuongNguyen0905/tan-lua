// NGUỒN VẬT PHẨM cho Sách Tra Cứu: mỗi món lấy ở đâu, dùng làm gì, dễ hay khó kiếm.
// Tự sinh từ các bảng dữ liệu nên thêm quái, cây, công thức mới là sách tự cập nhật.
// Chỉ những nguồn nằm trong mã hệ thống mới ghi tay ở EXTRA và CHEST (ghi kèm tệp để sửa cùng lúc).
import { ITEMS } from './items.js';
import { PROPS } from './props.js';
import { LOOT, TRADES, SETTLER_JOBS } from './loot.js';
import { RECIPES, STATION_NAME } from './recipes.js';
import { DISHES } from './dishes.js';
import { CROPS } from './crops.js';
import { QUESTS } from './quests.js';
import { CREATURES } from './creatures.js';
import { BIOMES } from './biomes.js';
import { WAVE_POOL } from './modes.js';
import { STRUCTS } from './structures.js';
import { THEMES } from '../world/dungeon.js';

// loại nguồn: [tên, biểu tượng, thứ tự hiện]
export const KIND = { craft: ['Chế tạo', 'anvil'], roast: ['Nướng', 'flame'], cook: ['Nấu nồi', 'pot'], farm: ['Trồng trọt', 'seed'], gather: ['Khai thác', 'gather'], hunt: ['Săn, đánh', 'sword'], boss: ['Trùm', 'boss'], fish: ['Câu cá', 'rod'], pet: ['Thú nuôi', 'paw'], settler: ['Dân làng', 'people'], build: ['Công trình', 'home'], shop: ['Thương nhân', 'merchant'], chest: ['Rương, thùng', 'chest'], quest: ['Nhiệm vụ', 'quest'], event: ['Sự kiện', 'star'] };
export const EASE = ['Chưa có cách lấy', 'Hiếm', 'Vừa', 'Dễ'];
const TAG = { meat: 'thịt', veg: 'rau củ', fruit: 'quả', fish: 'cá', grain: 'hạt', herb: 'lá thơm', mushroom: 'nấm', egg: 'trứng', milk: 'sữa', sweet: 'đồ ngọt' };
const TOOL = { axe: 'axe', pick: 'pick', hand: 'hand', any: 'hammer' }, VERB = { axe: 'Chặt', pick: 'Đập', hand: 'Nhặt', any: 'Đập vỡ' };
const BN = (b) => BIOMES[b]?.name ?? b, rng = (a, b) => (a === b ? `${a}` : `${a}–${b}`);
const list = (L, k = 3) => (L.length > k ? L.slice(0, k).join(', ') + '…' : L.join(', '));

// Nơi có rương theo loại (js/systems/landmarks.js, js/world/gen/places.js FURNISH, js/systems/depths.js, js/systems/events.js).
const CHEST = {
  crate: ['Thùng gỗ, thùng rượu', 'Bãi Cát, Cồn Cát, trong mọi hầm'],
  wood: ['Rương gỗ', 'Làng Bỏ Hoang, Nhà Hoang, Tháp Canh Cũ, Trại Cướp Ven Rừng, tàn tích ở Rừng Xanh và Đồng Hoa, trong hầm. Mở lại sau 8 ngày'],
  iron: ['Rương sắt', 'Xác Tàu, trại cướp Sa Mạc và Lá Đỏ, tàn tích có khoá, trong hầm, thùng tiếp tế, Trăng Máu trước ngày 15'],
  gold: ['Rương vàng', 'Phòng khoá trong hầm, Tổ Rồng Con, kho báu theo Mảnh Bản Đồ, Hươu Vàng, Kiếm Khách, Trăng Máu từ ngày 15'],
  boss: ['Rương trùm hầm', 'Hạ trùm ở tầng cuối mỗi hầm'],
  dig: ['Thú nuôi đánh hơi', 'Cáo hoặc heo đã thuần, đi theo ngươi, thỉnh thoảng đào lên'],
};
// Nơi trùm xuất hiện (js/data/quests.js, js/world/gen/places.js, js/world/dungeon.js THEMES).
const BOSS = { boss_tree: ['Đài Lửa Mùa Thu', 1], boss_swamp: ['Đài Lửa Đầm Lầy', 1], boss_yeti: ['Đài Lửa Đỉnh Tuyết, đánh lại ở Hang Băng Vĩnh Cửu', 0], boss_dragon: ['Đài Lửa Đất Tro', 1], boss_final: ['Vực Thẳm sau Cổng', 1], boss_general: ['tầng cuối Hầm Rễ Già, Hầm Mộ Cổ', 0], boss_cyclops: ['tầng cuối Mỏ Bỏ Hoang', 0] };
// Quái chỉ có ở địa danh hoặc sự kiện (js/systems/landmarks.js, js/systems/events.js).
const SPOT = { bandit_chief: 'Trại Cướp Sa Mạc', alien: 'Chỗ sao băng rơi, từ ngày 4', alien_tall: 'Chỗ sao băng rơi, từ ngày 9', white_horse: 'Hiếm, đi cùng bầy ngựa ở Đồng Hoa' };
// Nguồn chỉ có trong mã. [món, loại, tiêu đề, nơi, số lượng, {p, once, mode, ease}]
const EXTRA = [
  ['log', 'gather', 'Đào gốc cây', 'Giữ E vào gốc cây sau khi đốn', '1'], ['stick', 'gather', 'Đào gốc cây', 'Giữ E vào gốc cây sau khi đốn', '1–2'], ['resin', 'gather', 'Đào gốc cây', 'Giữ E vào gốc cây sau khi đốn', '1', { p: .3 }], ['sapling', 'gather', 'Đào gốc cây', 'Giữ E vào gốc cây sau khi đốn', '1', { p: .4 }], // js/world/props.js:72
  ['egg', 'pet', 'Gà Rừng đã thuần', 'Mỗi sáng đẻ trứng', '1'], ['milk', 'pet', 'Bò Sữa đã thuần', 'Mỗi sáng cho sữa', '1'], ['wool', 'pet', 'Alpaca đã thuần', 'Mỗi sáng cho lông', '1'], ['fish', 'pet', 'Cánh Cụt đã thuần', 'Mỗi sáng bắt cá', '1'], // js/entities/pets.js:15
  ['honey', 'build', 'Tổ Ong Gỗ', 'Mỗi sáng 1–4 mật, nhiều hoa quanh tổ thì nhiều hơn', '1–4'], // js/systems/build.js:18
  ['sau', 'gather', 'Bắt sâu hại', 'Nhổ sâu khỏi cây trồng đang bị sâu bệnh', '1–2'], // js/systems/farm.js:26
  ['scroll_morph', 'chest', 'Rương trùm Cổng Ẩn', 'Cổng rất hiếm, thỉnh thoảng hé ra ở chỗ bất kỳ trong hầm mộ thường. Lần nào phá cũng có', '1', { ease: 1 }], // js/systems/portals.js
  ['bone_key', 'hunt', 'Quái mang ánh vàng trong hầm', 'Mỗi tầng hầm có phòng khoá sẽ có đúng 1 quái mang hào quang vàng, hạ nó để lấy chìa', '1', { ease: 2 }], // js/systems/depths.js:14,23
  ['map_scrap', 'fish', 'Vớt được khi câu', 'Mọi chỗ câu, Bến Câu Cũ và Xác Tàu dễ hơn', '1', { p: .02 }], ['coin', 'fish', 'Vớt được khi câu', 'Mọi chỗ câu', '1', { p: .02 }], ['charm_luck', 'fish', 'Vớt được khi câu', 'Mọi chỗ câu', '1', { p: .02 }], ['bomb', 'fish', 'Vớt được khi câu', 'Mọi chỗ câu', '1', { p: .002 }], // js/systems/fishing.js:17
  ['antler', 'event', 'Hươu Vàng', 'Ban ngày từ ngày 2, đuổi kịp và hạ nó', '2', { ease: 1 }], // js/systems/events.js:17
  ['ember', 'event', 'Hồn Trẻ Lạc', 'Ban đêm từ ngày 2, dẫn về chỗ có lửa', '2', { ease: 1 }], ['ember', 'event', 'Trăng Máu', 'Giữ Lò Sưởi qua đêm Trăng Máu', '2+', { ease: 1, raid: 1 }], ['ember', 'chest', 'Rương trùm hầm', 'Hạ trùm ở tầng cuối mỗi hầm', '3', { ease: 2 }], ['star_ore', 'chest', 'Rương trùm hầm', 'Hạ trùm ở tầng cuối mỗi hầm', '2', { ease: 2 }], // events.js:15, raids.js:18, depths.js:39
  ['fire_crystal', 'chest', 'Rương Tổ Rồng Con', 'Đất Tro', '2', { once: 1 }], ['coin', 'event', 'Sao Chổi', 'Ban đêm từ ngày 6, ước được giàu', '35', { ease: 1 }], ['coin', 'quest', 'Bảng treo thưởng', 'Làng Bỏ Hoang, mỗi sáng 3 việc', '', { ease: 2 }], ['coin', 'shop', 'Bán đồ cho thương nhân', 'Lấy 40% giá trị món', '', { ease: 3 }], // landmarks.js:49, events.js:23, merchant.js
  ['arrow', 'event', 'Thiên phú Nhặt Tên', 'Mũi tên trúng đích có thể rơi lại', '1', { p: .6, ease: 2 }], // player.js:106
];
const SHOPS = 'Lán Thương Nhân (Rừng Xanh), Ốc Đảo Giao Thương (Cồn Cát), Bè Hàng Rong (Đầm Lầy), đoàn buôn';

let IX = null;
/** Mọi cách lấy một món, cách dễ trước. Mỗi dòng: { k, ic, t, w, n, p, need, once, night, mode, e (0–3) } */
export function sources(id) { build(); return IX.src[id] ?? []; }
/** Món này dùng để làm gì: { k, id, t } (id là món, công trình hoặc null). */
export function uses(id) { build(); return IX.use[id] ?? []; }
/** Độ dễ kiếm 0–3 (0: chưa có cách, 3: dễ), tính cả nguyên liệu của công thức. */
export function ease(id) { build(); return IX.ease[id] ?? 0; }

function build() {
  if (IX) return; const src = {}, use = {}, add = (id, s) => ITEMS[id] && (src[id] ??= []).push(s), used = (id, u) => ITEMS[id] && (use[id] ??= []).push(u);
  // vật thể: mật độ trên các vùng (và hầm) để biết dễ hay khó gặp
  const at = {}; for (const [b, B] of Object.entries(BIOMES)) for (const [p, d] of B.props ?? []) (at[p] ??= []).push([b, d]);
  const inDg = {}; for (const T of Object.values(THEMES)) for (const p of T.props) (inDg[p] ??= []).push(T.name);
  for (const P of Object.values(PROPS)) {
    if (P.deco) continue; const W = (at[P.id] ?? []).sort((a, b) => b[1] - a[1]), dens = W.reduce((s, w) => s + w[1], 0) + (inDg[P.id]?.length ?? 0) * .5;
    const w = [list(W.map((q) => BN(q[0]))), inDg[P.id] && 'hầm: ' + list(inDg[P.id], 2), P.id === 'stump' && 'gốc cây sau khi đốn', P.id === 'ore_star' && 'chỗ sao băng rơi, ban đêm'].filter(Boolean).join(', ');
    const note = [P.nightOnly && 'chỉ hiện ban đêm', P.tool === 'pick' && P.tier >= 2 && 'cần Cuốc Chim Sắt', P.tool === 'pick' && P.tier === 1 && 'cần cuốc chim', P.guard && 'có ong canh'].filter(Boolean).join(', ');
    for (const [id, a, b, c] of P.drops) { const y = c * (a + b) / 2 * dens; add(id, { k: 'gather', ic: TOOL[P.tool] ?? 'gather', t: `${VERB[P.tool] ?? 'Khai thác'} ${P.name}`, w, x: note, n: rng(a, b), p: c, night: P.nightOnly, e: P.id === 'ore_star' ? 1 : y >= 2 ? (P.nightOnly ? 2 : 3) : y >= .3 ? 2 : 1 }); }
    for (const [id, a, b] of P.pick ?? []) add(id, { k: 'gather', ic: 'hand', t: `Hái ${P.name}`, w, x: 'không cần đốn, quả mọc lại sau 2 ngày', n: rng(a, b), e: 3 });
  }
  // sinh vật: vùng ngày/đêm, hầm, địa danh, Trăng Máu
  const mw = {}; for (const [b, B] of Object.entries(BIOMES)) { for (const [c] of B.day ?? []) (mw[c] ??= { d: [], n: [], h: [] }).d.push(BN(b)); for (const [c] of B.night ?? []) (mw[c] ??= { d: [], n: [], h: [] }).n.push(BN(b)); }
  for (const T of Object.values(THEMES)) for (const [c] of T.mobs) (mw[c] ??= { d: [], n: [], h: [] }).h.push(T.name);
  const blood = {}; for (const [c, from] of WAVE_POOL) for (let d = 5; d <= 60; d += 5) if (Math.ceil(d / 2.4) + 1 + Math.min(3, Math.floor(d / 10)) >= from) { blood[c] = d; break; } // raids.js:17
  for (const C of Object.values(CREATURES)) {
    if (!C.drops?.length) continue; const M = mw[C.id] ?? { d: [], n: [], h: [] }, wild = M.d.length + M.n.length + M.h.length > 0, B = BOSS[C.id];
    const w = B ? B[0] : [M.d.length && 'ngày: ' + list(M.d), M.n.length && 'đêm: ' + list(M.n), M.h.length && 'hầm: ' + list(M.h, 2), SPOT[C.id], blood[C.id] && `Trăng Máu từ ngày ${blood[C.id]}`].filter(Boolean).join('; ');
    const rare = !wild || C.id === 'white_horse'; // chỉ có ở địa danh, sự kiện hay Trăng Máu
    for (const [id, a, b, p] of C.drops) add(id, { k: C.boss ? 'boss' : 'hunt', ic: C.boss ? 'boss' : 'sword', t: (C.boss ? 'Đánh bại ' : 'Hạ ') + C.name, w, n: rng(a, b), p, once: B?.[1], raid: blood[C.id] ? 1 : 0, x: C.night && !C.boss ? 'cháy lúc bình minh thì không rơi gì' : '', e: B ? (B[1] || p < .5 ? 1 : 2) : rare ? (C.id === 'bandit_chief' && p >= .5 ? 2 : 1) : p >= .5 ? 3 : p >= .1 ? 2 : 1 });
  }
  // bảng rơi: xác suất một món có trong một lần mở (chests.js, drops.js roll)
  for (const [t, T] of Object.entries(LOOT)) {
    const sum = T.list.reduce((s, e) => s + e[3], 0), C = CHEST[t]; if (!C) continue;
    for (const [id, a, b] of T.sure ?? []) add(id, { k: t === 'dig' ? 'pet' : 'chest', ic: t === 'dig' ? 'paw' : 'chest', t: C[0], w: C[1], n: rng(a, b), e: 2 });
    for (const [id, a, b, wt] of T.list) { let p = 0; for (let k = T.rolls[0]; k <= T.rolls[1]; k++) p += 1 - (1 - wt / sum) ** k; p /= T.rolls[1] - T.rolls[0] + 1; add(id, { k: t === 'dig' ? 'pet' : 'chest', ic: t === 'dig' ? 'paw' : 'chest', t: C[0], w: C[1], n: rng(a, b), p, e: (t === 'dig' ? p >= .1 : t === 'crate' ? p >= .2 : p >= .3) ? 2 : 1 }); }
  }
  for (const [id, price, max, day] of TRADES) add(id, { k: 'shop', ic: 'merchant', t: `Mua khoảng ${price} xu`, w: SHOPS + (day > 1 ? `, có bán từ ngày ${day}` : ''), x: `mỗi lần tối đa ${max}, hàng đổi mỗi 3 ngày`, seed: ITEMS[id].cat === 'seed', e: day <= 2 ? 2 : 1 });
  for (const r of RECIPES) add(r.out, { k: r.at === 'campfire' ? 'roast' : 'craft', ic: r.at === 'campfire' ? 'flame' : 'anvil', t: r.at === 'campfire' ? 'Nướng trên Lửa Trại' : r.at ? `Chế ở ${STATION_NAME[r.at]}` : 'Chế bằng tay', n: r.n > 1 ? String(r.n) : '', need: r.cost });
  for (const d of DISHES) add(d.id, { k: 'cook', ic: 'pot', t: 'Nấu ở Bếp Nồi', w: d.hint, need: d.need, tags: d.tags, x: Object.entries(d.tags ?? {}).map(([g, n]) => `${n} ${TAG[g] ?? g}`).join(' + ') });
  add('mixed_stew', { k: 'cook', ic: 'pot', t: 'Nấu ở Bếp Nồi', w: 'Bỏ nguyên liệu không khớp món nào' }); add('burnt', { k: 'cook', ic: 'pot', t: 'Nấu ở Bếp Nồi', w: 'Có đồ độc mà không khớp món nào' });
  const seedOf = {}; for (const i of Object.values(ITEMS)) if (i.crop) seedOf[i.crop] = i.id;
  for (const [k, c] of Object.entries(CROPS)) { add(c.give[0], { k: 'farm', ic: 'seed', t: `Trồng ${ITEMS[seedOf[k]].name}`, w: `Trên Luống Đất, chín sau khoảng ${String(c.days).replace('.', ',')} ngày nếu đủ nước` + (c.again ? ', hái xong mọc lại' : ''), n: rng(c.give[1], c.give[2]), need: { [seedOf[k]]: 1 } }); if (c.seed[2] > 0) add(c.seed[0], { k: 'farm', ic: 'seed', t: `Thu hoạch ${c.name}`, w: 'Trả lại hạt khi hái', n: rng(c.seed[1], c.seed[2]), need: { [seedOf[k]]: 1 } }); }
  for (const [b, B] of Object.entries(BIOMES)) { const sum = (B.fish ?? []).reduce((s, e) => s + e[1], 0); for (const [id, wt] of B.fish ?? []) add(id, { k: 'fish', ic: 'rod', t: 'Câu cá ở ' + BN(b), p: wt / sum, e: wt / sum >= .15 ? 3 : wt / sum >= .05 ? 2 : 1 }); }
  for (const [qid, q] of Object.entries(QUESTS)) for (const [id, n] of q.reward?.items ?? []) add(id, { k: 'quest', ic: 'quest', t: `Thưởng "${q.name}"`, w: q.main ? 'Chuyện chính' : 'Việc thêm', n: String(n), once: 1, q: qid, e: 1 });
  for (const j of Object.values(SETTLER_JOBS)) for (const [id, a, b] of j.give) add(id, { k: 'settler', ic: 'people', t: `Dân làng làm "${j.name}"`, w: 'Mỗi sáng bỏ vào rương gần Lò Sưởi Tổ', n: rng(a, b), e: 2 });
  for (const [id, k, t, w, n, o = {}] of EXTRA) add(id, { k, ic: KIND[k][1], t, w, n, e: o.ease ?? (o.once ? 1 : 2), ...o });
  // dùng để làm gì
  for (const r of RECIPES) for (const i in r.cost) used(i, { k: r.at === 'campfire' ? 'roast' : 'craft', id: r.out });
  for (const d of DISHES) { for (const i in d.need ?? {}) used(i, { k: 'cook', id: d.id }); for (const g in d.tags ?? {}) for (const it of Object.values(ITEMS)) if (it.tags?.includes(g) && !d.need?.[it.id]) used(it.id, { k: 'cook', id: d.id, tag: TAG[g] }); }
  for (const st of Object.values(STRUCTS)) for (const i in st.cost ?? {}) used(i, { k: 'build', id: st.id });
  for (const it of Object.values(ITEMS)) { if (it.fuel) used(it.id, { k: 'fuel', id: null }); if (it.crop) used(it.id, { k: 'farm', id: CROPS[it.crop]?.give[0] }); }
  // độ dễ: lặp cho tới khi ổn định, món chế lấy theo nguyên liệu khó nhất
  const E = {}; for (const id in ITEMS) E[id] = 0;
  const of = (s) => { if (s.e != null) return s.e; let t = 3; for (const i in s.need ?? {}) t = Math.min(t, E[i] ?? 0); for (const g in s.tags ?? {}) t = Math.min(t, Math.max(0, ...Object.values(ITEMS).filter((i) => i.tags?.includes(g)).map((i) => E[i.id]))); return t; };
  for (let it = 0, ch = 1; ch && it < 12; it++) { ch = 0; for (const id in ITEMS) { const v = Math.max(0, ...(src[id] ?? []).map(of)); if (v !== E[id]) { E[id] = v; ch = 1; } } }
  for (const id in src) { for (const s of src[id]) s.e = of(s); src[id].sort((a, b) => b.e - a.e || (b.p ?? 1) - (a.p ?? 1)); }
  IX = { src, use, ease: E };
}
