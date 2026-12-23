OTHER_CALC = """      <div class="calc" data-other-calc>
        <div class="field" style="margin-bottom:20px"><label>Изделие</label>
          <div class="chips" data-other-cat></div>
        </div>
        <div class="field" style="margin-bottom:20px" data-other-type-wrap><label>Тип</label>
          <div class="chips" data-other-type></div>
        </div>
        <div class="hint" data-other-rate style="margin:-4px 0 20px"></div>
        <div class="calc-row">
          <div class="field"><label>Ширина, см</label><input class="input" name="width" type="number" inputmode="numeric" value="100"><div class="err"></div></div>
          <div class="field"><label>Высота, см</label><input class="input" name="height" type="number" inputmode="numeric" value="100"><div class="err"></div></div>
        </div>
        <div class="field" style="margin-bottom:20px" data-other-colors-wrap><label>Цвет</label>
          <div class="chips" data-other-colors></div>
        </div>
        <div class="field" style="margin-bottom:20px"><label>Управление</label>
          <div class="chips" data-other-control></div>
        </div>
        <div class="field" style="margin-bottom:8px"><label>Количество, шт.</label><input class="input" name="qty" type="number" inputmode="numeric" value="1" style="max-width:120px"><div class="err"></div></div>
        <div class="breakdown" data-other-breakdown></div>
        <div class="calc-total">
          <div><div class="muted" style="font-size:14px">Итого</div><div class="sum" data-other-sum>—</div><div class="note">Изготовление и доставка от 30 рабочих дней</div></div>
          <button class="btn btn-primary" data-other-add>В корзину</button>
        </div>
        <div class="alt-actions"><a href="#" class="text-link" data-other-wa target="_blank" rel="noopener">Расчёт в WhatsApp</a></div>
      </div>
"""

CALCULATOR = """<div class="container">
  <div class="page-head">
    <div class="crumbs"><a href="index.html">Главная</a> / Калькулятор</div>
    <h1 style="font-size:clamp(34px,4vw,52px)">Калькулятор цены</h1>
    <p class="lead">Выберите изделие, введите размеры окна и параметры. Цена изделия на экране окончательная, без звонка менеджеру. Доставка считается отдельно.</p>
    <div class="chips calc-kind" role="tablist"><button class="chip active" data-kind="wood">Деревянные жалюзи</button><button class="chip" data-kind="other">Другие изделия</button></div>
  </div>
  <div class="product" style="padding-top:0" data-kind-pane="wood">
    <div class="gallery calc-gallery">
      <div class="blinds main wood-natural slat-50" data-preview><span class="tape l"></span><span class="tape r"></span><span class="label">Пример цвета</span></div>
    </div>
    <div>{calc}</div>
  </div>
  <div class="product" style="padding-top:0" data-kind-pane="other" hidden>
    <div class="gallery">
      <div class="blinds main other-main" data-other-preview></div>
      <p class="muted" style="font-size:15px;margin-top:16px">Цвет и размеры проверим в мессенджере перед оплатой.</p>
    </div>
    <div>
{other_calc}
    </div>
  </div>
</div>
"""

