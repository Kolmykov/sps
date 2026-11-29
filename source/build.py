import json
#!/usr/bin/env python3
"""Главная SPS, вариант Е с живым пропуском, в стиле Clonix (29.11.2026).
Приём Clonix: тёмно-зелёные и светлые полосы, вся страница стоит на четырёх колонках,
линии сетки с крестиками на пересечениях, прямоугольные кнопки с квадратом стрелки,
плотные заголовки. Цвет акцента — зелёный SPS, шрифт Onest (Apfel Grotezk у Clonix без кириллицы).
dist/       — несколько файлов (для замеров и сервера)
standalone/ — один HTML, открывается двойным щелчком
Прежняя светлая версия: build_e_light.py"""
import base64, os, re, subprocess, sys, html

ROOT = os.path.dirname(os.path.abspath(__file__))
A = os.path.join(ROOT, 'assets')

SW = 'в|и|с|к|о|у|а|на|по|за|из|от|до|для|не|без|под|над|при|про|через|или|что|как|мы|вы|их|со|во|ко|об|ни|но|это|все|те'
RE = re.compile(r'(^|[\s(«\n\[])(' + SW + r')\s', re.I)
def NB(s):
    for _ in range(4): s = RE.sub(lambda m: m.group(1) + m.group(2) + '\u00a0', s)
    s = re.sub(r'(\d) (?=[а-яА-Яa-z%₽])', '\\1\u00a0', s)
    return s.replace(' —', '\u00a0—').replace('№ ', '№\u00a0')

GREEN = '#4FBB44'; DARK = '#05140F'; LIGHT = '#EEEEEE'

# ---------- резиновая сетка ----------
# Макет нарисован на 1440: поля 40, четыре колонки по 340, линии 40 / 380 / 720 / 1060 / 1400.
# В окне уже 1440 поля остаются 40, а колонки сжимаются: --W это ширина контента, min(1440px, ширина окна).
# F(x) переводит координату макета в живую координату внутри .w.
C = (40, 380, 720, 1060, 1400)
LINES = (0,) + C + (1440,)
FG, MUT = 'var(--fg)', 'var(--mut)'

def F(x):
    if x <= 40: return f'{x:g}px'
    if x >= 1400: return f'calc(var(--W) - {1440 - x:g}px)'
    return f'calc(40px + (var(--W) - 80px) * {(x - 40) / 1360:.5f})'
def D(a, b):  # расстояние между двумя точками макета в живых единицах
    if 40 <= b and a <= 1400: return f'calc((var(--W) - 80px) * {(a - b) / 1360:.5f})'
    return f'calc({F(a)} - {F(b)})'
def AX(x, w=0):
    """Левый край элемента постоянного размера: держится своей линии слева, а если стоит у правой линии, то её."""
    L = max(l for l in LINES if l <= x)
    if x - L <= 24: return F(L) if x == L else f'calc({F(L)} + {x - L:g}px)'
    if w:
        Rl = min(l for l in LINES if l >= x + w)
        if Rl - (x + w) <= 60: return f'calc({F(Rl)} - {Rl - x:g}px)'
    return F(x)
def REL(s, px):  # координата относительно родителя, который стоит в px макета
    return s if not px else f'calc({s} - {F(px)})'

def T(x, y, text, fs, fw=400, c=FG, w=None, cls='', attrs='', sw=False, px=0, tag='p'):
    left = F(x) if sw else AX(x)
    st = f'left:{REL(left, px)};top:{y}px;font-size:{fs}px;font-weight:{fw};color:{c};'
    if w: st += f'width:{D(x + w, x) if sw else str(w) + "px"};'
    else: st += 'white-space:nowrap;'
    k = 'h1' if fs >= 64 else 'h2' if fs >= 36 else 'h3' if fs >= 24 else 'tx'
    return f'<{tag} class="a {k} {cls}" style="{st}" {attrs}>{html.escape(NB(text)).replace(chr(10), "<br>")}</{tag}>'
def EY(x, y, text):  # надзаголовок «// …», как у Clonix
    return f'<p class="a ey" style="left:{AX(x)};top:{y}px"><b>//</b> {html.escape(NB(text))}</p>'
def R(x, y, w, h, cls='', st='', scale=True, inner=''):
    if scale: return f'<i class="a {cls}" style="left:{F(x)};top:{y}px;width:{D(x + w, x)};height:{h}px;{st}">{inner}</i>'
    return f'<i class="a {cls}" style="left:{AX(x, w)};top:{y}px;width:{w}px;height:{h}px;{st}">{inner}</i>'
def HL(y, x0=0, x1=1440):
    if x0 == 0 and x1 == 1440:  # от края до края окна
        return f'<i class="a ln" style="left:calc((var(--W) - 100cqw) / 2);width:100cqw;top:{y}px;height:1px"></i>'
    if x1 == 1440:  # от линии до правого края окна
        return f'<i class="a ln" style="left:{F(x0)};top:{y}px;height:1px;width:calc(50cqw + var(--W) / 2 - {F(x0)})"></i>'
    return R(x0, y, x1 - x0, 1, 'ln')
def VL(x, y0, y1): return f'<i class="a ln" style="left:{AX(x, 1)};top:{y0}px;width:1px;height:calc(100% - {y0}px)"></i>'  # на всю высоту полосы, даже если она ужимается
def X(x, y): return f'<i class="a x" style="left:calc({F(x)} - 8px);top:{y - 8}px"></i>'
def GRID(h, rows=()):
    """Вертикали на всю высоту полосы, горизонтали, крестики на пересечениях."""
    s = ''.join(VL(x, 0, h) for x in C)
    s += ''.join(HL(y) for y in rows)
    s += ''.join(X(x, y) for y in rows for x in C)  # крестик только там, где линия раздела пересекает вертикаль, внутри одного цвета
    return s
def EX(x, y, w, label, sw=False):  # пометка «от SPS» / «Пример»
    return f'<p class="a ex" style="left:{F(x) if sw else AX(x)};top:{y}px;width:{D(x + w, x) if sw else str(w) + "px"}">{html.escape(label)}</p>'

ARROW = '<svg width="18" height="14" viewBox="0 0 18 14" fill="none"><path d="M1 7H17M11 13L17 7L11 1" stroke-width="2" stroke-linecap="square" stroke="currentColor"/></svg>'
AR2 = ARROW + ARROW  # две стрелки: при наведении первая уезжает вправо, вторая въезжает слева
def BTN(x, y, w, label, kind='g', h=48, href='#', tag='a', attrs='', sw=False, static=False):
    """Кнопка Clonix: прямоугольник, текст слева, квадрат со стрелкой внутри с отступом 4.
    g — зелёная (главная на тёмной полосе), k — тёмная (главная на светлой), o — контурная (второстепенная)."""
    lab = html.escape(NB(label)); sq = h - 8
    href_attr = f' href="{href}"' if tag == 'a' else ''
    if static: pos = f'width:{w}px;height:{h}px'; cls = 'btn'
    else:
        pos = f'left:{F(x) if sw else AX(x, w)};top:{y}px;width:{D(x + w, x) if sw else str(w) + "px"};height:{h}px'; cls = 'a btn'
    return (f'<{tag} class="{cls} {kind}"{href_attr} style="{pos}" {attrs}>'
            f'<span class="t"><span>{lab}</span><span aria-hidden="true">{lab}</span></span>'
            f'<i style="width:{sq}px;height:{sq}px">{AR2}</i></{tag}>')

# Логотип клиента из его PDF (Work\sps\01 Исходники от клиента\Логотип): одноцветный, без перекраски частей
LOGO = open(os.path.join(A, 'logo-client.svg'), encoding='utf-8').read()

