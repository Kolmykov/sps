// Живой пропуск SPS: модель кодом, своя физика шнурка (verlet), лицо пропуска как текстура.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Vector3, Quaternion, Matrix4,
  Shape, Path, ExtrudeGeometry, ShapeGeometry, TorusGeometry, CapsuleGeometry, PlaneGeometry,
  BufferGeometry, BufferAttribute, MeshPhysicalMaterial, MeshStandardMaterial, ShadowMaterial,
  CanvasTexture, SRGBColorSpace, RepeatWrapping, DoubleSide, DirectionalLight, PMREMGenerator,
  NeutralToneMapping, VSMShadowMap, Raycaster, Vector2, CatmullRomCurve3, Plane, CylinderGeometry, TubeGeometry
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const GREEN = '#429C39'; // зелёный логотипа клиента
// ушко вертлюга, через которое продета лента (в осях карабина, от прорези пропуска вверх)
const EYE_W = 26, EYE_H = 12, EYE_R = 1.8;
// Логотип клиента целиком (точки, SPS, линия, GROUP), из его PDF, поле 527 × 158
const LOGO = ["M 1.113281 116.761719 L 525.421875 116.761719 L 525.421875 119.605469 L 1.113281 119.605469 Z M 1.113281 116.761719", "M 28.964844 142.914062 L 26.035156 142.914062 C 25.367188 140.335938 23.394531 138.621094 20.144531 138.621094 C 15.910156 138.621094 13.328125 141.84375 13.328125 147.035156 C 13.328125 152.140625 15.851562 155.332031 20.234375 155.332031 C 24.324219 155.332031 26.410156 152.519531 26.585938 148.601562 L 20.03125 148.601562 L 20.03125 146.078125 L 29.226562 146.078125 L 29.226562 157.449219 L 27.367188 157.449219 L 26.703125 154.839844 C 24.84375 157.015625 22.726562 157.941406 19.941406 157.941406 C 14.257812 157.941406 10.285156 153.792969 10.285156 147.09375 C 10.285156 140.421875 14.113281 135.894531 20.117188 135.894531 C 25.019531 135.894531 28.152344 138.566406 28.964844 142.914062", "M 142.699219 139.144531 L 137.390625 139.144531 L 137.390625 145.992188 L 143.105469 145.992188 C 146.269531 145.992188 148.007812 145.296875 148.007812 142.625 C 148.007812 139.550781 146.210938 139.144531 142.699219 139.144531 Z M 134.460938 136.476562 L 144.46875 136.476562 C 148.558594 136.476562 150.996094 138.507812 150.996094 142.21875 C 150.996094 144.714844 149.835938 146.308594 148.007812 147.09375 C 149.835938 147.703125 150.675781 148.863281 150.675781 151.820312 L 150.675781 153.5625 C 150.675781 156.058594 151.199219 156.402344 151.75 156.78125 L 151.75 157.449219 L 148.300781 157.449219 C 148.035156 156.375 147.921875 155.910156 147.835938 154.460938 L 147.660156 151.820312 C 147.484375 149.238281 146.558594 148.542969 143.859375 148.542969 L 137.390625 148.542969 L 137.390625 157.449219 L 134.460938 157.449219 L 134.460938 136.476562", "M 264.5 138.679688 C 260.117188 138.679688 257.566406 141.898438 257.566406 147.09375 C 257.566406 152.023438 260.148438 155.332031 264.644531 155.332031 C 269.054688 155.332031 271.664062 152.167969 271.664062 146.773438 C 271.664062 141.609375 268.820312 138.679688 264.5 138.679688 Z M 254.519531 147.296875 C 254.519531 140.449219 258.378906 135.953125 264.617188 135.953125 C 270.765625 135.953125 274.738281 140.074219 274.738281 146.746094 C 274.738281 153.734375 270.503906 158 264.527344 158 C 258.554688 158 254.519531 153.851562 254.519531 147.296875", "M 378.902344 136.507812 L 381.890625 136.507812 L 381.890625 149.644531 C 381.890625 153.15625 383.484375 155.300781 387.140625 155.300781 C 391.261719 155.300781 392.273438 152.574219 392.273438 148.660156 L 392.273438 136.507812 L 395.289062 136.507812 L 395.289062 149.820312 C 395.289062 154.980469 391.898438 157.972656 387.054688 157.972656 C 381.65625 157.972656 378.902344 154.894531 378.902344 149.964844 L 378.902344 136.507812", "M 503.660156 139.203125 L 503.660156 146.105469 L 508.039062 146.105469 C 511.316406 146.105469 513.230469 145.554688 513.230469 142.597656 C 513.230469 140.277344 511.695312 139.203125 509.199219 139.203125 Z M 500.730469 136.5625 L 508.589844 136.5625 C 511.839844 136.5625 512.882812 136.882812 514.132812 137.867188 C 515.609375 139 516.25 140.625 516.25 142.539062 C 516.25 146.65625 513.695312 148.746094 509.636719 148.746094 L 503.660156 148.746094 L 503.660156 157.449219 L 500.730469 157.449219 L 500.730469 136.5625", "M 495.855469 30.59375 C 494.722656 24.433594 489.570312 22.796875 483.910156 22.796875 C 477.375 22.796875 474.480469 24.683594 474.480469 27.953125 C 474.480469 41.53125 526.53125 33.105469 526.53125 66.046875 C 526.53125 87.046875 509.054688 97.230469 484.164062 97.230469 C 460.273438 97.230469 444.683594 83.273438 444.054688 66.929688 L 472.46875 66.929688 C 472.46875 72.207031 479.886719 76.359375 485.796875 76.359375 C 493.214844 76.359375 498.117188 73.96875 498.117188 69.695312 C 498.117188 55.988281 446.066406 65.421875 446.066406 30.84375 C 446.066406 11.605469 462.660156 1.925781 485.292969 1.925781 C 510.4375 1.925781 521.882812 14.75 524.019531 30.59375 L 495.855469 30.59375", "M 385.859375 45.554688 L 398.179688 45.554688 C 405.097656 45.554688 410.128906 42.789062 410.128906 34.992188 C 410.128906 26.570312 400.570312 25.4375 394.285156 25.4375 L 385.859375 25.4375 Z M 385.859375 94.839844 L 356.1875 94.839844 L 356.1875 4.3125 L 399.816406 4.3125 C 425.84375 4.3125 438.414062 16.257812 438.414062 34.867188 C 438.414062 54.355469 426.847656 66.679688 400.820312 66.679688 L 385.859375 66.679688 L 385.859375 94.839844", "M 317.347656 30.59375 C 316.21875 24.433594 311.058594 22.796875 305.402344 22.796875 C 298.863281 22.796875 295.972656 24.683594 295.972656 27.953125 C 295.972656 41.53125 348.023438 33.105469 348.023438 66.046875 C 348.023438 87.046875 330.550781 97.230469 305.652344 97.230469 C 281.765625 97.230469 266.175781 83.273438 265.546875 66.929688 L 293.960938 66.929688 C 293.960938 72.207031 301.378906 76.359375 307.289062 76.359375 C 314.707031 76.359375 319.609375 73.96875 319.609375 69.695312 C 319.609375 55.988281 267.558594 65.417969 267.558594 30.84375 C 267.558594 11.605469 284.152344 1.925781 306.785156 1.925781 C 331.929688 1.925781 343.371094 14.75 345.511719 30.59375 L 317.347656 30.59375", "M 243.6875 49.796875 C 243.6875 76.976562 221.652344 99.015625 194.472656 99.015625 C 167.289062 99.015625 145.253906 76.976562 145.253906 49.796875 C 145.253906 22.617188 167.289062 0.582031 194.472656 0.582031 C 221.652344 0.582031 243.6875 22.617188 243.6875 49.796875", "M 135.566406 62.691406 C 135.566406 82.753906 119.304688 99.015625 99.242188 99.015625 C 79.1875 99.015625 62.925781 82.753906 62.925781 62.691406 C 62.925781 42.636719 79.1875 26.371094 99.242188 26.371094 C 119.304688 26.371094 135.566406 42.636719 135.566406 62.691406", "M 52.207031 72.910156 C 52.207031 87.324219 40.519531 99.015625 26.101562 99.015625 C 11.6875 99.015625 0 87.324219 0 72.910156 C 0 58.492188 11.6875 46.804688 26.101562 46.804688 C 40.519531 46.804688 52.207031 58.492188 52.207031 72.910156"];

