import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from layout import page, MOBILE_CALC
from pages_extra import *
SRC = os.path.dirname(os.path.abspath(__file__)) + '/'
OUT = os.path.dirname(SRC.rstrip('/')) + '/'
rd = lambda n: open(SRC + n, encoding='utf-8').read()

idx = rd('index.body.html')
idx = idx.replace('<a href="#lead" class="btn btn-light">Вызвать замерщика</a>', '<a href="#" class="btn btn-light" data-modal="measure">Вызвать замерщика</a>')
calc_end = idx.index('</section>', idx.index('id="calc"')) + len('</section>')
# Таблица «Сколько стоит под ключ» временно скрыта. Чтобы вернуть, поставьте True.
SHOW_PRICE_TABLE = False
if SHOW_PRICE_TABLE and 'id="prices"' not in idx:
    idx = idx[:calc_end] + '\n' + PRICE_TABLE + idx[calc_end:]
idx = idx.replace('<a href="#" class="btn btn-outline">Все работы</a>', '')

prod = rd('product.body.html')
prod = prod.replace('<a href="#" class="btn btn-outline wa">Отправить расчёт в WhatsApp</a>', '<button class="btn btn-outline" data-oneclick>Купить в 1 клик</button>\n          <a href="#" class="btn btn-ghost wa" data-wa-calc target="_blank" rel="noopener">Отправить расчёт в WhatsApp</a>')
prod = prod.replace('<div class="calc" data-calc>', '<div class="calc" data-calc id="calc-box" data-name="Деревянные жалюзи «Натуральный»">', 1)

s = prod.index('<div class="calc" data-calc')
e = prod.index('<div class="perks">')
calc = prod[s:e].rstrip()
calc = calc.replace(' id="calc-box" data-name="Деревянные жалюзи «Натуральный»"', ' id="calc-box" data-name="Деревянные жалюзи"')
calc = calc.replace('<button class="chip" data-val="cord">Шнур</button><button class="chip active" data-val="tape">', '<button class="chip active" data-val="cord">Шнур</button><button class="chip" data-val="tape">')

prod = prod.replace('''        <div class="product-actions">
          <button class="btn btn-outline" data-measure>Заказать с замером</button>
          <button class="btn btn-outline" data-oneclick>Купить в 1 клик</button>
          <a href="#" class="btn btn-ghost wa" data-wa-calc target="_blank" rel="noopener">Отправить расчёт в WhatsApp</a>
        </div>''', '''        <div class="alt-actions">
          <button type="button" class="text-link" data-measure>Заказать с замером</button>
          <button type="button" class="text-link" data-oneclick>Купить в 1 клик</button>
          <a href="#" class="text-link" data-wa-calc target="_blank" rel="noopener">Расчёт в WhatsApp</a>
        </div>''')

pages = {
  'index.html': page(idx, 'Ламель — деревянные жалюзи по вашим размерам', 'Деревянные жалюзи на заказ. Точная цена онлайн, бесплатный замер, монтаж за 1 день.'),
  'catalog.html': page(rd('catalog.body.html'), 'Деревянные жалюзи на заказ — каталог | Ламель', 'Каталог деревянных жалюзи: ламели 25, 35 и 50 мм, шесть оттенков дерева.', 'catalog'),
  'product.html': page(prod, 'Деревянные жалюзи «Натуральный» — цена по размерам | Ламель', 'Рассчитайте точную цену деревянных жалюзи по вашим размерам.', 'catalog',
                       mobile=MOBILE_CALC),
  'calculator.html': page(CALCULATOR.replace('{calc}', calc), 'Калькулятор цены деревянных жалюзи | Ламель', 'Точная цена деревянных жалюзи по вашим размерам за минуту.', 'calculator',
                       mobile=MOBILE_CALC),
  'measure.html': page(MEASURE, 'Бесплатный замер с образцами | Ламель', 'Замерщик приедет с образцами дерева и посчитает цену на месте.'),
  'delivery.html': page(DELIVERY, 'Доставка, монтаж и оплата | Ламель', 'Сроки изготовления, доставка, монтаж, способы оплаты и гарантия.', 'delivery'),
  'contacts.html': page(CONTACTS, 'Контакты | Ламель', 'Телефон, мессенджеры, адрес шоурума и реквизиты.', 'contacts'),
  'cart.html': page(CART, 'Корзина | Ламель', 'Оформление заказа.'),
  'privacy.html': page(LEGAL.format(title='Политика конфиденциальности', body=PRIVACY_BODY), 'Политика конфиденциальности | Ламель', 'Политика обработки персональных данных.'),
  'offer.html': page(LEGAL.format(title='Публичная оферта', body=OFFER_BODY), 'Публичная оферта | Ламель', 'Условия заказа.'),
  '404.html': page(NOTFOUND, 'Страница не найдена | Ламель', 'Страница не найдена.'),
}
for name, html in pages.items():
    open(OUT + name, 'w', encoding='utf-8').write(html)
print('built', len(pages))