# свечение на тёмных разделах, как пятна света на обложке Таи: фирменный зелёный, еле заметное, у кнопок раздела.
# (x, y) центр в координатах макета 1440, rx и ry радиусы, a непрозрачность в центре
GLOWS = {  # свет там, где кнопки (Владимир 16:31: не за заголовком); y < 0 — от низа раздела
    'hero':    [(1230, -136, 440, 230, .08), (210, 500, 300, 300, .045)],  # у трёх кнопок первого экрана и за пропуском
    'offer':   [(550, 360, 420, 160, .07)],                                 # у «Узнать условия»; гаснет ровно к низу раздела, иначе на стыке с фото кейса видна тёмная линия (Владимир 20:36)
    'jobs':    [(890, 330, 560, 200, .05)],                                 # у строк вакансий
    'footer':  [(720, 68, 760, 160, .05)],                                  # у ячеек телефонов и почты
}
def GLOW(name):
    g = GLOWS.get(name)
    if not g: return ''
    c = '79,187,68'  # фирменный зелёный #4FBB44 (Владимир 16:53: «не белым, а фирменный зелёный, точно так же»)
    k = 1.6          # зелёный на тёмно-зелёном светлее белого не бывает: та же заметность при плотности в 1,6 раза выше
    bg = ','.join(f'radial-gradient({rx}px {ry}px at calc(50% + {x - 720}px) {(f"calc(100% - {-y}px)" if y < 0 else f"{y}px")},rgba({c},{round(a * k, 4)}),rgba({c},{round(a * k * .45, 4)}) 40%,rgba({c},0) 100%)' for x, y, rx, ry, a in g)
    return f'<i class="glow" aria-hidden="true" style="background:{bg}"></i>'

def sec(name, h, body, face='none', tone='d', cross=False, label='', tag='section', extra=''):  # крестиков на границах разделов нет: на стыке тёмного и светлого они теряются
    """Полоса страницы. Крестики стоят только на границах разделов: там, где кончается один и начинается другой."""
    if isinstance(h, int): hh = f'height:{h}px'
    elif h.startswith('min:'): hh = f'min-height:{h[4:]}px'
    else: hh = f'height:{h}'
    xb = ''.join(f'<i class="a x xb" style="left:calc({F(x)} - 8px);top:-8px"></i>' for x in C) if cross else ''
    lab = f' aria-label="{label}"' if label else ''
    return f'<{tag} class="sec {tone}" id="{name}" data-pass="{face}"{lab}{extra}>{GLOW(name) if tone == "d" else ""}<div class="w" style="{hh}">{xb}{body}</div></{tag}>'

def CELL(x0, x1, y0, y1, inner, href='#', attrs='', cls=''):
    """Ячейка-кнопка между линиями сетки: при наведении заливка въезжает слева, текст меняет цвет и отходит от края."""
    return (f'<a class="a cell {cls}" href="{href}" {attrs} style="left:calc({F(x0)} + 1px);top:{y0 + 1}px;'
            f'width:calc({D(x1, x0)} - 1px);height:{y1 - y0 - 1}px">{inner}</a>')
RA = lambda left, top: f'<i class="a ra" style="left:{left};top:{top}px">{AR2}</i>'  # стрелка строки без рамки

# ---------- шапка ----------
# четыре пункта: четыре направления вели в один раздел, «О компании» живёт в подвале
nav = [('Услуги', '#choice'), ('Кейсы', '#cases'), ('Вакансии', '#jobs'), ('Контакты', '#footer')]
header = ('<header class="hdr"><div class="w" style="height:80px">'
          f'<a class="a logo" href="#top" style="left:40px;top:20px;width:134px;height:40px" aria-label="SPS Group, к началу страницы">{LOGO}</a>'
          f'<nav class="a nav" aria-label="Разделы страницы" style="left:{F(380)};top:31px">' + ''.join(f'<a href="{h}">{t}</a>' for t, h in nav) + '</nav>'
          # город не повторяем: география стоит строкой на первом экране (Алексей 29.11, 19:59)
          + f'<a class="a tel" href="tel:+74732404849" style="left:{F(1060)};top:31px">+7 (473) 240-48-49</a>'
          + BTN(1252, 16, 148, 'Заявка', 'g', href='#request')
          + '</div></header>')

# ---------- первый экран ----------
H = 820
hero = (GRID(H, rows=(520,))
        # над заголовком ничего нет (Владимир 18:46). Заголовок и подзаголовок утвердил Алексей (29.11, 19:59): невыход людей —
        # самая частая жалоба заказчиков (14 фраз из 63), из 15 конкурентов о нём пишет один. Строка географии под подзаголовком мелкая и серая
        + T(380, 115, 'Люди выйдут на смену\nКаждый день', 80, 500, c='var(--hd)', w=1000, cls='lcp', sw=True, tag='h1')
        + T(380, 299, 'Закроем смены, вакансии и уборку — один договор и один ответственный', 28, w=640, cls='sub')
        + T(380, 387, 'Подбор и предоставление персонала, клининг и HR-консалтинг — в Воронеже и по всей России', 14, c=MUT, w=1020, cls='geo', sw=True)
        # низ первого экрана: два факта слева, три кнопки справа; логотипы клиентов ушли к цифре «клиентов» (Владимир 17:01: «слишком плотно»)
        + T(380, 556, '17 лет', 48, 500, c='var(--hd)') + T(380, 612, 'в найме и массовом подборе', 14, c=MUT)
        # номер аккредитации принадлежит ООО «Кадровая защита», а не SPS Group (Алексей 29.11): подпись называет юрлицо
        + T(720, 559, 'Аккредитация Роструда', 12, c=MUT, cls='cap') + T(720, 579, 'ООО «Кадровая защита», входит в SPS Group', 12, c=MUT, cls='cap')
        + T(720, 607, '№ А006-00124-36/01014640', 18, 500)
        + f'<a class="a lnk" href="https://rostrud.gov.ru/reyestr/akkreditatsiya-chastnykh-agentstv-zanyatosti/" target="_blank" rel="noopener" style="left:{F(720)};top:642px">Проверить в реестре</a>'
        # три кнопки ведут в свои разделы и равны по весу; главное действие страницы — «Заявка» в шапке
        + BTN(1060, 563, 340, 'Подобрать персонал', 'o', 56, href='#choice', sw=True)
        + BTN(1060, 631, 340, 'Обсудить задачу', 'o', 56, href='#request', sw=True)
        + BTN(1060, 699, 340, 'Ищу работу', 'o', 56, href='#jobs', sw=True))
hero = re.sub(r'top:(\d+)px', lambda m: m.group(0) if int(m.group(1)) < 480 else f'top:calc(100% - {H - int(m.group(1))}px)', hero)

# ---------- «Что вам нужно?» ----------
# каждая часть строки стоит в своей колонке и не пересекает линию: колонка 2 что получите, 3 на каких условиях, 4 что входит
rows = [  # сторона пропуска, направление, что получите, условие, что входит
    ('prinyat', '01 / Подбор персонала', 'Сотрудник в штат', 'Найдём и проверим кандидата, оформляете его вы.', ['Массовый подбор', 'Специалисты и руководители', 'Рекрутер на абонементе']),
    ('smena', '02 / Предоставление персонала', 'Люди на сезон, проект или замену', 'Одни и те же люди на объекте. Зарплату, налоги и взносы платим мы.', ['Производство, склад, логистика', 'Торговля', 'Гостиницы, санатории, базы']),
    ('klining', '03 / Клининг', 'Уборка объекта', 'Одна команда на вашем объекте и понятная приёмка работы.', ['Офисы', 'Склады', 'Торговые залы']),
    ('konsalting', '04 / Консалтинг', 'Кто тянет, а кто нет', 'Разберём, за что вы платите сотрудникам.', ['Оценка персонала', 'KPI', 'Система оплаты труда']),
]
RH, R0 = 152, 224  # строки одной высоты
CH = R0 + RH * len(rows) + 96
choice = GRID(CH) + EY(380, 96, 'Направления') + T(380, 128, 'Что вам нужно?', 64, 500, c='var(--hd)', tag='h2') + '<div data-rows data-hover="prinyat">'
for i, (face, cap, title, desc, items) in enumerate(rows):
    top = R0 + i * RH
    inner = (f'<p class="a tx lf" style="left:0;top:32px;font-size:14px;color:var(--mut);white-space:nowrap">{html.escape(NB(cap))}</p>'
             f'<p class="a h3 nm" style="left:0;top:58px;width:{D(680, 380)};font-size:28px;font-weight:500;line-height:1.1;color:var(--hd)">{html.escape(NB(title))}</p>'
             f'<p class="a tx" style="left:{D(720, 380)};top:32px;width:{D(1020, 720)};font-size:16px;line-height:1.3;color:var(--mut)">{html.escape(NB(desc))}</p>'
             f'<p class="a tx" style="left:{D(1060, 380)};top:32px;width:{D(1340, 1060)};font-size:16px;line-height:24px">' + '<br>'.join(html.escape(NB(t)) for t in items) + '</p>'
             + RA(f'calc({D(1400, 380)} - 44px)', 36))
    photo = {'prinyat': 'podbor', 'smena': 'personal', 'klining': 'klining', 'konsalting': 'konsalting'}[face]
    need = {'prinyat': 'Подбор', 'smena': 'Персонал', 'klining': 'Клининг', 'konsalting': 'Консалтинг'}[face]
    choice += CELL(380, 1400, top, top + RH, inner, href='#request', attrs=f'data-face="{face}" data-need="{need}"')  # фото у курсора убраны (17:27 «какую информацию дают эти фото?»: никакую, и закрывали текст)