// Стороны пропуска. Один макет на все: поля стоят на одних местах, меняются данные.
// Полоса внизу называет направление словом, как в меню сайта; цвет полосы один, слово различает.
// Имена придуманы для примера. Вместо фото пиктограмма: клиент против фото людей, а фото на пропуске требует согласия.
export const FACES = {
  // первый экран: пропуск отвечает на первые вопросы заказчика (Владимир 17:11 «что ему это даёт?»): чей это человек,
  // выйдет ли он каждый день, в чьём он штате, что будет, если не вышел. Все четыре ответа из текстов SMF, без придуманных чисел
  novyj:      { name: ['Ваш', 'сотрудник'], role: ['Склад, цех,', 'торговый зал'], rows: [['Оформлен', 'В штате SPS Group'], ['Не вышел на смену', 'Выйдет замена']], no: '0417', band: 'Персонал' },
  // «Подбор»: человека нашли и проверили, оформлен в штат у клиента
  prinyat:    { name: ['Сергей', 'Морозов'], role: 'Менеджер по продажам', rows: [['Отдел', 'Продажи'], ['Оформлен', 'В штат компании']], no: '0392', band: 'Подбор' },
  // «Предоставление персонала» и кейс со складом: бригадир, две смены
  smena:      { name: ['Олег', 'Кузнецов'], role: 'Бригадир', rows: [['Объект', 'Распределительный центр'], ['Смена', 'Первая, 08:00–20:00']], no: '0455', band: 'Персонал' },
  // вариант кейса «пропуск ведёт историю»: бригадир кейса, на итоге штамп
  itog:       { name: ['Олег', 'Кузнецов'], role: 'Бригадир', rows: [['Объект', 'Распределительный центр'], ['Смена', 'Первая, 08:00–20:00']], no: '0455', band: 'Персонал', stamp: ['СЕЗОН', 'ЗАКРЫТ'] },
  klining:    { name: ['Ирина', 'Белова'], role: 'Оператор уборки', rows: [['Объект', 'Торговый зал'], ['Смена', '06:00–14:00']], no: '0508', band: 'Клининг' },
  konsalting: { name: ['Елена', 'Орлова'], role: 'Консультант по персоналу', rows: [['Проект', 'Оценка персонала'], ['Задача', 'KPI и оплата труда']], no: '0063', band: 'Консалтинг' },
  // предложение сезона: кадровая служба на абонементе
  kadry:      { name: ['Мария', 'Лебедева'], role: 'Специалист по кадрам', rows: [['Договор', 'Абонентский'], ['Ведёт', 'Кадры и воинский учёт']], no: '0121', band: 'Кадровая служба' },
  // вакансии: пропуск уже выписан на вакансию, не хватает имени и фото соискателя
  tvoy:       { blank: 'name', role: 'Комплектовщик', rows: [['Объект', 'Склад, Воронеж'], ['График', '2/2 по 12 часов']], no: '0418', band: 'Персонал' },
  // вторая вакансия: наведение на строку показывает её условия
  tvoy2:      { blank: 'name', role: 'Горничная', rows: [['Где', 'Воронежская область'], ['Сезон', 'Июнь–сентябрь']], no: '0419', band: 'Персонал' },
  // заявка: пустой бланк, его заполняет форма рядом: задача, имя и телефон, направления на полосе, номер заявки после полного телефона
  pusto:      { blank: 'all', rows: [['Кто и когда нужен', ''], ['Заказчик', '']], no: '', band: '' }
};
// выбор в форме заявки подписывает полосу пустого пропуска
export function setRequest({ need = [], task = '', name = '', phone = '', phoneOk = false }) {
  const f = FACES.pusto;
  f.band = need.length === 4 ? ['Все направления'] : need;
  f.rows[0][1] = task.replace(/\s+/g, ' ').trim();
  f.rows[1][1] = [name.trim(), phoneOk ? phone : ''].filter(Boolean).join(', ');
  f.no = phoneOk ? '0419' : ''; // номер появляется, когда заявку уже можно отправить
}

// Размеры в пикселях экрана (1 единица сцены = 1 CSS px на плоскости z = 0)
const CARD_H = 300, CARD_W = 212, CARD_T = 3, BEVEL = 1.2, CARD_R = 14;
const SLOT_W = 54, SLOT_H = 11, SLOT_FROM_TOP = 22;
const CLIP_LEN = 84; // от прорези до верхнего кольца
const EYE_Y = CLIP_LEN - EYE_H / 2; // верхняя перекладина ушка ровно в точке крепления ленты
const TEX_W = 1024, TEX_H = Math.round(1024 * CARD_H / CARD_W);
const K = TEX_W / CARD_W; // рисуем в пикселях экрана, текстура в K раз плотнее

let GRAIN = null;
function grain(ctx, W, H) {
  // лёгкая фактура пластика, чтобы лицо не выглядело плоской заливкой
  if (!GRAIN) {
    GRAIN = document.createElement('canvas'); GRAIN.width = 256; GRAIN.height = 256;
    const g = GRAIN.getContext('2d'); const d = g.createImageData(256, 256);
    for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (Math.random() - 0.5) * 60; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 10; }
    g.putImageData(d, 0, 0);
  }
  ctx.fillStyle = ctx.createPattern(GRAIN, 'repeat'); ctx.fillRect(0, 0, W, H);
}
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

function drawLogo(ctx, x, y, w) {
  // логотип одним цветом, как у клиента
  const s = w / 527; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = GREEN; LOGO.forEach(d => ctx.fill(new Path2D(d)));
  ctx.restore();
}

// печать пропуска
const INK = '#05140F', MUTE = '#4A5450', LINE = 'rgba(5,20,15,0.26)', BAND = '#4FBB44', PAPER = '#F4F5F4';
const M = 16, CW = CARD_W - 2 * M; // поля 16 px
// короткие слова не остаются в конце строки
const glue = (s) => { const re = /(^| )(в|во|и|к|с|со|у|о|по|на|за|из|до|от|не) /gi; // дважды: «и не», «на в»
  return s.replace(re, '$1$2\u00A0').replace(re, '$1$2\u00A0').replace(/SPS Group/g, 'SPS\u00A0Group'); };
function wrap(ctx, text, maxW) {
  const words = glue(text).split(' '); const lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}
