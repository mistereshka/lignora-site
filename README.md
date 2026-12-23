# Lignora — сайт магазина деревянных жалюзи

Статический сайт (HTML, CSS, JS без фреймворков). Название рабочее.

## Как посмотреть
```
python -m http.server 8080
```
и открыть http://localhost:8080

## Как собрать страницы
HTML-страницы собираются из шаблонов в папке `build/`:
```
python build/build.py
```
- Название магазина: `BRAND` в `build/layout.py` и в `assets/app.js`.
- Реквизиты ИП: `SELLER_*` в `build/layout.py`, при сборке проверяются контрольные цифры.
- Логотип: `assets/logo.svg` (шапка) и `assets/logo-light.svg` (подвал).
- Цены и калькулятор: объект `RATES` в начале `assets/app.js`.

## Заказы в Telegram
Формы (корзина, «Купить в 1 клик», звонок, консультация) отправляют заявку на адрес `ORDER_ENDPOINT` в `assets/app.js`.
Это Cloudflare Worker из `worker/telegram-worker.js`: он хранит токен бота и пересылает заявку в Telegram. Настройка описана в начале файла.
Пока `ORDER_ENDPOINT` пустой, покупателю открывается WhatsApp с готовым текстом заказа.