MEASURE = """<div class="container">
  <div class="page-head">
    <div class="crumbs"><a href="index.html">Главная</a> / Как измерить окно</div>
    <h1 style="font-size:clamp(34px,4vw,52px)">Как измерить окно для жалюзи</h1>
    <p class="lead">Выезд замерщика не нужен: понадобится только рулетка и 5 минут. Меряйте каждое окно отдельно, в сантиметрах, и записывайте сразу.</p>
  </div>
  <div class="two-col measure-layout">
    <div>
      <h3 style="margin-bottom:16px">1. Выберите, как будут висеть жалюзи</h3>
      <div class="info-grid info-grid-2" style="margin-bottom:36px">
        <div class="info-card"><svg viewBox="0 0 200 130" aria-hidden="true"><rect x="10" y="8" width="180" height="114" rx="3" fill="var(--bg-2)"/><rect x="50" y="22" width="100" height="84" fill="var(--white)" stroke="currentColor" stroke-width="2"/><g stroke="var(--wood)" stroke-width="5"><line x1="54" y1="30" x2="146" y2="30"/><line x1="54" y1="42" x2="146" y2="42"/><line x1="54" y1="54" x2="146" y2="54"/><line x1="54" y1="66" x2="146" y2="66"/><line x1="54" y1="78" x2="146" y2="78"/></g><rect x="40" y="106" width="120" height="7" rx="1.5" fill="currentColor" opacity=".25"/></svg><h3>В проём</h3><p>Жалюзи внутри оконного проёма. Аккуратно и компактно, подоконник остаётся свободным.</p></div>
        <div class="info-card"><svg viewBox="0 0 200 130" aria-hidden="true"><rect x="10" y="8" width="180" height="114" rx="3" fill="var(--bg-2)"/><rect x="60" y="30" width="80" height="76" fill="var(--white)" stroke="currentColor" stroke-width="2" opacity=".5"/><g stroke="var(--wood)" stroke-width="5"><line x1="40" y1="20" x2="160" y2="20"/><line x1="40" y1="32" x2="160" y2="32"/><line x1="40" y1="44" x2="160" y2="44"/><line x1="40" y1="56" x2="160" y2="56"/><line x1="40" y1="68" x2="160" y2="68"/><line x1="40" y1="80" x2="160" y2="80"/><line x1="40" y1="92" x2="160" y2="92"/></g><rect x="50" y="106" width="100" height="7" rx="1.5" fill="currentColor" opacity=".25"/></svg><h3>На стену</h3><p>Над окном, с запасом по бокам. Закрывает окно целиком и визуально делает его больше.</p></div>
      </div>
      <figure class="measure-fig">
        <svg viewBox="0 0 320 260" role="img" aria-label="Где мерить ширину и высоту">
          <rect x="40" y="30" width="200" height="200" rx="4" fill="none" stroke="currentColor" stroke-width="3"/>
          <line x1="140" y1="30" x2="140" y2="230" stroke="currentColor" stroke-width="2" opacity=".35"/>
          <rect x="30" y="230" width="220" height="12" rx="2" fill="currentColor" opacity=".2"/>
          <g stroke="var(--wood)" stroke-width="2" fill="var(--wood)">
            <line x1="44" y1="50" x2="236" y2="50"/><line x1="44" y1="130" x2="236" y2="130" stroke-dasharray="6 5"/><line x1="44" y1="212" x2="236" y2="212" stroke-dasharray="6 5"/>
            <line x1="270" y1="34" x2="270" y2="226"/><line x1="262" y1="34" x2="278" y2="34"/><line x1="262" y1="226" x2="278" y2="226"/>
          </g>
          <g font-size="13" fill="currentColor" font-family="inherit">
            <text x="140" y="20" text-anchor="middle">ширина: 3 замера</text>
            <text x="290" y="134" transform="rotate(90 290 134)" text-anchor="middle">высота</text>
          </g>
        </svg>
        <figcaption class="muted">Ширину меряйте вверху, посередине и внизу, высоту слева, посередине и справа.</figcaption>
      </figure>
      <h3 style="margin:36px 0 16px">2. Если жалюзи в проём</h3>
      <div class="howto">
        <div><span>1</span><p>Измерьте ширину проёма в трёх местах: вверху, посередине и внизу. Возьмите самое маленькое число и вычтите 1 см.</p></div>
        <div><span>2</span><p>Измерьте высоту от верха проёма до подоконника слева, посередине и справа. Возьмите самое маленькое число.</p></div>
        <div><span>3</span><p>Проверьте, что ручка окна, откосы и подоконник не мешают ламелям опускаться.</p></div>
      </div>
      <h3 style="margin:36px 0 16px">3. Если жалюзи на стену</h3>
      <div class="howto">
        <div><span>1</span><p>Измерьте ширину проёма и добавьте по 5–10 см с каждой стороны.</p></div>
        <div><span>2</span><p>Высоту меряйте от места крепления над окном (обычно 5–10 см выше проёма) до нужной длины: до подоконника или ниже.</p></div>
      </div>
      <h3 style="margin:36px 0 16px">4. Если жалюзи на потолок</h3>
      <div class="howto">
        <div><span>1</span><p>Ширину считайте как для стены: ширина проёма плюс 5–10 см с каждой стороны. Если окно в нише от стены до стены, измерьте нишу в трёх местах и вычтите 1 см.</p></div>
        <div><span>2</span><p>Высоту меряйте от потолка до подоконника или до нужной длины.</p></div>
      </div>
      <h3 style="margin:36px 0 16px">Чтобы не ошибиться</h3>
      <div class="howto">
        <div><span>✓</span><p>Не округляйте: 97,5 см лучше записать как есть.</p></div>
        <div><span>✓</span><p>В калькулятор вводите готовые размеры изделия, уже с учётом пунктов выше.</p></div>
        <div><span>✓</span><p>Сомневаетесь? Пришлите фото окна с размерами в WhatsApp, проверим до заказа.</p></div>
      </div>
    </div>
    <div class="calc" style="align-self:start">
      <h3 style="margin-bottom:12px">Размеры готовы?</h3>
      <p class="muted" style="margin-bottom:20px">Введите их в калькулятор и сразу увидите точную цену.</p>
      <a href="calculator.html" class="btn btn-primary btn-block">Рассчитать цену</a>
      <a href="#" class="btn btn-outline btn-block" data-wa style="margin-top:12px">Проверить размеры в WhatsApp</a>
      <button type="button" class="text-link" data-modal="consult" style="margin-top:16px">Или заказать звонок</button>
    </div>
  </div>
</div>
"""

