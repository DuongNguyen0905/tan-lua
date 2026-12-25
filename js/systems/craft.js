// CHẾ TÁC (bản tạm). API trong docs/CONTRACT.md.
import { G } from '../core/g.js';
G.register({ id: 'craft', list: () => [], can: () => ({ ok: false, missing: {} }), make: () => false, stations: () => new Set(), cook: () => null, dishes: new Set() });
