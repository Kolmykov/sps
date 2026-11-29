// scroll the zoomed page section by section: viewport shots, pass face and position, horizontal overflow
const { chromium } = require('playwright');
(async () => {
  const [w, h] = (process.argv[2] || '1262x669').split('x').map(Number);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await p.goto('http://localhost:8790/', { waitUntil: 'networkidle' });
  await p.waitForFunction(() => window.SPS && document.getElementById('pass3d').classList.contains('on'), null, { timeout: 20000 }).catch(() => {});
  const ids = await p.evaluate(() => [...document.querySelectorAll('.pg .sec')].map(s => s.id));
  const rows = [];
  for (const id of ids) {
    await p.evaluate(id => { const el = document.getElementById(id); scrollTo(0, el.getBoundingClientRect().top + scrollY + 40); }, id);
    await p.waitForTimeout(1800);
    const r = await p.evaluate(() => ({ s: window.__s, face: window.SPS && window.SPS.face, probe: window.SPS && window.SPS.probe(), sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, hdr: Math.round(document.querySelector('.hdr').getBoundingClientRect().top) }));
    await p.screenshot({ path: `shots/zs_${w}_${id}.png` });
    rows.push(id + ' ' + JSON.stringify(r));
  }
  console.log(rows.join('\n')); await b.close();
})();