DELIVERY = """<div class="container">
  <div class="page-head">
    <div class="crumbs"><a href="index.html">Главная</a> / Доставка и оплата</div>
    <h1 style="font-size:clamp(34px,4vw,52px)">Доставка и оплата</h1>
    <p class="lead">Все условия в одном месте.</p>
  </div>
  <div class="info-grid">
    <div class="info-card"><h3>Срок</h3><span class="big">от 30 дней</span><p>Рабочих дней на изготовление и доставку после подтверждения и оплаты заказа.</p></div>
    <div class="info-card"><h3>Установка</h3><span class="big">Сами</span><p>Своей службы монтажа у нас нет. Жалюзи несложно повесить самому или пригласить любого мастера.</p></div>
    <div class="info-card"><h3>Проверка размеров</h3><span class="big">Бесплатно</span><p>Пришлите размеры и фото окна в WhatsApp, проверим до заказа.</p></div>
  </div>
  <section class="section" style="padding-bottom:0">
    <div class="two-col">
      <div>
        <h2>Доставка</h2>
        <table class="specs">
          <tr><td>По городу</td><td>Курьером, стоимость уточнит менеджер</td></tr>
          <tr><td>По России</td><td>Транспортной компанией или СДЭК</td></tr>
          <tr><td>Самовывоз</td><td>Из шоурума, адрес уточнить</td></tr>
        </table>
      </div>
      <div>
        <h2>Оплата</h2>
        <table class="specs">
          <tr><td>Картой или СБП</td><td>По ссылке от менеджера после подтверждения заказа. Мир, Visa, Mastercard, SberPay</td></tr>
          <tr><td>Предоплата</td><td>100% при заказе: жалюзи изготавливаются по вашим размерам</td></tr>
          <tr><td>Для организаций</td><td>Счёт по реквизитам</td></tr>
          <tr><td>Чек</td><td>Электронный чек на почту или телефон</td></tr>
        </table>
      </div>
    </div>
  </section>
  <section class="section" style="padding-bottom:0">
    <h2>Возврат и обмен</h2>
    <p class="lead">Жалюзи делаются по индивидуальным размерам, поэтому возврат проходит по особым правилам. Текст условий нужно согласовать с юристом.</p>
  </section>
</div>
"""

CONTACTS = """<div class="container">
  <div class="page-head">
    <div class="crumbs"><a href="index.html">Главная</a> / Контакты</div>
    <h1 style="font-size:clamp(34px,4vw,52px)">Контакты</h1>
  </div>
  <div class="two-col">
    <div>
      <table class="specs">
        <tr><td>Телефон</td><td><a href="tel:+70000000000"><b>+7 (000) 000-00-00</b></a></td></tr>
        <tr><td>Мессенджеры</td><td><a href="#" data-wa>WhatsApp</a> · <a href="#" data-tg>Telegram</a></td></tr>
        <tr><td>Почта</td><td>hello@example.ru</td></tr>
        <tr><td>Шоурум</td><td>Город, улица, дом (уточнить)</td></tr>
        <tr><td>Часы работы</td><td>Пн–Вс 9:00–21:00</td></tr>
        <tr><td>Реквизиты</td><td>%%SELLER_NAME%%<br>ИНН %%SELLER_INN%%<br>ОГРНИП %%SELLER_OGRNIP%%</td></tr>
      </table>
      <div style="display:flex;gap:12px;margin-top:28px;flex-wrap:wrap">
        <a href="#" class="btn btn-primary" data-modal="callback">Заказать звонок</a>
        <a href="measure.html" class="btn btn-outline">Как измерить окно</a>
      </div>
    </div>
    <div class="map">Здесь будет карта шоурума</div>
  </div>
</div>
"""

