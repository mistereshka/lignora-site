// Примерные ставки. Заменить на прайс поставщика.
const RATES = {
  slat: { 25: 4200, 35: 4800, 50: 5400 },          // ₽ за м²
  color: { natural: 0, oak: 0, honey: 0, walnut: 0.05, white: 0.1, graphite: 0.1 },
  ladder: { cord: 0, tape: 0.15 },                 // тесьма +15%
  control: { cord: 0, wand: 600, motor: 9000 },    // ₽ за изделие
  minArea: 0.6,                                    // м², меньше считаем как 0,6
  install: 600,                                    // ₽ за изделие
  limits: { w: [30, 240], h: [40, 300], qty: [1, 50] },
  ref: { w: 100, h: 150 }                          // размер для «цены от» в карточках
};
// Контакты: заменить на настоящие
const BRAND = 'Lignora'; // рабочее название, меняется здесь и в build (layout.py)
const CONTACT = { phone: '+70000000000', wa: '70000000000', tg: 'lamel_shop' };

const COLOR_NAMES = { natural: 'Натуральный', oak: 'Светлый дуб', honey: 'Мёд', walnut: 'Орех', white: 'Белёный', graphite: 'Графит' };
const SLAT_NAMES = { 25: '25 мм', 35: '35 мм', 50: '50 мм' };
const CONTROL_NAMES = { cord: 'шнур', wand: 'трость', motor: 'электропривод' };
const MOUNT_NAMES = { opening: 'в проём', sash: 'на створку', wall: 'на стену', ceiling: 'на потолок' };
const fmt = n => Math.round(n).toLocaleString('ru-RU') + ' ₽';

function store(key, val) {
  try {
    if (val === undefined) return JSON.parse(localStorage.getItem(key));
    localStorage.setItem(key, JSON.stringify(val));
  } catch (e) { return null; }
}

function toast(text) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = text;
  t.classList.add('show');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('show'), 2800);
}

function getCart() { return (store('cart') || []).filter(i => i && i.w && i.h); }
function updateCartCount() {
  const n = getCart().reduce((s, i) => s + (i.qty || 1), 0);
  document.querySelectorAll('.cart-count').forEach(el => { el.textContent = n; el.style.display = n ? 'flex' : 'none'; });
}

/* Цена одного изделия без монтажа */
function unitPrice(o) {
  const area = Math.max((o.w / 100) * (o.h / 100), RATES.minArea);
  const base = area * RATES.slat[o.slat];
  const extras = base * ((RATES.color[o.color] || 0) + (RATES.ladder[o.ladder] || 0));
  const control = RATES.control[o.control] || 0;
  return { area, base, extras, control, one: base + extras + control };
}
function describe(o) {
  return `${o.w}×${o.h} см, ${COLOR_NAMES[o.color]}, ламель ${SLAT_NAMES[o.slat]}, ${o.ladder === 'tape' ? 'тесьма' : 'шнур'}, управление: ${CONTROL_NAMES[o.control] || 'шнур'}`;
}
function productUrl(o) {
  const q = new URLSearchParams({ color: o.color, slat: o.slat, ladder: o.ladder });
  if (o.w) { q.set('w', o.w); q.set('h', o.h); }
  return 'product.html?' + q.toString();
}

/* Ссылки на мессенджеры */
function waLink(text) { return `https://wa.me/${CONTACT.wa}` + (text ? `?text=${encodeURIComponent(text)}` : ''); }
function initContacts() {
  document.querySelectorAll('[data-wa]').forEach(a => { a.href = waLink(); a.target = '_blank'; a.rel = 'noopener'; });
  document.querySelectorAll('[data-tg]').forEach(a => { a.href = `https://t.me/${CONTACT.tg}`; a.target = '_blank'; a.rel = 'noopener'; });
}

