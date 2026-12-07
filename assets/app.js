// Примерные ставки. Заменить на прайс поставщика.
const RATES = {
  slat: { 50: 7000 },                              // ₽ за м². У поставщика ламель 50 мм
  color: {},                                       // наценка за цвет, доля. У поставщика все цвета по одной цене
  ladder: { cord: 0, tape: 0 },                    // тесьма 25 мм входит в цену
  control: { cord: 0, wand: 600, motor: 12300, alice: 18800 },    // ₽ за изделие
  minArea: 0.6,                                    // м², меньше считаем как 0,6
  limits: { w: [30, 240], h: [40, 300], qty: [1, 50] },
  ref: { w: 100, h: 100 }                          // размер для «цены от» в карточках
};
// Контакты: заменить на настоящие
const BRAND = 'Lignora'; // рабочее название, меняется здесь и в build (layout.py)
const CONTACT = { phone: '+70000000000', wa: '70000000000', tg: 'lamel_shop' };
// Куда уходят заказы и заявки: адрес Cloudflare Worker (worker/telegram-worker.js), он пересылает их в Telegram.
// Пока пусто, вместо отправки покупателю открывается WhatsApp с готовым текстом заказа.
const ORDER_ENDPOINT = '';

// Цвета дерева: список в assets/woods.js (собирается из build/woods.py)
const COLOR_NAMES = Object.fromEntries(WOODS.map(w => [w.id, w.name]));
const WOOD_INFO = Object.fromEntries(WOODS.map(w => [w.id, `${w.mat}, ${w.fin}`]));
const normColor = c => WOOD_LEGACY[c] || (COLOR_NAMES[c] ? c : WOOD_DEFAULT);
const SLAT_NAMES = { 25: '25 мм', 35: '35 мм', 50: '50 мм' };  // 25 и 35 только для старых ссылок
const CONTROL_NAMES = { cord: 'шнур', wand: 'трость', motor: 'электропривод', alice: 'электропривод + Алиса' };
const MOUNT_NAMES = { opening: 'в проём', sash: 'на створку', wall: 'на стену', ceiling: 'на потолок' };
const woodActive = () => { const p = document.querySelector('[data-kind-pane=wood]'); return !p || !p.hidden; };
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

function getCart() { return (store('cart') || []).filter(i => i && i.w && i.h).map(i => i.pid ? i : ({ ...i, color: normColor(i.color) })); }
function updateCartCount() {
  const n = getCart().reduce((s, i) => s + (i.qty || 1), 0);
  document.querySelectorAll('.cart-count').forEach(el => { el.textContent = n; el.style.display = n ? 'flex' : 'none'; });
}

/* Цена одного изделия */
function unitPrice(o) {
  const area = Math.max((o.w / 100) * (o.h / 100), RATES.minArea);
  const base = area * RATES.slat[o.slat];
  const extras = base * ((RATES.color[o.color] || 0) + (RATES.ladder[o.ladder] || 0));
  const control = RATES.control[o.control] || 0;
  return { area, base, extras, control, one: base + extras + control };
}
function describe(o) {
  return `${o.w}×${o.h} см, ${COLOR_NAMES[o.color]} (${WOOD_INFO[o.color]}), ламель ${SLAT_NAMES[o.slat]}, ${o.ladder === 'tape' ? 'тесьма' : 'шнур'}, управление: ${CONTROL_NAMES[o.control] || 'шнур'}`;
}
function productUrl(o) {
  const q = new URLSearchParams({ color: o.color, slat: o.slat, ladder: o.ladder });
  if (o.control && o.control !== 'cord') q.set('control', o.control);
  if (o.w) { q.set('w', o.w); q.set('h', o.h); }
  return 'product.html?' + q.toString();
}

