/**
 * Telegram Bot API — sotuvchiga xabar yuborish.
 * Taplink'dan asosiy farqimiz: buyurtma darhol telefoniga tushadi.
 */
const API = 'https://api.telegram.org';

function token(): string | null {
  return process.env.TELEGRAM_BOT_TOKEN || null;
}

export function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export async function sendMessage(
  chatId: number | string,
  text: string,
  opts?: { replyMarkup?: unknown },
): Promise<boolean> {
  const t = token();
  if (!t) {
    // Sozlanmagan bo'lsa jimgina o'tkazamiz — buyurtma baribir saqlanadi
    console.warn('[telegram] TELEGRAM_BOT_TOKEN yo‘q, xabar yuborilmadi');
    return false;
  }
  try {
    const res = await fetch(`${API}/bot${t}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
        reply_markup: opts?.replyMarkup,
      }),
    });
    if (!res.ok) {
      console.error('[telegram] xato:', await res.text());
      return false;
    }
    return true;
  } catch (e) {
    console.error('[telegram] tarmoq xatosi:', e);
    return false;
  }
}

/**
 * Telegram Mini App dan kelgan initData ni tekshiradi.
 * Bu bo'lmasa har kim o'zini boshqa foydalanuvchi deb ko'rsata oladi.
 */
export async function verifyInitData(initData: string): Promise<Record<string, string> | null> {
  const t = token();
  if (!t) return null;

  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash) return null;
  params.delete('hash');

  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join('\n');

  const enc = new TextEncoder();
  const secretKey = await crypto.subtle.importKey(
    'raw',
    enc.encode('WebAppData'),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const secret = await crypto.subtle.sign('HMAC', secretKey, enc.encode(t));

  const key = await crypto.subtle.importKey('raw', secret, { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
  ]);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(dataCheckString));
  const computed = [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');

  if (computed !== hash) return null;

  // auth_date 24 soatdan eski bo'lmasin
  const authDate = Number(params.get('auth_date') ?? 0);
  if (!authDate || Date.now() / 1000 - authDate > 86400) return null;

  return Object.fromEntries(params.entries());
}
