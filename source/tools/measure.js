// LCP и время появления 3D при медленной сети (RTT 150 мс, 1,6 Мбит/с) и CPU ×4, как профиль «мобильный» Lighthouse
const { chromium } = require('playwright');
(async () => {
  const runs = +(process.env.RUNS || 3); const res = [];
  for (let r = 0; r < runs; r++) {
    const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage();
    const cdp = await ctx.newCDPSession(p);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: +(process.env.CPU || 4) });
    let bytes = 0; const files = {};
    p.on('response', async resp => { try { const h = await resp.allHeaders(); const n = +(h['content-length'] || 0); bytes += n; files[resp.url().split('/').pop() || 'index'] = n; } catch (e) {} });
    await p.addInitScript(() => {
      window.__lcp = []; new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lcp.push({ t: e.startTime, el: e.element ? (e.element.tagName + '.' + e.element.className) : '', size: e.size }); }).observe({ type: 'largest-contentful-paint', buffered: true });
      window.__3d = null; const mo = new MutationObserver(() => { const c = document.getElementById('pass3d'); if (c && c.classList.contains('on') && !window.__3d) window.__3d = performance.now(); });
      document.addEventListener('DOMContentLoaded', () => mo.observe(document.getElementById('pass3d'), { attributes: true }));
    });
    await p.goto('http://localhost:' + (process.env.PORT || 8765) + '/', { waitUntil: 'load' });
    await p.waitForFunction(() => window.__3d, null, { timeout: 120000 }).catch(() => {});
    const out = await p.evaluate(() => ({ lcp: window.__lcp, fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime, load: performance.getEntriesByType('navigation')[0].loadEventEnd, d3: window.__3d }));
    out.bytes = bytes; out.files = files; res.push(out); await b.close();
  }
  console.log(JSON.stringify(res, null, 1));
})();