/* ===== Отправка заказов и заявок ===== */
function leadText(kind, f) {
  const lines = [kind];
  if (f.name) lines.push('Имя: ' + f.name);
  if (f.phone) lines.push('Телефон: ' + f.phone);
  if (f.email) lines.push('Почта: ' + f.email);
  (f.extra || []).forEach(l => l && lines.push(l));
  return lines.join('\n');
}
// { ok: true }, если заявка ушла. Без адреса открывает WhatsApp с тем же текстом (ok: false).
// При ошибке сети ничего не открывает: вызывающий показывает ссылку url на WhatsApp.
async function sendLead(kind, f, waWin) {
  const text = leadText(kind, f);
  if (ORDER_ENDPOINT) {
    try {
      const r = await fetch(ORDER_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind, text, page: location.pathname, hp: f.hp || '' }) });
      if (r.ok) return { ok: true };
    } catch (e) { /* ниже запасной путь */ }
  }
  const url = waLink('Здравствуйте. ' + text);
  if (!ORDER_ENDPOINT) { if (waWin && !waWin.closed) waWin.location = url; else window.open(url, '_blank', 'noopener'); }
  return { ok: false, url };
}
const waFallback = url => `Не получилось отправить заявку. <a href="${url}" target="_blank" rel="noopener" class="text-link">Отправьте её в WhatsApp</a>, текст уже готов.`;
// Окно для WhatsApp открываем сразу по клику, иначе браузер его заблокирует
const preopenWa = () => ORDER_ENDPOINT ? null : window.open('about:blank', '_blank');
const formVal = (form, n) => ((form.querySelector(`[name=${n}]`) || {}).value || '').trim();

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
  if (p.get('color')) o.color = normColor(p.get('color'));
  if (RATES.slat[p.get('slat')]) o.slat = p.get('slat');
  if (['cord', 'tape'].includes(p.get('ladder'))) o.ladder = p.get('ladder');
  if (CONTROL_NAMES[p.get('control')]) o.control = p.get('control');
  const w = parseInt(p.get('w')), h = parseInt(p.get('h'));
  if (w) o.w = w; if (h) o.h = h;
  return o;
}
function applyParams(root) {
  const o = readParams();
  ['color', 'slat', 'ladder', 'control'].forEach(k => {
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
  if (c) c.textContent = `${COLOR_NAMES[st.color]}, ${WOOD_INFO[st.color]}, ${st.ladder === 'tape' ? 'тесьма' : 'шнур'}, ${SLAT_NAMES[st.slat]}`;
  const box = document.getElementById('calc-box');
  if (box) box.dataset.name = name;
  document.title = `${name} — цена по размерам | ${BRAND}`;
}

function initCalc(root) {
  if (document.querySelector('[data-title]')) applyParams(root);
  const state = { slat: '50', color: WOOD_DEFAULT, ladder: 'tape', control: 'cord', side: 'left', mount: 'opening' };
  const w = root.querySelector('[name=width]');
  const h = root.querySelector('[name=height]');
  const qty = root.querySelector('[name=qty]');
  const mount = root.querySelector('[name=mount]');
  const preview = document.querySelectorAll('[data-preview]');
  const addBtns = [...root.querySelectorAll('[data-add]'), ...(woodActive() ? document.querySelectorAll('[data-add-mirror]') : [])];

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
    syncThumbs(state.color);
    document.querySelectorAll('[data-thumb=color]').forEach(t => { t.className = t.className.replace(/wood-\w+/g, '').trim() + ` wood-${state.color}`; photoForColor(t, state.color, 0); });
    const nameEl = root.querySelector('[data-color-name]');
    if (nameEl) nameEl.textContent = `${COLOR_NAMES[state.color]} · ${WOOD_INFO[state.color]}`;
    root.querySelectorAll('[data-color-follow-name]').forEach(e => (e.textContent = COLOR_NAMES[state.color]));
    if (root.id === 'calc-box') setProductTitle(state);
    const sumEls = [...root.querySelectorAll('[data-sum]'), ...(woodActive() ? document.querySelectorAll('[data-sum-mirror]') : [])];
    if (woodActive()) document.querySelectorAll('[data-add-mirror]').forEach(b => (b.disabled = false));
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
    const total = u.one * q;
    sumEls.forEach(el => (el.textContent = fmt(total)));
    if (bd) {
      const small = (wv / 100) * (hv / 100) < RATES.minArea;
      bd.innerHTML = `
        <div><span>Изделие ${wv}×${hv} см${small ? ' <em>(считаем от 0,6 м²)</em>' : `, ${u.area.toFixed(2).replace('.', ',')} м²`}</span><span>${fmt(u.base)}</span></div>
        ${u.extras ? `<div><span>Цвет и тесьма</span><span>${fmt(u.extras)}</span></div>` : ''}
        ${u.control ? `<div><span>Управление</span><span>${fmt(u.control)}</span></div>` : ''}
        ${q > 1 ? `<div><span>Цена за штуку</span><span>${fmt(u.one)} × ${q}</span></div>` : ''}`;
    }
    root._last = { ...o, side: state.side, mount: state.mount, qty: q, one: u.one, total };
    root.querySelectorAll('[data-wa-calc]').forEach(a => (a.href = waLink(`Здравствуйте. Мой расчёт на сайте: деревянные жалюзи ${describe(o)}, ${q} шт. Итого ${fmt(total)}.`)));
    document.querySelectorAll('[data-detail]').forEach(a => (a.href = productUrl(o)));
  }
  root._summary = () => root._last ? `${describe(root._last)}, ${root._last.qty} шт. · ${fmt(root._last.total)}` : '';

  root.querySelectorAll('[data-add]').forEach(btn => btn.addEventListener('click', () => add()));
  document.querySelectorAll('[data-add-mirror]').forEach(btn => btn.addEventListener('click', () => { if (woodActive()) add(); }));
  function add() {
    render();
    if (!root._last) return toast('Проверьте размеры');
    const cart = getCart();
    const cname = COLOR_NAMES[root._last.color];
    const name = (root.dataset.name || '').includes(cname) ? root.dataset.name : `Деревянные жалюзи «${cname}»`;
    cart.push({ ...root._last, name });
    store('cart', cart);
    updateCartCount();
    location.href = 'cart.html';
  }
  root.querySelectorAll('[data-oneclick]').forEach(btn => btn.addEventListener('click', () => openModal('oneclick', root._summary())));
  render();
}

/* Фото «на объекте» показываем только у того цвета, который на них снят */
function syncThumbs(color) {
  const box = document.querySelector('.thumbs'); if (!box) return;
  let shown = 0;
  box.querySelectorAll('.blinds').forEach(t => {
    const off = !!t.dataset.for && t.dataset.for !== color;
    t.hidden = off; if (!off) shown++;
    if (off && t.classList.contains('active')) { t.classList.remove('active'); const c = box.querySelector('[data-thumb=color]'); if (c) c.classList.add('active'); }
  });
  box.hidden = shown < 2;
}

/* Карточки товаров: ссылка с параметрами и цена по формуле калькулятора */
function initCards() {
  document.querySelectorAll('a.card[href^="product.html"]').forEach(card => {
    const b = card.querySelector('.blinds'); if (!b) return;
    const color = normColor((b.className.match(/wood-(\w+)/) || [])[1]);
    const slat = (b.className.match(/slat-(\d+)/) || [])[1] || '50';
    const ladder = 'tape';
    const o = { color, slat, ladder, control: 'cord', ...RATES.ref };
    const price = Math.round(unitPrice(o).one);
    card.href = productUrl({ color, slat, ladder });
    if (card.dataset.price) card.dataset.price = price;
    const pr = card.querySelector('.price');
    if (pr) pr.innerHTML = `от ${fmt(price)} <small>/ м²</small>`;
    const h = card.querySelector('h3'); if (h) h.textContent = COLOR_NAMES[color];
    const m = card.querySelector('.meta'); if (m) m.textContent = WOOD_INFO[color][0].toUpperCase() + WOOD_INFO[color].slice(1);
  });
}


/* ===== Другие изделия (assets/woods.js: OTHERS) ===== */
const OTHER_BY_ID = Object.fromEntries(OTHERS.map(p => [p.id, p]));
const OTHER_CONTROL = { cord: 'ручное', motor: 'электропривод', alice: 'электропривод + Алиса' };
function otherPrice(o) {
  const p = OTHER_BY_ID[o.pid];
  const area = Math.max((o.w / 100) * (o.h / 100), RATES.minArea);
  const base = area * p.rate;
  const control = RATES.control[o.control] || 0;
  return { area, base, control, one: base + control };
}
function otherDescribe(o) {
  const p = OTHER_BY_ID[o.pid] || { name: o.name || 'Изделие' };
  return `${p.name}, ${o.w}×${o.h} см${o.colorName ? ', цвет: ' + o.colorName : ''}, управление: ${OTHER_CONTROL[o.control] || 'ручное'}`;
}
function otherImg(p, cls) {
  return p.photo ? `<div class="blinds ${cls}" data-photo="${p.photo}" data-alt="${p.name}"></div>` : `<div class="blinds ${cls} wood-${p.wood} slat-25"></div>`;
}
function otherCartLine(i, n) {
  const p = OTHER_BY_ID[i.pid] || { name: i.name };
  return `
      <div class="cart-item">
        <a href="calculator.html?p=${i.pid}" class="blinds ${p.photo ? '' : 'wood-' + p.wood + ' slat-25'}" ${p.photo ? `data-photo="${p.photo}"` : ''} aria-label="Открыть расчёт"></a>
        <div><h3>${p.name}</h3>
          <div class="opts">${i.w}×${i.h} см${i.colorName ? ' · ' + i.colorName : ''} · управление: ${OTHER_CONTROL[i.control] || 'ручное'}</div>
          <div class="qty" role="group" aria-label="Количество">
            <button type="button" data-q="-1" data-i="${n}" aria-label="Меньше" ${i.qty <= 1 ? 'disabled' : ''}>−</button><span>${i.qty} шт.</span><button type="button" data-q="1" data-i="${n}" aria-label="Больше">+</button>
          </div></div>
        <div class="right"><div class="sum">${fmt(i.one * i.qty)}</div><div class="per">${fmt(i.one)} / шт.</div><button type="button" class="link remove" data-remove="${n}">Удалить</button></div>
      </div>`;
}
function initOther() {
  const root = document.querySelector('[data-other-calc]');
  const tabs = document.querySelectorAll('[data-kind]');
  const panes = document.querySelectorAll('[data-kind-pane]');
  const show = k => {
    tabs.forEach(t => t.classList.toggle('active', t.dataset.kind === k));
    panes.forEach(p => (p.hidden = p.dataset.kindPane !== k));
    const wi = document.querySelector(`[data-kind-pane=${k}] [name=width]`);
    if (wi) wi.dispatchEvent(new Event('input', { bubbles: true }));
  };
  tabs.forEach(t => t.addEventListener('click', () => show(t.dataset.kind)));
  if (!root) return;
  const w = root.querySelector('[name=width]'), h = root.querySelector('[name=height]'), qty = root.querySelector('[name=qty]');
  const colorsEl = root.querySelector('[data-other-colors]'), ctrlEl = root.querySelector('[data-other-control]');
  const catEl = root.querySelector('[data-other-cat]'), typeEl = root.querySelector('[data-other-type]');
  const preview = document.querySelector('[data-other-preview]');
  const cats = [...new Set(OTHERS.map(p => p.group))];
  const st = { pid: OTHERS[0].id, color: '', control: 'cord' };
  const pid = new URLSearchParams(location.search).get('p');
  if (pid && OTHER_BY_ID[pid]) { st.pid = pid; show('other'); }
  const chips = (el, items, cur, onPick) => {
    el.innerHTML = items.map(([v, t]) => `<button type="button" class="chip${v === cur ? ' active' : ''}" data-val="${v}">${t}</button>`).join('');
    el.onclick = e => { const b = e.target.closest('[data-val]'); if (!b) return; el.querySelectorAll('.chip').forEach(c => c.classList.toggle('active', c === b)); onPick(b.dataset.val); };
  };
  const catName = c => c.replace(/ (жалюзи|шторы)$/, '').replace('-жалюзи', '');
  function setup() {
    const p = OTHER_BY_ID[st.pid];
    chips(catEl, cats.map(c => [c, catName(c)]), p.group, c => { st.pid = OTHERS.find(x => x.group === c).id; setup(); });
    const types = OTHERS.filter(x => x.group === p.group);
    root.querySelector('[data-other-type-wrap]').hidden = types.length < 2;
    chips(typeEl, types.map(x => [x.id, x.short]), p.id, v => { st.pid = v; setup(); });
    st.color = p.colors[0] || '';
    if (!p.motor) st.control = 'cord';
    chips(colorsEl, p.colors.map(c => [c, c]), st.color, v => { st.color = v; render(); });
    root.querySelector('[data-other-colors-wrap]').hidden = !p.colors.length;
    const ctr = [['cord', 'Ручное']].concat(p.motor ? [['motor', 'Электропривод'], ['alice', 'Электропривод + Алиса']] : []);
    chips(ctrlEl, ctr, st.control, v => { st.control = v; render(); });
    root.querySelector('[data-other-rate]').textContent = `${p.name} · ${fmt(p.rate)} за м²`;
    if (p.photo) {
      preview.className = preview.className.replace(/\s*(wood-\S+|slat-\d+)/g, '');
      setPhoto(preview, p.photo, '', p.name);
    } else {
      preview.querySelectorAll('img.photo').forEach(i => i.remove());
      preview.classList.remove('has-photo', 'loaded');
      preview.className = preview.className.replace(/\s*(wood-\S+|slat-\d+)/g, '') + ` wood-${p.wood} slat-25`;
    }
    if (/calculator\.html$/.test(location.pathname) && !document.querySelector('[data-kind-pane=other]').hidden) history.replaceState(null, '', `calculator.html?p=${p.id}`);
    render();
  }
  const num = (el, [min, max]) => { const v = +el.value; const ok = Number.isInteger(v) && v >= min && v <= max; el.classList.toggle('error', !ok); el.nextElementSibling && (el.nextElementSibling.textContent = ok ? '' : `От ${min} до ${max}`); return ok ? v : null; };
  let last = null;
  function render() {
    const wv = num(w, RATES.limits.w), hv = num(h, RATES.limits.h), q = num(qty, RATES.limits.qty);
    const sum = root.querySelector('[data-other-sum]'), bd = root.querySelector('[data-other-breakdown]'), add = root.querySelector('[data-other-add]');
    const mine = !woodActive();
    const mirrors = mine ? document.querySelectorAll('[data-sum-mirror]') : [], mAdd = mine ? document.querySelectorAll('[data-add-mirror]') : [];
    if (wv === null || hv === null || q === null) { last = null; sum.textContent = '—'; bd.innerHTML = ''; add.disabled = true; mirrors.forEach(m => (m.textContent = '—')); mAdd.forEach(b => (b.disabled = true)); return; }
    add.disabled = false; mAdd.forEach(b => (b.disabled = false));
    const o = { pid: st.pid, w: wv, h: hv, colorName: st.color, control: st.control };
    const u = otherPrice(o);
    const small = (wv / 100) * (hv / 100) < RATES.minArea;
    sum.textContent = fmt(u.one * q); mirrors.forEach(m => (m.textContent = fmt(u.one * q)));
    bd.innerHTML = `<div><span>Изделие ${wv}×${hv} см${small ? ' <em>(считаем от 0,6 м²)</em>' : `, ${u.area.toFixed(2).replace('.', ',')} м²`}</span><span>${fmt(u.base)}</span></div>
      ${u.control ? `<div><span>Управление</span><span>${fmt(u.control)}</span></div>` : ''}
      ${q > 1 ? `<div><span>Цена за штуку</span><span>${fmt(u.one)} × ${q}</span></div>` : ''}`;
    last = { ...o, name: OTHER_BY_ID[o.pid].name, qty: q, one: u.one, total: u.one * q };
    root.querySelector('[data-other-wa]').href = waLink(`Здравствуйте. Мой расчёт на сайте: ${otherDescribe(o)}, ${q} шт. Итого ${fmt(last.total)}.`);
  }
  [w, h, qty].forEach(i => i.addEventListener('input', render));
  const addOther = () => {
    render(); if (!last) return toast('Проверьте размеры');
    const cart = getCart(); cart.push(last); store('cart', cart); updateCartCount(); location.href = 'cart.html';
  };
  root.querySelector('[data-other-add]').addEventListener('click', addOther);
  document.querySelectorAll('[data-add-mirror]').forEach(b => b.addEventListener('click', () => { if (!woodActive()) addOther(); }));
  setup();
}

/* ===== Фото ===== */
const IMG = 'assets/img/';
const IMG_V = '?v=hq5'; // поменять при замене фото, чтобы браузер не брал старые из кэша
// Один снимок ламелей на каждый цвет (assets/img/slat-<id>.jpg)
const PHOTOS = Object.fromEntries(WOODS.map(w => [w.id, [`slat-${w.id}.jpg`]]));
const PHOTO_FILTER = {};
const colorOf = el => (el.className.match(/wood-(\w+)/) || [])[1];
const REDUCE_MOTION = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
function newPhotoImg(el) {
  const img = document.createElement('img'); img.className = 'photo'; img.decoding = 'async';
  img.loading = el.closest('.hero') ? 'eager' : 'lazy';
  return img;
}
function setPhoto(el, file, filter, alt) {
  const url = IMG + file + IMG_V;
  const all = el.querySelectorAll(':scope > img.photo');
  const cur = all[all.length - 1];
  const label = alt || el.dataset.alt || '';
  el.classList.add('has-photo');
  if (cur && cur.dataset.url === url) { cur.style.filter = filter || ''; cur.alt = label; return; }
  // Смена фото: новое «опускается» сверху, как жалюзи, поверх старого
  // Смена фото при выборе цвета (калькулятор, товар): «шторка». При первой загрузке анимации нет
  if (cur && el.classList.contains('loaded') && !REDUCE_MOTION) {
    const nx = newPhotoImg(el); nx.loading = 'eager';
    nx.className = 'photo swap'; nx.dataset.url = url; nx.style.filter = filter || ''; nx.alt = label;
    nx.addEventListener('error', () => nx.remove());
    nx.addEventListener('load', () => {
      requestAnimationFrame(() => requestAnimationFrame(() => nx.classList.add('in')));
      setTimeout(() => {
        let p = nx.previousElementSibling;
        while (p) { const prev = p.previousElementSibling; if (p.matches('img.photo')) p.remove(); p = prev; }
        nx.classList.remove('swap', 'in');
      }, 800);
    }, { once: true });
    nx.src = url;
    cur.after(nx);
    return;
  }
  let img = cur;
  if (!img) {
    img = newPhotoImg(el);
    img.addEventListener('error', () => { img.remove(); el.classList.remove('has-photo'); });
    img.addEventListener('load', () => el.classList.add('loaded'));
    el.prepend(img);
  }
  img.dataset.url = url; img.src = url;
  img.style.filter = filter || '';
  img.alt = label;
}
function photoForColor(el, color, n) {
  color = normColor(color);
  const list = PHOTOS[color];
  setPhoto(el, list[(n || 0) % list.length], PHOTO_FILTER[color], 'Деревянные жалюзи, ' + (COLOR_NAMES[color] || '').toLowerCase());
}
function initPhotos() {
  const seen = {};
  document.querySelectorAll('.blinds').forEach(el => {
    if (el.dataset.photo) return setPhoto(el, el.dataset.photo, '', el.dataset.alt);
    if (el.classList.contains('no-photo')) return;
    const c = normColor(colorOf(el));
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
  consult: { title: 'Консультация', text: 'Менеджер перезвонит, поможет выбрать изделие и проверит ваши размеры.', btn: 'Жду звонка', fields: `
      <input class="input" name="name" placeholder="Ваше имя" required autocomplete="name">
      <input class="input" name="phone" type="tel" placeholder="+7 (___) ___-__-__" required autocomplete="tel">
      <select class="select" name="windows" aria-label="Количество окон"><option>1 окно</option><option>2 окна</option><option>3 окна</option><option>4 и больше</option></select>` },
  callback: { title: 'Перезвоним за 15 минут', text: 'Оставьте телефон, и мы ответим на любые вопросы в рабочее время.', btn: 'Жду звонка', fields: `
      <input class="input" name="name" placeholder="Ваше имя" autocomplete="name">
      <input class="input" name="phone" type="tel" placeholder="+7 (___) ___-__-__" required autocomplete="tel">` },
  oneclick: { title: 'Купить в 1 клик', text: 'Оставьте телефон. Менеджер перезвонит, уточнит детали и оформит заказ.', btn: 'Оформить', fields: `
      <input class="input" name="phone" type="tel" placeholder="+7 (___) ___-__-__" required autocomplete="tel">` }
};
let lastFocus = null;
function openModal(kind, summary) {
  const m = MODALS[kind] || MODALS.consult;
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
  el.querySelector('form').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target;
    if (!validateForm(f)) return;
    const w = preopenWa();
    const btn = f.querySelector('button'); btn.disabled = true;
    const res = await sendLead(m.title, { name: formVal(f, 'name'), phone: formVal(f, 'phone'),
      extra: [formVal(f, 'windows') && 'Окон: ' + formVal(f, 'windows'), summary && 'Расчёт: ' + summary] }, w);
    el.querySelector('.modal-box').innerHTML = `<button type="button" class="modal-close" aria-label="Закрыть">×</button>
      <div class="thanks" style="padding:16px 0">` + (res.ok
        ? `<div class="ico">✓</div><h3>Заявка принята</h3><p>Перезвоним в течение 15 минут в рабочее время.</p></div>`
        : ORDER_ENDPOINT ? `<h3>Заявка не ушла</h3><p>${waFallback(res.url)}</p></div>`
        : `<div class="ico">✓</div><h3>Осталось отправить</h3><p>Мы открыли WhatsApp с текстом заявки. Нажмите там «Отправить».</p></div>`);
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
  const CAT_TITLES = { wood: 'Деревянные жалюзи', alu: 'Алюминиевые жалюзи', pvc: 'ПВХ-жалюзи', fabric: 'Тканевые жалюзи', roman: 'Римские шторы', roller: 'Рулонные шторы', bamboo: 'Бамбуковые шторы' };
  const WOOD_PREVIEW = 7;
  // Телефон и планшет: фильтры выезжают панелью снизу
  const panel = document.querySelector('.filters');
  let fcount = null;
  if (panel) {
    panel.insertAdjacentHTML('afterbegin', '<div class="filters-head"><b>Фильтры</b><button type="button" class="filters-close" aria-label="Закрыть">×</button></div>');
    panel.insertAdjacentHTML('beforeend', '<div class="filters-foot"><button type="button" class="link" data-reset>Сбросить</button><button type="button" class="btn btn-primary" data-filters-done>Показать</button></div>');
    fcount = panel.querySelector('[data-filters-done]');
    const close = () => { panel.classList.remove('open'); document.body.classList.remove('filters-open'); };
    panel.querySelector('.filters-close').addEventListener('click', close);
    fcount.addEventListener('click', close);
    panel.addEventListener('click', e => { if (e.target === panel) close(); });
  }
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
    // Вкладка «Все» без фильтров: разделы по видам, у дерева только первые оттенки
    grid.querySelectorAll('.cat-head, .cat-more').forEach(x => x.remove());
    const grouped = tab === 'all' && new Set(cards.map(c => c.dataset.cat)).size > 1 && !Object.keys(sel).length && !pmin.value && !pmax.value && mode === 0;
    grid.classList.toggle('grouped', grouped);
    if (grouped) {
      const seen = {};
      cards.forEach(c => {
        const k = c.dataset.cat;
        const n = (seen[k] = (seen[k] || 0) + 1);
        const total = cards.filter(x => x.dataset.cat === k).length;
        if (n === 1) {
          const h = document.createElement('div');
          h.className = 'cat-head';
          h.innerHTML = `<h2>${CAT_TITLES[k] || k}</h2>` + (k === 'wood' && total > WOOD_PREVIEW ? `<button type="button" class="text-link" data-goto="${k}">Все ${total} оттенков →</button>` : `<span class="muted">${total} ${word(total)}</span>`);
          grid.insertBefore(h, c);
        }
        if (k === 'wood' && n > WOOD_PREVIEW) c.hidden = true;
        if (k === 'wood' && n === total && total > WOOD_PREVIEW) {
          const m = document.createElement('button');
          m.type = 'button'; m.className = 'cat-more'; m.dataset.goto = 'wood';
          m.innerHTML = `<b>+${total - WOOD_PREVIEW}</b><span>оттенков дерева</span><em>Показать все →</em>`;
          grid.insertBefore(m, c.nextSibling);
        }
      });
    }
    count.textContent = `${shown} ${word(shown)}`;
    if (fcount) fcount.textContent = `Показать ${shown} ${word(shown)}`;
    empty.hidden = shown > 0;
  }
  const setTab = t => {
    tab = t;
    document.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('active', x.dataset.tab === tab));
    apply();
    const tabsEl = document.querySelector('[data-tabs]');
    if (tabsEl) window.scrollTo({ top: tabsEl.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' });
  };
  grid.addEventListener('click', e => {
    const g = e.target.closest('[data-goto]'); if (!g) return;
    e.preventDefault(); setTab('cat:' + g.dataset.goto);
  });
  inputs.forEach(i => i.addEventListener('change', apply));
  [pmin, pmax].forEach(i => i.addEventListener('input', apply));
  sort.addEventListener('change', apply);
  document.querySelector('[data-tabs]').addEventListener('click', e => {
    const c = e.target.closest('[data-tab]'); if (!c) return;
    tab = c.dataset.tab; apply();
  });
  const qcat = new URLSearchParams(location.search).get('cat');
  if (qcat && document.querySelector(`[data-tab="cat:${qcat}"]`)) {
    tab = 'cat:' + qcat;
    document.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('active', x.dataset.tab === tab));
  }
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
    if (!i.one) i.one = i.total / i.qty;
    return i;
  };

  function render() {
    const cart = getCart().map(norm);
    store('cart', cart);
    const emptyEl = document.querySelector('[data-cart-empty]');
    form.hidden = !cart.length; emptyEl.hidden = !!cart.length;
    const dl = val('dl') || 'courier', pay = val('pay') || 'card';
    list.innerHTML = cart.map((i, n) => {
      const line = i.one * i.qty;
      if (i.pid) return otherCartLine(i, n);
      return `
      <div class="cart-item">
        <a href="${productUrl(i)}" class="blinds wood-${i.color} slat-${i.slat}" aria-label="Открыть товар">${i.ladder === 'tape' ? '<span class="tape l"></span><span class="tape r"></span>' : ''}</a>
        <div><h3>${i.name || 'Деревянные жалюзи'}${(i.name || '').includes(COLOR_NAMES[i.color]) ? '' : ' · ' + COLOR_NAMES[i.color]}</h3>
          <div class="opts">${WOOD_INFO[i.color] ? WOOD_INFO[i.color][0].toUpperCase() + WOOD_INFO[i.color].slice(1) + ' · ' : ''}${i.w}×${i.h} см · ламель ${SLAT_NAMES[i.slat]} · ${i.ladder === 'tape' ? 'тесьма' : 'шнур'} · управление: ${CONTROL_NAMES[i.control] || 'шнур'}${i.side ? (i.side === 'right' ? ', справа' : ', слева') : ''}${i.mount ? ' · крепление ' + (MOUNT_NAMES[i.mount] || '') : ''}</div>
          <div class="qty" role="group" aria-label="Количество">
            <button type="button" data-q="-1" data-i="${n}" aria-label="Меньше" ${i.qty <= 1 ? 'disabled' : ''}>−</button><span>${i.qty} шт.</span><button type="button" data-q="1" data-i="${n}" aria-label="Больше">+</button>
          </div></div>
        <div class="right"><div class="sum">${fmt(line)}</div><div class="per">${fmt(i.one)} / шт.</div><button type="button" class="link remove" data-remove="${n}">Удалить</button></div>
      </div>`;
    }).join('');
    list.querySelectorAll('.blinds:not([data-photo])').forEach(b => photoForColor(b, colorOf(b), 0));
    list.querySelectorAll('.blinds[data-photo]').forEach(b => setPhoto(b, b.dataset.photo));
    const goods = cart.reduce((s, i) => s + i.one * i.qty, 0);
    const total = goods;
    const qty = cart.reduce((s, i) => s + i.qty, 0);
    document.querySelector('[data-sum-items]').textContent = `${qty} шт.`;
    document.querySelector('[data-sum-goods]').textContent = fmt(goods);
    document.querySelector('[data-row-ship]').hidden = !(dl === 'courier' || dl === 'russia');
    document.querySelector('[data-sum-total]').textContent = fmt(total);
    document.querySelector('[data-row-pre]').hidden = pay !== 'pre';
    document.querySelector('[data-sum-pre]').textContent = fmt(total / 2);
    document.querySelector('[data-company]').hidden = pay !== 'invoice';
    form.querySelectorAll('[data-company] input').forEach(i => (i.required = pay === 'invoice'));
    const addr = form.querySelector('[data-address]');
    addr.hidden = dl === 'pickup'; addr.required = dl !== 'pickup';
    addr.placeholder = dl === 'russia' ? 'Город и адрес или пункт выдачи' : 'Адрес доставки';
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
  const DL_NAMES = { courier: 'курьером по городу', russia: 'по России', pickup: 'самовывоз' };
  const PAY_NAMES = { card: 'картой или СБП по ссылке', pre: 'предоплата 50%', invoice: 'счёт для организации' };
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const err = document.querySelector('[data-form-error]');
    const cart = getCart().map(norm);
    if (!cart.length) { err.textContent = 'Корзина пуста. Добавьте изделие, чтобы оформить заказ.'; return; }
    if (!validateForm(form)) return;
    err.textContent = '';
    const w = preopenWa();
    const btn = form.querySelector('.summary .btn-primary'); btn.disabled = true;
    const num = 'Л-' + String(Date.now()).slice(-6);
    const total = cart.reduce((s, i) => s + i.one * i.qty, 0);
    const dl = val('dl') || 'courier', pay = val('pay') || 'card';
    const items = cart.map((i, n) => `${n + 1}) ` + (i.pid ? otherDescribe(i) : `${i.name || 'Деревянные жалюзи'}: ${describe(i)}${i.mount ? ', крепление ' + (MOUNT_NAMES[i.mount] || '') : ''}${i.side ? ', сторона управления: ' + (i.side === 'right' ? 'справа' : 'слева') : ''}`) + ` — ${i.qty} шт. × ${fmt(i.one)}`);
    const res = await sendLead(`Заказ ${num}`, { name: formVal(form, 'name'), phone: formVal(form, 'phone'), email: formVal(form, 'email'),
      extra: [...items, `Итого: ${fmt(total)}`, 'Получение: ' + DL_NAMES[dl] + (dl !== 'pickup' && formVal(form, 'address') ? ', ' + formVal(form, 'address') : ''),
        'Оплата: ' + PAY_NAMES[pay] + (pay === 'invoice' ? `, ${formVal(form, 'company')}, ИНН ${formVal(form, 'inn')}` : ''),
        formVal(form, 'comment') && 'Комментарий: ' + formVal(form, 'comment')] }, w);
    btn.disabled = false;
    const sent = res.ok;
    if (!sent && ORDER_ENDPOINT) { err.innerHTML = waFallback(res.url); return; }
    store('cart', []);
    updateCartCount();
    document.querySelector('[data-cart-page]').innerHTML = `<div class="thanks"><div class="ico">✓</div><h1 style="font-size:44px;margin-bottom:12px">${sent ? 'Спасибо за заказ' : 'Осталось отправить'}</h1>
      <p class="lead" style="margin:0 auto 12px">${sent ? `Номер заказа <b>${num}</b>. Менеджер позвонит в течение 15 минут, чтобы подтвердить детали.` : `Мы открыли WhatsApp с текстом заказа <b>${num}</b>. Нажмите там «Отправить», и менеджер подтвердит детали.`}</p>
      <p class="muted" style="margin-bottom:32px">Изготовление и доставка от 30 рабочих дней после подтверждения.</p><a href="index.html" class="btn btn-outline">На главную</a></div>`;
    window.scrollTo(0, 0);
  });
  render();
}