choice += '</div>' + ''.join(HL(R0 + i * RH, 380, 1440) for i in range(len(rows) + 1))

# ---------- предложение сезона ----------
OH = 520
offer = (GRID(OH)
         + EY(380, 96, 'Предложение сезона') + T(380, 128, 'Зимой — кадровая служба\u00a0целиком', 48, 500, c='var(--hd)', w=640, tag='h2')
         + T(380, 248, 'Подбор, кадровое делопроизводство и воинский учёт — по одному абонентскому договору.', 18, w=560)
         + BTN(380, 336, 340, 'Узнать условия', 'g', href='#request', sw=True))

# ---------- кейсы: заголовок это вопрос клиента, шаги по колонкам, результат крупно ----------
PB = 480  # высота панорамы над кейсом
KH = 830 + PB
def P(text, fs, mt, c=FG, fw=400, cls=''):
    return f'<p class="{cls}" style="margin-top:{mt}px;font-size:{fs}px;font-weight:{fw};color:{c}">{html.escape(NB(text))}</p>'
steps = [(380, 'Задача', 'Распределительному центру на сезон нужна бригада комплектовщиков в две смены.'),
         (720, 'Что предложили', 'Бригаду из агентства группы с бригадиром SPS: люди оформлены у нас, штат склада не растёт.'),
         (1060, 'Что сделали', 'Вывели бригаду к началу сезона, табель и замены вели сами.')]
cases = (EY(380, 96, 'Кейсы') + T(1400, 98, 'Предоставление персонала', 14, c=MUT, cls='rt')
         + T(380, 128, 'Как закрыть смены на складе к началу сезона?', 48, 500, c='var(--hd)', w=1000, sw=True)
         + HL(272, 380, 1440)
         + ''.join(T(x, 312, lab, 14, c=MUT) + T(x, 338, txt, 18, w=300, sw=True) for x, lab, txt in steps)
         + HL(472, 380, 1440)
         + T(380, 512, 'Результат', 14, c=MUT)
         + T(380, 538, 'Склад закрыл все смены сезона, бригада вернулась на следующий сезон.', 36, 500, c='var(--hd)', w=1000, sw=True)
         + BTN(380, 682, 300, 'Похожая задача', 'k', href='#request', sw=True)
         + f'<a class="a lnk" href="#" style="left:{F(720)};top:696px">Весь кейс</a>'
         + T(1060, 697, '01 / 03', 14, c=MUT)
         + f'<a class="a sqb" href="#" style="left:calc({F(1400)} - 104px);top:682px" aria-label="Предыдущий кейс"><span style="transform:scaleX(-1)">{ARROW}</span></a>'
         + f'<a class="a sqb" href="#" style="left:calc({F(1400)} - 48px);top:682px" aria-label="Следующий кейс">{ARROW}</a>')
# панорама распределительного центра: объект кейса, фото без людей (сгенерировано, заменить фото SPS)
cases = (GRID(KH)
         + f'<div class="a phb" style="left:calc((var(--W) - 100cqw) / 2);width:100cqw;top:0;height:{PB}px"><img src="{{{{PHOTO:panorama}}}}" alt="Распределительный центр перед сменой" loading="lazy" decoding="async"></div>'
         + re.sub(r'top:(\d+)px', lambda m: f'top:{int(m.group(1)) + PB}px', cases))

# ---------- варианты кейса (Владимир 16:40: «выглядит как просто текст, слишком скучно») ----------
CASEV = os.environ.get('CASEV', 'a')  # 17:19 Владимир выбрал А
CASE_FACE = 'smena'
RES = 'Склад закрыл все смены сезона, бригада вернулась на следующий сезон.'
def case_tail(y):  # кнопки кейса: похожая задача и весь кейс; счётчик и листание вернутся, когда кейсов станет больше одного
    return (BTN(380, y, 300, 'Похожая задача', 'k', href='#request', sw=True)
            + f'<a class="a lnk" href="#" style="left:{F(720)};top:{y + 14}px">Весь кейс</a>')
STEPS_A = [(380, 'Задача', 'Люди на сезон', ('Комплектовщики', 'Две смены', 'Распределительный центр')),
           (720, 'Что предложили', 'Бригада агентства', ('С бригадиром SPS', 'Оформлены у нас', 'Штат склада не растёт')),
           (1060, 'Что сделали', 'Вышли к сезону', ('Вели табель смен', 'Сами закрывали замены', 'Отчёт каждый месяц'))]
# факты шага без линий (17:23 «линии тут не в тему»): STEPV выбирает оформление для сравнения
STEPV = os.environ.get('STEPV', 'dash')  # 17:28 «слишком много точек», 17:32 «просто через короткое тире»
def FACTS(x, y, items):
    li = ''.join(f'<li>{html.escape(NB(t))}</li>' for t in items)
    return f'<ul class="a cf f-{STEPV}" style="left:{F(x)};top:{y}px;width:{D(x + 300, x)}">{li}</ul>'
if CASEV == 'a':  # фото объекта несёт раздел: вопрос белым на фото, шаги с крупными номерами и короткими фактами
    PB = 600
    # верх фото перетекает в тёмный раздел над ним (Владимир 20:30): плавная кривая без резкой границы, 186 px; низ темнеет под вопрос
    over = ('background:linear-gradient(180deg,rgba(5,20,15,1) 0%,rgba(5,20,15,.84) 6%,rgba(5,20,15,.56) 13%,rgba(5,20,15,.26) 20%,rgba(5,20,15,.08) 26%,rgba(5,20,15,0) 31%),'
            'linear-gradient(180deg,rgba(5,20,15,0) 22%,rgba(5,20,15,.62) 58%,rgba(5,20,15,.86) 100%)')
    BLEED = 'left:calc((var(--W) - 100cqw) / 2);width:100cqw'
    # сцена кейса (18:29 «собери сцену в кейсе»): фото объекта стоит на месте, пока раздел едет: вопрос проезжает по нему,
    # следом снизу наезжает светлый лист с шагами. Шаги появляются по одному вместе с прокруткой (src/main.js),
    # на «Результате» на пропуск бригадира ложится штамп. Фото держит position:sticky, без скриптов на прокрутке.
    def ST(i, s): return s.replace('<p class="a ', f'<p data-step="{i}" class="a ', 1).replace('<h3 class="a ', f'<h3 data-step="{i}" class="a ', 1).replace('<ul class="a ', f'<ul data-step="{i}" class="a ', 1)
    def CASE_COLS():
        return (''.join(ST(i, T(x, PB + 40, n, 48, 500, c='var(--hd)')) + ST(i, T(x, PB + 108, lab, 14, c=MUT)) + ST(i, T(x, PB + 136, head, 24, 500, c='var(--hd)', w=300, sw=True, tag='h3'))
                       + ST(i, FACTS(x, PB + 184, items))
                       for i, ((x, lab, head, items), n) in enumerate(zip(STEPS_A, ('01', '02', '03'))))
             + HL(PB + 320, 380, 1440)
             + T(380, PB + 360, 'Результат', 14, c=MUT, attrs='data-result') + T(380, PB + 386, RES, 36, 500, c='var(--hd)', w=1000, sw=True)
             + case_tail(PB + 520))
    RHC = 128
    def CASE_ROWS():  # шаги строками на линиях сетки, как весь сайт: «01 / Задача», заголовок шага, факты одной фразой
        out = ''
        for i, ((x, lab, head, items), n) in enumerate(zip(STEPS_A, ('01', '02', '03'))):
            top = PB + i * RHC
            fact = ', '.join([items[0]] + [t[0].lower() + t[1:] for t in items[1:]]).replace('sPS', 'SPS')
            out += (ST(i, T(380, top + 32, f'{n} / {lab}', 14, c=MUT)) + ST(i, T(380, top + 58, head, 28, 500, c='var(--hd)', w=320, sw=True, tag='h3'))
                    + ST(i, T(720, top + 64, fact, 18, w=680, sw=True)) + HL(top + RHC, 380, 1440))
        y = PB + 3 * RHC
        return (out + T(380, y + 48, 'Результат', 14, c=MUT, attrs='data-result') + T(380, y + 80, RES, 36, 500, c='var(--hd)', w=1000, sw=True)
                + case_tail(y + 214))
    cases = (f'<div class="a pin" style="{BLEED};top:0;height:{2 * PB}px;background:#05140F"><div class="phb" style="position:sticky;top:0;height:{PB}px"><img src="{{{{PHOTO:panorama}}}}" alt="Распределительный центр перед сменой" loading="lazy" decoding="async"></div></div>'
             + f'<i class="a phv" style="{BLEED};top:0;height:{PB}px;{over}"></i>'
             + f'<i class="a sheet" style="{BLEED};top:{PB}px;height:calc(100% - {PB}px)"></i>'
             + ''.join(VL(x, PB, PB + 640) for x in C)
             + f'<p class="a ey" style="left:{AX(380)};top:{PB - 228}px;color:#fff"><b>//</b> Кейсы</p>'
             + T(1400, PB - 226, 'Предоставление персонала', 14, c='rgba(255,255,255,.86)', cls='rt')
             + T(380, PB - 188, 'Как закрыть смены на складе к началу\u00a0сезона?', 56, 500, c='#fff', w=1000, sw=True, tag='h2')
             + (CASE_COLS() if os.environ.get('CASECOLS') else CASE_ROWS()))  # 20:54 Владимир: строки
    KH = PB + (690 if os.environ.get('CASECOLS') else 3 * RHC + 360)