function fit(ctx, s, w) { if (ctx.measureText(s).width <= w) return s; while (s.length > 1 && ctx.measureText(s + '…').width > w) s = s.slice(0, -1); return s.trimEnd() + '…'; }
function label(ctx, s, x, y) { ctx.font = '600 9px Onest'; ctx.letterSpacing = '0.6px'; ctx.fillStyle = MUTE; ctx.fillText(s.toUpperCase(), x, y); ctx.letterSpacing = '0px'; }
function rule(ctx, x, y, w) { ctx.fillStyle = LINE; ctx.fillRect(x, y, w, 1); }
function barcode(ctx, x, y, w, h, seed) {
  // штрихкод номера пропуска: ширины полос из номера, всегда одинаковые для одного номера
  let s = 0; for (const c of seed) s = (s * 31 + c.charCodeAt(0)) >>> 0; s = s || 7;
  const rnd = () => (s = (s * 1103515245 + 12345) >>> 0) / 4294967296;
  ctx.fillStyle = INK; let cx = x; const u = 0.75;
  ctx.fillRect(cx, y, u * 2, h); cx += u * 3; ctx.fillRect(cx, y, u, h); cx += u * 2; // старт
  while (cx < x + w - u * 6) { const bw = (1 + Math.floor(rnd() * 3)) * u; ctx.fillRect(cx, y, bw, h); cx += bw + (1 + Math.floor(rnd() * 3)) * u; }
  ctx.fillRect(x + w - u * 3, y, u * 2, h); // стоп
}
// силуэт одним целым: голова, шея и плечи из одного контура, без зазора (Владимир 16:37: «голова как будто оторвана»)
// рамка bw × bh с пропорциями окна фото (62 × 82), низ плеч уходит за край и обрезается окном
function bust(ctx, bx, by, bw, bh) {
  const X = u => bx + bw * u, Y = v => by + bh * v;
  ctx.beginPath();
  ctx.arc(X(0.5), Y(0.36), bw * 0.2, 0, Math.PI * 2);
  ctx.moveTo(X(0.03), Y(1.06)); ctx.lineTo(X(0.03), Y(0.9));
  ctx.bezierCurveTo(X(0.03), Y(0.68), X(0.2), Y(0.6), X(0.33), Y(0.585));
  ctx.quadraticCurveTo(X(0.42), Y(0.575), X(0.42), Y(0.5));   // короткая шея с плавным переходом в плечи
  ctx.lineTo(X(0.58), Y(0.5));
  ctx.quadraticCurveTo(X(0.58), Y(0.575), X(0.67), Y(0.585));
  ctx.bezierCurveTo(X(0.8), Y(0.6), X(0.97), Y(0.68), X(0.97), Y(0.9));
  ctx.lineTo(X(0.97), Y(1.06)); ctx.closePath();
  ctx.fill('nonzero');
}

function photo(ctx, x, y, w, h, empty, crowd = 0, count = 0) {
  if (count) { // пропуск на бригаду: в окне фото число людей, одной цифрой читается с экрана
    ctx.save(); rr(ctx, x, y, w, h, 3); ctx.clip();
    ctx.fillStyle = '#E2E6E4'; ctx.fillRect(x, y, w, h); ctx.restore();
    ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.font = '600 40px Onest'; ctx.letterSpacing = '-1.2px';
    ctx.fillText(String(count), x + w / 2, y + h * 0.56); ctx.letterSpacing = '0px';
    ctx.fillStyle = MUTE; ctx.font = '500 11px Onest'; ctx.fillText('человек', x + w / 2, y + h * 0.56 + 18);
    ctx.textAlign = 'left'; return;
  }
  if (crowd) { // групповой пропуск: вместо одного лица вся бригада, 3 в ряд, тот же силуэт
    ctx.save(); rr(ctx, x, y, w, h, 3); ctx.clip();
    ctx.fillStyle = '#E2E6E4'; ctx.fillRect(x, y, w, h);
    const C = 3, Rr = Math.ceil(crowd / C), cw = w / C, ch = h / Rr;
    ctx.fillStyle = '#AEB7B3';
    for (let i = 0; i < crowd; i++) {
      const cx = x + cw * (i % C), cy = y + ch * Math.floor(i / C);
      const bh = ch * 0.92, bw = bh * 62 / 82;
      ctx.save(); ctx.beginPath(); ctx.rect(cx, cy, cw, ch); ctx.clip();
      bust(ctx, cx + (cw - bw) / 2, cy + ch - bh, bw, bh);
      ctx.restore();
    }
    ctx.restore(); return;
  }
  if (empty) {
    ctx.strokeStyle = 'rgba(5,20,15,0.42)'; ctx.lineWidth = 1; ctx.setLineDash([3, 2.4]);
    rr(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 3); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = MUTE; ctx.font = '500 10px Onest'; ctx.textAlign = 'center'; ctx.fillText('Фото', x + w / 2, y + h / 2 + 3.5); ctx.textAlign = 'left';
    return;
  }
  ctx.save(); rr(ctx, x, y, w, h, 3); ctx.clip();
  ctx.fillStyle = '#E2E6E4'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#AEB7B3';
  bust(ctx, x, y + h * 0.04, w, h);
  ctx.restore();
}

function drawFace(canvas, key) {
  const f = FACES[key]; const ctx = canvas.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, TEX_W, TEX_H);
  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, TEX_W, TEX_H); grain(ctx, TEX_W, TEX_H);
  ctx.setTransform(K, 0, 0, K, 0, 0); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';

  // шапка пропуска: логотип выдавшей компании (верх 0–36 занят прорезью и кольцом)
  drawLogo(ctx, M, 42, 76);

  // фото и имя
  const PX = M, PY = 76, PW = 62, PH = 82, TX = PX + PW + 12, TW = CARD_W - M - TX;
  photo(ctx, PX, PY, PW, PH, !!f.blank, f.crowd || 0, f.count || 0);
  let ry;
  if (f.blank) {
    label(ctx, 'Фамилия, имя', TX, PY + 8); rule(ctx, TX, PY + 30, TW); rule(ctx, TX, PY + 50, TW);
    ry = PY + 66;
  } else {
    ctx.fillStyle = INK; ctx.font = '600 19px Onest'; ctx.letterSpacing = '-0.3px';
    f.name.forEach((t, i) => ctx.fillText(t, TX, PY + 15 + i * 21)); ctx.letterSpacing = '0px';
    ry = PY + 15 + f.name.length * 21 + 4;
  }
  if (f.role) {
    ctx.fillStyle = MUTE; ctx.font = '400 13px Onest';
    if (f.blank) { label(ctx, 'Должность', TX, ry); ry += 16; ctx.fillStyle = INK; ctx.font = '500 13px Onest'; }
    (Array.isArray(f.role) ? f.role : wrap(ctx, f.role, TW)).slice(0, 2).forEach((t, i) => ctx.fillText(t, TX, ry + i * 16)); // массив = свои переносы
  } else { label(ctx, 'Должность', TX, ry); rule(ctx, TX, ry + 16, TW); }

  // поля пропуска
  let y = PY + PH + 18; rule(ctx, M, y - 8, CW);
  f.rows.forEach(([l, v]) => {
    label(ctx, l, M, y + 4);
    if (v) { ctx.fillStyle = INK; ctx.font = '500 13px Onest'; ctx.fillText(fit(ctx, glue(v), CW), M, y + 20); }
    else rule(ctx, M, y + 21, CW);
    y += 31;
  });

  // полоса направления и номер пропуска
  const BY = CARD_H - 34;
  if (f.no) barcode(ctx, M, BY - 20, 96, 11, f.no);
  if (f.band && f.band.length) { ctx.fillStyle = BAND; ctx.fillRect(0, BY, CARD_W, CARD_H - BY); }
  else { ctx.fillStyle = 'rgba(5,20,15,0.06)'; ctx.fillRect(0, BY, CARD_W, CARD_H - BY); }
  ctx.textBaseline = 'middle';
  const words = Array.isArray(f.band) ? f.band.map(w => w.toUpperCase()) : f.band ? [f.band.toUpperCase()] : [];
  const room = CW - (f.no ? 52 : 0); // место до номера
  if (words.length) {
    ctx.fillStyle = INK; ctx.letterSpacing = '1px'; ctx.font = '600 12px Onest';
    const one = words.join(', ');
    if (ctx.measureText(one).width <= room) ctx.fillText(one, M, BY + 17);
    else { // не влезает в строку: переносим по словам, вторая строка ниже
      ctx.font = '600 10px Onest'; ctx.letterSpacing = '0.8px'; const lines = ['']; 
      words.forEach(w => { const t = lines[lines.length - 1] ? lines[lines.length - 1] + ', ' + w : w; if (ctx.measureText(t).width > room && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = t; });
      const L = lines.slice(0, 2); L.forEach((t, i) => ctx.fillText(t, M, L.length === 1 ? BY + 17 : BY + 11 + i * 13)); // одна строка стоит по центру полосы
    }
    ctx.letterSpacing = '0px';
  } else { label(ctx, 'Направление', M, BY + 17); }
  if (f.no) { ctx.textAlign = 'right'; ctx.font = '500 10px Onest'; ctx.fillStyle = words.length ? INK : MUTE; ctx.fillText('№ ' + f.no, CARD_W - M, BY + 17); }
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  const sp = f.stamp ? 1 : (key === 'smena' ? stampP : 0); // в кейсе штамп ложится на пропуск бригадира, когда на экране результат
  if (sp > 0) stamp(ctx, f.stamp || FACES.itog.stamp, STAMP_X, STAMP_Y, sp);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

// штамп поверх пропуска: двойная рамка и слова тёмной краской, чуть повёрнут, как ставят от руки
const STAMP_X = 122, STAMP_Y = 214; // штамп ложится на строки объекта и смены: имя и должность бригадира остаются открытыми
let stampP = 0; // 0: штампа нет, 1: лёг. Между ними штамп опускается на карточку: был крупнее и прозрачнее
function stamp(ctx, lines, cx, cy, p = 1) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.18); ctx.scale(1.4 - 0.4 * p, 1.4 - 0.4 * p); ctx.globalAlpha = 0.88 * Math.min(1, p * 1.6);
  ctx.font = '700 24px Onest'; ctx.letterSpacing = '2px'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = Math.max(...lines.map(t => ctx.measureText(t).width)) + 30, h = lines.length * 28 + 20;
  ctx.fillStyle = 'rgba(242,242,242,0.72)'; rr(ctx, -w / 2, -h / 2, w, h, 6); ctx.fill(); // краска ложится поверх печати пропуска, под ней текст приглушён
  ctx.strokeStyle = INK; ctx.lineWidth = 3; rr(ctx, -w / 2, -h / 2, w, h, 6); ctx.stroke();
  ctx.lineWidth = 1.2; rr(ctx, -w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 3); ctx.stroke();
  ctx.fillStyle = INK; lines.forEach((t, i) => ctx.fillText(t, 0, (i - (lines.length - 1) / 2) * 28 + 1));
  ctx.restore(); ctx.letterSpacing = '0px';
}

