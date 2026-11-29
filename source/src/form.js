// Форма заявки: выбор «Что нужно», галочка согласия, растущее поле задачи, маска телефона
const MASK = '+7 (___) ___-__-__';

function digitsOf(v) {
  let d = v.replace(/\D/g, '');
  if (v.trim().startsWith('+7')) d = d.slice(1);          // «+7» в начале это код страны
  if (d.length === 11 && /^[78]/.test(d)) d = d.slice(1); // вставили номер целиком с 8 или 7
  return d.slice(0, 10);
}
function format(d) {
  let s = '+7 (' + d.slice(0, 3);
  if (d.length > 3) s += ') ' + d.slice(3, 6);
  if (d.length > 6) s += '-' + d.slice(6, 8);
  if (d.length > 8) s += '-' + d.slice(8, 10);
  return s;
}

export function initForm(form) {
  if (!form) return;
  // «Что нужно»: можно выбрать несколько вариантов, повторное нажатие снимает выбор
  const chips = [...form.querySelectorAll('.chip')];
  chips.forEach(b => b.addEventListener('click', () => {
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    report();
  }));

  // всё, что ввели, отдаём пропуску рядом с формой: он печатает это на пустом бланке
  const report = () => {
    const d = digitsOf(form.querySelector('input[type=tel]').value);
    document.dispatchEvent(new CustomEvent('sps:req', { detail: {
      need: chips.filter(c => c.getAttribute('aria-pressed') === 'true').map(c => c.textContent.trim()),
      task: form.querySelector('textarea').value, name: form.querySelector('input[name=name]').value,
      phone: format(d), phoneOk: d.length === 10 } }));
  };
  form.addEventListener('input', () => requestAnimationFrame(report));
  // пришли из строки направления: оно уже отмечено
  document.addEventListener('sps:need', e => {
    const b = chips.find(c => c.textContent.trim() === e.detail); if (!b) return;
    b.setAttribute('aria-pressed', 'true'); report();
  });

  // поле задачи растёт вместе с текстом, без внутренней прокрутки
  const ta = form.querySelector('textarea');
  const grow = () => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 1 + 'px'; };
  ta.addEventListener('input', grow); grow();

  // телефон: цифры сразу встают в формат заглушки, остаток заглушки виден серым
  const tel = form.querySelector('input[type=tel]');
  const ghost = form.querySelector('.ghost'); const gi = ghost.querySelector('i'), gb = ghost.querySelector('b');
  const fld = tel.closest('.fld'); const msg = fld.querySelector('.msg');
  const paint = () => {
    const v = tel.value;
    if (!v) { gi.textContent = ''; gb.textContent = ''; return; }
    gi.textContent = v; gb.textContent = MASK.slice(v.length);
  };
  tel.addEventListener('focus', () => {
    if (!tel.value) tel.value = '+7 (';
    paint(); requestAnimationFrame(() => tel.setSelectionRange(tel.value.length, tel.value.length));
  });
  let had = 0; // сколько цифр было до ввода
  tel.addEventListener('beforeinput', () => { had = digitsOf(tel.value).length; });
  tel.addEventListener('input', () => {
    let d = digitsOf(tel.value);
    if (had === 0 && /^[78]$/.test(d)) d = '';              // первой набрали 8 или 7: это код страны, он уже стоит
    tel.value = format(d); paint();
    tel.setSelectionRange(tel.value.length, tel.value.length);
    if (d.length === 10) { fld.classList.remove('err'); msg.textContent = ''; tel.removeAttribute('aria-invalid'); }
  });
  tel.addEventListener('keydown', e => {
    // Backspace стирает цифру, а не скобку или дефис
    if (e.key === 'Backspace' && tel.selectionStart === tel.selectionEnd && tel.selectionStart === tel.value.length) {
      const d = digitsOf(tel.value); if (!d.length) return;
      e.preventDefault(); tel.value = format(d.slice(0, -1)); paint();
    }
  });
  tel.addEventListener('blur', () => { if (!digitsOf(tel.value).length) tel.value = ''; paint(); });

  // согласие: галочка ставится щелчком по квадрату или по тексту
  const consent = form.querySelector('.consent'); const cb = consent.querySelector('input');
  cb.addEventListener('change', () => { if (cb.checked) consent.classList.remove('err'); });

  const note = form.querySelector('.note');
  form.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    const badTel = digitsOf(tel.value).length !== 10;
    if (badTel) { ok = false; fld.classList.add('err'); tel.setAttribute('aria-invalid', 'true'); msg.textContent = 'Введите телефон полностью: 10 цифр после +7'; }
    if (!cb.checked) { ok = false; consent.classList.add('err'); }
    if (!ok) { (badTel ? tel : cb).focus(); note.classList.remove('ok'); note.textContent = cb.checked ? 'Проверьте телефон' : 'Нужно согласие на обработку персональных данных'; return; }
    note.classList.add('ok'); note.textContent = 'Заявка отправлена. Перезвоним в рабочее время';
  });
}
