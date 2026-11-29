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

// откуда пришёл посетитель: метки рекламы и yclid из адреса первой страницы визита, источник перехода
const ATTR = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'yclid'];
function attribution() {
  let a = null;
  try { a = JSON.parse(sessionStorage.getItem('sps-attr') || 'null'); } catch (e) {}
  if (!a) {
    const q = new URLSearchParams(location.search); a = {};
    ATTR.forEach(k => { if (q.get(k)) a[k] = q.get(k); });
    a.referrer = document.referrer && !document.referrer.startsWith(location.origin) ? document.referrer : '';
    try { sessionStorage.setItem('sps-attr', JSON.stringify(a)); } catch (e) {}
  }
  return a;
}
// номер посетителя в Метрике: по нему SMF вернёт в Директ цель «дозвонились»
function cookieClientId() { const m = document.cookie.match(/(?:^|; )_ym_uid=(\d+)/); return m ? m[1] : ''; }

export function initForm(form) {
  if (!form) return;
  const T0 = Math.round(performance.timeOrigin || Date.now()); // время открытия страницы
  let t1 = 0; // первое касание формы
  ['focusin', 'pointerdown', 'input'].forEach(ev => form.addEventListener(ev, () => { if (!t1) t1 = Date.now(); }));
  const attr = attribution();
  const hp = form.querySelector('[name=company_site]');
  const H = n => form.querySelector(`input[type=hidden][name=${n}]`);
  const ym = form.dataset.ym;
  let cid = '';
  if (ym && typeof window.ym === 'function') { try { window.ym(+ym, 'getClientID', id => { cid = String(id || ''); }); } catch (e) {} }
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
    if (!ok) { (badTel ? tel : cb).focus(); note.classList.remove('ok', 'bad'); note.textContent = cb.checked ? 'Проверьте телефон' : 'Нужно согласие на обработку персональных данных'; return; }
    // скрытые поля: направления, номер посетителя Метрики, метки рекламы, страница, время заполнения
    H('need').value = chips.filter(c => c.getAttribute('aria-pressed') === 'true').map(c => c.textContent.trim()).join(', ');
    H('ym_client_id').value = cid || cookieClientId();
    ATTR.forEach(k => { H(k).value = attr[k] || ''; });
    H('page').value = location.origin + location.pathname;
    H('referrer').value = attr.referrer || '';
    H('form_ts').value = String(T0);
    H('fill_ms').value = String(Date.now() - (t1 || T0));
    const done = () => { note.classList.remove('bad'); note.classList.add('ok'); note.textContent = 'Заявка отправлена. Перезвоним в рабочее время'; };
    // бот: заполнил поле-ловушку или отправил форму меньше чем через 3 секунды после открытия страницы.
    // Ему показываем обычное «отправлено», заявка не уходит. Сервер повторяет эти проверки: боты, которые шлют запрос в обход страницы, сюда не попадают
    const spam = hp.value.trim() ? 'trap' : (Date.now() - T0 < 3000 ? 'fast' : '');
    if (spam) { form.dataset.spam = spam; done(); return; }
    delete form.dataset.spam;
    const fd = new FormData(form); fd.set('phone', '+7' + digitsOf(tel.value));
    document.dispatchEvent(new CustomEvent('sps:lead', { detail: Object.fromEntries(fd) }));
    if (ym && typeof window.ym === 'function') { try { window.ym(+ym, 'reachGoal', 'lead'); } catch (e) {} }
    const url = form.dataset.endpoint;
    if (!url) { done(); return; } // адрес приёма заявок подключит SMF
    const btn = form.querySelector('[type=submit]'); btn.disabled = true;
    note.classList.remove('ok', 'bad'); note.textContent = 'Отправляем…';
    fetch(url, { method: 'POST', body: fd })
      .then(r => { if (!r.ok) throw new Error(r.status); done(); })
      .catch(() => { note.classList.remove('ok'); note.classList.add('bad'); note.textContent = 'Не получилось отправить. Позвоните нам: +7 (473) 240-48-49'; })
      .finally(() => { btn.disabled = false; });
  });
}
