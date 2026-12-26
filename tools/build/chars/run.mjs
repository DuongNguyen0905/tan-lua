// Nướng nhân vật động: node tools/build/chars/run.mjs [regex] → assets/chars.json + assets/chars_atlas.webp   (regex chỉ để thử, không ghi file trừ khi có --write)
//  Biến môi trường TL_SRC (thư mục gói CC0), TL_THREE (thư mục gói npm three)
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { serve } from '../../server.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), SP = '/tmp/claude-0/s/541075708465/scratchpad', SRC = process.env.TL_SRC ?? SP + '/assets', THREE = process.env.TL_THREE ?? SP + '/tools/node_modules/three', { chromium } = createRequire('/')('playwright');
const args = process.argv.slice(2), only = args.find((a) => !a.startsWith('--')) ?? null, write = !only || args.includes('--write'), dir = args.includes('--write') || !only ? path.join(ROOT, 'assets') : null;
const srv = await serve(0, [['/', ROOT], ['/src/', SRC], ['/three/', THREE]]), br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pg = await br.newPage();
pg.on('pageerror', (e) => console.log('LỖI', e.message)); pg.on('console', (m) => { const t = m.text(); if (['error', 'log'].includes(m.type()) && !/404/.test(t)) console.log('·', t.slice(0, 400)); });
try {
  await pg.goto(srv.url + '/tools/build/chars/page.html'); await pg.waitForFunction('window.ready', null, { timeout: 20000 }); const t0 = Date.now(), r = await pg.evaluate((o) => bakeAll(o), only); r.rep.log.forEach((l) => console.log(l)); console.log('cỡ', Object.entries(r.rep.size).map(([k, v]) => `${k} ${(v / 1024).toFixed(0)}`).join(', '));
  console.log(`thô ${(r.bytes / 1024 | 0)} KB, json ${(r.json.length / 1024 | 0)} KB, ảnh ${r.atlas ? r.atlas.length * .75 / 1024 | 0 : 0} KB, ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  if (write) { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'chars.json'), r.json); if (r.atlas) fs.writeFileSync(path.join(dir, 'chars_atlas.webp'), Buffer.from(r.atlas, 'base64')); }
} finally { await br.close(); srv.close(); }
