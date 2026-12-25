// NGƯỜI CHƠI (bản tạm: chỉ đi lại). API trong docs/CONTRACT.md §5.
import { G } from '../core/g.js';
import { dampAngle, damp } from '../core/util.js';
import { CLASSES } from '../data/classes.js';
const mv = { x: 0, z: 0 }, o = {};
G.register({
  id: 'playerSys',
  start() { const c = CLASSES[G.opts.cls], s = G.world.spawn, view = G.assets.char({ body: c.body, head: c.head, hat: c.hat, cape: c.cape }); const p = G.player = { id: 0, type: 'player', team: 'player', kind: 'human', name: G.opts.name, level: G.world.id, x: s.x, z: s.z, y: G.world.height(s.x, s.z), vx: 0, vz: 0, yaw: s.yaw, r: .45, h: 2.1, hp: 100, maxHp: 100, stam: 100, mana: 50, hunger: 100, thirst: 100, temp: 20, wet: 0, lvl: 1, xp: 0, alive: true, iframes: 0, slow: 1, st: new Map(), view, state: 'idle', cd: 0, push(x, z, f) { this.vx += x * f; this.vz += z * f; }, die(by) { this.alive = false; this.view.play('death', { hold: true, loop: false }); G.bus.emit('player:death', { by }); } }; G.gfx.add(view.root, { global: true }); G.ents.list.push(p); },
  update(dt) { const p = G.player; if (!p) return; G.input.worldMove(mv); const sp = G.input.down('sprint') ? 8 : 5.2; p.vx = damp(p.vx, mv.x * sp, 14, dt); p.vz = damp(p.vz, mv.z * sp, 14, dt); G.col.move(p.x, p.z, p.r, p.vx * dt, p.vz * dt, {}, o); p.x = o.x; p.z = o.z; p.y = G.world.height(p.x, p.z); const m = Math.hypot(p.vx, p.vz); if (m > .5) p.yaw = dampAngle(p.yaw, Math.atan2(p.vx, p.vz), 12, dt); p.view.play(m > 5.6 ? 'run' : m > .4 ? 'walk' : 'idle'); p.cd -= dt; if (G.input.down('attack') && p.cd <= 0) this.swing(p); },
  swing(p) { const d = G.inv.item(), w = d?.weapon ?? { dmg: 4, rate: 1.6, range: 1.9, arc: 90, kb: 2 }; p.cd = 1 / w.rate; if (G.input.aim.on) p.yaw = Math.atan2(G.input.aim.x - p.x, G.input.aim.z - p.z); p.view.play('attack', { layer: 'upper', loop: false }); G.combat.meleeArc({ by: p, x: p.x, z: p.z, yaw: p.yaw, range: Math.min(3, w.range), arc: w.arc ?? 100, dmg: w.dmg, kb: w.kb, el: w.el, props: true, tool: d?.tool }); G.inv.wear(G.inv.active, 1); },
  frame(rdt) { const p = G.player; if (!p) return; p.view.root.position.set(p.x, p.y, p.z); p.view.root.rotation.y = p.yaw; p.view.update(G.dt ? rdt : 0, true); },
  end() { G.player?.view.dispose(); },
});
G.xp = () => {};