elif CASEV == 'b':  # табель смен: пустые клетки закрываются по ходу прокрутки, итог виден как полный табель
    NC = 24
    cells = ''.join(f'<i class="tc" style="transition-delay:{(i % NC) * 45 + (i // NC) * 20}ms"></i>' for i in range(NC * 2))
    cases = (GRID(1060)
             + EY(380, 96, 'Кейсы') + T(1400, 98, 'Предоставление персонала', 14, c=MUT, cls='rt')
             + T(380, 128, 'Как закрыть смены на складе к началу сезона?', 48, 500, c='var(--hd)', w=1000, sw=True)
             + HL(272, 380, 1440)
             + T(380, 304, 'Табель бригады на сезон', 14, c=MUT)
             + f'<p class="a tx lg" style="left:{F(1060)};top:304px"><i class="tc f"></i>смена закрыта<i class="tc"></i>не закрыта</p>'
             + T(380, 352, '1 смена', 16, 500) + T(380, 402, '2 смена', 16, 500)
             + f'<div class="a tab" style="left:{F(520)};top:340px;width:{D(1400, 520)}">{cells}</div>'
             + HL(472, 380, 1440)
             + ''.join(T(x, 512, f'{n} / {lab}', 14, c=MUT) + T(x, 538, txt, 18, w=300, sw=True) for (x, lab, txt), n in zip(steps, ('01', '02', '03')))
             + HL(680, 380, 1440)
             + T(380, 720, 'Результат', 14, c=MUT) + T(380, 746, RES, 36, 500, c='var(--hd)', w=1000, sw=True)
             + case_tail(890))
    KH = 1000
elif CASEV == 'c':  # пропуск ведёт историю: шаги по одному, на итоге на пропуск ложится штамп «Сезон закрыт»
    CASE_FACE = 'itog'
    cases = (GRID(800)
             + EY(380, 96, 'Кейсы') + T(1400, 98, 'Предоставление персонала', 14, c=MUT, cls='rt')
             + T(380, 128, 'Как закрыть смены на складе к началу сезона?', 48, 500, c='var(--hd)', w=1000, sw=True)
             + ''.join(f'<i class="a" style="left:calc({F(x)} + {0 if x == 380 else 8}px);top:296px;width:calc({D(x + 340, x)} - {8 if x == 380 else 16}px);height:3px;background:var(--green)"></i>'
                       + T(x, 316, f'{n} / {lab}', 14, c=MUT) for (x, lab, txt), n in zip(steps, ('01', '02', '03')))
             + T(380, 400, 'Результат', 14, c=MUT) + T(380, 426, RES, 48, 500, c='var(--hd)', w=1000, sw=True)
             + T(380, 618, 'Вывели бригаду к началу сезона, табель и замены вели сами.', 18, c=MUT, w=640)
             + case_tail(700))
    KH = 840

# ---------- цифры: заявление и цифры лесенкой по колонкам, как у Clonix ----------
NH = 880
def NUM(x, y, big, acc, text):
    return (f'<p class="a h1 num" style="left:{F(x)};top:{y}px">{html.escape(big)}<b>{html.escape(NB(acc))}</b></p>'
            + T(x, y + 76, text, 18, w=300, sw=True))
numbers = (GRID(NH, rows=(360,))
           # лесенка: над каждой цифрой своя линия от её колонки до края, плюсы на пересечениях
           + HL(508, 720, 1440) + HL(656, 1060, 1440) + X(720, 508) + X(1060, 508) + X(1400, 508) + X(1060, 656) + X(1400, 656)
           + EY(380, 96, 'SPS Group в цифрах')
           + T(380, 128, 'Мы не просто находим людей. Берём на себя весь путь: подбор, оформление, смены, замены и уборку.', 48, 500, c='var(--hd)', w=960, sw=True, tag='h2')
           + NUM(380, 400, 'N', '+', 'человек выходят на смены каждый месяц')
           + NUM(720, 548, '4', ' в 1', 'направления в одном договоре: подбор, персонал, клининг и консалтинг')
           + NUM(1060, 696, 'N', '+', 'клиентов работают с нами')
           + T(380, 740, 'С кем мы работаем', 14, c=MUT)
           + ''.join(R(x, 772, 160, 48, 'logo-ph', inner='Логотип') for x in (380, 550, 720, 890)))  # по два в колонке, линии сетки не пересекают

# ---------- пресс-центр ----------
WH = 560
news = (GRID(WH)
        + EY(380, 96, 'Пресс-центр') + T(380, 128, 'Новости группы', 64, 500, c='var(--hd)', tag='h2')
        + f'<a class="a lnk rt" href="#" style="left:{F(1400)};top:152px">Все новости</a>' + HL(224))
for i, (d, t) in enumerate((('12 ноября 2026', 'Заголовок новости, перенесённой со старого сайта'), ('30 октября 2026', 'Заголовок второй новости'), ('14 октября 2026', 'Заголовок третьей новости'))):
    y = 224 + i * 88
    inner = (f'<p class="a tx lf" style="left:0;top:33px;font-size:14px;color:var(--mut);white-space:nowrap">{d}</p>'
             f'<p class="a h3 nm" style="left:{D(380, 40)};top:27px;width:{D(1300, 380)};font-size:24px;font-weight:500">{html.escape(NB(t))}</p>'
             + RA(f'calc({D(1400, 40)} - 44px)', 36))
    news += CELL(40, 1400, y, y + 88, inner) + HL(y + 88)

# ---------- вакансии: свой раздел, пропуск показывает «Твой пропуск» ----------
JH = 520
jobs = (GRID(JH)
        + EY(380, 96, 'Работа в SPS Group') + T(380, 128, 'Открытые вакансии', 64, 500, c='var(--hd)', tag='h2')
        + f'<a class="a lnk rt" href="#" style="left:{F(1400)};top:152px">Все вакансии</a>' + HL(224, 380, 1440))
