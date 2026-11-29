// первый экран на шести размерах: где кончаются заголовок, подзаголовок, строка географии; где начинается нижний блок; наложения
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const [w, h] of [[1262, 669], [1280, 720], [1366, 768], [1440, 900], [1536, 864], [1920, 1080]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto('http://localhost:8790/?capture=1'); await p.waitForTimeout(500);
    const r = await p.evaluate(() => {
      const hero = document.querySelector('#hero'); const H = hero.getBoundingClientRect();
      const box = e => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top - H.top), Math.round(r.right), Math.round(r.bottom - H.top)]; };
      const q = s => hero.querySelector(s);
      const items = [...hero.querySelectorAll('.a')].filter(e => !e.matches('.ln,.vl,.hl,.x,i') && e.textContent.trim()).map(e => ({ t: e.textContent.trim().slice(0, 18), b: box(e) }));
      const over = [];
      for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) { const a = items[i].b, c = items[j].b; if (a[0] < c[2] && c[0] < a[2] && a[1] < c[3] && c[1] < a[3]) over.push(items[i].t + ' × ' + items[j].t); }
      const lines = e => Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight));
      return { heroH: Math.round(H.height), h1: box(q('h1')), h1lines: lines(q('h1')), sub: box(q('.sub')), sublines: lines(q('.sub')), geo: box(q('.geo')), geolines: lines(q('.geo')), acc: items.filter(i => /Аккред|ООО|№|Провер|17 лет/.test(i.t)).map(i => i.b[1]), over,
        tel: box(document.querySelector('.hdr .tel')), nav: box(document.querySelector('.hdr .nav')), sw: document.documentElement.scrollWidth };
    });
    console.log(w + 'x' + h, JSON.stringify(r));
    if (w === 1262 || w === 1440) await p.screenshot({ path: `shots/hero_${w}.png` });
    await p.close();
  }
  await b.close();
})();
