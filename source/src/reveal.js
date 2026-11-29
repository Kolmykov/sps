// Появление текстов и разделов в духе кнопок и логотипа подвала: заголовок выезжает строками из-под своей строки,
// остальное поднимается на 16 px и проявляется, горизонтальные линии прорисовываются слева направо, крестики за ними.
// Одна кривая сайта, каждый элемент один раз и только когда он на экране. В режиме «уменьшить движение» и для съёмки всё сразу на месте.
export function initReveal() {
  const root = document.documentElement;
  window.__rv = 1;
  if (!root.classList.contains('rv')) return;

  const heads = [];
  // большой заголовок: режем на строки по тому, как текст лёг сейчас, после показа возвращаем как было
  function split(el) {
    if (!el.dataset.src) el.dataset.src = el.innerHTML; else el.innerHTML = el.dataset.src;
    const parts = el.dataset.src.split(/(<br>| )/);
    el.innerHTML = parts.map(p => (p === '<br>' || p === ' ' || p === '') ? p : `<span class="tw">${p}</span>`).join('');
    const lines = []; let top = null;
    el.querySelectorAll('.tw').forEach(w => {
      if (top === null || Math.abs(w.offsetTop - top) > 4) { lines.push([]); top = w.offsetTop; }
      lines[lines.length - 1].push(w.innerHTML);
    });
    el.innerHTML = lines.map((l, i) => `<span class="tl"><span style="--i:${i}">${l.join(' ')}</span></span>`).join('');
  }

  const items = [];
  document.querySelectorAll('.sec .w').forEach(w => {
    const kids = [];
    [...w.children].forEach(c => {
      if (c.matches('[data-rows], .form, .flow, .pin')) kids.push(...c.children); else kids.push(c);
    });
    kids.forEach(c => {
      if (c.matches('.ln')) { if (c.style.height === '1px') { c.classList.add('hz'); items.push(c); } return; } // вертикали стоят: это рамка страницы
      if (c.matches('.x')) { c.classList.add('rx'); items.push(c); return; }
      if (c.matches('.phb, .phv')) { items.push(c); return; } // панорама и её затемнение раскрываются шторкой сами
      if (c.matches('.sheet')) return; // лист под шагами кейса стоит сразу: он закрывает фото
      if (c.dataset.step !== undefined) { c.classList.add('rvt'); return; } // шаги кейса показывает прокрутка, по одному (main.js)
      if (c.matches('.h1:not(.num), .h2') && !c.closest('.cell')) { c.classList.add('sl'); split(c); heads.push(c); items.push(c); return; }
      c.classList.add('rvt'); items.push(c);
    });
  });

  const io = new IntersectionObserver(es => {
    const show = es.filter(e => e.isIntersecting).map(e => e.target);
    // что вошло на экран вместе, появляется по очереди: сверху вниз, слева направо
    show.sort((a, b) => { const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); return (ra.top - rb.top) || (ra.left - rb.left); });
    show.forEach((el, i) => {
      io.unobserve(el);
      const d = el.classList.contains('hz') || el.classList.contains('rx') ? 0 : Math.min(i * 60, 600);
      el.style.setProperty('--d', d + 'ms');
      el.classList.add('in');
      if (el.classList.contains('sl')) {
        const n = el.querySelectorAll('.tl').length;
        setTimeout(() => { el.innerHTML = el.dataset.src; el.classList.remove('sl'); }, d + 1000 + n * 80 + 100);
      }
    });
  }, { rootMargin: '0px', threshold: 0 }); // любой видимый пиксель: строка у самого низа страницы тоже появится
  // после F5 посреди страницы: всё выше нижнего края экрана уже было показано, ставим на место без движения
  const now = window.__restored ? items.filter(el => el.getBoundingClientRect().top < innerHeight) : [];
  now.forEach(el => {
    el.classList.add('in', 'now');
    if (el.classList.contains('sl')) { el.innerHTML = el.dataset.src; el.classList.remove('sl'); }
  });
  items.filter(el => !now.includes(el)).forEach(el => io.observe(el));

  // ширина окна поменялась до показа: заголовки режем заново
  let t = 0;
  addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => heads.forEach(h => { if (!h.classList.contains('in')) split(h); }), 150); });
}
