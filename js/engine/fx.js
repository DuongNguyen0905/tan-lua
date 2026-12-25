// HIỆU ỨNG (bản tạm, chưa vẽ gì). API đầy đủ trong docs/CONTRACT.md §3.
import { G } from '../core/g.js';
const H = { set() {}, int() {}, stop() {} };
G.register({ id: 'fx', emit() {}, loop: () => H, text() {}, ring() {}, decal() {}, telegraph: () => H, slash() {}, bolt() {}, trail: () => H, hitstop(s) { G.hit = Math.max(G.hit, s); }, ghosts() {} });