/* Параметры товара из ссылки */
function readParams() {
  const p = new URLSearchParams(location.search);
  const o = {};
  if (COLOR_NAMES[p.get('color')]) o.color = p.get('color');
  if (SLAT_NAMES[p.get('slat')]) o.slat = p.get('slat');
  if (['cord', 'tape'].includes(p.get('ladder'))) o.ladder = p.get('ladder');
  const w = parseInt(p.get('w')), h = parseInt(p.get('h'));
  if (w) o.w = w; if (h) o.h = h;
  return o;
}
function applyParams(root) {
  const o = readParams();
  ['color', 'slat', 'ladder'].forEach(k => {
    if (!o[k]) return;
    const g = root.querySelector(`[data-opt=${k}]`); if (!g) return;
    g.querySelectorAll('[data-val]').forEach(b => b.classList.toggle('active', b.dataset.val === String(o[k])));
  });
  if (o.w) root.querySelector('[name=width]').value = o.w;
  if (o.h) root.querySelector('[name=height]').value = o.h;
  return o;
}
function setProductTitle(st) {
  const t = document.querySelector('[data-title]');
  if (!t) return;
  const name = `Деревянные жалюзи «${COLOR_NAMES[st.color]}»`;
  t.textContent = name;
  const c = document.querySelector('[data-crumb]');
  if (c) c.textContent = `${COLOR_NAMES[st.color]}, ${st.ladder === 'tape' ? 'тесьма' : 'шнур'}, ${SLAT_NAMES[st.slat]}`;
  const box = document.getElementById('calc-box');
  if (box) box.dataset.name = name;
  document.title = `${name} — цена по размерам | ${BRAND}`;
}

