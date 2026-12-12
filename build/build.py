import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from layout import page, MOBILE_CALC
from pages_extra import *
SRC = os.path.dirname(os.path.abspath(__file__)) + '/'
OUT = os.path.dirname(SRC.rstrip('/')) + '/'
rd = lambda n: fix_colors(open(SRC + n, encoding='utf-8').read())

# ===== Цвета дерева (build/woods.py) =====
import json, re as _re
from woods import WOODS, GROUPS, DEFAULT, LEGACY, TONES, OTHERS as ALL_OTHERS, SHORT, SHOW_OTHERS
OTHERS = ALL_OTHERS if SHOW_OTHERS else []
GMAP = {g: (m, f) for g, m, f in GROUPS}
MAT_ID = {'Павловния': 'paulownia', 'Липа': 'linden'}
def _shade(hexc, k):
    c = [int(hexc[i:i+2], 16) for i in (1, 3, 5)]
    c = [max(0, min(255, round(v * k if k < 1 else v + (255 - v) * (k - 1)))) for v in c]
    return '#%02x%02x%02x' % tuple(c)
woods_js = [dict(id=i, code=c, name=n, hex=h, tone=t, mat=GMAP[g][0].lower(), fin=GMAP[g][1], g=g) for g, i, c, n, h, t in WOODS]
open(OUT + 'assets/woods.js', 'w', encoding='utf-8').write(
    '// Собирается из build/woods.py, руками не править\n'
    f'const WOODS = {json.dumps(woods_js, ensure_ascii=False)};\n'
    f"const WOOD_DEFAULT = '{DEFAULT}';\nconst WOOD_LEGACY = {json.dumps(LEGACY)};\n")
css = ['/* Собирается из build/woods.py */']
for g, i, c, n, h, t in WOODS:
    css.append(f'.wood-{i}{{--slat:{h};--slat-light:{_shade(h, 1.18)}}}.sw-{i}{{background:{h}}}')
open(OUT + 'assets/woods.css', 'w', encoding='utf-8').write('\n'.join(css) + '\n')
others_js = [dict(id=i, name=n, short=SHORT[i], group=gt, photo=ph, wood=wd, rate=r, motor=mo, colors=cl)
             for gt, _s, items in OTHERS for i, n, _d, ph, wd, r, mo, cl in items]
with open(OUT + 'assets/woods.js', 'a', encoding='utf-8') as f:
    f.write(f'const OTHERS = {json.dumps(others_js, ensure_ascii=False)};\n')

ORDER = ['lm', 'ls', 'pm', 'pt']
def color_picker():
    out = ['<div class="wood-groups" data-opt="color">',
           f'<div class="blinds color-follow wood-{DEFAULT} slat-50" data-thumb="color" data-alt="Выбранный цвет" aria-hidden="true"><span class="cf-name" data-color-follow-name></span></div>']
    for g in ORDER:
        m, f = GMAP[g]
        dots = ''.join(f'<button class="color-dot sw-{i}{" active" if i == DEFAULT else ""}" data-val="{i}" title="{n}" aria-label="{n}, {m.lower()} {f}"></button>'
                       for gg, i, c, n, h, t in WOODS if gg == g)
        out.append(f'<div class="wood-group"><div class="wg-title">{m}, {f}</div><div class="color-pick small">{dots}</div></div>')
    out.append('</div>')
    return '\n'.join(out)
dname = dict((i, n) for g, i, c, n, h, t in WOODS)[DEFAULT]
PICK_RE = _re.compile(r'<div class="field"[^>]*><label>Цвет дерева:.*?</div>\s*</div>', _re.S)
def fix_colors(html):
    html = PICK_RE.sub(lambda m_: f'<div class="field" style="margin-bottom:20px"><label>Цвет: <span class="hint" data-color-name>{dname}</span></label>\n{color_picker()}\n</div>', html)
    for old, new in LEGACY.items():
        html = html.replace(f'wood-{old}', f'wood-{new}').replace(f'sw-{old}', f'sw-{new}')
    return html