# вакансия строкой-ячейкой, как услуги и новости: должность, место и график каждый в своей колонке
# наведение на строку поворачивает пропуск на эту вакансию (Владимир 17:00)
jobs += '<div data-rows data-hover="tvoy">'
for i, (face, t, where, when) in enumerate((('tvoy', 'Комплектовщик на склад', 'Воронеж', '2/2 по 12 часов'), ('tvoy2', 'Горничная на сезон', 'Воронежская область', 'Июнь–сентябрь'))):
    y = 224 + i * 104
    inner = (f'<p class="a h3 nm" style="left:0;top:40px;font-size:20px;font-weight:500;white-space:nowrap;color:var(--hd)">{html.escape(NB(t))}</p>'
             f'<p class="a tx" style="left:{D(720, 380)};top:41px;font-size:18px;white-space:nowrap;color:var(--mut)">{html.escape(NB(where))}</p>'
             f'<p class="a tx" style="left:{D(1060, 380)};top:41px;font-size:18px;white-space:nowrap;color:var(--mut)">{html.escape(NB(when))}</p>'
             + RA(f'calc({D(1400, 380)} - 44px)', 44))
    jobs += CELL(380, 1400, y, y + 104, inner, attrs=f'data-face="{face}" aria-label="{t}, откликнуться"') + HL(y + 104, 380, 1440)
jobs += '</div>'

# ---------- заявка: форма идёт потоком, поле задачи растёт, и всё ниже сдвигается вместе с ним ----------
QH = 860
req = (GRID(QH)
       + EY(380, 96, 'Заявка') + T(380, 128, 'Расскажите,\nкто и когда нужен', 80, 500, c='var(--hd)', tag='h2')
       + T(380, 312, 'Обязателен только телефон, остальное по желанию.', 18, c=MUT))
CW = '(var(--W) - 80px) / 4'  # ширина колонки
# защита от ботов и данные для рекламы (Владимир 19:51, «делай»): поле-ловушка видно только ботам, скрытые поля несут
# номер посетителя Метрики, метки рекламы, выбранные направления и время заполнения. data-endpoint и data-ym заполняет SMF
HIDDEN = ('need', 'ym_client_id', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'yclid', 'page', 'referrer', 'form_ts', 'fill_ms')
req_form = (f'<form class="form" style="margin-left:{F(380)};width:{D(1400, 380)};padding:400px 0 96px" novalidate data-endpoint="" data-ym="">'
            '<div class="hp" aria-hidden="true"><label>Сайт компании <input type="text" name="company_site" tabindex="-1" autocomplete="off"></label></div>'
            + ''.join(f'<input type="hidden" name="{n}">' for n in HIDDEN)
            + '<div class="frow">'
            '<label class="fld" data-f="phone"><span class="lb">Телефон</span><span class="telw"><span class="ghost" aria-hidden="true"><i></i><b></b></span>'
            '<input class="field" type="tel" name="phone" inputmode="tel" autocomplete="tel" placeholder="+7 (___) ___-__-__" maxlength="18" aria-required="true" aria-describedby="phone-msg"></span>'
            '<span class="msg" id="phone-msg" role="alert"></span></label>'
            '<label class="fld"><span class="lb">Имя</span><input class="field" name="name" autocomplete="name" placeholder="Как к вам обращаться"></label>'
            '<label class="fld"><span class="lb">Задача, по желанию</span><textarea class="field ta" name="task" rows="1" placeholder="Кто и когда нужен"></textarea></label>'
            '</div>'
            '<p class="lb" style="margin:48px 0 14px">Что нужно</p><div class="chips" role="group" aria-label="Что нужно">'
            + ''.join(f'<button type="button" class="chip" aria-pressed="false" style="width:{w}px">{lab}</button>' for w, lab in ((104, 'Подбор'), (120, 'Персонал'), (112, 'Клининг'), (136, 'Консалтинг')))
            + '</div>'
            '<div class="send">'
            + BTN(0, 0, 340, 'Отправить заявку', 'k', tag='button', attrs='type="submit"', static=True).replace('width:340px', f'width:calc({CW} - 0px)', 1)
            + f'<label class="consent" data-f="consent"><input type="checkbox" name="consent"><i class="box"></i><span>{html.escape(NB("Согласен на обработку персональных данных"))}</span></label>'
            '</div>'
            '<p class="note" role="status">Перезвоним в рабочее время</p>'
            '</form>')
req += req_form

# ---------- подвал ----------
FH = 1216
foot = GRID(FH, rows=(136, 520, 672))  # ячейки контактов по высоте содержимого
for x0, x1, lab, ph, href in ((40, 380, 'Общий', '+7 (473) 240-48-49', 'tel:+74732404849'), (380, 720, 'Подбор персонала', '+7 (952) 958-08-45', 'tel:+79529580845'),
                              (720, 1060, 'Клининг и персонал', '+7 (960) 111-58-85', 'tel:+79601115885'), (1060, 1400, 'Почта', 'info@gc-sps.ru', 'mailto:info@gc-sps.ru')):
    inner = (f'<p class="a tx lf" style="left:0;top:32px;font-size:14px;color:var(--mut);white-space:nowrap">{html.escape(NB(lab))}</p>'
             f'<p class="a ph lf" style="left:0;top:60px">{html.escape(ph)}<span class="ar">{AR2}</span></p>')
    foot += CELL(x0, x1, 0, 136, inner, href=href, cls='fc')
cols = [(40, 'Подбор персонала', ['Специалисты и руководители', 'Массовый подбор', 'Подбор руководителей', 'Промышленный подбор', 'Финансовый подбор', 'Аутсорсинг подбора', 'Мониторинг рынка труда']),
        (380, 'Предоставление персонала', ['Производство, склад, логистика', 'Торговля', 'Гостиницы, санатории, базы', 'Временный персонал', 'Кадры и воинский учёт']),
        (720, 'Клининг и консалтинг', ['Клининг под ключ', 'Аудит клининга', 'Оценка персонала', 'Мотивация и оплата труда', 'Кадровые процессы', 'Наши эксперты']),
        (1060, 'О компании', ['Группа компаний', 'Новости и проекты', 'Спецпредложения', 'Работа в SPS Group', 'Контакты'])]
HERE = {'Новости и проекты': '#news', 'Спецпредложения': '#offer', 'Работа в SPS Group': '#jobs'}  # у этих пунктов есть раздел на главной
for x, h, items in cols:
    foot += T(x, 176, h, 14, c=MUT) + ''.join(f'<a class="a fl" href="{HERE.get(it, "#")}" style="left:{F(x)};top:{216 + 36 * i}px">{html.escape(NB(it))}</a>' for i, it in enumerate(items))
foot += (T(40, 560, 'Юрлица группы', 14, c=MUT)
         + T(380, 556, 'ООО «SPS Group»', 18, 500) + T(380, 588, 'Подбор, клининг, консалтинг', 14, c=MUT, w=320, sw=True)
         + T(720, 556, 'ООО «Кадровая защита», работает с НДС', 18, 500) + T(720, 588, 'Частное агентство занятости, запись в реестре Роструда\n№ А006-00124-36/01014640', 14, c=MUT, w=460)
         + f'<div class="a biglogo" style="left:40px;top:712px;width:{D(1400, 40)};aspect-ratio:527/158">{LOGO}</div>'
         + T(40, 1164, '© SPS Group', 14, c=MUT) + T(720, 1164, 'Все реквизиты', 14, c=MUT) + T(1060, 1164, 'Политика обработки персональных данных', 14, c=MUT))

# тёмные и светлые разделы чередуются: пресс-центр светлый, вакансии отдельным тёмным разделом, заявка светлая перед тёмным подвалом
# data-col1: с какой высоты раздела в первой колонке начинается содержимое; пропуск уходит до того, как закроет его
BODY = ('<a class="skip" href="#main">К содержанию</a><div class="pg">' + header
        + '<main id="main">'
        + sec('hero', 819, hero, 'novyj', 'd', cross=False, label='SPS Group')
        + sec('choice', CH, choice, 'prinyat', 'l', label='Направления')
        + sec('offer', OH, offer, 'kadry', 'd', label='Предложение сезона')
        + sec('cases', KH, cases, CASE_FACE, 'l', label='Кейсы')
        + sec('numbers', NH, numbers, 'none', 'd', label='SPS Group в цифрах')
        + sec('news', WH, news, 'none', 'l', label='Пресс-центр', extra=' data-col1="224"')
        + sec('jobs', JH, jobs, 'tvoy', 'd', label='Вакансии')
        + sec('request', f'min:{QH}', req, 'pusto', 'l', label='Заявка')
        + '</main>'
        + sec('footer', FH, foot, 'none', 'd', label='Контакты и реквизиты', tag='footer', extra=' data-col1="0"') + '</div>')

