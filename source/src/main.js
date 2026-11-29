import { createPass, setRequest } from './pass3d.js';
import { initForm } from './form.js';
import { initHeader } from './header.js';
import { initScroll, scrolling } from './scroll.js';
import { initReveal } from './reveal.js';

// что вводят в заявку, сразу печатается на пустом пропуске рядом с формой
document.addEventListener('sps:req', e => { setRequest(e.detail); if (window.SPS) window.SPS.redraw('pusto'); });

// F5 оставляет страницу на том же месте (17:36): прокрутку помним сами в sessionStorage, браузеру не доверяем,
// чтобы порядок был один: сначала место, потом показ разделов и сторона пропуска
{
  let y = 0;
  try {
    const saved = sessionStorage.getItem('sps-y');
    const nav = performance.getEntriesByType('navigation')[0];
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    if (nav && nav.type === 'reload' && saved) y = +saved || 0;
    addEventListener('pagehide', () => { try { sessionStorage.setItem('sps-y', String(Math.round(scrollY))); } catch (e) { /* нет хранилища: браузер вернёт сам */ } });
  } catch (e) { /* хранилище закрыто: остаётся обычное поведение браузера */ }
  if (y) scrollTo(0, y);
  window.__restored = y > 0;
}

initForm(document.querySelector('.form'));
initHeader(document.querySelector('.hdr'));
initScroll();
initReveal();
// фото у курсора на строках «Что вам нужно?» убраны 17:27: сведений не несли и закрывали описание соседней строки

// сцена кейса: шаги 01, 02, 03 приходят по одному вместе с прокруткой, слева направо, как шла работа.
// Порог у каждого шага свой: строка шагов поднялась выше него, шаг появился. Обратно не прячем.
const stepRow = [0, 1, 2].map(i => [...document.querySelectorAll(`[data-step="${i}"]`)]);
{
  let shown = 0, first = true;
  const run = () => {
    if (shown > 2 || !stepRow[0].length) return;
    // шаги стоят строками: каждая появляется, когда её верх поднялся выше 88% окна
    while (shown < 3 && stepRow[shown][0].getBoundingClientRect().top < innerHeight * 0.88) {
      stepRow[shown].forEach((el, j) => { el.style.setProperty('--d', j * 70 + 'ms'); el.classList.add('in'); if (first && window.__restored) el.classList.add('now'); });
      shown++;
    }
    first = false;
    if (shown > 2) removeEventListener('scroll', run);
  };
  if (document.documentElement.classList.contains('rv')) { addEventListener('scroll', run, { passive: true }); addEventListener('resize', run); run(); }
}

// большой логотип в подвале поднимается из-под края, когда подвал доходит до экрана
{
  const big = document.querySelector('.biglogo');
  if (big) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) big.classList.add('in');
    else {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { big.classList.add('in'); io.disconnect(); } }), { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });
      io.observe(big);
    }
  }
}

const capture = new URLSearchParams(location.search).has('capture');
const canvas = document.getElementById('pass3d');
const poster = document.getElementById('pass-poster');
const sections = [...document.querySelectorAll('[data-pass]')];
// центр первой колонки сетки: поля 40, колонки (ширина − 80) / 4, на 1440 это 210
// всё в точках макета: страница уменьшена в S раз, пропуск считает в тех же точках
const S = () => window.__s || 1;
function colCenter() {
  const w = document.querySelector('.sec .w'); const r = w.getBoundingClientRect(); const s = S();
  return r.left / s + 40 + (r.width / s - 80) / 8;
}

function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
}