CAT_IDS = {'Алюминиевые жалюзи': 'alu', 'ПВХ-жалюзи': 'pvc', 'Тканевые жалюзи': 'fabric', 'Римские шторы': 'roman', 'Рулонные шторы': 'roller', 'Бамбуковые шторы': 'bamboo'}
CAT_SHORT = {'wood': 'Деревянные', 'alu': 'Алюминиевые', 'pvc': 'ПВХ', 'fabric': 'Тканевые', 'roman': 'Римские', 'roller': 'Рулонные', 'bamboo': 'Бамбуковые'}
def catalog_body(src):
    n = len(WOODS)
    tabs = '<button class="chip active" data-tab="all">Все</button>' + ''.join(
        f'<button class="chip" data-tab="cat:{k}">{v}</button>' for k, v in CAT_SHORT.items())
    # «Вид изделия» не дублируем: его выбирают вкладками над каталогом
    filters = '<div class="filter wood-only"><h4>Дерево: материал</h4>' + ''.join(
        f'<label><input type="checkbox" data-f="mat" value="{MAT_ID[m]}">{m}</label>' for m in ['Липа', 'Павловния']) + '</div>'
    filters += '<div class="filter wood-only"><h4>Дерево: отделка</h4>' + ''.join(
        f'<label><input type="checkbox" data-f="g" value="{g}">{GMAP[g][0]}, {GMAP[g][1]}</label>' for g in ORDER) + '</div>'
    filters += '<div class="filter wood-only"><h4>Дерево: оттенок</h4>' + ''.join(
        f'<label><input type="checkbox" data-f="tone" value="{k}">{v}</label>' for k, v in TONES) + '</div>'
    cards = []
    for g in ORDER:
        for gg, i, c, nm, h, t in WOODS:
            if gg != g: continue
            m, f = GMAP[g]
            cards.append(f'        <a href="product.html" class="card" data-cat="wood" data-mat="{MAT_ID[m]}" data-g="{g}" data-tone="{t}" data-price="0">'
                         f'<div class="blinds wood-{i} slat-50"></div><div class="swatches"><span class="swatch sw-{i}"></span></div>'
                         f'<h3>{nm}</h3><div class="meta">Деревянные жалюзи · {m.lower()}, {f}</div><div class="price"></div></a>')
    for title, sub, items in OTHERS:
        cat = CAT_IDS[title]
        for oid, name, desc, photo, wood, rate, motor, colors in items:
            img = (f'<div class="blinds" data-photo="{photo}" data-alt="{name}"></div>' if photo
                   else f'<div class="blinds wood-{wood} slat-25 no-photo" aria-hidden="true"></div>')
            nc = len(colors)
            tags = ([f'{nc} ' + ('цвет' if nc % 10 == 1 and nc != 11 else 'цвета' if nc % 10 in (2, 3, 4) and nc not in (12, 13, 14) else 'цветов')] if nc else []) + (['электропривод'] if motor else [])
            price = format(rate, ',').replace(',', '\u00a0')
            cards.append(f'        <a href="calculator.html?p={oid}" class="card card-other" data-cat="{cat}" data-price="{rate}">{img}'
                         f'<div class="swatches card-tag">{" · ".join(tags) or "по вашим размерам"}</div>'
                         f'<h3>{name}</h3><div class="meta">{desc}</div><div class="price">от {price} ₽ <small>/ м²</small></div></a>')
    if not OTHERS:
        src = (src.replace('<div class="tabs" data-tabs>', '<div class="tabs" data-tabs hidden>')
                  .replace('Каталог жалюзи и штор', 'Каталог деревянных жалюзи')
                  .replace('алюминиевые, ПВХ, тканевые, римские, рулонные и бамбуковые шторы. ', ''))
        tabs = ''
    return (src.replace('%%NCOLORS%%', str(n)).replace('%%TABS%%', tabs).replace('%%FILTERS%%', filters)
               .replace('%%CARDS%%', '\n'.join(cards)))

def other_options():
    out = []
    for title, _s, items in OTHERS:
        out.append(f'<optgroup label="{title}">' + ''.join(f'<option value="{i[0]}">{i[1]}</option>' for i in items) + '</optgroup>')
    return ''.join(out)

idx = rd('index.body.html')
if OTHERS:
    idx = _re.sub(r'<div class="blinds (wood-\w+) slat-50" data-preview style="aspect-ratio:4/3">',
                  r'<div class="blinds other-main" data-other-preview data-kind-pane="other" hidden style="aspect-ratio:4/3"></div>\n      <div class="blinds \1 slat-50" data-preview data-kind-pane="wood" style="aspect-ratio:4/3">', idx, count=1)
    _ci = idx.index('<div class="calc reveal" data-calc>')
    idx = (idx[:_ci] + '<div class="reveal">\n      <div class="chips calc-kind" role="tablist" style="margin:0 0 16px"><button class="chip active" data-kind="wood">Деревянные жалюзи</button><button class="chip" data-kind="other">Другие изделия</button></div>\n      <div data-kind-pane="other" hidden>' + OTHER_CALC + '</div>\n      <div data-kind-pane="wood">'
           + idx[_ci:].replace('<div class="calc reveal" data-calc>', '<div class="calc" data-calc>', 1))
    _ce = idx.index('</section>', idx.index('id="calc"'))
    _cc = idx.rindex('</div>', 0, _ce)  # closes container
    idx = idx[:_cc] + '</div></div>\n  ' + idx[_cc:]

idx = idx.replace('<a href="#" class="btn btn-outline">Все работы</a>', '')

prod = rd('product.body.html')
prod = prod.replace('<a href="#" class="btn btn-outline wa">Отправить расчёт в WhatsApp</a>', '<button class="btn btn-outline" data-oneclick>Купить в 1 клик</button>\n          <a href="#" class="btn btn-ghost wa" data-wa-calc target="_blank" rel="noopener">Отправить расчёт в WhatsApp</a>')
prod = prod.replace('<div class="calc" data-calc>', '<div class="calc" data-calc id="calc-box" data-name="Деревянные жалюзи">', 1)

