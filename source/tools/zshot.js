// first screen with the live 3D pass at a given window, for comparing with the Figma frame
const { chromium } = require('playwright');
(async () => {
  const [w, h] = (process.argv[2] || '1262x669').split('x').map(Number); const dsf = +(process.argv[3] || 1); const out = process.argv[4] || '/tmp/z.png';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dsf });
  await p.goto('http://localhost:8790/?still', { waitUntil: 'networkidle' });
  await p.waitForFunction(() => document.getElementById('pass3d').classList.contains('on'), null, { timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(2500);
  const info = await p.evaluate(() => ({ s: window.__s, probe: window.SPS && window.SPS.probe(), cw: document.documentElement.clientWidth, sh: document.documentElement.scrollWidth, poster: (() => { const r = document.getElementById('pass-poster').getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(v => Math.round(v)); })() }));
  await p.screenshot({ path: out }); await b.close(); console.log(JSON.stringify(info));
})();
