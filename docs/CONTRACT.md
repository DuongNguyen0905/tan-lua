# TÀN LỬA – module contract

Browser survival game (Three.js 0.180, WebGL2, plain ES modules, **no build step for code**). This file is the single source of truth for how modules talk to each other. If you must change an interface, change it here in the same commit and keep old callers working.

## 0. House rules
- **All player-facing text is natural Vietnamese** (with full diacritics). Code comments: short, Vietnamese, only where they help. No comment restating code.
- Plain modules in `js/**`, relative imports with extension. No bundler, no TypeScript, no external requests at runtime (only our own files; Google Fonts stylesheet in `index.html`).
- One global registry: `import { G } from '../core/g.js'`. Never attach things to `window` (except `window.__game` in `main.js`).
- A module must not crash when another module is still a stub: use optional calls for cross-module *effects* (`G.fx?.emit?.(…)`, `G.audio?.play?.(…)`), and guard missing models.
- No `alert/confirm/prompt`, no downloads, no `eval`. `localStorage` always in try/catch. Audio, fullscreen, pointer lock only from a user gesture.
- Data tables in `js/data/*.js` are the design: read them first (field meaning is at the top of each file). You may add fields/entries; do not rename or delete existing ids.
- Allocation: nothing allocates per frame in hot loops (reuse vectors/arrays). Budget on a mid phone: ≤ 4 ms JS update, ≤ 250 draw calls, ≤ 500 k triangles.
- Works at 400 px wide portrait phone, 720 px pane, and 1920 px desktop. Touch and mouse are equal citizens.
- Do not name or imitate any existing commercial game. All art/audio is CC0 packs, our own procedural work, or synthesised.

## 1. Conventions
- 1 unit = 1 m. Y up. **x = east, z = south** (north = −z, up on the map). `yaw` rotates around Y, yaw 0 faces **+z**; forward = `(sin yaw, 0, cos yaw)`; `yaw = atan2(dx, dz)`.
- Humans are ≈ 2.1 m tall (KayKit proportions). Walk/run speed player 5.2 m/s, sprint 8 m/s.
- Time: `G.dt` = game delta (0 while paused, already scaled by `G.timeScale`, max 0.05), `G.now` = game seconds, `G.real` = wall seconds. Gameplay uses `dt`, UI animation uses real delta.
- Ids of items/structures/creatures/props/biomes = keys in the data tables.
- Random: world generation must use `RNG`/`Noise` from `core/` (same seed → same world); moment-to-moment gameplay may use `Math.random`.

## 2. Boot, systems, state (`js/main.js`, owner: lead)
```
G.state: 'boot' → 'title' → 'loading' → 'play' ⇄ 'dead' / 'win' → 'title'
system = { id,
  init()            once at boot (DOM, geometry; no world yet)
  newGame(opts)     reset + defaults for a fresh game (called before load)
  load(data, opts)  restore from save (only if data exists)
  start()           world, player and all systems exist; place initial things
  update(dt)        game tick, only when state==='play' and not paused
  frame(rdt)        every rendered frame, also when paused / on title
  save() → plain JSON | undefined
  levelIn(level) / levelOut(level)   the current level changed
  end() }           leaving the game: free entities, listeners, meshes
G.register(system)  → pushes to G.systems, also sets G[system.id] = system
```
All members except `id` are optional. Update order = import order in `main.js`.
`G.startGame({mode, diff, cls, seed, name, slot, data})`, `G.quitToTitle()`, `G.setPaused(bool)`.
`G.rules` = result of `makeRules(mode, diff)` (`js/data/modes.js`): read multipliers from there.
`window.__game` = G. `G.debug`: `sim(seconds, step=1/30)` runs updates without rendering, `give(id,n)`, `tp(x,z)`, `spawn(type,n)`, `hour(h)`, `god(bool)`, `killAll()`, `quest(id)`, `level(n)`.
URL flags (local testing only): `?auto=journey|siege|depths|cozy` starts a game at once, `&cls=`, `&seed=`, `&diff=`, `&q=0..3` quality, `&noui`, `&mute`.