CSS = '''
@font-face{font-family:Onest;src:url(%(cyr)s) format('woff2');font-weight:100 900;font-display:swap;unicode-range:U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116}
@font-face{font-family:Onest;src:url(%(lat)s) format('woff2');font-weight:100 900;font-display:swap;unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
:root{--ease:cubic-bezier(.22,1,.36,1);--green:#4FBB44;--gfill:#4FBB44;--logo:#429C39;--crb:#7D8783}
html,body{margin:0;background:#05140F;color:#EEEEEE}
html{overflow-y:scroll}
/* масштаб 1, как в Figma; только окно уже 1240 уменьшает страницу целиком вместо прокрутки вбок (скрипт в head) */
.z .pg{zoom:var(--s)}.z body{min-width:0}
.cap{line-height:18.2px!important}
body{font-family:Onest,system-ui,sans-serif;-webkit-font-smoothing:antialiased;min-width:1240px}
.sec,.hdr{container-type:inline-size}
.w{--W:min(1440px,100cqw);position:relative;width:var(--W);margin:0 auto}
.a{position:absolute;margin:0;display:block}
p.a{line-height:1.3}
a{color:inherit;text-decoration:none}
h1,h2,h3{margin:0}
.skip{position:fixed;left:16px;top:-64px;z-index:40;padding:12px 16px;background:#4FBB44;color:#05140F;font:500 16px/20px Onest,sans-serif;transition:top .2s var(--ease)}.skip:focus{top:16px}
.d{--bg:#05140F;--fg:#EEEEEE;--hd:#FFFFFF;--mut:#8F9A96;--ln:rgba(244,246,245,.08);--ln2:rgba(244,246,245,.2);--cr:rgba(244,246,245,.32);--fill:#EEEEEE;background:var(--bg);color:var(--fg)}
.l{--bg:#EEEEEE;--fg:#05140F;--hd:#05140F;--mut:#5B6662;--ln:rgba(5,20,15,.1);--ln2:rgba(5,20,15,.24);--cr:rgba(5,20,15,.4);--fill:#05140F;--green:#429C39;--slash:#3F9837;background:var(--bg);color:var(--fg)}
.h1{line-height:1!important;letter-spacing:-.04em}
.h2{line-height:1.05!important;letter-spacing:-.03em}
.h3{line-height:1.15!important;letter-spacing:-.02em}
.ey{font-size:16px;font-weight:500;line-height:20px;white-space:nowrap;color:var(--fg)}
.ey b{font-weight:500;color:var(--slash,var(--green));letter-spacing:-.06em;margin-right:2px}
.ln{background:var(--ln);z-index:2;pointer-events:none} .ln2{background:var(--ln2)} .solid{background:var(--hd)}
.x{width:16px;height:16px;pointer-events:none;z-index:2}
.x::before,.x::after{content:'';position:absolute;background:var(--cr)}
.x::before{left:0;top:7.5px;width:16px;height:1px}
.x::after{left:7.5px;top:0;width:1px;height:16px}
.xb{z-index:3}.xb::before,.xb::after{background:var(--crb)}
.hdr{position:sticky;top:0;transition:transform .35s var(--ease);z-index:20;--fg:#EEEEEE;--ln:rgba(244,246,245,.08);background:#05140F;color:#EEEEEE;border-bottom:1px solid rgba(79,187,68,.6)}
.hdr.hide{transform:translateY(-100%%)}
::selection{background:#4FBB44;color:#05140F}
.glow{position:absolute;inset:0;pointer-events:none;display:block}
.phb{overflow:hidden}.phb img{display:block;width:100%%;height:100%%;object-fit:cover}
.sheet{background:var(--bg)}
.rv .phb:not(.in),.rv .phv:not(.in){clip-path:inset(14%% 0 14%% 0)}.rv .phb.in,.rv .phv.in{animation:rvPh 1.6s var(--ease) both}.rv .phb.in img{animation:rvPhI 1.8s var(--ease) both}
@keyframes rvPh{from{clip-path:inset(14%% 0 14%% 0)}to{clip-path:inset(0 0 0 0)}}@keyframes rvPhI{from{scale:1.12}to{scale:1}}
/* появление: строки заголовков из-под строки, текст снизу на 16 px, линии слева направо */
.tl{display:block;overflow:hidden;padding-bottom:.12em;margin-bottom:-.12em}.tl>span{display:inline-block}
.rv .rvt:not(.in),.rv .rx:not(.in){opacity:0}.rv .hz:not(.in){scale:0 1}.rv .sl:not(.in) .tl>span{translate:0 110%%}
.rv .rvt.in{animation:rvUp .9s var(--ease) var(--d,0ms) both}.rv .sl.in .tl>span{animation:rvLine 1s var(--ease) calc(var(--d,0ms) + var(--i,0) * 80ms) both}
.rv .now,.rv .now img{animation:none!important}.rv .hz{transform-origin:0 50%%}.rv .hz.in{animation:rvLn 1.4s var(--ease) both}.rv .rx.in{animation:rvFade .6s var(--ease) .5s both}
@keyframes rvUp{from{opacity:0;translate:0 16px}to{opacity:1;translate:0 0}}@keyframes rvLine{from{translate:0 110%%}to{translate:0 0}}@keyframes rvLn{from{scale:0 1}to{scale:1 1}}@keyframes rvFade{from{opacity:0}to{opacity:1}}

.city{margin:0;font-size:14px;line-height:18px;color:#8F9A96;white-space:nowrap}
.logo,.biglogo{color:var(--logo)}.logo svg,.biglogo svg{display:block}
.biglogo{overflow:hidden}.biglogo svg{width:100%%;height:auto;transform:translateY(34%%);transition:transform 1.6s var(--ease)}.biglogo.in svg{transform:none}
.nav{display:flex;gap:20px;font-size:16px;font-weight:500;line-height:18px;white-space:nowrap}
@container (max-width:1420px){.nav{gap:14px}}
@container (max-width:1340px){.nav{gap:16px;font-size:14px}}
.nav a{padding:3px 0}.nav a,.tel,.fl{transition:color .2s var(--ease)}.nav a:hover,.tel:hover{color:var(--green)}
.tel{font-size:14px;font-weight:500;line-height:20px;white-space:nowrap;padding:2px 0;margin-top:-2px}
.sec{position:relative;z-index:1}
.btn{display:flex;align-items:center;justify-content:space-between;padding:4px 4px 4px 16px;box-sizing:border-box;font:500 16px/20px Onest,sans-serif;border:0;cursor:pointer;text-align:left}
.btn .t{display:block;height:20px;overflow:hidden}
.btn .t span{display:block;transition:transform .25s var(--ease)}
.btn:hover .t span{transform:translateY(-100%%)}
.btn i,.sq,.ar,.ra{position:relative;display:grid;place-items:center;overflow:hidden;flex:none}
.btn i svg,.sq svg,.ar svg,.ra svg{grid-area:1/1;transition:transform .35s var(--ease)}
.btn i svg+svg,.sq svg+svg,.ar svg+svg,.ra svg+svg{transform:translateX(-44px)}
.btn:hover i svg,.cell:hover .sq svg,.cell:hover .ar svg,.cell:hover .ra svg,.cell:focus-visible .ra svg,.cell:focus-visible .sq svg,.cell:focus-visible .ar svg{transform:translateX(44px)}
.btn:hover i svg+svg,.cell:hover .sq svg+svg,.cell:hover .ar svg+svg,.cell:hover .ra svg+svg,.cell:focus-visible .ra svg+svg,.cell:focus-visible .sq svg+svg,.cell:focus-visible .ar svg+svg{transform:none}
.btn.g{background:var(--gfill);color:#05140F}.btn.g i{background:#05140F;color:#fff}
.btn.k{background:#05140F;color:#fff}.btn.k i{background:var(--gfill);color:#05140F}
.btn.o{background:transparent;color:var(--fg);box-shadow:inset 0 0 0 1px var(--ln2)}.btn.o i{background:var(--ln);color:var(--fg)}
.btn.o{transition:background-color .25s var(--ease),color .25s var(--ease),box-shadow .25s var(--ease)}.btn.o i{transition:background-color .25s var(--ease),color .25s var(--ease)}.btn.o:hover,.btn.o:focus-visible{background:var(--gfill);color:#05140F;box-shadow:none}.btn.o:hover i,.btn.o:focus-visible i{background:#05140F;color:#fff}
.lnk{font-size:14px;font-weight:500;line-height:20px;white-space:nowrap;padding-bottom:4px;border-bottom:1px solid var(--ln2);transition:border-color .2s var(--ease),color .2s var(--ease)}
.cf{list-style:none;margin:0;padding:0;font-size:16px;color:var(--fg)}.cf li{line-height:32px}.f-dash li{position:relative;padding-left:20px}.f-dash li::before{content:'–';position:absolute;left:0;color:var(--mut)}
.lnk::after{content:'';display:inline-block;width:13px;height:10px;margin-left:8px;vertical-align:0;background:currentColor;-webkit-mask:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 18 14'><path d='M1 7H17M11 13L17 7L11 1' stroke='black' stroke-width='2' stroke-linecap='square' fill='none'/></svg>") no-repeat center/contain;mask:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 18 14'><path d='M1 7H17M11 13L17 7L11 1' stroke='black' stroke-width='2' stroke-linecap='square' fill='none'/></svg>") no-repeat center/contain}.rt{transform:translateX(-100%%)}.lnk:hover,.lnk:focus-visible{border-color:var(--green);color:var(--green)}.lnk::after{transition:background-color .2s var(--ease),transform .2s var(--ease)}.lnk:hover::after,.lnk:focus-visible::after{transform:rotate(-45deg)}
.logo-ph{box-shadow:inset 0 0 0 1px var(--ln2);display:grid;place-items:center;font-style:normal;font-size:14px;color:var(--mut)}
/* ячейка-кнопка: заливка въезжает слева и уезжает обратно влево, текст меняет цвет и отходит от линии */
.cell{z-index:1;cursor:pointer;outline:none;color:var(--fg)}
.cell::before{content:'';position:absolute;inset:0;background:var(--fill);transform:scaleX(0);transform-origin:0 50%%;transition:transform .5s var(--ease)}
.cell:hover::before,.cell:focus-visible::before{transform:scaleX(1)}
.cell p{transition:color .3s var(--ease),transform .5s var(--ease)}
.cell .nm{will-change:transform}
.cell:hover .nm,.cell:focus-visible .nm,.cell:hover .lf,.cell:focus-visible .lf{transform:translateX(20px)}
.d .cell:hover,.d .cell:focus-visible{--fg:#05140F;--hd:#05140F;--mut:#5B6662;--ln2:rgba(5,20,15,.24);--ln:rgba(5,20,15,.1)}
.l .cell:hover,.l .cell:focus-visible{--fg:#EEEEEE;--hd:#FFFFFF;--mut:#8F9A96;--ln2:rgba(244,246,245,.2);--ln:rgba(244,246,245,.08)}
.sq{position:absolute;width:40px;height:40px;box-shadow:inset 0 0 0 1px var(--ln2);color:var(--fg);transition:box-shadow .3s var(--ease),color .3s var(--ease)}
.ph{font-size:32px;font-weight:500;line-height:1.15;letter-spacing:-.02em;color:var(--hd);white-space:nowrap;display:flex;align-items:center;gap:12px}
@container (max-width:1439px){.ph{font-size:28px}}
@container (max-width:1319px){.ph{font-size:24px;gap:10px}}
@container (max-width:1339px){.vt{font-size:20px!important;margin-top:2px}}
.ar{width:20px;height:16px;color:var(--green);transition:color .3s var(--ease)}
.ra{position:absolute;width:20px;height:16px;color:var(--fg);transition:color .3s var(--ease)}
.cell:hover .sq,.cell:focus-visible .sq{transition-delay:.22s}
.d .cell:hover .ar,.d .cell:focus-visible .ar{color:#05140F}
.fl{font-size:18px;line-height:24px;white-space:nowrap}.fl:hover{color:var(--green)}
.sqb{width:48px;height:48px;display:grid;place-items:center;box-shadow:inset 0 0 0 1px var(--ln2)}
.sqb span{display:grid}
.sqb{transition:background-color .25s var(--ease),color .25s var(--ease)}.sqb:hover,.sqb:focus-visible{background:var(--gfill);color:#05140F;box-shadow:none}
.flow p{margin:0;line-height:1.3}.flow .h2{line-height:1.05}
.flow .bt{display:flex;gap:12px;margin-top:37px}
.num{font-size:64px;font-weight:500;color:var(--hd);white-space:nowrap}
.num b{font-weight:500;color:var(--green)}
.form{position:relative;z-index:1;box-sizing:border-box}
.hp{position:absolute;left:-10000px;top:0;width:1px;height:1px;overflow:hidden}
.frow{display:grid;grid-template-columns:repeat(3,1fr);align-items:start}
.fld{display:flex;flex-direction:column;gap:12px;width:calc(100%% - 20px)}
.lb{font-size:14px;line-height:18px;color:var(--mut);margin:0}
.field{display:block;width:100%%;box-sizing:border-box;border:0;border-bottom:1px solid var(--ln2);border-radius:0;background:transparent;color:var(--fg);font:400 24px/31px Onest,sans-serif;padding:4px 0 12px;margin:0;outline:none;transition:border-color .2s var(--ease)}
.field:focus{border-bottom-color:var(--fg);box-shadow:0 1px 0 var(--fg)}
.ta:focus:not(:placeholder-shown){border-bottom-color:transparent;box-shadow:none}
.field::placeholder{color:var(--mut);opacity:1}
.ta{resize:none;overflow:hidden;height:48px}
.telw{position:relative;display:block}
.telw .field{position:relative}
.ghost{position:absolute;left:0;top:0;padding:4px 0 12px;font:400 24px/31px Onest,sans-serif;white-space:pre;pointer-events:none;color:var(--mut)}
.ghost i{font-style:normal;color:transparent}.ghost b{font-weight:400}
.msg{font-size:14px;line-height:18px;color:#B3261E}.msg:empty{display:none}
.fld.err .field{border-bottom-color:#B3261E;box-shadow:0 1px 0 #B3261E}
.chips{display:flex;gap:8px}
.chip{height:40px;border:0;background:transparent;box-shadow:inset 0 0 0 1px var(--ln2);color:var(--fg);font:500 14px/18px Onest,sans-serif;cursor:pointer;transition:box-shadow .2s var(--ease),background-color .2s var(--ease),color .2s var(--ease)}
.chip:hover{box-shadow:inset 0 0 0 1px var(--fg)}
.chip[aria-pressed=true]{background:var(--fg);color:var(--bg);box-shadow:inset 0 0 0 1px var(--fg)}
.send{display:flex;align-items:center;gap:20px;margin-top:48px}
.consent{position:relative;display:flex;align-items:center;gap:12px;min-height:24px;font-size:14px;line-height:18px;color:var(--mut);cursor:pointer}
.consent input{position:absolute;left:-2px;top:50%%;width:24px;height:24px;margin:-12px 0 0;opacity:0;cursor:pointer}
.box{flex:none;position:relative;display:block;width:20px;height:20px;box-shadow:inset 0 0 0 1px var(--ln2);transition:box-shadow .2s var(--ease),background-color .2s var(--ease)}
.consent:hover .box{box-shadow:inset 0 0 0 1px var(--fg)}
.consent input:checked+.box{background:var(--fg);box-shadow:inset 0 0 0 1px var(--fg)}
.consent input:checked+.box::after{content:'';position:absolute;inset:0;background:var(--bg);-webkit-mask:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'><path d='M5 10.25l3.5 3.5 6.5-7.5' fill='none' stroke='black' stroke-width='2'/></svg>") center/20px 20px no-repeat;mask:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'><path d='M5 10.25l3.5 3.5 6.5-7.5' fill='none' stroke='black' stroke-width='2'/></svg>") center/20px 20px no-repeat}
.consent input:focus-visible+.box{outline:2px solid var(--fg);outline-offset:2px}
.consent.err{color:#B3261E}.consent.err .box{box-shadow:inset 0 0 0 1px #B3261E}
.note{margin:24px 0 0;font-size:14px;line-height:18px;color:var(--mut)}
.note.ok{color:var(--fg);font-weight:500}.note.bad{color:#B3261E}
.grain{position:fixed;inset:-96px;z-index:30;pointer-events:none;background:url("%(grain)s");opacity:.22;animation:grain 1.2s steps(1) infinite}
@keyframes grain{0%%{transform:translate(0,0)}10%%{transform:translate(-31px,-47px)}20%%{transform:translate(-63px,12px)}30%%{transform:translate(44px,-71px)}40%%{transform:translate(-14px,66px)}50%%{transform:translate(-52px,29px)}60%%{transform:translate(70px,3px)}70%%{transform:translate(8px,51px)}80%%{transform:translate(-75px,-18px)}90%%{transform:translate(37px,33px)}100%%{transform:translate(0,0)}}
#pass3d{position:fixed;inset:0;width:100vw;height:100vh;z-index:10;pointer-events:none;opacity:0;transition:opacity .3s var(--ease)}
#pass3d.on{opacity:1}.sec:focus{outline:none}

#pass-poster{position:fixed;z-index:10;pointer-events:none;left:calc(max(0px, 50vw - 720px) + 40px + (min(1440px, 100vw) - 80px) / 8 - 104px);top:calc(max(54vh, 486px) - 486px);width:242px;height:auto;transition:opacity .3s var(--ease)}
#pass-poster.off{opacity:0}
.z #pass-poster{left:calc(var(--cw) / 2 - 614px * var(--s));top:calc(max(54vh, 486px * var(--s)) - 486px * var(--s));width:calc(242px * var(--s))}
@media (prefers-reduced-motion:reduce){.grain{animation:none}.hdr{transition:none}#pass3d,#pass-poster,.biglogo svg,.btn *,.sq,.sq *,.ar *,.lnk,.chip,.ra *,.cell::before,.cell p{transition:none!important}}
'''
GRAIN = "<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n' x='0' y='0'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  1 0 0 0 0'/><feComponentTransfer><feFuncR type='discrete' tableValues='0 1'/><feFuncG type='discrete' tableValues='0 1'/><feFuncB type='discrete' tableValues='0 1'/><feFuncA type='table' tableValues='1 .2 0 .2 1'/></feComponentTransfer></filter><rect width='240' height='240' filter='url(#n)'/></svg>"
GRAIN_URI = 'data:image/svg+xml,' + __import__('urllib.parse').parse.quote(GRAIN, safe="=:/' ")