/* ===== Cookie ===== */
function initCookie() {
  if (store('cookie-ok')) return;
  const b = document.createElement('div');
  b.className = 'cookie';
  b.innerHTML = `<p>Используем cookie для корзины. <a href="privacy.html">Подробнее</a></p><button type="button" class="btn btn-outline btn-sm">Ок</button>`;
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
  initOther();
  updateCartCount();
  setMinDates(document);

  const ft = document.querySelector('.filter-toggle');
  if (ft) ft.addEventListener('click', () => { const f = document.querySelector('.filters'); const o = f.classList.toggle('open'); document.body.classList.toggle('filters-open', o); });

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
      if (ti) setPhoto(main, ti.getAttribute('src').replace(IMG, '').replace(IMG_V, ''), ti.style.filter, ti.alt);
    };
    t.addEventListener('click', pick);
    t.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
  });

  document.querySelectorAll('form[data-lead]').forEach(f => {
    f.noValidate = true;
    f.addEventListener('submit', async e => {
      e.preventDefault();
      if (!validateForm(f)) return;
      const w = preopenWa();
      const res = await sendLead('Консультация', { name: formVal(f, 'name'), phone: formVal(f, 'phone') }, w);
      if (res.ok) { toast('Спасибо. Перезвоним в течение 15 минут.'); f.reset(); }
      else if (!ORDER_ENDPOINT) toast('Открыли WhatsApp с заявкой. Нажмите там «Отправить».');
      else window.open(res.url, '_blank', 'noopener');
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