function drawBack(canvas) {
  // оборот: чей пропуск, как носить, куда вернуть
  const ctx = canvas.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#EDEFEE'; ctx.fillRect(0, 0, TEX_W, TEX_H); grain(ctx, TEX_W, TEX_H);
  ctx.setTransform(K, 0, 0, K, 0, 0); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  drawLogo(ctx, M, 42, 76);
  ctx.fillStyle = INK; ctx.font = '400 12px Onest';
  wrap(ctx, 'Пропуск принадлежит SPS Group. Носите его на виду и не передавайте другим.', CW).forEach((t, i) => ctx.fillText(t, M, 98 + i * 16));
  rule(ctx, M, 160, CW);
  label(ctx, 'Нашли пропуск? Позвоните', M, 180);
  ctx.fillStyle = INK; ctx.font = '600 16px Onest'; ctx.fillText('+7 (473) 240-48-49', M, 200);
  ctx.fillStyle = MUTE; ctx.font = '400 12px Onest'; ctx.fillText('gc-sps.ru', M, 220);
  ctx.fillStyle = BAND; ctx.fillRect(0, CARD_H - 34, CARD_W, 34);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

function drawBand(canvas) {
  const ctx = canvas.getContext('2d'); const W = canvas.width, H = canvas.height;
  ctx.fillStyle = GREEN; ctx.fillRect(0, 0, W, H);
  // фактура тканой ленты
  for (let y = 0; y < H; y += 3) { ctx.fillStyle = `rgba(0,0,0,${0.035 + 0.03 * ((y / 3) % 2)})`; ctx.fillRect(0, y, W, 1); }
  ctx.fillStyle = 'rgba(0,0,0,0.10)'; ctx.fillRect(0, 0, 3, H); ctx.fillRect(W - 3, 0, 3, H);
  // печать вдоль ленты
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.font = '600 24px Onest'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('SPS GROUP', 0, 2);
  ctx.restore();
}

function cardShape() {
  const w = CARD_W, h = CARD_H, r = CARD_R, x = -w / 2, y = -h / 2;
  const s = new Shape();
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const sy = h / 2 - SLOT_FROM_TOP, sw = SLOT_W, sh = SLOT_H, sr = sh / 2;
  const hole = new Path();
  hole.moveTo(-sw / 2 + sr, sy - sh / 2); hole.lineTo(sw / 2 - sr, sy - sh / 2);
  hole.absarc(sw / 2 - sr, sy, sr, -Math.PI / 2, Math.PI / 2, false);
  hole.lineTo(-sw / 2 + sr, sy + sh / 2);
  hole.absarc(-sw / 2 + sr, sy, sr, Math.PI / 2, Math.PI * 1.5, false);
  s.holes.push(hole);
  return s;
}

function printGeometry(shape) {
  const g = new ShapeGeometry(shape, 16);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + CARD_W / 2) / CARD_W, (p.getY(i) + CARD_H / 2) / CARD_H);
  return g;
}