# значок вкладки: три зелёные точки из логотипа клиента на прозрачном фоне (Владимир 20:34 выбрал «В»)
_dots = re.findall(r'<path d="([^"]+)"', LOGO)[-3:]
FAVICON = 'data:image/svg+xml,' + __import__('urllib.parse').parse.quote("<svg xmlns='http://www.w3.org/2000/svg' viewBox='-6 -78 256 256'>" + ''.join(f"<path fill='#4FBB44' d='{d}'/>" for d in _dots) + '</svg>', safe="=:/' ")
# данные об организации для поисковика: только то, что написано на странице
LD = '<script type="application/ld+json">' + json.dumps({'@context': 'https://schema.org', '@type': 'Organization', 'name': 'SPS Group', 'email': 'info@gc-sps.ru', 'telephone': '+7 (473) 240-48-49', 'areaServed': 'RU',
    'contactPoint': [{'@type': 'ContactPoint', 'telephone': '+7 (473) 240-48-49', 'contactType': 'общие вопросы'}, {'@type': 'ContactPoint', 'telephone': '+7 (952) 958-08-45', 'contactType': 'подбор персонала'}, {'@type': 'ContactPoint', 'telephone': '+7 (960) 111-58-85', 'contactType': 'клининг и персонал'}]}, ensure_ascii=False) + '</script>'