## 3. Engine
### G.gfx (`engine/renderer.js`)
`renderer, scene, camera, quality (0 thấp … 3 rất cao), setQuality(q), render(rdt), size {w,h,dpr}`, `add(obj, opts)`/`remove(obj)` (adds to the current level's group; `opts.global` = scene root), `grade` (post-process parameters eased by sky/biome code), `flash(color, a, dur)`, `fade(to 0..1, dur) → Promise`.
### G.mat (`engine/materials.js`)
Shared uniforms `G.mat.u` (time, wind, playerPos, camera data, snow…).
- `G.mat.prop` – one shared lit material for **all static models**. Geometry attributes: `position, normal, color (rgb u8), aux (u8×4 normalised: x sway weight, y baked AO, z leaf-tint mask, w glow)`. Instanced meshes also carry `iTint (vec3)` and `iData (vec4: phase, snow, shake 0..1, dissolve 0..1)`.
- `G.mat.single(opts{tint, glow, dissolve, ghost, highlight})` – per-object variant of the same shader (uniforms on `material.userData.u`).
- `G.mat.char(opts)` – per-character variant with skinning; uniforms `uFlash, uTint, uGlow, uDissolve, uLook, uFade`.
### G.cam (`engine/camera.js`)
`yaw, pitch, dist, focus`, `follow(obj{x,y,z})`, `shake(amount, dur)`, `kick(dx,dz)`, `ground(px,py) → {x,z}` (screen → terrain), `project(x,y,z) → {x,y,ok}` (CSS px), `rotate(±1)`, `zoom(delta)`, `cine({x,y,z,dist,yaw,pitch,dur,hold}) → Promise` (cinematic; input locked), `forwardYaw` (yaw of "screen up").
### G.lights (`engine/lights.js`)
`add({x,y,z,r,color,int=1,flicker=.15,kind,follow,life}) → L` with live fields `x,y,z,r,color,int,on` and `L.remove()`. Only the nearest few get a real GPU light; the rest still count for gameplay.
`levelAt(x,z) → 0..1`: gameplay light (daylight, fires, lamps, held torch). ≥ .3 is "in the light". `nearest(x,z,r,kind)`. `sunF` 0..1 daylight.
### G.input (`engine/input.js`)
`move {x,y}` (−1..1, screen-relative, y = up), `aim {x,z,on}` world point under the cursor or from the right touch stick, `device 'mouse'|'touch'`, `down(a)`, `pressed(a)` (edge, once per frame), `released(a)`, `eat(a)` (consume), `lock` (UI modal open → gameplay actions read false). Actions: `attack, block, dodge, interact, skill, sprint, torch, use, bag, craft, build, map, journal, pause, hot1…hot8, hotNext, hotPrev, rotL, rotR`. Touch buttons call `G.input.virtual(action, isDown)` and `G.input.stick(x,y)`.
Keys: WASD/arrows, mouse aim, LMB attack/harvest, RMB block or dodge when no shield, Space dodge, E interact, F torch, R skill, Q/Z rotate, Shift sprint, 1–8 hotbar, wheel = hotbar (Ctrl/Alt+wheel zoom), Tab/I bag, C craft, B build, M map, J journal, Esc pause.
### G.assets (`engine/assets.js`)
`load(onProgress(0..1, text)) → Promise`; `has(id)`, `geo(id) → BufferGeometry` (shared, never dispose), `box(id) → {min:[x,y,z], max:[…], size:[…]}`, `mesh(id, {shadow=true, single=false, ...singleOpts}) → THREE.Mesh`, `icon(id) → html string` (`<i class="ico" style="…">`; id = item, structure or model id), `iconData(id) → {url,x,y,w,h,W,H}`, `char(m, opts) → CharView`.
Missing model → a small magenta-free grey crate placeholder and one console warning (never throw).
### CharView (`engine/char.js`)
`m` = `'c_wolf'` (animated creature) or human parts `{body, head, hat, cape, wr, wl, tint}` (see `data/creatures.js`, `data/classes.js`).
```
root (Object3D; owner sets position/rotation.y/scale)   h, r   anims:Set
play(clip, {loop, speed=1, fade=.14, layer='full'|'upper', hold=false, onEnd, from=0}) → seconds
stop(layer, fade)      cur {full, upper}
attach(slot 'r'|'l', modelId|null)   setOutfit({body,head,hat,cape,tint})
flash(color=0xffffff, dur=.12)  tint(color|null)  look('shadow'|'frost'|'ember'|'elite'|null)  glow(color,int)
dissolve(0..1)  fade(0..1)  squash(amount)   socket('r'|'l'|'head'|'chest', outVec3) → world position
ghost(bool)   update(dt, visible)   dispose()
```
Unified clip names for every creature: `idle walk run attack attack2 hit death jump fly cast eat spawn block dance sit sleep`; raw KayKit names (`1H_Melee_Attack_Chop`, …) also work on humans. Missing clip → procedural substitute (hop, lunge, topple) so callers never need to check.
### G.fx (`engine/fx.js`)
```
emit(name, x,y,z, {n, dir:[x,y,z], color, scale, spread})      one-shot burst
loop(name, x,y,z, {scale,color,r}) → H {set(x,y,z), int(v), stop()}
text(x,y,z, str, {color, size, crit, icon})                      floating number/word
ring(x,z,r, {color, dur, y})   shock wave     decal(name,x,z,{r,dur,yaw})  scorch|crack|puddle|slime|blood_moon|print|frost
telegraph('circle'|'cone'|'line', {x,z,r,yaw,arc,len,w,dur,color,follow}) → H {stop()}   red danger area that fills up
slash(ent, {range, arc, yaw, color, dur, flip})   weapon swoosh     bolt([x,y,z],[x,y,z],{color,dur})
trail(obj3D|fn, {color,w,life}) → H              hitstop(sec)       ghosts(ent,{color,n})  after-images
```
Burst names: `hit crit wood leaf stone metal spark dust splash ember smoke heal mana ice fire poison zap shadow light star coin levelup snow sand feather bone gel petal soul blood_star confetti build dig`. Loop names: `fire torch smoke steam portal poison embers fireflies sparkle lava aura_fire aura_ice aura_heal dizzy zzz hearts`.
### G.audio (`engine/audio.js`) – all synthesised
`play(name, {x,z,vol,rate})`, `loop(name,{x,z,vol,r}) → H {set,vol,stop}`, `music(mood)`, `ambient({biome,weather,night,indoor})`, `unlock()` (from gesture), `setVol({master,music,sfx})`. SFX names are listed in §10.

## 4. World
### Levels (`world/levels.js`)
`G.world` = current level. `G.levels.enter(kind, params) → Promise` fades, builds/reuses, swaps, moves the player. Kinds: `island`, `arena` (siege), `dungeon` (params `{id, floor, theme}`), `abyss` (final boss arena). Every level:
```
{ id, kind, name, group, size, bounds{x0,z0,x1,z1}, spawn{x,z,yaw}, dark(bool), indoor(bool),
  height(x,z), normal(x,z,out), biomeAt(x,z) → id, waterDepth(x,z) → m, lava(x,z) → bool,
  surface(x,z) → grass|sand|snow|stone|wood|mud|ash|water, walkable(x,z) → bool, road(x,z) → 0..1,
  col, nav, landmarks[], landmark(id), update(dt) }
```
Entities, props, structures and drops carry `level` = level id; managers only simulate/draw those of `G.world.id`. The island is paused while the player is underground (growth/fuel catch up using absolute `G.time.abs`).
`G.col`, `G.nav` are getters for `G.world.col`, `G.world.nav`.
### Landmark
`{id, type, x, z, r, yaw, name, icon, found, done, data}`; types: `start, beacon (id beacon_autumn|swamp|snow|ash), gate, dungeon, camp, ruin, village, shipwreck, shrine, well, dog, tower, dock, hotspring, nest, meteor, merchant`. `G.bus 'landmark:found'` fires when the player comes within `r`.
### ColSpace (`world/collide.js`) – 2D, spatial hash
`addCircle(x,z,r,o) → h`, `addBox(x,z,hx,hz,yaw,o) → h`, `remove(h)`, `set(h,{…})`; `o = {top: height in m (projectiles fly over lower), kind:'prop'|'build'|'gate'|'wall'|'ent', ref, open}`.
`move(x,z,r,dx,dz,{fly,phase,swim,gates:bool can open gates}) → out{x,z,hit,ref}` slides along colliders, water and cliffs. `ray(ax,az,bx,bz,{r=.1,y=1,ignore}) → {t,x,z,ref}|null`, `los(ax,az,bx,bz)`, `query(x,z,r,out[]) → n`, `free(x,z,r) → bool`.
### Nav (`world/nav.js`)
`dir(goal 'player'|'hearth'|{x,z}, x,z,out) → bool` flow-field direction (walls are expensive but passable for `breach`), `path(ax,az,bx,bz,maxNodes) → [{x,z}]|null`, `near(x,z,rMin,rMax,rng) → {x,z}|null` random reachable point, `dirty(x,z,r)`.
### Props (`world/props.js`) – `G.props`
Instance `p = {i, id, def, x,y,z, yaw, s, r, hp, alive, back(day to regrow), level}`. `near(x,z,r,out,filter)`, `nearest(x,z,r,filter)`, `hit(p,{kind,tier,power,by}) → {ok, broke, why:'tier'|'tool'}` (shake, fx, fall, drops, stump), `gather(p, by)` (hand items), `add(id,x,z,{yaw,s,grow}) → p`, `remove(p)`, `clearArea(x,z,r)`, `highlight(p|null)`.
### Terrain & sky (owner: lead)
`G.terrain.paint(x,z,r,{dirt,ao,wet,burn})`, `G.sky` drives sun/moon/fog/grade, `G.weather {id, def, wet 0..1, wind, set(id,dur)}`, `G.time {day (1..), t 0..1 (0 = 6h sáng), hour, abs (days as float), isNight, nightF, bloodMoon, skipTo(hour)}`. Night = 19h–5h.

## 5. Entities (`js/entities/`)
`G.ents`: `spawn(type, x, z, opts{team,level,home,pet,elite,noDrop,quest}) → e`, `list`, `near(x,z,r,out,filter)`, `nearest(x,z,r,filter)`, `remove(e)`, `count(filter)`.
```
e = { id, type, def, name, kind, team:'player'|'pet'|'settler'|'wild'|'monster', level,
      x,y,z, vx,vz, yaw, r,h, hp,maxHp, dmg, spd, alive, invul, elite, boss, view(CharView), st(status map),
      ai{state,target,…}, home{x,z}, push(dx,dz,force), hurt(info) override hook, update(dt) }
```
`G.player` is also an entity (team `'player'`), plus `stam, mana, hunger, thirst, temp, wet, lvl, xp, perks, state, moveLock, iframes, blocking, aimYaw, mount, busy`.
Friendly teams: player, pet, settler. `wild` fights back or flees; `monster` attacks friendly teams (and may hunt wild).

## 6. Combat (`systems/combat.js`) – `G.combat`
```
damage(target, {dmg, by, el, kind:'melee'|'ranged'|'magic'|'trap'|'burn'|'dark'|'env'|'fall', kb, x,z, crit, stun, poison, noMods, quiet}) → dealt
  target = entity | prop | structure (build piece). Handles armour, block/parry, i-frames, weak/res, crit, hit flash,
  numbers, knock-back, thorns, lifesteal, death. Emits entity:damage, entity:death.
heal(e,n,by)   hostile(a,b)   status(e, id, dur, power, by)   (burn poison chill freeze root stun wet shock curse mark slow)
meleeArc({by,x,z,yaw,range,arc,dmg,kb,el,crit,props,tool,build}) → hits
projectile(kind, {by,x,y,z,tx,ty,tz | yaw, dmg, speed, range, el, pierce, r, n, spread, poison, onHit}) → P
  kinds: arrow arrow_fire arrow_ice bolt fireball icebolt venom spine snowball rock orb_light bomb shadowbolt feather
explode(x,z,r,{by,dmg,el,kb,props,build})     zone(x,z,r,{el,dps,dur,by,slow}) ground hazard (fire, poison, ice)
```
Element rules: wet+zap = ×1.5 and chains; frozen+fire = thermal shock ×1.8; chill ×3 → freeze; burn lights grass fx and slimes; light ×3 on shadow kind; poison ignores armour.
Armour reduction = a/(a+60). Player damage = weapon dmg × type mult × allDmg × crit. Enemy damage × `G.rules.enemyDmg`.

## 7. Player-side systems
- **G.stats** (`systems/stats.js`, done): `get(key)`, `set(source, mods|null)`.
- **G.inv** (`systems/inventory.js`): `slots[]` (24 + carry; 0–7 = hotbar) of `null | {id,n,dur,burn,charge,rune}`, `active` index, `equip {off,armor,hat,charm1,charm2,rune}`; `item()` active def, `add(id,n,o) → left over`, `count(id)`, `has(cost)`, `take(cost|id,n) → bool`, `select(i)`, `use(i)`, `move(a,b)`, `split(i)`, `sort()`, `drop(i,n)`, `equipItem(i)`, `unequip(slot)`, `wear(ref,n)`, `box(id) → {slots}` containers, `put/get` between bag and box. Every change emits `inv:change`; equipment changes emit `equip:change`.
- **G.drops** (`systems/drops.js`): `spawn(id,n,x,z,o)`, `loot(tableId,x,z,{luck,mul})`, magnet pickup.
- **G.craft** (`systems/craft.js`): `list(station)`, `can(r) → {ok,missing}`, `make(r,n)`, `stations()` near the player, `known`, cook: `cook(ids[]) → itemId`, `dishes` discovered.
- **G.build** (`systems/build.js`): `list[]` pieces `{id,sid,def,x,z,y,rot,hp,maxHp,level,data,view}`, `can(sid)`, `begin(sid)` ghost mode, `place()`, `cancel()`, `add(sid,x,z,rot,data)`, `remove(p)`, `near(x,z,r,filter)`, `hearth`, `damage(p,n,by)`, `repair`, `mode` ('place'|'demolish'|null).
- **G.farm**, **G.fishing**, **G.survival**, **G.taming/pets** (`G.pets`), **G.interact** (`add(fn(player) → [{id,label,icon,x,y,z,dist,prio,hold,act}])`, `cur`, `fire()`).
- **G.perks**: `has(id)`, `n(id)`, `points`, `offer() → 3 perks`, `take(id)`; **G.skill**: `use()`, `cd`, `max`.
- **G.xp(n, x,y,z)** adds experience (× xpMul × rules.xp).

### 7b. Shared state read by HUD, panels and other systems (exact field names)
- **G.buffs** (`systems/survival.js`): `list[] {id, t, max}` (ids from `data/buffs.js`), `add(id, dur, k=1)`, `has(id)`, `remove(id)`. Mods are applied as stat source `buff:<id>`.
- **G.survival**: `dark` 0..1 (0 = in the light, 1 = the dark is about to bite; HUD drives `grade.dark` from it), `feel` felt temperature °C, `hot`/`cold` 0..1, `eat(ref)`, `drink(n)`, `sleep(bed)`, `safe` (near a warm fire). Needs live on the player: `hunger, thirst` 0..100, `temp` °C body comfort, `wet` 0..1, `stam`, `mana`.
- **G.interact.cur** `{id,label,icon,x,y,z,hold}` and `G.interact.k` 0..1 hold progress.
- **G.skill** `{cd, max, def, ready, use()}` (`def` = class skill from `data/classes.js`).
- **G.perks** `{points, offer() → [3 defs], take(id), n(id), has(id)}`; XP needed for the next level: `G.player.xpNext`.
- **G.quests** `{active: [{id, def, step, n, need, text, done}], track: id|null, isDone(id)}`.
- **G.siege** `{on, night, phase:'day'|'night', t (s left in the phase), wave, waves, left, score}`, **G.raids** `{on, wave, waves, left}`, **G.depths** `{on, floor, best, keys, t}`.
- **G.explore** (`systems/landmarks.js`): `seen(x,z) → bool`, `grid` Uint8Array of 8 m cells (`n`×`n`, same origin as the level), `reveal(x,z,r)`; fog-of-war for the maps.
- **G.save** `slots() → [meta|null ×3]`, meta `{slot,name,cls,mode,diff,day,lvl,time (played s),at (ms)}`; plus slot `-1` = do not save (tests).
- **G.merchant** `{open(e), stock: [{id, price, n}], sell(id,n), buy(i,n)}`, **G.settlers** `{list: [{e, name, job, mood}], setJob(s, job)}`, **G.pets** `{list: [{e, name, role, hp, order:'follow'|'stay'|'home'}], order(p,o), call(), feed(p,ref), dismount()}`.
- **G.levels** `group(id)` = THREE group of a level; creature `root.scale` is set by the entity manager from `def.scale`, `def.h`/`def.r` are final metres.
- Lights: `y` is absolute (add the ground height).

## 8. World-side systems
`G.spawner`, `G.raids` (blood moon, camps), `G.siege` (waves), `G.depths` (endless dungeon), `G.quests` (`active[]`, `progress(type,id,n)`, `track`), `G.landmarks`, `G.merchant`, `G.settlers`, `G.events` (meteor…), `G.achieve(id)`, `G.save` (`slots()`, `write(slot)`, `read(slot)`, `erase(slot)`, autosave each morning + every 90 s).

## 9. UI (`js/ui/`, `css/ui.css`)
`G.ui`: `open(panel, params)`, `close()`, `panel` (current modal or null: bag craft build box cook map journal perks pause merchant settler dead win settings title), `toast(text,{icon,color})`, `banner(title, sub, {color,dur})`, `say(who, text)` (Đốm speaks), `hint(id,text)` (once per save), `bossBar(e|null)`, `prompt` (from `G.interact.cur`), `fishing(params)` minigame. Opening a modal sets `G.setPaused(true)` in single-screen panels except build mode.
Panel params: `craft {at: station id|null}`, `box {id, n, name}` (container next to the bag), `cook {p}`, `merchant {e, stock}`, `settler {e}`, `pets {}`, `choice {title, text, who, options: [{label, sub, icon, cost, off, act()}], cancel}` = generic decision dialog for shrines, stairs, events, bosses (use it instead of inventing a panel).
Fishing: the logic lives in `G.fishing.state {phase:'wait'|'bite'|'fight'|null, tension 0..1, prog 0..1, dir, fish}`; the UI only draws it.
All dynamic strings go through `textContent` or `esc()`.

## 10. Events (`G.bus`)
`game:start {opts}` `game:end` `level:enter {level}` `level:leave {level}` · `time:dawn {day}` `time:dusk {day}` `time:night` `weather:change {id}` `biome:enter {id}` `landmark:found {lm}` · `item:gain {id,n,from}` `item:use {id}` `item:break {id}` `inv:change` `equip:change` `craft {id,n}` `cook {id,isNew}` · `harvest {p,by,tool}` `prop:broke {p,by}` `crop:harvest {id,n}` · `build:place {p}` `build:remove {p}` `build:broke {p}` `build:hit {p}` · `entity:spawn {e}` `entity:damage {e,n,by,el,crit}` `entity:death {e,by,el}` · `player:hurt {n,by}` `player:death {by}` `player:respawn` `player:level {lvl}` `player:dodge` `player:parry {by}` `player:eat {id}` `player:drink` `player:sleep` `player:mount {e}` · `tame {e}` `fish {id}` `chest:open {lm|p}` `note {i}` `rescue {e}` · `raid:start {n}` `raid:end {win}` `wave:start {n}` `wave:clear {n}` `boss:start {e}` `boss:end {e,win}` `beacon:lit {id}` `gate:open` `dungeon:floor {floor}` · `quest:new {q}` `quest:step {q}` `quest:done {q}` `perk {id}` `achieve {id}` · `ui:open {panel}` `ui:close {panel}` · `stats:change`.

SFX names: `ui_click ui_open ui_close ui_error ui_tab pickup coin craft build demolish equip eat drink levelup perk quest achieve · step_grass step_sand step_snow step_stone step_wood step_water step_mud · swing swing_heavy hit hit_heavy crit parry block bow_shot bow_load throw explode fireball ice zap root light heal poison burn shock freeze · chop tree_fall mine rock_break crystal_break gather splash cast_line reel bite catch · hurt die dodge skill_whirl skill_aegis skill_meteor skill_blink skill_volley low_hp · wolf_howl wolf_bark slime ghost skeleton monster_small monster_big bird bee boss_roar boss_die horse cow chicken pig dog · chest door gate torch_on torch_off fire_start beacon raid_horn thunder meteor portal death_jingle win_jingle night_fall dawn`. Loops: `fire rain storm wind waves cave swamp birds crickets lava portal`. Music moods: `title day night danger boss dungeon safe win`.

### 10b. Who registers which interactions (`G.interact.add`)
survival: hand-gather props, pick fruit, drink water, fishing · build/farm: every player structure and crop · creatures: taming, petting, mounting · landmarks: landmark chests, shrines, cages, notes, merchant, settlers · dungeon: doors, chests, levers, stairs, altars · bosses: beacons, gate, braziers.
World flow owners: `G.player.die → G.state 'dead'` and `G.respawn()` (player.js) · `G.win(info)` (bosses) · `G.gameOver(info)` (siege/depths/permadeath, in save.js) .

## 11. Repository workflow
- Shared repo: `main` always boots. Work in your own clone, commit small, `git pull --rebase` then push. Only touch files you own (your task lists them); for a needed change elsewhere, make the smallest possible edit and say so in your report.
- `node tools/shots.mjs out.png "name|js|wait" …` boots once, takes several screenshots and tiles them into one PNG.
- Test with `node tools/smoke.mjs` (headless Chromium, software GL). Keep test canvases small; machine has 4 cores shared by several agents, so run one browser at a time and close it.
- Never commit screenshots, source asset packs, or anything from the scratchpad.