async function start() {
  if (!hasWebGL()) return; // остаётся картинка первого кадра
  // сторона пропуска с самого начала та, что у раздела на экране: после F5 он не переворачивается заново
  // сторона пропуска = раздел посередине экрана. Но если снизу подходит раздел без пропуска, у которого в первой колонке
  // есть содержимое (телефон в подвале, даты новостей), пропуск уходит раньше, чем закроет его
  const faceAt = (bottom) => {
    const mid = innerHeight * 0.5;
    for (let i = 0; i < sections.length; i++) {
      const s = sections[i], r = s.getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) {
        const nx = sections[i + 1];
        if (s.dataset.pass !== 'none' && nx && nx.dataset.col1 !== undefined && (r.bottom / S() + (+nx.dataset.col1)) < bottom + 24) return 'none';
        return s.dataset.pass;
      }
    }
    return 'none';
  };
  const faceNow = () => faceAt(Math.max(innerHeight / S() * 0.54, 486) + 150);
  const first = faceNow();
  const pass = await createPass({
    canvas, capture, face: first === 'none' ? 'novyj' : first,
    onFirstFrame() { canvas.classList.add('on'); if (poster) poster.classList.add('off'); }
  });
  window.SPS = pass;
  pass.layout(colCenter());

  // над пропуском курсор — круг со стрелками поворота: щелчок переворачивает пропуск, перетаскивание раскачивает
  const TURN = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Ccircle cx='20' cy='20' r='19' fill='%234FBB44'/%3E%3Cg fill='none' stroke='%2305140F' stroke-width='2'%3E%3Cpath d='M27 20a7 7 0 0 1-12 4.9M13 20a7 7 0 0 1 12-4.9'/%3E%3Cpath d='M25.6 11.4v4h-4M14.4 28.6v-4h4'/%3E%3C/g%3E%3C/svg%3E\") 20 20, pointer";
  pass.onCursor(c => { document.documentElement.style.cursor = c === 'grab' ? TURN : c; });

  let active = first === 'none' ? 'novyj' : first;
  if (first === 'none') { active = 'none'; pass.show(false, true); } // открыли в подвале: пропуск уже наверху
  function sync() {
    if (scrolling()) return; // едем к разделу по ссылке: сторона уже выбрана
    const face = faceAt(pass.restBottom());
    if (face === active) return;
    const wasHidden = active === 'none'; active = face;
    if (face === 'none') { pass.show(false); return; }
    pass.setFace(face, { flip: !wasHidden });
    pass.show(true);
  }
  window.SPS.sync = sync;
  // переход по ссылке: пропуск сразу поворачивается на сторону раздела назначения
  document.addEventListener('sps:goto', e => {
    const face = e.detail.dataset.pass || 'none';
    if (face === active) return;
    const wasHidden = active === 'none'; active = face;
    if (face === 'none') { pass.show(false); return; }
    pass.setFace(face, { flip: !wasHidden }); pass.show(true);
  });
  document.addEventListener('sps:arrive', () => sync());
  // штамп «Сезон закрыт» ложится на пропуск бригадира, когда до экрана дошёл результат кейса, и снимается, если вернуться к шагам
  const result = document.querySelector('[data-result]');
  let stampOn = false;
  function stampSync(now) {
    if (!result) return;
    const y = result.getBoundingClientRect().top / innerHeight;
    const on = stampOn ? y < 0.92 : y < 0.8;
    if (on !== stampOn) { stampOn = on; pass.setStamp(on, now); }
  }
  stampSync(true);
  addEventListener('scroll', () => stampSync(false), { passive: true });
  addEventListener('scroll', sync, { passive: true });
  addEventListener('resize', () => { pass.layout(colCenter()); sync(); });

  // строки «Что вам нужно?» и вакансии: наведение показывает сторону пропуска этой строки, уход возвращает сторону раздела
  document.querySelectorAll('[data-hover]').forEach(list => {
    const base = list.dataset.hover;
    list.querySelectorAll('[data-face]').forEach(row => {
      row.addEventListener('pointerenter', () => { if (active === base) pass.setFace(row.dataset.face); });
    });
    list.addEventListener('pointerleave', () => { if (active === base) pass.setFace(base); });
  });
  sync();
}

function later() {
  // 3D начинает грузиться после загрузки страницы, чтобы не мешать первому экрану
  if (capture) { start(); return; }
  const go = () => ('requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 1200 }) : setTimeout(start, 200));
  if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
}
later();