function initCalc(root) {
  if (document.querySelector('[data-title]')) applyParams(root);
  const state = { slat: '50', color: 'natural', ladder: 'cord', control: 'cord', side: 'left', install: true, mount: 'opening' };
  const w = root.querySelector('[name=width]');
  const h = root.querySelector('[name=height]');
  const qty = root.querySelector('[name=qty]');
  const mount = root.querySelector('[name=mount]');
  const preview = document.querySelectorAll('[data-preview]');
  const addBtns = [...root.querySelectorAll('[data-add]'), ...document.querySelectorAll('[data-add-mirror]')];

  root.querySelectorAll('[data-opt]').forEach(group => {
    const act = group.querySelector('.active');
    if (act) state[group.dataset.opt] = act.dataset.val;
    group.querySelectorAll('[data-val]').forEach(b => { b.type = 'button'; b.setAttribute('aria-pressed', b.classList.contains('active')); });
    group.addEventListener('click', e => {
      const btn = e.target.closest('[data-val]');
      if (!btn) return;
      group.querySelectorAll('[data-val]').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
      btn.classList.add('active'); btn.setAttribute('aria-pressed', 'true');
      state[group.dataset.opt] = btn.dataset.val;
      render();
    });
  });
  const inst = root.querySelector('[name=install]');
  if (inst) { state.install = inst.checked; inst.addEventListener('change', () => { state.install = inst.checked; render(); }); }
  if (mount) { state.mount = mount.value; mount.addEventListener('change', () => { state.mount = mount.value; render(); }); }
  [w, h, qty].forEach(el => el && el.addEventListener('input', render));

  function check(el, [min, max], unit) {
    const raw = el.value.trim();
    const v = Number(raw);
    const err = el.parentElement.querySelector('.err');
    const ok = raw !== '' && Number.isFinite(v) && v >= min && v <= max && (unit !== 'шт.' || Number.isInteger(v));
    el.classList.toggle('error', !ok);
    el.setAttribute('aria-invalid', !ok);
    if (err) err.textContent = ok ? '' : (unit === 'шт.' ? `Целое число от ${min} до ${max}` : `От ${min} до ${max} ${unit}`);
    return ok ? v : null;
  }

  function render() {
    const wv = check(w, RATES.limits.w, 'см');
    const hv = check(h, RATES.limits.h, 'см');
    const q = (qty && qty.type !== 'hidden') ? check(qty, RATES.limits.qty, 'шт.') : 1;
    preview.forEach(p => {
      p.className = p.className.replace(/wood-\w+|slat-\d+/g, '').replace(/\s+/g, ' ').trim() + ` wood-${state.color} slat-${state.slat}`;
      p.querySelectorAll('.tape').forEach(t => (t.style.display = state.ladder === 'tape' ? '' : 'none'));
      photoForColor(p, state.color, 0);
    });
    document.querySelectorAll('[data-thumb=color]').forEach(t => { t.className = t.className.replace(/wood-\w+/g, '').trim() + ` wood-${state.color}`; photoForColor(t, state.color, 0); });
    const nameEl = root.querySelector('[data-color-name]');
    if (nameEl) nameEl.textContent = COLOR_NAMES[state.color];
    if (root.id === 'calc-box') setProductTitle(state);
    const sumEls = [...root.querySelectorAll('[data-sum]'), ...document.querySelectorAll('[data-sum-mirror]')];
    const bd = root.querySelector('[data-breakdown]');

    if (wv === null || hv === null || q === null) {
      root._last = null;
      sumEls.forEach(el => (el.textContent = '—'));
      if (bd) bd.innerHTML = '<div class="bd-note">Проверьте размеры и количество, чтобы увидеть цену.</div>';
      addBtns.forEach(b => (b.disabled = true));
      return;
    }
    addBtns.forEach(b => (b.disabled = false));
    const o = { w: wv, h: hv, slat: state.slat, color: state.color, ladder: state.ladder, control: state.control };
    const u = unitPrice(o);
    const install = state.install ? RATES.install * q : 0;
    const total = u.one * q + install;
    sumEls.forEach(el => (el.textContent = fmt(total)));
    if (bd) {
      const small = (wv / 100) * (hv / 100) < RATES.minArea;
      bd.innerHTML = `
        <div><span>Изделие ${wv}×${hv} см${small ? ' <em>(считаем от 0,6 м²)</em>' : `, ${u.area.toFixed(2).replace('.', ',')} м²`}</span><span>${fmt(u.base)}</span></div>
        ${u.extras ? `<div><span>Цвет и тесьма</span><span>${fmt(u.extras)}</span></div>` : ''}
        ${u.control ? `<div><span>Управление</span><span>${fmt(u.control)}</span></div>` : ''}
        ${q > 1 ? `<div><span>Цена за штуку</span><span>${fmt(u.one)} × ${q}</span></div>` : ''}
        ${install ? `<div><span>Монтаж</span><span>${fmt(install)}</span></div>` : ''}`;
    }
    root._last = { ...o, side: state.side, mount: state.mount, qty: q, install: !!state.install, one: u.one, total };
    root.querySelectorAll('[data-wa-calc]').forEach(a => (a.href = waLink(`Здравствуйте. Мой расчёт на сайте: деревянные жалюзи ${describe(o)}, ${q} шт. Итого ${fmt(total)}.`)));
    document.querySelectorAll('[data-detail]').forEach(a => (a.href = productUrl(o)));
  }
  root._summary = () => root._last ? `${describe(root._last)}, ${root._last.qty} шт. · ${fmt(root._last.total)}` : '';

  root.querySelectorAll('[data-add]').forEach(btn => btn.addEventListener('click', () => add()));
  document.querySelectorAll('[data-add-mirror]').forEach(btn => btn.addEventListener('click', () => add()));
  function add() {
    render();
    if (!root._last) return toast('Проверьте размеры');
    const cart = getCart();
    cart.push({ ...root._last, name: root.dataset.name || 'Деревянные жалюзи' });
    store('cart', cart);
    updateCartCount();
    toast('Добавлено в корзину');
  }
  root.querySelectorAll('[data-oneclick]').forEach(btn => btn.addEventListener('click', () => openModal('oneclick', root._summary())));
  root.querySelectorAll('[data-measure]').forEach(btn => btn.addEventListener('click', () => openModal('measure', root._summary())));
  render();
}

