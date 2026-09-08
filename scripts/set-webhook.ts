/**
 * Telegram webhook'ni ro'yxatdan o'tkazadi.
 * Ishlatish: npx tsx --env-file=.env.local scripts/set-webhook.ts https://sizning-domen.uz
 */
export {};

async function main() {
  const base = process.argv[2] ?? process.env.NEXT_PUBLIC_APP_URL;
  const token = process.env.TELEGRAM_BOT_TOKEN;

  if (!token) {
    console.error('TELEGRAM_BOT_TOKEN yo‘q — .env.local ni tekshiring');
    process.exit(1);
  }
  if (!base || base.startsWith('http://localhost')) {
    console.error('Telegram faqat HTTPS domen qabul qiladi. Domen manzilini argument qilib bering.');
    process.exit(1);
  }

  const url = `${base.replace(/\/$/, '')}/api/telegram/webhook`;
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;

  const res = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      url,
      secret_token: secret || undefined,
      allowed_updates: ['message'],
    }),
  });

  const body = await res.json();
  console.log(body.ok ? `Webhook o‘rnatildi: ${url}` : `Xato: ${JSON.stringify(body)}`);
  process.exit(body.ok ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
