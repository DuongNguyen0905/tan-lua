# Nướng mô hình (model baking)

`recipes/<name>.js` exports an array of definitions → `node tools/build/run.mjs bake <name> --sheet <dir>` writes `assets/m_<name>.json` (one vertex-coloured, AO-baked, quantised mesh per id) and an optional contact sheet PNG. Sheets go to the scratchpad, never into the repo. Everything runs in headless Chromium.

`node tools/build/run.mjs sheet <name> '<regex>' out.png --cols 6 --size 220 [--tint 0xd9722e]` renders an existing pack (tint recolours leaf-masked parts like the game does per biome).
`node tools/build/run.mjs icons` builds `assets/icons.webp/json` from `tools/build/icons.js` (`export default [{id, pack:'/assets/m_items.json', m:'model id', o:{yaw,pitch,roll,k,glowI}}]`).

## Definition fields
```
id
src: 'alias:path'      one source file (aliases in baker.js: kf forest, kd dungeon, kh halloween, kx hexagon, kfur furniture, kres restaurant,
                       kad adventurer weapons, ksk skeleton weapons, kc adventurer characters, nat/sur/gra/food/pir Kenney, qs survival, qc crops, qf fish)
node: 'NodeName'       only that node (its own transform removed);  only/drop: regex on mesh names;  dropMat: regex on material names
parts: [ …defs or primitives… ]   composite; every part may have at:[x,y,z] rot:[degX,degY,degZ] s:number|[x,y,z]
primitives             box:[w,h,d] cyl:[rTop,rBottom,h,seg] cone:[r,h,seg] sph:[r,wSeg,hSeg] ico:[r,detail] oct:[r] dod:[r] tor:[R,r,seg,tubeSeg,arc]
                       cbox:[w,h,d,bevel,skew,topScale] soft-bevelled box (44 tris / 24 verts, weighted normals: looks rounded like KayKit; prefer it over box)
                       ccyl:[rTop,rBottom,h,seg,bevel] soft-bevelled cylinder/log, cap: colour of the two cut faces
                       stk:[r,h,seg,tipHeight] sharpened stake, base at y=0, no bottom face, cap: colour of the tip
                       lathe:[[x,y]…](seg) tube:[[x,y,z]…](r,rs,seg,closed, tp = end radius ratio) ext:[[x,y]…](d thickness, bevel)
                       c: colour, c2: top colour (vertical gradient), flat: bool, jit: vertex jitter in m, vary: brightness variation
w | h                  final size in metres (largest horizontal extent | height); otherwise source size × s
center:false           keep source x/z origin;  ground:false keep y origin (mid:true = centre vertically, used for held items)
at                     final offset after fitting (e.g. sink a rock: at:[0,-.1,0])
re: { mul:[r,g,b], hsl:[dHue, satMul, lightMul], mono:[colour, amount], map:[[from,to,tolerance]…] }   recolour (sRGB)
mat: {materialName: colour}    override per material (Quaternius FBX have material names, no textures)
tint: 'leaf' | 'stone' | 0..1    leaf mask: the game multiplies these areas by the biome leaf colour. 'leaf' = detect green pixels, 'stone' = detect grey pixels (dungeon walls/floors tinted per theme); tintMat: regex on material
glow: 0..1 | [colour, amount, tolerance]   self-illuminated areas (blooms at night); glowMat: regex, glowV
sway: [y0,y1]          wind weight 0→1 between those heights (trees, plants, cloth)
ao: 0..1               strength of baked AO (default 1)
solid: [hx,hz] | r     optional collision hint copied to the pack
```
`shapes.js` (Node side) builds raw smooth-shaded meshes for recipes: `rock`/`poly`/`prism`/`shatter` (bevelled convex solids, 60–250 tris), `clay` (SDF blobs), `tube` (tapered stems, roots), `lathe`, `ball`, `leaf`, `scatter`. Use `...rock(3, [.8, .6, .7], { col: [dark, light] }).part({ at, rot, s })` as a part; it becomes the primitive `mesh:{p,n,c,t?,g?,i}` (flat arrays, sRGB 0..1 colours, per-vertex tint and glow).

`recipes/kit.js` has the shared palette, source recolours (KW = KayKit wood → warm brown, SUR/PIRS/NATW/GS/NS = Kenney) and helpers (logs, stakes, stones, stone rings, ropes, coals, planks) – import from it for matching results.

## Style rules
- One cohesive "toy diorama" look: chunky rounded low-poly, saturated but natural colour, soft gradients, no textures. Reference = KayKit packs. Everything else (Kenney, Quaternius, our primitives) is recoloured to match them.
- Wood = warm mid browns (`#8a5a3a` dark, `#b07a4c` mid, `#d3a06a` cut faces), never orange/red. Stone = `#8b8f96` cool grey with `#6c7078` shade. Iron `#b9c3cf`, dark iron `#5b6470`, gold `#f0b94a`, star steel `#9fc6ff` with slight glow, leather `#8d5d3c`, cloth cream `#e8dcc0`. Leaves are set by the game (tint mask), so keep their luminance pattern and mark them `tint:'leaf'`.
- Triangle budget: small items ≤ 500, props ≤ 900, trees ≤ 900, big landmarks ≤ 4000. Whole pack file ≤ 2.2 MB json.
- Scale: people are 2.1 m tall. Origin at the base centre (`ground` default) except held items.
- Look at every sheet you render (Read the PNG). Fix anything that is unreadable at 60 px, wrongly scaled, floating, black, or off-style.
