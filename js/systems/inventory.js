// TÚI ĐỒ (bản tạm). API trong docs/CONTRACT.md.
import { G } from '../core/g.js';
G.register({ id: 'inv', slots: new Array(24).fill(null), active: 0, equip: {}, item: () => null, add: () => 0, count: () => 0, has: () => false, take: () => false, select(i) { this.active = i; }, use() {}, move() {}, split() {}, sort() {}, drop() {}, equipItem() {}, unequip() {}, wear() {}, box: () => ({ slots: [] }) });
