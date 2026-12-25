// ÂM THANH (bản tạm, im lặng). API đầy đủ trong docs/CONTRACT.md §3 và §10.
import { G } from '../core/g.js';
const H = { set() {}, vol() {}, stop() {} };
G.register({ id: 'audio', play() {}, loop: () => H, music() {}, ambient() {}, unlock() {}, setVol() {} });
