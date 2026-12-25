// Kiểm tra tự động trong Chromium không màn hình.
//  node tools/smoke.mjs [--auto journey|siege|depths|cozy|none] [--cls warrior] [--diff normal] [--seed 7] [--size 640x360] [--dpr 1] [--q 0..3]
//    [--sim 30] giây mô phỏng nhanh, [--wait 3] giây chạy thật, [--shot out.png], [--eval "biểu thức JS, có G"] (lặp lại được, chạy theo thứ tự), [--touch], [--noui], [--timeout 120]
//  Mã thoát 1 nếu có lỗi console / ngoại lệ.
import { createRequire } from 'node:module'; import { serve } from './server.mjs';
const { chromium } = createRequire('/')('playwright');
const A = { auto: 'journey', cls: 'warrior', size: '640x360', dpr: '1', q: '1', wait: '1', timeout: '180' }, evals = [];
for (let i = 2; i < process.argv.length; i++) { const k = process.argv[i].replace(/^--/, ''), v = process.argv[i + 1]; if (v === undefined || v.startsWith('--')) A[k] = '1'; else { i++; if (k === 'eval') evals.push(v); else A[k] = v; } }
const srv = await serve(), [w, h] = A.size.split('x').map(Number), errs = [], T = +A.timeout * 1000;
const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const pg = await br.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: +A.dpr, hasTouch: !!A.touch, isMobile: !!A.touch });
pg.on('console', (m) => { const t = m.text(); if (m.type() === 'error' && !/fonts\.g|ERR_(NAME|TUNNEL|INTERNET|PROXY|CONNECTION|CERT)|status of 404/.test(t)) errs.push(t); if (A.log) console.log('[' + m.type() + ']', t); });
pg.on('response', (r) => { if (r.status() === 404 && !/favicon/.test(r.url())) console.log('404', r.url().replace(srv.url, '')); });
pg.on('pageerror', (e) => errs.push('PAGEERROR ' + (e.stack || e.message)));
const q = new URLSearchParams({ q: A.q, mute: 1 }); if (A.auto !== 'none') q.set('auto', A.auto); for (const k of ['cls', 'diff', 'seed', 'noui']) if (A[k]) q.set(k, A[k]);
let code = 0; const t0 = Date.now();
try {
  await pg.goto(`${srv.url}/index.html?${q}`); const want = A.auto === 'none' ? 'title' : 'play';
  await pg.waitForFunction((s) => window.__game?.state === s, want, { timeout: T, polling: 200 }); console.log(want, 'sau', ((Date.now() - t0) / 1000).toFixed(1) + 's');
  if (A.sim) { const r = await pg.evaluate((s) => { const t = performance.now(); __game.debug.sim(s); return performance.now() - t; }, +A.sim); console.log('sim', A.sim + 's', 'trong', (r / 1000).toFixed(2) + 's'); }
  for (const e of evals) console.log('eval →', JSON.stringify(await pg.evaluate(`(async()=>{const G=window.__game;return (${e})})()`)));
  await pg.waitForTimeout(+A.wait * 1000);
  console.log('info', JSON.stringify(await pg.evaluate(() => { const i = __game.gfx?.renderer?.info; return { state: __game.state, fps: +(__game.fps ?? 0).toFixed(1), calls: __game.gfx?.stats?.calls ?? i?.render.calls, tris: __game.gfx?.stats?.tris ?? i?.render.triangles, geo: i?.memory.geometries, tex: i?.memory.textures, ents: __game.ents?.list?.length, js: +(__game.jsMs ?? 0).toFixed(2) }; })));
  if (A.shot) { await pg.screenshot({ path: A.shot }); console.log('ảnh', A.shot); }
} catch (e) { errs.push('SMOKE ' + e.message); if (A.shot) await pg.screenshot({ path: A.shot }).catch(() => {}); }
if (errs.length) { code = 1; console.log('LỖI (' + errs.length + '):'); [...new Set(errs)].slice(0, 20).forEach((e) => console.log(' -', e.slice(0, 700))); } else console.log('KHÔNG LỖI');
await br.close(); srv.close(); process.exit(code);
