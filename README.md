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
- Логотип: `assets/logo.svg` (шапка) и `assets/logo-light.svg` (подвал).
- Цены и калькулятор: объект `RATES` в начале `assets/app.js`.
