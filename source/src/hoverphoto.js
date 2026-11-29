// Направления: при наведении на строку рядом с курсором всплывает фото места этого направления.
// Фото едет за курсором с мягким отставанием, открывается шторкой слева, как заливка ячейки.
export function initHoverPhoto(list) {
  if (!list || matchMedia('(hover: none)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.createElement('div'); box.className = 'hph'; box.setAttribute('aria-hidden', 'true');
  const imgs = new Map();
  list.querySelectorAll('[data-photo]').forEach(r => {
    const im = new Image(); im.alt = ''; im.decoding = 'async'; im.dataset.src = r.dataset.photo; box.appendChild(im); imgs.set(r, im);
  });
  document.body.appendChild(box);
  const W = 288, H = 216; let x = 0, y = 0, tx = 0, ty = 0, on = false, raf = 0, loaded = false;
  const loop = () => {
    x += (tx - x) * 0.16; y += (ty - y) * 0.16;
    box.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    raf = (on || Math.abs(tx - x) + Math.abs(ty - y) > 0.5) ? requestAnimationFrame(loop) : 0;
  };
  const aim = e => { tx = e.clientX + 32; ty = e.clientY - H / 2; if (tx + W > innerWidth - 16) tx = e.clientX - W - 32; };
  list.addEventListener('pointerenter', e => {
    if (!loaded) { imgs.forEach(im => { im.src = im.dataset.src; }); loaded = true; } // картинки грузим при первом наведении
    aim(e); x = tx; y = ty; on = true; box.classList.add('on'); if (!raf) raf = requestAnimationFrame(loop);
  });
  list.addEventListener('pointermove', e => { aim(e); if (!raf) raf = requestAnimationFrame(loop); });
  list.addEventListener('pointerleave', () => { on = false; box.classList.remove('on'); });
  imgs.forEach((im, r) => r.addEventListener('pointerenter', () => imgs.forEach(o => o.classList.toggle('on', o === im))));
}
