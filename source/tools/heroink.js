// Ink bounds of hero texts on the live page, in hero coordinates (design px), to compare with Figma absoluteRenderBounds
const { chromium } = require('playwright');
const { PNG } = (() => { try { return require('pngjs'); } catch (e) { return {}; } })();
(async () => {
  const [w, h] = (process.argv[2] || '1440x900').split('x').map(Number);
  const url = process.argv[3] || 'http://localhost:8790/';
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(600);
  await p.addStyleTag({ content: '#pass3d,#pass-poster,.grain,.glow,.hdr{visibility:hidden!important}' });
  await p.waitForTimeout(200);
  const els = await p.evaluate(() => {
    const s = window.__s || 1; const hero = document.querySelector('#hero .w').getBoundingClientRect();
    const out = [];
    document.querySelectorAll('#hero p.a, #hero h1, #hero .lnk, #hero .btn .t > span:first-child').forEach(e => {
      const r = e.getBoundingClientRect();
      out.push({ t: e.textContent.replace(/\s+/g, ' ').slice(0, 40), r: [r.left, r.top, r.width, r.height], hero: [hero.left, hero.top], s });
    });
    return out;
  });
  const buf = await p.screenshot(); await b.close();
  const sharp = null;
  require('fs').writeFileSync('/tmp/heroink.png', buf);
  console.log(JSON.stringify(els));
})();
