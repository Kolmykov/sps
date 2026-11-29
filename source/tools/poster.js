// Первый кадр пропуска картинкой: тот же 3D в покое, прозрачный фон, обрезка по содержимому
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  await p.goto('http://localhost:8790/?capture=1&still=1'); await p.waitForFunction(() => window.SPS && window.SPS.tick);
  await p.evaluate(() => { window.SPS.tick(600); document.querySelectorAll('header,main,footer,.grain,#pass-poster').forEach(e => e.style.visibility = 'hidden'); document.documentElement.style.background = 'transparent'; document.body.style.background = 'transparent'; });
  await p.screenshot({ path: process.argv[2], omitBackground: true, clip: { x: 0, y: 0, width: 364, height: 900 } });
  await b.close();
})();
