// Шапка закреплена сверху: при прокрутке вниз уезжает вверх, при прокрутке вверх возвращается
export function initHeader(h) {
  if (!h) return;
  let last = scrollY, ticking = false;
  const update = () => {
    const y = scrollY, dy = y - last;
    if (y < 80) h.classList.remove('hide');
    else if (dy > 4) h.classList.add('hide');
    else if (dy < -4) h.classList.remove('hide');
    if (Math.abs(dy) > 4 || y < 80) last = y;
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  // фокус с клавиатуры внутри шапки всегда показывает её
  h.addEventListener('focusin', () => h.classList.remove('hide'));
}