prod = prod.replace('''        <div class="product-actions">
          <button class="btn btn-outline" data-oneclick>Купить в 1 клик</button>
          <a href="#" class="btn btn-ghost wa" data-wa-calc target="_blank" rel="noopener">Отправить расчёт в WhatsApp</a>
        </div>''', '''        <div class="alt-actions">
          <button type="button" class="text-link" data-oneclick>Купить в 1 клик</button>
          <a href="#" class="text-link" data-wa-calc target="_blank" rel="noopener">Расчёт в WhatsApp</a>
        </div>''')

s = prod.index('<div class="calc" data-calc')
e = prod.index('<div class="perks">')
calc = prod[s:e].rstrip()
calc = calc.replace(' id="calc-box" data-name="Деревянные жалюзи"', ' id="calc-box" data-name="Деревянные жалюзи"')
calc = calc.replace('<button class="chip" data-val="cord">Шнур</button><button class="chip active" data-val="tape">', '<button class="chip active" data-val="cord">Шнур</button><button class="chip" data-val="tape">')



if OTHERS:
    CALC_PAGE = CALCULATOR.replace('{other_calc}', OTHER_CALC)
else:
    CALC_PAGE = _re.sub(r'\n    <div class="chips calc-kind".*?</div>', '', CALCULATOR, count=1)
    CALC_PAGE = CALC_PAGE[:CALC_PAGE.index('  <div class="product" style="padding-top:0" data-kind-pane="other"')] + '</div>\n'
    CALC_PAGE = CALC_PAGE.replace('Выберите изделие, введите', 'Введите')
T_KIND = 'жалюзи и штор' if OTHERS else 'деревянных жалюзи'

pages = {
  'index.html': page(idx, 'Ламель — деревянные жалюзи по вашим размерам', 'Деревянные жалюзи на заказ по вашим размерам. Точная цена онлайн, доставка по России.'),
  'catalog.html': page(catalog_body(rd('catalog.body.html')), f'Каталог {T_KIND} | Ламель', 'Деревянные жалюзи из павловнии и липы, алюминиевые и ПВХ-жалюзи, тканевые, римские, рулонные и бамбуковые шторы по вашим размерам.' if OTHERS else f'Деревянные жалюзи из павловнии и липы по вашим размерам, {len(WOODS)} оттенков.', 'catalog'),
  'product.html': page(prod, 'Деревянные жалюзи «Натуральный» — цена по размерам | Ламель', 'Рассчитайте точную цену деревянных жалюзи по вашим размерам.', 'catalog',
                       mobile=MOBILE_CALC),
  'calculator.html': page(fix_colors(CALC_PAGE).replace('{calc}', calc), f'Калькулятор цены {T_KIND} | Ламель', 'Точная цена деревянных жалюзи' + (' и штор' if OTHERS else '') + ' по вашим размерам за минуту.', 'calculator',
                       mobile=MOBILE_CALC),
  'measure.html': page(MEASURE, 'Как измерить окно для жалюзи | Ламель', 'Пошаговая инструкция: как самому измерить окно рулеткой для заказа жалюзи.'),
  'delivery.html': page(DELIVERY, 'Доставка и оплата | Ламель', 'Сроки, доставка и способы оплаты.', 'delivery'),
  'contacts.html': page(CONTACTS, 'Контакты | Ламель', 'Телефон, мессенджеры, адрес шоурума и реквизиты.', 'contacts'),
  'cart.html': page(CART, 'Корзина | Ламель', 'Оформление заказа.'),
  'privacy.html': page(LEGAL.format(title='Политика конфиденциальности', body=PRIVACY_BODY), 'Политика конфиденциальности | Ламель', 'Политика обработки персональных данных.'),
  'offer.html': page(LEGAL.format(title='Публичная оферта', body=OFFER_BODY), 'Публичная оферта | Ламель', 'Условия заказа.'),
  'partners.html': page(rd('partners.body.html'), 'Дизайнерам интерьера | Ламель', 'Партнёрская программа Lignora для дизайнеров интерьера и архитекторов: рекомендуйте деревянные жалюзи клиентам и получайте процент с каждого заказа.', 'partners').replace('</body>', open(SRC + 'partners.script.html', encoding='utf-8').read() + '</body>'),
  '404.html': page(NOTFOUND, 'Страница не найдена | Ламель', 'Страница не найдена.'),
}
import hashlib
VER = {a: hashlib.md5(open(OUT + a, 'rb').read()).hexdigest()[:8] for a in ('assets/style.css', 'assets/woods.css', 'assets/woods.js', 'assets/app.js')}
for name, html in pages.items():
    html = fix_colors(html)
    for a, v in VER.items():
        html = html.replace(f'"{a}"', f'"{a}?v={v}"')
    open(OUT + name, 'w', encoding='utf-8').write(html)
print('built', len(pages))
