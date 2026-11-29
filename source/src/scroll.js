// Переход к разделу по ссылке: не прыжок, а прокрутка по общей кривой сайта cubic-bezier(.22,1,.36,1).
// Пропуск сразу поворачивается на сторону раздела, куда едем, и по пути больше не крутится.
function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = t => ((ax * t + bx) * t + cx) * t, Y = t => ((ay * t + by) * t + cy) * t;
  const dX = t => (3 * ax * t + 2 * bx) * t + cx;
  return x => {
    let t = x;
    for (let i = 0; i < 8; i++) { const e = X(t) - x; const d = dX(t); if (Math.abs(e) < 1e-5 || !d) break; t -= e / d; }
    t = Math.min(1, Math.max(0, t));
    return Y(t);
  };
}
const ease = bezier(0.22, 1, 0.36, 1);
let busy = false, raf = 0;
export const scrolling = () => busy;

export function initScroll() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stop = () => { if (!busy) return; cancelAnimationFrame(raf); busy = false; document.dispatchEvent(new CustomEvent('sps:arrive')); };
  // человек сам крутит колесо или жмёт клавиши: отдаём ему прокрутку
  ['wheel', 'touchstart', 'keydown'].forEach(t => addEventListener(t, stop, { passive: true }));

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const id = a.getAttribute('href').slice(1);
    if (!id) { e.preventDefault(); return; } // страницы за этой ссылкой пока нет: остаёмся на месте, а не прыгаем в начало
    const top = id === 'top';              // логотип: к самому началу страницы
    const el = document.getElementById(top ? 'hero' : id); if (!el) return;
    e.preventDefault();
    history.pushState(null, '', top ? location.pathname + location.search : '#' + id);
    // строка направления ведёт к заявке и сразу отмечает это направление в «Что нужно»
    if (a.dataset.need) document.dispatchEvent(new CustomEvent('sps:need', { detail: a.dataset.need }));
    const to = top ? 0 : Math.min(el.getBoundingClientRect().top + scrollY, document.documentElement.scrollHeight - innerHeight);
    document.dispatchEvent(new CustomEvent('sps:goto', { detail: el }));
    if (reduce) { scrollTo(0, to); document.dispatchEvent(new CustomEvent('sps:arrive')); return; }
    const from = scrollY, dist = to - from;
    const dur = Math.min(1400, Math.max(700, 500 + Math.abs(dist) * 0.18)); // дальше раздел, дольше путь
    const t0 = performance.now(); busy = true; cancelAnimationFrame(raf);
    const step = now => {
      const k = Math.min(1, (now - t0) / dur);
      scrollTo(0, from + dist * ease(k));
      if (k < 1) raf = requestAnimationFrame(step); else stop();
    };
    raf = requestAnimationFrame(step);
    // фокус переводим в раздел для клавиатуры и экранного диктора, без второй прокрутки
    el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true });
  });
}