def build(mode):
    out = os.path.join(ROOT, 'dist' if mode == 'dist' else 'standalone'); os.makedirs(out, exist_ok=True)
    js = subprocess.run(['npx', 'esbuild', 'src/main.js', '--bundle', '--minify', '--format=esm', '--target=es2020', '--legal-comments=none'],
                        cwd=ROOT, capture_output=True, text=True, check=True).stdout
    poster_path = os.path.join(A, 'poster.webp')
    noise = lambda f: 'data:image/png;base64,' + base64.b64encode(open(os.path.join(A, f), 'rb').read()).decode()
    if mode == 'dist':
        for f in ('onest-cyr.woff2', 'onest-lat.woff2'):
            open(os.path.join(out, f), 'wb').write(open(os.path.join(A, f), 'rb').read())
        open(os.path.join(out, 'app.js'), 'w', encoding='utf-8').write(js)
        css = CSS % {'cyr': 'onest-cyr.woff2', 'lat': 'onest-lat.woff2', 'grain': GRAIN_URI}
        poster = ''
        if os.path.exists(poster_path):
            open(os.path.join(out, 'poster.webp'), 'wb').write(open(poster_path, 'rb').read())
            poster = '<img id="pass-poster" src="poster.webp" width="242" height="662" alt="" fetchpriority="high">'
        script = '<script type="module" src="app.js"></script>'
        pre = '<link rel="preload" href="onest-cyr.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="poster.webp" as="image" fetchpriority="high">'
    else:
        b64 = lambda f: 'data:font/woff2;base64,' + base64.b64encode(open(os.path.join(A, f), 'rb').read()).decode()
        css = CSS % {'cyr': b64('onest-cyr.woff2'), 'lat': b64('onest-lat.woff2'), 'grain': GRAIN_URI}
        poster = ''
        if os.path.exists(poster_path):
            poster = '<img id="pass-poster" src="data:image/webp;base64,' + base64.b64encode(open(poster_path, 'rb').read()).decode() + '" width="242" height="662" alt="">'
        script = '<script type="module">' + js.replace('</script', '<\\/script') + '</script>'
        pre = ''
    page = f'''<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><script>(function(){{var d=document.documentElement;if(!/[?&]capture/.test(location.search)&&!matchMedia('(prefers-reduced-motion: reduce)').matches){{d.classList.add('rv');setTimeout(function(){{if(!window.__rv)d.classList.remove('rv')}},3000)}}}})()</script>
<title>SPS Group: подбор и предоставление персонала, клининг, консалтинг</title><meta name="description" content="Люди выйдут на смену. Каждый день. Подбор и предоставление персонала, клининг и HR-консалтинг в Воронеже и по всей России. 17 лет в найме, аккредитация Роструда."><meta name="theme-color" content="#05140F"><meta property="og:type" content="website"><meta property="og:locale" content="ru_RU"><meta property="og:site_name" content="SPS Group"><meta property="og:title" content="SPS Group: подбор и предоставление персонала, клининг, консалтинг"><meta property="og:description" content="Люди выйдут на смену. Каждый день. Подбор и предоставление персонала, клининг и HR-консалтинг в Воронеже и по всей России. 17 лет в найме, аккредитация Роструда."><link rel="icon" type="image/svg+xml" href="{FAVICON}">{LD}{pre}<style>{css}</style><script>(function(){{var d=document.documentElement;function z(){{var w=d.clientWidth||innerWidth,s=Math.min(1,w/1240);s=Math.round(s*1e4)/1e4;window.__s=s;d.style.setProperty('--s',s);d.style.setProperty('--cw',w+'px')}}d.classList.add('z');z();addEventListener('resize',z)}})()</script></head>
<body id="top">{BODY}<div class="grain" aria-hidden="true"></div><canvas id="pass3d" aria-hidden="true"></canvas>{poster}{script}</body></html>'''
    def photo_src(m):
        n = m.group(1); f = os.path.join(A, 'photo', n + '.webp')
        if mode == 'dist':
            os.makedirs(os.path.join(out, 'photo'), exist_ok=True)
            open(os.path.join(out, 'photo', n + '.webp'), 'wb').write(open(f, 'rb').read())
            return 'photo/' + n + '.webp'
        return 'data:image/webp;base64,' + base64.b64encode(open(f, 'rb').read()).decode()
    page = re.sub(r'\{\{PHOTO:([a-z]+)\}\}', photo_src, page)
    open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(page)
    return out, len(js)

if __name__ == '__main__':
    for m in sys.argv[1:] or ['dist', 'standalone']:
        o, n = build(m); print(m, o, 'js bytes', n)
