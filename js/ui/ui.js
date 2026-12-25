// GIAO DIỆN (bản tạm). API trong docs/CONTRACT.md.
import { G } from '../core/g.js';
G.register({ id: 'ui', panel: null, open() {}, close() {}, toast() {}, banner() {}, say() {}, hint() {}, bossBar() {}, fishing: () => Promise.resolve(false) });
