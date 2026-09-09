export {};

/**
 * Lokal ishlab chiqish uchun bot "tinglovchisi".
 *
 * Telegram webhook'ni faqat ommaviy HTTPS manzilga yubora oladi, shuning uchun
 * localhost'da webhook ishlamaydi. Bu skript o'rniga getUpdates bilan
 * so'rab turadi va har bir xabarni lokal webhook yo'nalishiga uzatadi —
 * ya'ni tunnel (ngrok va h.k.) kerak emas.
 *
 * Ishlatish (dev server ishlab turganda, alohida terminalda):
 *   npx tsx --env-file=.env.local scripts/bot-poll.ts
 *
 * Ishlab turgan saytda bu kerak emas — u yerda webhook ishlatiladi:
 *   npx tsx --env-file=.env.local scripts/set-webhook.ts https://domen.uz
 */

async function main() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const base = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

  if (!token) {
    console.error('TELEGRAM_BOT_TOKEN yo‘q — .env.local ni to‘ldiring.');
    process.exit(1);
  }

  const api = `https://api.telegram.org/bot${token}`;
  const target = `${base.replace(/\/$/, '')}/api/telegram/webhook`;

  /**
   * Telegram'ga ulanish uziladigan holat odatiy (ayniqsa O'zbekistonda),
   * shuning uchun ishga tushishda ham qayta urinamiz. Faqat token
   * noto'g'ri bo'lsa to'xtaymiz — uni qayta urinish bilan tuzatib bo'lmaydi.
   */
  async function call(method: string, tries = 5): Promise<Record<string, unknown>> {
    for (let i = 1; i <= tries; i++) {
      try {
        const res = await fetch(`${api}/${method}`);
        const body = await res.json();
        if (body.ok) return body;
        // 401 — token yaroqsiz, qayta urinishdan foyda yo'q
        if (res.status === 401) {
          console.error('Token noto‘g‘ri. .env.local dagi TELEGRAM_BOT_TOKEN ni tekshiring.');
          process.exit(1);
        }
        console.error(`${method}: ${JSON.stringify(body)}`);
      } catch (e) {
        console.error(`${method} (${i}/${tries}): ${e instanceof Error ? e.message : e}`);
      }
      if (i < tries) {
        const wait = Math.min(2 ** i, 15);
        console.log(`  ${wait} soniyadan keyin qayta urinaman…`);
        await new Promise((r) => setTimeout(r, wait * 1000));
      }
    }
    console.error(`${method}: ulanib bo‘lmadi. Internetni tekshirib, qayta ishga tushiring.`);
    process.exit(1);
  }

  // Webhook o'rnatilgan bo'lsa getUpdates ishlamaydi — avval uni olib tashlaymiz
  await call('deleteWebhook');
  const me = (await call('getMe')) as { result: { username: string } };

  console.log(`Bot: @${me.result.username}`);
  console.log(`Xabarlar shu yerga uzatiladi: ${target}`);
  console.log('To‘xtatish uchun Ctrl+C\n');

  let offset = 0;
  let stopping = false;
  process.on('SIGINT', () => {
    stopping = true;
    console.log('\nTo‘xtatildi.');
    process.exit(0);
  });

  while (!stopping) {
    try {
      // 25 soniyalik uzun so'rov — bo'sh aylanish bo'lmasin
      const res = await fetch(`${api}/getUpdates?timeout=25&offset=${offset}`);
      const body = await res.json();
      if (!body.ok) {
        console.error('getUpdates:', body);
        continue;
      }

      for (const update of body.result) {
        offset = update.update_id + 1;
        const text = update.message?.text ?? (update.message?.contact ? '[kontakt]' : '[?]');
        console.log(`← ${update.message?.from?.username ?? update.message?.chat?.id}: ${text}`);

        const r = await fetch(target, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            // Webhook maxfiy tokenni tekshiradi — sozlangan bo'lsa uzatamiz
            ...(process.env.TELEGRAM_WEBHOOK_SECRET
              ? { 'x-telegram-bot-api-secret-token': process.env.TELEGRAM_WEBHOOK_SECRET }
              : {}),
          },
          body: JSON.stringify(update),
        });
        if (!r.ok) console.error(`  → webhook ${r.status}: ${await r.text()}`);
      }
    } catch (e) {
      console.error('tarmoq xatosi, 3 soniyadan keyin qayta urinamiz:', e instanceof Error ? e.message : e);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
