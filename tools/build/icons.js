// Danh sách ảnh nhỏ: mọi vật phẩm (góc đặt trong recipes/items*.js) + công trình trong js/data/structures.js.
import items from './recipes/items.js'; import { ITEMS } from '../../js/data/items.js'; import { STRUCTS } from '../../js/data/structures.js';
const O = new Map(items.map((d) => [d.id, d.icon])), L = Object.values(ITEMS).map((i) => ({ id: i.id, pack: '/assets/m_items.json', m: i.m, long: ['weapon', 'tool', 'off'].includes(i.cat) && !i.shield, o: O.get(i.m) ?? {} }));
for (const s of Object.values(STRUCTS)) { const m = s.m ?? s.id; L.push({ id: 's_' + s.id, pack: '/assets/m_' + (s.pack ?? 'build') + '.json', m, o: { yaw: 32, pitch: 24, k: 1.06 } }); }
export const SIZE = 96, COLS = 16; export default L;
