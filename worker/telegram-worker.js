// Cloudflare Worker: принимает заявки с сайта и пересылает их в Telegram.
// Токен бота хранится здесь в секретах, а не на сайте, поэтому его нельзя украсть из кода страницы.
//
// Настройка (бесплатный тариф Cloudflare):
// 1. dash.cloudflare.com → Workers & Pages → Create → Worker → вставить этот файл → Deploy.
// 2. Settings → Variables and Secrets → добавить секреты:
//      BOT_TOKEN — токен от @BotFather
//      CHAT_ID   — id чата, куда слать заказы (свой id можно узнать у @userinfobot)
// 3. Адрес воркера (https://….workers.dev) вписать в ORDER_ENDPOINT в assets/app.js.

const ALLOWED_ORIGINS = ['https://mistereshka.github.io', 'http://localhost:8080'];
const MAX_LEN = 3500;

function cors(origin) {
  return {
    'Access-Control-Allow-Origin': ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors(origin) });
    if (req.method !== 'POST' || !ALLOWED_ORIGINS.includes(origin)) return new Response('Forbidden', { status: 403, headers: cors(origin) });
    let data;
    try { data = await req.json(); } catch { return new Response('Bad JSON', { status: 400, headers: cors(origin) }); }
    if (data.hp) return new Response('ok', { headers: cors(origin) }); // скрытое поле для ботов
    const text = String(data.text || '').slice(0, MAX_LEN);
    if (!/\d{10}/.test(text.replace(/\D/g, ''))) return new Response('No phone', { status: 400, headers: cors(origin) });
    const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: env.CHAT_ID, text: `${text}\n\nСтраница: ${String(data.page || '').slice(0, 100)}` }),
    });
    return new Response(r.ok ? 'ok' : 'Telegram error', { status: r.ok ? 200 : 502, headers: cors(origin) });
  },
};
