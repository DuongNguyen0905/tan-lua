// CẢNH BÁO CẤP ĐỘ: lại gần hầm ngục, trại cướp, trùm ngoài đảo hay trùm trong hầm thì báo cấp đề nghị so với cấp người chơi.
import { G } from '../core/g.js';
const H = Math.hypot, BOSS_LV = { boss_tree: 6, boss_swamp: 9, boss_yeti: 12, boss_dragon: 15, boss_final: 20, bandit_chief: 6 };
G.register({
  id: 'warn', seen: new Set(), t: 0,
  newGame() { this.seen = new Set(); },
  /** Đã tới gần đủ để báo. Ra xa rồi quay lại thì báo lại. */
  say(key, name, lvl, kind) {
    if (this.seen.has(key)) return; this.seen.add(key); const me = G.player?.lvl ?? 1, low = me < lvl;
    G.ui.banner(`${kind}: ${name}`, low ? `Đề nghị cấp ${lvl}. Bạn mới cấp ${me}, rất nguy hiểm` : `Đề nghị cấp ${lvl}. Bạn đủ sức thử`, { color: low ? '#ff6a5a' : '#ffd27a', dur: 3.8 }); if (low) G.audio.play('ui_error');
  },
  update(dt) {
    if (!G.player?.alive || (this.t -= dt) > 0) return; this.t = .5; const p = G.player, W = G.world;
    if (W.kind === 'island') {
      for (const l of W.landmarks) { const d = H(l.x - p.x, l.z - p.z), k = 'l' + l.id, a = l.data ?? {}; if (d > l.r + 46) { this.seen.delete(k); continue; } if (d > l.r + 18) continue; let lvl = 0, kind = '';
        if (l.type === 'dungeon') { lvl = a.level; kind = 'Hầm ngục'; } else if (l.type === 'beacon') { lvl = BOSS_LV[a.boss]; kind = 'Trùm'; if (G.beacons?.beaten?.has(a.b)) continue; } else if (l.type === 'gate') { lvl = BOSS_LV.boss_final - 2; kind = 'Cổng'; } else if (l.type === 'camp') { lvl = a.chief ? BOSS_LV.bandit_chief : a.level; kind = a.chief ? 'Trại có Đầu Lĩnh' : 'Trại cướp'; if (this.seen.has(k) || (lvl ?? 0) <= 2) continue; }
        if (lvl) this.say(k, l.name, lvl, kind); }
    } else if (W.kind === 'dungeon' && G.depths?.boss && !G.depths.boss.dead && !G.rules.endless) { const R = G.depths.boss.R, k = 'b' + W.id; if (R) { const d = H(R.x - p.x, R.z - p.z); if (d > 40) this.seen.delete(k); else if (d < 22) this.say(k, 'Trùm hầm', (W.level ?? 3) + 1, 'Trùm'); } }
  },
});