/* Карточки товаров: ссылка с параметрами и цена по формуле калькулятора */
function initCards() {
  document.querySelectorAll('a.card[href^="product.html"]').forEach(card => {
    const b = card.querySelector('.blinds'); if (!b) return;
    const color = (b.className.match(/wood-(\w+)/) || [])[1] || 'natural';
    const slat = (b.className.match(/slat-(\d+)/) || [])[1] || '50';
    const ladder = b.querySelector('.tape') ? 'tape' : 'cord';
    const o = { color, slat, ladder, control: 'cord', ...RATES.ref };
    const price = Math.round(unitPrice(o).one);
    card.href = productUrl({ color, slat, ladder });
    if (card.dataset.price) card.dataset.price = price;
    const pr = card.querySelector('.price');
    if (pr) pr.innerHTML = `от ${fmt(price)} <small>/ окно 100×150</small>`;
  });
}


/* ===== Фото ===== */
const IMG = 'assets/img/';
const PHOTOS = {
  natural: ['detail-1.jpg', 'wood-light.jpg'], oak: ['wood-light.jpg', 'detail-1.jpg'], honey: ['detail-2.jpg', 'wood-light.jpg'],
  walnut: ['own-walnut.jpg', 'own-walnut-detail.jpg', 'wood-dark.jpg'], white: ['wood-light.jpg', 'detail-1.jpg'], graphite: ['wood-dark.jpg']
};
// оттенок фото под цвет дерева, пока нет снимков каждого цвета
const PHOTO_FILTER = { natural: '', oak: 'brightness(1.08) saturate(.9)', honey: 'saturate(1.15) sepia(.12)', walnut: '',
  white: 'saturate(.3) brightness(1.3) contrast(.9)', graphite: 'grayscale(.85) brightness(.72)' };
const colorOf = el => (el.className.match(/wood-(\w+)/) || [])[1];
function setPhoto(el, file, filter, alt) {
  let img = el.querySelector(':scope > img.photo');
  if (!img) {
    img = document.createElement('img'); img.className = 'photo'; img.loading = el.closest('.hero') ? 'eager' : 'lazy'; img.decoding = 'async';
    img.addEventListener('error', () => { img.remove(); el.classList.remove('has-photo'); });
    img.addEventListener('load', () => el.classList.add('loaded'));
    el.prepend(img);
  }
  if (!img.src.endsWith(IMG + file)) img.src = IMG + file;
  img.style.filter = filter || '';
  img.alt = alt || el.dataset.alt || '';
  el.classList.add('has-photo');
}
function photoForColor(el, color, n) {
  const list = PHOTOS[color] || PHOTOS.natural;
  setPhoto(el, list[(n || 0) % list.length], PHOTO_FILTER[color], 'Деревянные жалюзи, ' + (COLOR_NAMES[color] || '').toLowerCase());
}
function initPhotos() {
  const seen = {};
  document.querySelectorAll('.blinds').forEach(el => {
    if (el.dataset.photo) return setPhoto(el, el.dataset.photo, '', el.dataset.alt);
    const c = colorOf(el) || 'natural';
    if (el.dataset.thumb === 'color' || el.hasAttribute('data-preview')) return photoForColor(el, c, 0);
    seen[c] = (seen[c] || 0) + 1;
    photoForColor(el, c, seen[c] - 1);
  });
}

/* Телефон: маска +7 (___) ___-__-__ и проверка 10 цифр */
function phoneDigits(v) {
  let d = v.replace(/\D/g, '');
  if (d.length && (d[0] === '7' || d[0] === '8')) d = d.slice(1);
  return d.slice(0, 10);
}
function formatPhone(d) {
  if (!d) return '';
  let s = '+7 (' + d.slice(0, 3);
  if (d.length >= 3) s += ') ' + d.slice(3, 6);
  if (d.length >= 6) s += '-' + d.slice(6, 8);
  if (d.length >= 8) s += '-' + d.slice(8, 10);
  return s;
}
document.addEventListener('input', e => {
  const el = e.target;
  if (!(el instanceof HTMLInputElement) || el.type !== 'tel') return;
  el.value = formatPhone(phoneDigits(el.value));
  el.setCustomValidity('');
  el.classList.remove('error');
});
function validateForm(form) {
  let ok = true;
  form.querySelectorAll('input[type=tel]').forEach(el => {
    const good = phoneDigits(el.value).length === 10;
    el.setCustomValidity(good ? '' : 'Введите номер полностью: 10 цифр после +7');
    el.classList.toggle('error', !good);
    if (!good) ok = false;
  });
  if (!form.checkValidity()) { form.reportValidity(); return false; }
  return ok;
}
function setMinDates(scope) {
  const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  const today = d.toISOString().slice(0, 10);
  scope.querySelectorAll('input[type=date]').forEach(i => (i.min = today));
}

