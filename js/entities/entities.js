// SINH VẬT & NHÂN VẬT (bản tạm). API trong docs/CONTRACT.md §5.
import { G } from '../core/g.js';
G.register({ id: 'ents', list: [], spawn() { return null; }, near(x, z, r, out = []) { out.length = 0; return out; }, nearest: () => null, remove() {}, count: () => 0, end() { this.list.length = 0; } });