const S = () => window.__s || 1; // масштаб страницы: окно / кадр Figma
export async function createPass(opts) {
  const { canvas, capture = false, onFirstFrame } = opts;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hiDpi = (devicePixelRatio || 1) >= 2;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: !(capture && hiDpi), powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = NeutralToneMapping; renderer.toneMappingExposure = 0.95;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = VSMShadowMap;
  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.9;
  const camera = new PerspectiveCamera(20, 1, 100, 8000);

  const key = new DirectionalLight(0xffffff, 1.5);
  // карта тени 1024 на квадрат 1040 вокруг пропуска (свет идёт за пропуском): та же плотность, что 2048 на всё окно, а размытие считается на четверти точек
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -520; key.shadow.camera.right = 520; key.shadow.camera.top = 520; key.shadow.camera.bottom = -520;
  key.shadow.camera.near = 10; key.shadow.camera.far = 4000; key.shadow.radius = capture ? 10 : 18; key.shadow.blurSamples = capture ? 12 : 20; key.shadow.bias = -0.0006;
  scene.add(key, key.target);

  const wall = new Mesh(new PlaneGeometry(1, 1), new ShadowMaterial({ opacity: 0.10 }));
  // стена только ловит тень: рисуется первой и не пишет глубину, иначе пропуск, качнувшись назад, срезается ею по низу
  wall.position.z = -36; wall.receiveShadow = true; wall.renderOrder = -1; wall.material.depthWrite = false; scene.add(wall);

  // Текстуры
  await Promise.all(['700', '600', '500', '400', '300'].map(w => document.fonts.load(`${w} 40px Onest`, 'ПРОПУСК Пропуск SPS 0123 №')));
  const faceCanvas = document.createElement('canvas'); faceCanvas.width = TEX_W; faceCanvas.height = TEX_H;
  const backCanvas = document.createElement('canvas'); backCanvas.width = TEX_W; backCanvas.height = TEX_H;
  const bandCanvas = document.createElement('canvas'); bandCanvas.width = 64; bandCanvas.height = 512;
  let faceKey = opts.face || 'novyj';
  drawFace(faceCanvas, faceKey); drawBack(backCanvas); drawBand(bandCanvas);
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const mk = (c) => { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = maxAniso; return t; };
  const faceTex = mk(faceCanvas), backTex = mk(backCanvas), bandTex = mk(bandCanvas);
  bandTex.wrapT = RepeatWrapping;

  // Пропуск
  const shape = cardShape();
  const card = new Group();
  const bodyGeo = new ExtrudeGeometry(shape, { depth: CARD_T, bevelEnabled: true, bevelThickness: BEVEL, bevelSize: BEVEL, bevelSegments: 3, curveSegments: 16 });
  bodyGeo.translate(0, 0, -CARD_T / 2);
  const bodyMat = new MeshPhysicalMaterial({ color: 0xEDEDED, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.2 });
  const body = new Mesh(bodyGeo, bodyMat); body.castShadow = true;
  const printMat = (map) => new MeshPhysicalMaterial({ map, roughness: 0.5, clearcoat: 1, clearcoatRoughness: 0.07, polygonOffset: true, polygonOffsetFactor: -2 });
  const pg = printGeometry(shape);
  const front = new Mesh(pg, printMat(faceTex)); front.position.z = CARD_T / 2 + BEVEL + 0.05;
  const back = new Mesh(pg, printMat(backTex)); back.rotation.y = Math.PI; back.position.z = -(CARD_T / 2 + BEVEL + 0.05);
  card.add(body, front, back);
  scene.add(card);

  // Карабин
  const metal = new MeshStandardMaterial({ color: 0xDADADA, metalness: 1, roughness: 0.2 });
  const clip = new Group();
  // Цепочка снизу вверх (ось Y карабина идёт от прорези пропуска к ленте):
  // кольцо продето через прорезь и обнимает верхнюю полоску пропуска, карабин держит кольцо
  // нижней перекладиной, сверху вертлюг и ушко, через которое продета лента.
  const RING_R = 15, RING_T = 1.8, RING_Y = 3.2 + RING_R; // нижняя часть кольца лежит в прорези у её верхнего края
  const TURN = 0.7; // кольцо и карабин развёрнуты друг к другу, чтобы спереди было видно, что одно продето в другое
  const ringGeo = new TorusGeometry(RING_R, RING_T, 14, 72); ringGeo.rotateY(TURN - Math.PI / 2);
  const ring = new Mesh(ringGeo, metal); ring.position.y = RING_Y;
  const CL_R = 2.2, CL_BOT = RING_Y + RING_R - RING_T - CL_R; // нижняя перекладина карабина внутри кольца, кольцо висит на ней
  const v = (x, y) => new Vector3(x, y, 0);
  const bodyPts = [v(0, 65.5), v(-4.5, 63), v(-8, 56), v(-9.5, 47), v(-9.2, 39), v(-7, 33.2), v(-3.4, 30.1), v(0, 29.6), v(3.4, 30.1), v(7, 33.2), v(9.2, 39), v(9.4, 44)]
    .map(p => { p.y = CL_BOT + (p.y - 29.6) * (65.5 - CL_BOT) / (65.5 - 29.6); return p; });
  const claspGeo = new TubeGeometry(new CatmullRomCurve3(bodyPts, false, 'centripetal'), 72, CL_R, 12, false); claspGeo.rotateY(TURN);
  const claspBody = new Mesh(claspGeo, metal);
  const gatePts = [v(9.4, 44), v(7.4, 55), v(4, 61.6), v(0.6, 65)].map(p => { p.y = CL_BOT + (p.y - 29.6) * (65.5 - CL_BOT) / (65.5 - 29.6); return p; });
  const gateGeo = new TubeGeometry(new CatmullRomCurve3(gatePts, false, 'centripetal'), 24, 1.4, 10, false); gateGeo.rotateY(TURN);
  const gate = new Mesh(gateGeo, metal);
  // вертлюг: бочонок крутится вместе с пропуском, ушко с лентой остаётся лицом к зрителю
  const barrel = new Mesh(new CylinderGeometry(3.2, 3.2, 8, 18), metal); barrel.position.y = (65 + EYE_Y - EYE_H / 2 + 1) / 2;
  [ring, claspBody, gate, barrel].forEach(m => { m.castShadow = true; clip.add(m); });
  scene.add(clip);
  const eyePts = [];
  {
    const w = EYE_W / 2, h = EYE_H / 2, r = 4, n = 6;
    const corners = [[w - r, h - r, 0], [-w + r, h - r, 0.5], [-w + r, -h + r, 1], [w - r, -h + r, 1.5]];
    for (const [cx, cy, a0] of corners) for (let i = 0; i <= n; i++) {
      const a = (a0 + 0.5 * i / n) * Math.PI; eyePts.push(new Vector3(cx + r * Math.cos(a), cy + r * Math.sin(a), 0));
    }
  }
  const eye = new Mesh(new TubeGeometry(new CatmullRomCurve3(eyePts, true, 'centripetal'), 64, EYE_R, 10, true), metal);
  eye.geometry.translate(0, EYE_Y, 0); eye.castShadow = true; scene.add(eye);

  // Шнурок: две ленты одной петли
  // Шнурок: одна петля. Две полосы сходятся в одну, сшиты и продеты в ушко карабина.
  const SEG = 64, WRAP = 10, STRANDS = 2, ROW = SEG + 1 + WRAP;
  const bandGeo = new BufferGeometry();
  const bandPos = new Float32Array(STRANDS * ROW * 2 * 3), bandUv = new Float32Array(STRANDS * ROW * 2 * 2);
  const idx = [];
  for (let s = 0; s < STRANDS; s++) for (let i = 0; i < ROW - 1; i++) {
    const a = (s * ROW + i) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  bandGeo.setIndex(idx);
  bandGeo.setAttribute('position', new BufferAttribute(bandPos, 3));
  bandGeo.setAttribute('uv', new BufferAttribute(bandUv, 2));
  const band = new Mesh(bandGeo, new MeshStandardMaterial({ map: bandTex, roughness: 0.92, side: DoubleSide }));
  band.castShadow = true; band.frustumCulled = false; scene.add(band);

  // ---------- Физика ----------
  let vw = 1, vh = 1, topPx = 0;
  const scis = { x0: 0, y0: 0, x1: 0, y1: 0, on: false }; // прямоугольник прошлого кадра
  const N = 7; // A, P1, P2, P3, P4, S (прорезь), K (центр пропуска)
  const pos = Array.from({ length: N }, () => new Vector3());
  const prev = Array.from({ length: N }, () => new Vector3());
  const invM = [0, 1, 1, 1, 1, 0.6, 0.22];
  const links = []; // [i, j, len]
  let anchorY = 0, anchorV = 0, anchorTarget = 0, anchorDown = 0, anchorUp = 0, colX = 0;
  let theta = -0.22, thetaV = 0, thetaTarget = 0, flipDir = 1, pendingFace = null;
  let backSide = false, turnT = 0; // показан оборот; сколько ещё секунд идёт поворот
  let dragging = false; const dragTarget = new Vector3(); const dragOffset = new Vector3();
  const G = 2600, SUB = 1 / 120, REST_YAW = -0.22, REST_TILT = 0.07;
  let acc = 0;
  // покачивание: лёгкий «ветер» из двух медленных синусов, пропуск никогда не висит мёртво
  let swayT = 0;
  const still = new URLSearchParams(location.search).has('still'); // кадры для картинок: пропуск в покое
  const swayOn = () => !still && !dragging && !reduce && anchorTarget !== anchorUp;

  function toWorld(px, py) { return new Vector3(px - vw / 2, vh / 2 - py, 0); }

  function layout(cx) {
    vw = innerWidth / S(); vh = innerHeight / S();
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2) * S());
    renderer.setSize(vw, vh, false); scis.on = false; // размер сменился: следующий кадр рисуем целиком
    camera.aspect = vw / vh;
    const D = (vh / 2) / Math.tan((camera.fov / 2) * Math.PI / 180);
    camera.position.set(0, 0, D); camera.near = D * 0.2; camera.far = D * 3; camera.updateProjectionMatrix();
    wall.scale.set(vw * 1.4, vh * 1.4, 1);
    colX = cx;
    const cardCenterPy = Math.max(vh * 0.54, 486); // как в кадре Figma 1440 × 900
    anchorDown = vh / 2 + 40; // точка подвеса за верхним краем окна
    anchorUp = vh / 2 + CARD_H + cardCenterPy + 200;
    return cardCenterPy;
  }

  function resetChain(cardCenterPy, up = false) {
    const A = toWorld(colX, 0); A.y = up ? anchorUp : anchorDown;
    anchorY = A.y; anchorV = 0; anchorTarget = A.y;
    const K = toWorld(colX, cardCenterPy); if (up) K.y += anchorUp - anchorDown;
    const dK = CARD_H / 2 - SLOT_FROM_TOP;
    const rope = Math.max(60, (A.y - K.y) - dK - CLIP_LEN);
    const l = rope / 4;
    links.length = 0;
    for (let i = 0; i < 4; i++) links.push([i, i + 1, l]);
    links.push([4, 5, CLIP_LEN], [5, 6, dK]);
    let y = A.y;
    const ys = [0, l, l, l, l, CLIP_LEN, dK];
    for (let i = 0; i < N; i++) { y -= ys[i]; pos[i].set(colX - vw / 2, y, 0); prev[i].copy(pos[i]); }
    pos[0].y = A.y; prev[0].y = A.y;
  }

  function substep(h) {
    // якорь: пружина без перелёта
    const w = 7;
    anchorV += (w * w * (anchorTarget - anchorY) - 2 * w * anchorV) * h; anchorY += anchorV * h;
    pos[0].set(colX - vw / 2, anchorY, 0); prev[0].copy(pos[0]);
    const damp = Math.exp(-1.6 * h);
    for (let i = 1; i < N; i++) {
      if (i === 6 && dragging) continue;
      const p = pos[i], q = prev[i];
      let vx = (p.x - q.x) * damp, vy = (p.y - q.y) * damp, vz = (p.z - q.z) * damp;
      const m = Math.hypot(vx, vy, vz); if (m > 45) { vx *= 45 / m; vy *= 45 / m; vz *= 45 / m; }
      q.copy(p);
      p.x += vx; p.y += vy - G * h * h; p.z += vz - p.z * 0.02;
    }
    if (swayOn()) {
      swayT += h;
      const a = 60 * Math.sin(swayT * 0.83) + 32 * Math.sin(swayT * 1.71 + 1.3);
      pos[6].x += a * h * h; pos[5].x += a * 0.5 * h * h;
      pos[6].z += 22 * Math.sin(swayT * 0.61 + 0.4) * h * h;
      thetaV += 0.7 * Math.sin(swayT * 0.7 + 2.0) * h;
    }
    if (dragging) {
      const K = pos[6]; prev[6].copy(K);
      K.lerp(dragTarget, 0.35);
    }
    for (let it = 0; it < 14; it++) for (const [i, j, len] of links) {
      const a = pos[i], b = pos[j];
      const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z; const d = Math.hypot(dx, dy, dz) || 1e-6;
      const wi = (i === 6 && dragging) ? 0 : invM[i], wj = (j === 6 && dragging) ? 0 : invM[j];
      const ws = wi + wj; if (!ws) continue;
      const diff = (d - len) / d / ws;
      a.x += dx * diff * wi; a.y += dy * diff * wi; a.z += dz * diff * wi;
      b.x -= dx * diff * wj; b.y -= dy * diff * wj; b.z -= dz * diff * wj;
    }
    // вращение пропуска вокруг своей вертикали: раскачка от бокового движения, возврат лицом к зрителю
    const vRelX = ((pos[6].x - prev[6].x) - (pos[5].x - prev[5].x)) / h;
    const firm = pendingFace || turnT > 0; if (turnT > 0) turnT -= h;
    const k = firm ? 34 : 26, c = firm ? 7.5 : 3.2;
    thetaV += (-k * (theta - thetaTarget - REST_YAW) - c * thetaV + vRelX * 0.014) * h;
    theta += thetaV * h;
    if (!firm && Math.abs(theta - thetaTarget - REST_YAW) > Math.PI) thetaTarget += 2 * Math.PI * Math.round((theta - thetaTarget - REST_YAW) / (2 * Math.PI));
  }

  const up = new Vector3(), fwd = new Vector3(), right = new Vector3(), zAxis = new Vector3(0, 0, 1);
  const m4 = new Matrix4(), qYaw = new Quaternion(), tmp = new Vector3();
  const qTilt = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), REST_TILT);
  const cardNormal = new Vector3();
  const eyeU = new Vector3(), eyeF = new Vector3(), eyeR = new Vector3(), slotOff = new Vector3();

  function pose() {
    const S = pos[5], K = pos[6], P4 = pos[4];
    up.subVectors(S, K).normalize();
    fwd.copy(zAxis).addScaledVector(up, -zAxis.dot(up)).normalize();
    right.crossVectors(up, fwd).normalize();
    m4.makeBasis(right, up, fwd);
    card.quaternion.setFromRotationMatrix(m4);
    qYaw.setFromAxisAngle(up, theta); card.quaternion.premultiply(qYaw);
    card.quaternion.multiply(qTilt);
    // пропуск висит на кольце: наклон и поворот идут вокруг прорези, а не центра, чтобы прорезь оставалась на кольце
    card.position.copy(S).sub(slotOff.set(0, CARD_H / 2 - SLOT_FROM_TOP, 0).applyQuaternion(card.quaternion));
    cardNormal.set(0, 0, 1).applyQuaternion(card.quaternion);
    // смена лица, когда пропуск повернулся к зрителю спиной
    if (pendingFace && cardNormal.z < -0.2) { faceKey = pendingFace; drawFace(faceCanvas, faceKey); faceTex.needsUpdate = true; pendingFace = null; }
    // карабин: от прорези вверх к кольцу шнурка, кольцо поперёк пропуска
    const upC = tmp.subVectors(P4, S).normalize();
    const f2 = new Vector3().copy(cardNormal).addScaledVector(upC, -cardNormal.dot(upC)).normalize();
    const r2 = new Vector3().crossVectors(upC, f2).normalize();
    m4.makeBasis(r2, upC.clone(), f2); clip.quaternion.setFromRotationMatrix(m4); clip.position.copy(S);
    // ушко: та же ось, но лицом к зрителю, как и лента
    eyeU.copy(upC); eyeF.copy(zAxis).addScaledVector(eyeU, -zAxis.dot(eyeU)).normalize(); eyeR.crossVectors(eyeU, eyeF).normalize();
    m4.makeBasis(eyeR, eyeU, eyeF); eye.quaternion.setFromRotationMatrix(m4); eye.position.copy(S);
    updateBand();
  }

  const curvePts = [new Vector3(), new Vector3(), new Vector3(), new Vector3(), new Vector3()];
  const curve = new CatmullRomCurve3(curvePts, false, 'centripetal');
  const cp = new Vector3(), ct = new Vector3(), side = new Vector3(), lp = new Vector3(), lastP = new Vector3(), bar = new Vector3();
  const HALF = 11, SPREAD = 36, MERGE = 30, STRAIGHT = 26, WRAP_R = EYE_R + 1.1;
  const smooth = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  // лента всегда лежит плоско к зрителю: поворот пропуска забирает вертлюг, поэтому перекрута нет
  function updateBand() {
    for (let i = 0; i < 5; i++) curvePts[i].copy(pos[i]);
    curvePts[0].y += 40;
    const L = curve.getLength();
    bar.copy(pos[5]).addScaledVector(eyeU, EYE_Y + EYE_H / 2); // верхняя перекладина ушка
    for (let s = 0; s < STRANDS; s++) {
      const sign = s === 0 ? -1 : 1; // 0: задняя полоса слева, 1: передняя справа
      let vAcc = 0;
      for (let i = 0; i <= SEG; i++) {
        const t = i / SEG; const d = (1 - t) * L; // d: расстояние до ушка вдоль ленты
        curve.getPointAt(t, cp); curve.getTangentAt(t, ct);
        side.crossVectors(ct, zAxis).normalize();
        // у ушка лента идёт прямо вдоль оси карабина
        const w = smooth(1 - d / STRAIGHT);
        if (w > 0) {
          lp.copy(bar).addScaledVector(eyeU, d);
          cp.lerp(lp, w);
          side.lerp(tmp.copy(eyeR).negate(), w).normalize();
        }
        // ниже точки сшивки полосы лежат друг на друге, выше расходятся ровной буквой V к шее
        const u = Math.max(0, (d - MERGE) / (L - MERGE));
        const ox = SPREAD * (Math.sqrt(u * u + 0.0025) - 0.05) / (Math.sqrt(1.0025) - 0.05);
        const zf = 0.7 + (WRAP_R - 0.7) * smooth(1 - d / 28);
        cp.addScaledVector(side, -sign * ox).addScaledVector(eyeF, sign * zf * (1 - smooth(u * 8)) + sign * 0.7 * smooth(u * 8));
        if (i > 0) vAcc += cp.distanceTo(lastP); lastP.copy(cp);
        writeVert(s, i, cp, side, vAcc);
      }
      // загиб вокруг перекладины: передняя полоса уходит под неё и назад, задняя кончается там же
      for (let j = 1; j <= WRAP; j++) {
        const phi = (j / WRAP) * Math.PI;
        if (s === 1) {
          cp.copy(bar).addScaledVector(eyeF, WRAP_R * Math.cos(phi)).addScaledVector(eyeU, -WRAP_R * Math.sin(phi));
          vAcc += cp.distanceTo(lastP); lastP.copy(cp);
        }
        writeVert(s, SEG + j, lastP, side, vAcc);
      }
    }
    bandGeo.attributes.position.needsUpdate = true; bandGeo.attributes.uv.needsUpdate = true;
    bandGeo.computeVertexNormals(); bandGeo.computeBoundingSphere();
  }
  function writeVert(s, i, c, sd, vAcc) {
    const a = (s * ROW + i) * 2;
    bandPos[a * 3] = c.x - sd.x * HALF; bandPos[a * 3 + 1] = c.y - sd.y * HALF; bandPos[a * 3 + 2] = c.z - sd.z * HALF;
    bandPos[a * 3 + 3] = c.x + sd.x * HALF; bandPos[a * 3 + 4] = c.y + sd.y * HALF; bandPos[a * 3 + 5] = c.z + sd.z * HALF;
    const v = vAcc / 176;
    bandUv[a * 2] = 0; bandUv[a * 2 + 1] = v; bandUv[a * 2 + 2] = 1; bandUv[a * 2 + 3] = v;
  }

  function energy() {
    let e = 0; for (let i = 1; i < N; i++) e += pos[i].distanceToSquared(prev[i]);
    return e + thetaV * thetaV + Math.abs(anchorTarget - anchorY) + anchorV * anchorV * 1e-3;
  }

  // ---------- Цикл ----------
  let running = false, last = 0, quiet = 0, firstDone = false;
  // рисуем не всё окно, а прямоугольник вокруг пропуска и шнурка: тень стены и сглаживание считаются только на нём
  function render() {
    const cx = card.position.x, cy = card.position.y;
    key.target.position.set(cx, cy + 180, 0); key.position.set(cx - 350, cy + 780, 1500);
    let x0 = cx - 200, x1 = cx + 200, y0 = cy - 220, y1 = cy + 220;
    for (let i = 0; i < N; i++) { x0 = Math.min(x0, pos[i].x - 40); x1 = Math.max(x1, pos[i].x + 40); y0 = Math.min(y0, pos[i].y - 40); y1 = Math.max(y1, pos[i].y + 40); }
    // в точках окна, начало снизу слева; захватываем и место прошлого кадра, чтобы оно очистилось
    const r = { x0: Math.max(0, Math.floor(x0 + vw / 2)), x1: Math.min(vw, Math.ceil(x1 + vw / 2)), y0: Math.max(0, Math.floor(y0 + vh / 2)), y1: Math.min(vh, Math.ceil(y1 + vh / 2)) };
    const u = scis.on ? { x0: Math.min(r.x0, scis.x0), x1: Math.max(r.x1, scis.x1), y0: Math.min(r.y0, scis.y0), y1: Math.max(r.y1, scis.y1) } : { x0: 0, x1: vw, y0: 0, y1: vh };
    renderer.setScissorTest(true); renderer.setScissor(u.x0, u.y0, Math.max(1, u.x1 - u.x0), Math.max(1, u.y1 - u.y0));
    Object.assign(scis, r, { on: true });
    renderer.render(scene, camera);
    if (!firstDone) { firstDone = true; onFirstFrame && onFirstFrame(); }
  }
  function advance(dt) {
    acc += Math.min(dt, 1 / 20);
    while (acc >= SUB) { substep(SUB); acc -= SUB; }
    pose();
  }
  function frame(now) {
    const dt = (now - last) / 1000; last = now;
    advance(dt); render();
    bump(now);
    if (!dragging && !pendingFace && !swayOn() && energy() < 0.002) quiet++; else quiet = 0;
    if (quiet > 40) { running = false; return; }
    requestAnimationFrame(frame);
  }
  function wake() { quiet = 0; if (capture || running) return; running = true; last = performance.now(); requestAnimationFrame(frame); }

  // ---------- Указатель ----------
  const ray = new Raycaster(), ndc = new Vector2(), dragPlane = new Plane(new Vector3(0, 0, 1), 0), hit = new Vector3();
  function pick(cx, cy) {
    ndc.set((cx / vw) * 2 - 1, -(cy / vh) * 2 + 1); ray.setFromCamera(ndc, camera);
    return ray.intersectObjects([body, front, back], false)[0];
  }
  function planePoint(cx, cy) { ndc.set((cx / vw) * 2 - 1, -(cy / vh) * 2 + 1); ray.setFromCamera(ndc, camera); ray.ray.intersectPlane(dragPlane, hit); return hit; }
  const listeners = { cursor: () => {}, turn: () => {} };
  const down = { x: 0, y: 0, t: 0 };
  // отскок: курсор толкает пропуск, когда входит в него или пропуск сам налетает на курсор
  const ptr = { x: -1, y: -1, t: 0, vx: 0, vy: 0, on: false }; let lastPush = 0;
  function push(speedX, speedY, base) {
    const K = pos[6]; const c = planePoint(ptr.x, ptr.y);
    let dx = K.x - c.x, dy = K.y - c.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const sp = Math.min(1600, Math.hypot(speedX, speedY));
    const k = base + sp * 0.32;
    let vx = dx * k + speedX * 0.28, vy = dy * k * 0.6 - speedY * 0.2;
    const m = Math.hypot(vx, vy); if (m > 900) { vx *= 900 / m; vy *= 900 / m; }
    prev[6].x -= vx * SUB; prev[6].y -= vy * SUB; prev[5].x -= vx * 0.4 * SUB;
    thetaV += Math.max(-2.4, Math.min(2.4, speedX * 0.0026 + (c.x < K.x ? 0.5 : -0.5)));
    lastPush = performance.now(); wake();
  }
  function bump(now) {
    if (!ptr.on || dragging || reduce || anchorTarget === anchorUp) return;
    if (now - lastPush < 320 || now - ptr.t > 1500) return;
    if (pick(ptr.x, ptr.y)) push(0, 0, 230);
  }
  const P = (e) => ({ clientX: e.clientX / S(), clientY: e.clientY / S(), button: e.button, pointerType: e.pointerType, preventDefault: () => e.preventDefault() });
  addEventListener('pointerdown', (ev) => {
    const e = P(ev); if (e.button !== 0) return;
    const h = pick(e.clientX, e.clientY); if (!h) return;
    if (reduce) { turn(); return; } // без движения щелчок просто показывает другую сторону
    e.preventDefault(); dragging = true; down.x = e.clientX; down.y = e.clientY; down.t = performance.now();
    dragOffset.subVectors(pos[6], planePoint(e.clientX, e.clientY));
    dragTarget.copy(hit).add(dragOffset); listeners.cursor('grabbing'); wake();
  }, { passive: false });
  addEventListener('pointermove', (ev) => {
    const e = P(ev); const now = performance.now(), dt = Math.max(8, now - ptr.t) / 1000;
    if (ptr.t && now - ptr.t < 120) { ptr.vx = (e.clientX - ptr.x) / dt; ptr.vy = (e.clientY - ptr.y) / dt; } else { ptr.vx = 0; ptr.vy = 0; }
    ptr.x = e.clientX; ptr.y = e.clientY; ptr.t = now; ptr.on = e.pointerType !== 'touch';
    if (dragging) { planePoint(e.clientX, e.clientY); dragTarget.copy(hit).add(dragOffset); dragTarget.z = 0; wake(); return; }
    if (reduce) return;
    const h = pick(e.clientX, e.clientY);
    listeners.cursor(h ? 'grab' : '');
    if (h && ptr.on && anchorTarget !== anchorUp && now - lastPush > 180) push(ptr.vx, ptr.vy, 160);
  });
  addEventListener('pointerleave', () => { ptr.on = false; });
  document.addEventListener('mouseleave', () => { ptr.on = false; });
  addEventListener('pointerup', (ev) => {
    const e = P(ev); if (!dragging) return; dragging = false; listeners.cursor('grab'); wake();
    // щелчок без перетаскивания переворачивает пропуск
    if (Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6 && performance.now() - down.t < 400) turn();
  });

  // поворот на полоборота: лицо ↔ оборот
  function turn(v = !backSide) {
    if (v === backSide) return;
    backSide = v; const d = v ? Math.PI : -Math.PI;
    if (reduce || anchorTarget === anchorUp) { thetaTarget += d; theta += d; thetaV = 0; pose(); render(); }
    else { thetaTarget += d; turnT = 1.6; wake(); }
    listeners.turn(backSide);
  }

  // ---------- Наружу ----------
  let cardPy = 0, stampT = 0, stampRaf = 0, stampBase = null;
  const api = {
    layout(cx) { const wasUp = anchorTarget === anchorUp && anchorUp !== 0; cardPy = layout(cx); resetChain(cardPy, wasUp); pose(); render(); wake(); },
    setFace(k, { flip = true } = {}) {
      if (k === faceKey && !pendingFace) return;
      if (pendingFace) { pendingFace = k; return; }
      if (backSide) { // виден оборот: лицо перерисовываем сразу и разворачиваем пропуск к зрителю
        faceKey = k; drawFace(faceCanvas, k); faceTex.needsUpdate = true; turn(false); return;
      }
      if (!flip || reduce || anchorTarget === anchorUp) { faceKey = k; drawFace(faceCanvas, k); faceTex.needsUpdate = true; pose(); render(); wake(); return; }
      pendingFace = k; thetaTarget += 2 * Math.PI * flipDir; flipDir = -flipDir; wake();
    },
    show(v, now) { // now: без движения, например после обновления страницы в подвале
      const t = v ? anchorDown : anchorUp; if (anchorTarget === t) return; anchorTarget = t;
      if (reduce || now) { anchorY = t; resetChain(cardPy, !v); pose(); render(); return; }
      wake();
    },
    redraw(k) { if (k !== faceKey || pendingFace) return; drawFace(faceCanvas, k); faceTex.needsUpdate = true; render(); },
    // штамп «Сезон закрыт» на пропуске бригадира: ложится, когда в кейсе на экране результат, и снимается, когда результат ушёл вниз
    setStamp(on, now) {
      const to = on ? 1 : 0; if (stampT === to) return; stampT = to;
      cancelAnimationFrame(stampRaf);
      const paint = () => {
        if (faceKey !== 'smena' || pendingFace) return;
        const ctx = faceCanvas.getContext('2d');
        if (stampBase) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(stampBase, 0, 0); ctx.setTransform(K, 0, 0, K, 0, 0); if (stampP > 0) stamp(ctx, FACES.itog.stamp, STAMP_X, STAMP_Y, stampP); ctx.setTransform(1, 0, 0, 1, 0, 0); }
        else drawFace(faceCanvas, 'smena');
        faceTex.needsUpdate = true; render();
      };
      if (reduce || capture || now) { stampBase = null; stampP = to; paint(); return; }
      // лицо без штампа рисуем один раз, дальше в каждом кадре кладём на него только штамп
      if (!stampBase) { stampBase = document.createElement('canvas'); stampBase.width = TEX_W; stampBase.height = TEX_H; }
      const keep = stampP; stampP = 0; drawFace(stampBase, 'smena'); stampP = keep;
      const from = stampP, t0 = performance.now(), dur = on ? 420 : 220;
      const step = (t) => {
        const k = Math.min(1, Math.max(0, (t - t0) / dur)); stampP = from + (to - from) * (1 - Math.pow(1 - k, 4));
        paint(); if (k < 1) stampRaf = requestAnimationFrame(step);
      };
      stampRaf = requestAnimationFrame(step);
    },
    get face() { return faceKey; },
    faceCanvas, backCanvas,
    onCursor(fn) { listeners.cursor = fn; },
    onTurn(fn) { listeners.turn = fn; },
    turn(v) { turn(v); },
    get back() { return backSide; },
    // нижний край пропуска в покое, в пикселях окна: под ним стоит кнопка «Перевернуть»
    restBottom() { return cardPy + CARD_H / 2; },
    // для записи видео: шаги физики без requestAnimationFrame
    tick(n = 1) { for (let i = 0; i < n; i++) advance(1 / 60); render(); },
    // для проверки: положение центра пропуска на экране
    probe() { const K = pos[6]; return { x: K.x + vw / 2, y: vh / 2 - K.y, theta }; },
    push(x, y, vx, vy) { ptr.x = x; ptr.y = y; ptr.on = true; ptr.t = performance.now(); push(vx, vy, 160); },
    render
  };
  return api;
}
