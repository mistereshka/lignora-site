# Название магазина. Рабочее, меняется здесь (и в assets/app.js -> BRAND).
# Картинки логотипа: assets/logo.svg (шапка) и assets/logo-light.svg (подвал).
BRAND = 'Lignora'

HEAD = """<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Cormorant+Garamond:wght@400;500;600&display=swap&subset=cyrillic" rel="stylesheet">
<link rel="stylesheet" href="assets/style.css">
</head>
<body class="has-mobile-bar">

<div class="topbar">
  <div class="container">
    <span class="hide-sm">Бесплатный замер с образцами · Пн–Вс 9:00–21:00</span>
    <div class="topbar-right">
      <div class="messengers"><a href="#" data-wa>WhatsApp</a><a href="#" data-tg>Telegram</a><a href="#">MAX</a></div>
      <a href="tel:+70000000000" class="topbar-phone">+7 (000) 000-00-00</a>
    </div>
  </div>
</div>

<header class="header">
  <div class="container">
    <a href="index.html" class="logo" title="%%BRAND%% — на главную"><img class="logo-img" src="assets/logo.svg" alt="%%BRAND%%" width="146" height="24"></a>
    <nav class="nav" id="site-nav">
      {nav}
      <div class="nav-extra">
        <a href="tel:+70000000000" class="nav-phone">+7 (000) 000-00-00</a>
        <span class="muted">Пн–Вс 9:00–21:00</span>
        <a href="#" class="btn btn-primary btn-block" data-modal="measure">Вызвать замерщика</a>
      </div>
    </nav>
    <div class="header-right">
      <a href="#" class="btn btn-outline btn-sm header-cta" data-modal="measure">Вызвать замерщика</a>
      <a href="tel:+70000000000" class="icon-btn phone-icon" aria-label="Позвонить">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>
      </a>
      <a href="cart.html" class="icon-btn cart-link" aria-label="Корзина">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 7h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 7Z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>
        <span class="cart-count">0</span>
      </a>
      <button class="burger" aria-label="Меню" aria-controls="site-nav" aria-expanded="false"><span></span><span></span><span></span></button>
    </div>
  </div>
</header>
"""

NAV = [
    ('catalog', 'catalog.html', 'Каталог'),
    ('calculator', 'calculator.html', 'Калькулятор'),
    ('works', 'index.html#works', 'Наши работы'),
    ('delivery', 'delivery.html', 'Доставка и оплата'),
    ('contacts', 'contacts.html', 'Контакты'),
]

FOOT = """
<footer class="footer">
  <div class="container">
    <div class="cols">
      <div><div class="logo"><img class="logo-img" src="assets/logo-light.svg" alt="%%BRAND%%" width="158" height="26"></div><p>Деревянные жалюзи и шторы по вашим размерам.</p></div>
      <div><h4>Каталог</h4><a href="catalog.html">Деревянные жалюзи</a><a href="catalog.html">Рулонные шторы</a><a href="catalog.html">Плиссе</a><a href="catalog.html">Вертикальные</a></div>
      <div><h4>Покупателям</h4><a href="calculator.html">Калькулятор</a><a href="measure.html">Бесплатный замер</a><a href="delivery.html">Доставка, монтаж и оплата</a><a href="product.html#howto">Как замерить окно</a><a href="privacy.html">Политика конфиденциальности</a></div>
      <div><h4>Контакты</h4><a href="tel:+70000000000">+7 (000) 000-00-00</a><a href="#" data-wa>WhatsApp</a><a href="#" data-tg>Telegram</a><a href="contacts.html">Адрес шоурума</a><a href="contacts.html">Пн–Вс 9:00–21:00</a></div>
    </div>
    <div class="legal"><span>ИП Фамилия И. О. · ИНН 000000000000 · ОГРНИП 000000000000000</span><span><a href="offer.html" style="display:inline">Оферта</a> · <a href="privacy.html" style="display:inline">Политика конфиденциальности</a></span></div>
  </div>
</footer>

<div class="mobile-bar{mclass}">{mobile}</div>
<script src="assets/app.js"></script>
</body>
</html>
"""

MOBILE_DEFAULT = (
    '<a href="tel:+70000000000" class="mb-item"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg><span>Позвонить</span></a>'
    '<a href="#" class="mb-item" data-wa><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-1.8-1.8l.8-1-1-2z"/></svg><span>WhatsApp</span></a>'
    '<a href="#" class="mb-item" data-tg><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M21 4 3 11l6 2 2 6 3-4 5 4z"/><path d="m9 13 8-6"/></svg><span>Telegram</span></a>'
    '<a href="#" class="mb-item mb-accent" data-modal="measure"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 17 17 3l4 4L7 21H3z"/><path d="m7 13 2 2m1-5 2 2m1-5 2 2"/></svg><span>Замер</span></a>'
)
MOBILE_CALC = '<div class="mb-sum"><span>Итого</span><b data-sum-mirror>—</b></div><button class="btn btn-primary" data-add-mirror>В корзину</button>'


def page(body, title, desc, active=None, mobile=MOBILE_DEFAULT):
    title = title.replace('Ламель', BRAND)
    nav = '\n      '.join(
        f'<a href="{href}"{" class=\"active\"" if key == active else ""}>{label}</a>' for key, href, label in NAV)
    mclass = ' mobile-bar-calc' if mobile == MOBILE_CALC else ''
    html = HEAD.format(title=title, desc=desc, nav=nav) + '\n' + body + FOOT.format(mobile=mobile, mclass=mclass)
    return html.replace('%%BRAND%%', BRAND)