CART = """<div class="container" data-cart-page>
  <div class="page-head">
    <div class="crumbs"><a href="index.html">Главная</a> / Корзина</div>
    <h1 style="font-size:clamp(34px,4vw,52px)">Корзина</h1>
  </div>
  <div data-cart-empty hidden class="thanks" style="padding-top:24px">
    <p class="lead" style="margin:0 auto 24px">Корзина пока пуста. Рассчитайте жалюзи по своим размерам и добавьте их сюда.</p>
    <a href="calculator.html" class="btn btn-primary">Рассчитать цену</a>
  </div>
  <form class="cart" data-cart data-checkout hidden novalidate>
    <div>
      <div data-cart-list></div>
      <h2 style="margin-top:48px">Оформление</h2>
      <div class="form-grid" style="margin-top:16px">
        <input class="input" name="name" placeholder="Имя" required autocomplete="name">
        <input class="input" name="phone" type="tel" placeholder="+7 (___) ___-__-__" required autocomplete="tel">
        <input class="input full" name="email" type="email" placeholder="Почта для чека" autocomplete="email">
        <input class="input full" name="address" placeholder="Адрес доставки" data-address autocomplete="street-address">
      </div>
      <h3 class="form-h">Получение</h3>
      <div class="radio-list">
        <label class="radio"><input type="radio" name="dl" value="courier" checked><div><b>Курьером по городу</b><span>Стоимость уточнит менеджер</span></div></label>
        <label class="radio"><input type="radio" name="dl" value="russia"><div><b>Доставка по России</b><span>Транспортной компанией или СДЭК. Стоимость по тарифу перевозчика</span></div></label>
        <label class="radio"><input type="radio" name="dl" value="pickup"><div><b>Самовывоз из шоурума</b><span>Бесплатно</span></div></label>
      </div>
      <h3 class="form-h">Оплата</h3>
      <div class="radio-list">
        <label class="radio"><input type="radio" name="pay" value="card" checked><div><b>Картой или СБП</b><span>Менеджер пришлёт ссылку на оплату после подтверждения заказа. Мир, Visa, Mastercard, SberPay</span></div></label>
        <label class="radio"><input type="radio" name="pay" value="invoice"><div><b>Счёт для организации</b><span>Пришлём счёт на почту</span></div></label>
      </div>
      <div class="form-grid" data-company hidden style="margin-bottom:16px">
        <input class="input" name="company" placeholder="Название организации">
        <input class="input" name="inn" placeholder="ИНН" inputmode="numeric" maxlength="12">
      </div>
      <textarea class="input" name="comment" placeholder="Комментарий к заказу"></textarea>
    </div>
    <aside class="summary">
      <h3>Ваш заказ</h3>
      <div class="row"><span>Изделий</span><span data-sum-items>0</span></div>
      <div class="row"><span>Жалюзи</span><span data-sum-goods>0 ₽</span></div>
      <div class="row" data-row-ship hidden><span>Доставка</span><span>по тарифу</span></div>
      <div class="row total"><span>Итого</span><span data-sum-total>0 ₽</span></div>
      <p class="muted" style="font-size:13px;margin-top:10px;line-height:1.45">Оплата 100% после подтверждения заказа: жалюзи изготавливаются по вашим размерам.</p>
      <label class="consent" style="margin-top:20px"><input type="checkbox" name="offer" required><span>Принимаю условия <a href="offer.html">оферты</a></span></label>
      <label class="consent" style="margin-top:8px"><input type="checkbox" name="pd" required><span>Согласен на обработку <a href="privacy.html">персональных данных</a></span></label>
      <button class="btn btn-primary btn-block" style="margin-top:18px">Оформить заказ</button>
      <div class="form-error" data-form-error></div>
    </aside>
  </form>
</div>
"""

NOTFOUND = """<div class="container notfound">
  <div class="code">404</div>
  <h1 style="font-size:40px;margin:16px 0 12px">Такой страницы нет</h1>
  <p class="lead" style="margin:0 auto 32px">Возможно, ссылка устарела. Зато калькулятор на месте.</p>
  <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap"><a href="index.html" class="btn btn-outline">На главную</a><a href="calculator.html" class="btn btn-primary">Рассчитать цену</a></div>
</div>
"""


LEGAL = """<div class="container">
  <div class="page-head">
    <div class="crumbs"><a href="index.html">Главная</a> / {title}</div>
    <h1 style="font-size:clamp(34px,4vw,52px)">{title}</h1>
    <p class="lead">Текст документа готовит юрист. Здесь будет полная редакция с реквизитами ИП.</p>
  </div>
  <div class="prose">{body}</div>
</div>
"""
PRIVACY_BODY = "<h3>Что мы собираем</h3><p>Имя, телефон, адрес и почту, которые вы оставляете в формах на сайте.</p><h3>Зачем</h3><p>Чтобы связаться с вами, изготовить и доставить заказ.</p><h3>Как долго храним</h3><p>Срок хранения и порядок отзыва согласия будут указаны в итоговой редакции.</p>"
OFFER_BODY = "<h3>Предмет договора</h3><p>Изготовление жалюзи по индивидуальным размерам и доставка.</p><h3>Оплата и сроки</h3><p>Заказ оплачивается полностью (100% предоплата) после его подтверждения, так как изделие изготавливается по индивидуальным размерам покупателя. Срок изготовления и доставки: от 30 рабочих дней после оплаты. Остальные условия будут указаны в итоговой редакции.</p><h3>Возврат</h3><p>Изделия по индивидуальным размерам возвращаются по особым правилам, которые будут описаны здесь.</p>"