/* ===== Модальные окна ===== */
const MODALS = {
  measure: { title: 'Бесплатный замер', text: 'Замерщик приедет с образцами дерева, поможет выбрать и посчитает точную цену на месте.', btn: 'Вызвать замерщика', fields: `
      <input class="input" name="name" placeholder="Ваше имя" required autocomplete="name">
      <input class="input" name="phone" type="tel" placeholder="+7 (___) ___-__-__" required autocomplete="tel">
      <input class="input" name="address" placeholder="Адрес" autocomplete="street-address">
      <div class="form-grid"><input class="input" type="date" name="date" aria-label="Дата замера"><select class="select" name="time" aria-label="Время"><option>9:00–12:00</option><option>12:00–15:00</option><option>15:00–18:00</option><option>18:00–21:00</option></select></div>
      <select class="select" name="windows" aria-label="Количество окон"><option>1 окно</option><option>2 окна</option><option>3 окна</option><option>4 и больше</option></select>` },
  callback: { title: 'Перезвоним за 15 минут', text: 'Оставьте телефон, и мы ответим на любые вопросы в рабочее время.', btn: 'Жду звонка', fields: `
      <input class="input" name="name" placeholder="Ваше имя" autocomplete="name">
      <input class="input" name="phone" type="tel" placeholder="+7 (___) ___-__-__" required autocomplete="tel">` },
  oneclick: { title: 'Купить в 1 клик', text: 'Оставьте телефон. Менеджер перезвонит, уточнит детали и оформит заказ.', btn: 'Оформить', fields: `
      <input class="input" name="phone" type="tel" placeholder="+7 (___) ___-__-__" required autocomplete="tel">` }
};
let lastFocus = null;
function openModal(kind, summary) {
  const m = MODALS[kind] || MODALS.measure;
  let el = document.getElementById('modal');
  if (!el) {
    el = document.createElement('div');
    el.id = 'modal'; el.className = 'modal'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'modal-title');
    document.body.appendChild(el);
    el.addEventListener('click', e => { if (e.target === el || e.target.closest('.modal-close')) closeModal(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
  }
  lastFocus = document.activeElement;
  el.innerHTML = `<div class="modal-box"><button type="button" class="modal-close" aria-label="Закрыть">×</button>
    <h3 id="modal-title">${m.title}</h3><p>${m.text}</p>
    ${summary ? `<div class="modal-calc"><span>Ваш расчёт</span>${summary}</div>` : ''}
    <form novalidate>${m.fields}
      ${summary ? `<input type="hidden" name="calc" value="${summary.replace(/"/g, '&quot;')}">` : ''}
      <label class="consent"><input type="checkbox" required><span>Согласен на обработку <a href="privacy.html">персональных данных</a></span></label>
      <button class="btn btn-primary btn-block">${m.btn}</button>
    </form></div>`;
  setMinDates(el);
  el.querySelector('form').addEventListener('submit', e => {
    e.preventDefault();
    if (!validateForm(e.target)) return;
    el.querySelector('.modal-box').innerHTML = `<button type="button" class="modal-close" aria-label="Закрыть">×</button>
      <div class="thanks" style="padding:16px 0"><div class="ico">✓</div><h3>Заявка принята</h3><p>Перезвоним в течение 15 минут в рабочее время.</p></div>`;
  });
  el.classList.add('open');
  document.body.style.overflow = 'hidden';
  const first = el.querySelector('input:not([type=hidden])'); if (first) setTimeout(() => first.focus(), 50);
}
function closeModal() {
  const el = document.getElementById('modal');
  if (!el || !el.classList.contains('open')) return;
  el.classList.remove('open');
  document.body.style.overflow = '';
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-modal]');
  if (t) { e.preventDefault(); closeNav(); openModal(t.dataset.modal); }
});

/* ===== Меню ===== */
function closeNav() {
  const nav = document.querySelector('.nav'), burger = document.querySelector('.burger');
  if (nav) nav.classList.remove('open');
  if (burger) { burger.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }
  document.body.classList.remove('nav-open');
}

/* ===== Фильтры каталога ===== */
function initCatalog() {
  const grid = document.querySelector('[data-products]');
  if (!grid) return;
  const cards = [...grid.querySelectorAll('.card')];
  const inputs = [...document.querySelectorAll('[data-f]')];
  const pmin = document.querySelector('[data-price=min]');
  const pmax = document.querySelector('[data-price=max]');
  const sort = document.querySelector('[data-sort]');
  const count = document.querySelector('[data-count]');
  const empty = document.querySelector('[data-empty]');
  let tab = 'all';
  const word = n => n % 10 === 1 && n % 100 !== 11 ? 'модель' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'модели' : 'моделей');

  function apply() {
    const sel = {};
    inputs.filter(i => i.checked).forEach(i => (sel[i.dataset.f] = sel[i.dataset.f] || []).push(i.value));
    const lo = parseFloat(pmin.value) || 0, hi = parseFloat(pmax.value) || Infinity;
    let shown = 0;
    cards.forEach(c => {
      let ok = Object.entries(sel).every(([k, v]) => v.includes(c.dataset[k]));
      const p = +c.dataset.price;
      ok = ok && p >= lo && p <= hi;
      if (tab !== 'all') { const [k, v] = tab.split(':'); ok = ok && c.dataset[k] === v; }
      c.hidden = !ok; if (ok) shown++;
    });
    const mode = sort.selectedIndex;
    const sorted = [...cards].sort((a, b) => mode === 1 ? a.dataset.price - b.dataset.price : mode === 2 ? b.dataset.price - a.dataset.price : cards.indexOf(a) - cards.indexOf(b));
    sorted.forEach(c => grid.appendChild(c));
    count.textContent = `${shown} ${word(shown)}`;
    empty.hidden = shown > 0;
  }
  inputs.forEach(i => i.addEventListener('change', apply));
  [pmin, pmax].forEach(i => i.addEventListener('input', apply));
  sort.addEventListener('change', apply);
  document.querySelector('[data-tabs]').addEventListener('click', e => {
    const c = e.target.closest('[data-tab]'); if (!c) return;
    tab = c.dataset.tab; apply();
  });
  document.querySelectorAll('[data-reset]').forEach(b => b.addEventListener('click', () => {
    inputs.forEach(i => (i.checked = false)); pmin.value = pmax.value = ''; tab = 'all';
    document.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('active', x.dataset.tab === 'all'));
    apply();
  }));
  apply();
}

/* ===== Корзина ===== */
function initCart() {
  const list = document.querySelector('[data-cart-list]');
  if (!list) return;
  const form = document.querySelector('[data-checkout]');
  const val = name => (form.querySelector(`[name=${name}]:checked`) || {}).value;
  // старые позиции без цены за штуку
  const norm = i => {
    i.qty = Math.min(RATES.limits.qty[1], Math.max(1, parseInt(i.qty) || 1));
    if (!i.one) i.one = (i.total - (i.install ? RATES.install * i.qty : 0)) / i.qty;
    return i;
  };

  function render() {
    const cart = getCart().map(norm);
    store('cart', cart);
    const emptyEl = document.querySelector('[data-cart-empty]');
    form.hidden = !cart.length; emptyEl.hidden = !!cart.length;
    const dl = val('dl') || 'install', pay = val('pay') || 'card';
    const withInstall = dl === 'install';
    list.innerHTML = cart.map((i, n) => {
      const line = i.one * i.qty + (withInstall && i.install ? RATES.install * i.qty : 0);
      return `
      <div class="cart-item">
        <a href="${productUrl(i)}" class="blinds wood-${i.color} slat-${i.slat}" aria-label="Открыть товар">${i.ladder === 'tape' ? '<span class="tape l"></span><span class="tape r"></span>' : ''}</a>
        <div><h3>${i.name || 'Деревянные жалюзи'}${(i.name || '').includes(COLOR_NAMES[i.color]) ? '' : ' · ' + COLOR_NAMES[i.color]}</h3>
          <div class="opts">${i.w}×${i.h} см · ламель ${SLAT_NAMES[i.slat]} · ${i.ladder === 'tape' ? 'тесьма' : 'шнур'} · управление: ${CONTROL_NAMES[i.control] || 'шнур'}${i.side ? (i.side === 'right' ? ', справа' : ', слева') : ''}${i.mount ? ' · крепление ' + (MOUNT_NAMES[i.mount] || '') : ''}${i.install ? (withInstall ? ' · с монтажом' : ' · без монтажа') : ''}</div>
          <div class="qty" role="group" aria-label="Количество">
            <button type="button" data-q="-1" data-i="${n}" aria-label="Меньше" ${i.qty <= 1 ? 'disabled' : ''}>−</button><span>${i.qty} шт.</span><button type="button" data-q="1" data-i="${n}" aria-label="Больше">+</button>
          </div></div>
        <div class="right"><div class="sum">${fmt(line)}</div><div class="per">${fmt(i.one)} / шт.</div><button type="button" class="link remove" data-remove="${n}">Удалить</button></div>
      </div>`;
    }).join('');
    list.querySelectorAll('.blinds').forEach(b => photoForColor(b, colorOf(b), 0));
    const goods = cart.reduce((s, i) => s + i.one * i.qty, 0);
    const inst = withInstall ? cart.reduce((s, i) => s + (i.install ? RATES.install * i.qty : 0), 0) : 0;
    const total = goods + inst;
    const qty = cart.reduce((s, i) => s + i.qty, 0);
    document.querySelector('[data-sum-items]').textContent = `${qty} шт.`;
    document.querySelector('[data-sum-goods]').textContent = fmt(goods);
    document.querySelector('[data-sum-install]').textContent = fmt(inst);
    document.querySelector('[data-row-install]').hidden = !inst;
    document.querySelector('[data-row-ship]').hidden = !(dl === 'courier' || dl === 'russia');
    document.querySelector('[data-sum-total]').textContent = fmt(total);
    document.querySelector('[data-row-pre]').hidden = pay !== 'pre';
    document.querySelector('[data-sum-pre]').textContent = fmt(total / 2);
    document.querySelector('[data-company]').hidden = pay !== 'invoice';
    form.querySelectorAll('[data-company] input').forEach(i => (i.required = pay === 'invoice'));
    const addr = form.querySelector('[data-address]');
    addr.hidden = dl === 'pickup'; addr.required = dl !== 'pickup';
    addr.placeholder = dl === 'russia' ? 'Город и адрес или пункт выдачи' : dl === 'courier' ? 'Адрес доставки' : 'Адрес доставки и монтажа';
    updateCartCount();
  }
  list.addEventListener('click', e => {
    const cart = getCart().map(norm);
    const r = e.target.closest('[data-remove]');
    if (r) { cart.splice(+r.dataset.remove, 1); store('cart', cart); return render(); }
    const q = e.target.closest('[data-q]');
    if (q) {
      const it = cart[+q.dataset.i]; if (!it) return;
      it.qty = Math.min(RATES.limits.qty[1], Math.max(1, it.qty + +q.dataset.q));
      store('cart', cart); render();
    }
  });
  form.addEventListener('change', e => { if (e.target.name === 'dl' || e.target.name === 'pay') render(); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const err = document.querySelector('[data-form-error]');
    if (!getCart().length) { err.textContent = 'Корзина пуста. Добавьте изделие, чтобы оформить заказ.'; return; }
    if (!validateForm(form)) return;
    err.textContent = '';
    const num = 'Л-' + String(Date.now()).slice(-6);
    store('cart', []);
    updateCartCount();
    document.querySelector('[data-cart-page]').innerHTML = `<div class="thanks"><div class="ico">✓</div><h1 style="font-size:44px;margin-bottom:12px">Спасибо за заказ</h1>
      <p class="lead" style="margin:0 auto 12px">Номер заказа <b>${num}</b>. Менеджер позвонит в течение 15 минут, чтобы подтвердить детали.</p>
      <p class="muted" style="margin-bottom:32px">Изготовление 5 рабочих дней после подтверждения.</p><a href="index.html" class="btn btn-outline">На главную</a></div>`;
    window.scrollTo(0, 0);
  });
  render();
}

/* ===== Cookie ===== */
function initCookie() {
  if (store('cookie-ok')) return;
  const b = document.createElement('div');
  b.className = 'cookie';
  b.innerHTML = `<p>Сайт использует cookie, чтобы запоминать корзину. <a href="privacy.html">Подробнее</a></p><button type="button" class="btn btn-outline btn-sm">Хорошо</button>`;
  b.querySelector('button').addEventListener('click', () => { store('cookie-ok', 1); b.remove(); });
  document.body.appendChild(b);
}

document.addEventListener('DOMContentLoaded', () => {
  const burger = document.querySelector('.burger');
  const nav = document.querySelector('.nav');
  if (burger) burger.addEventListener('click', () => {
    const open = !nav.classList.contains('open');
    nav.classList.toggle('open', open);
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    document.body.classList.toggle('nav-open', open);
  });
  if (nav) nav.addEventListener('click', e => { if (e.target.closest('a') && !e.target.closest('[data-modal]')) closeNav(); });

  const header = document.querySelector('.header');
  const onScroll = () => header && header.classList.toggle('scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  initContacts();
  initCards();
  initPhotos();
  document.querySelectorAll('[data-calc]').forEach(initCalc);
  updateCartCount();
  setMinDates(document);

  const ft = document.querySelector('.filter-toggle');
  if (ft) ft.addEventListener('click', () => document.querySelector('.filters').classList.toggle('open'));

  // миниатюры меняют главное фото
  const main = document.querySelector('.gallery .main');
  document.querySelectorAll('.thumbs .blinds').forEach(t => {
    t.setAttribute('role', 'button'); t.tabIndex = 0;
    const pick = () => {
      document.querySelectorAll('.thumbs .blinds').forEach(x => x.classList.remove('active'));
      t.classList.add('active');
      if (!main) return;
      const cls = t.className.match(/wood-\w+|slat-\d+/g) || [];
      main.className = main.className.replace(/wood-\w+|slat-\d+/g, '').replace(/\s+/g, ' ').trim() + ' ' + cls.join(' ');
      const ti = t.querySelector('img.photo');
      if (ti) setPhoto(main, ti.getAttribute('src').replace(IMG, ''), ti.style.filter, ti.alt);
    };
    t.addEventListener('click', pick);
    t.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
  });

  document.querySelectorAll('form[data-lead]').forEach(f => {
    f.noValidate = true;
    f.addEventListener('submit', e => {
      e.preventDefault();
      if (!validateForm(f)) return;
      toast('Спасибо. Перезвоним в течение 15 минут.');
      f.reset();
    });
  });

  document.querySelectorAll('.tabs').forEach(tabs => tabs.addEventListener('click', e => {
    const c = e.target.closest('.chip');
    if (!c) return;
    tabs.querySelectorAll('.chip').forEach(x => x.classList.remove('active'));
    c.classList.add('active');
  }));

  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }), { threshold: 0.12 }) : null;
  document.querySelectorAll('.reveal').forEach(el => io ? io.observe(el) : el.classList.add('in'));

  initCatalog();
  initCart();
  initCookie();
});
