/**
 * Eskiz.uz orqali SMS. Sozlanmagan bo'lsa kodni konsolga chiqaradi —
 * shu tufayli lokal ishlab chiqishda SMS provayder shart emas.
 */
let token: { value: string; expiresAt: number } | null = null;

async function getToken(): Promise<string | null> {
  const email = process.env.ESKIZ_EMAIL;
  const password = process.env.ESKIZ_PASSWORD;
  if (!email || !password) return null;

  if (token && token.expiresAt > Date.now()) return token.value;

  const form = new FormData();
  form.append('email', email);
  form.append('password', password);

  const res = await fetch('https://notify.eskiz.uz/api/auth/login', { method: 'POST', body: form });
  if (!res.ok) {
    console.error('[sms] Eskiz login xatosi:', await res.text());
    return null;
  }
  const body = await res.json();
  // Token 30 kun amal qiladi, biz 25 kun keshlaymiz
  token = { value: body.data.token, expiresAt: Date.now() + 25 * 86_400_000 };
  return token.value;
}

export async function sendSms(phone: string, text: string): Promise<boolean> {
  const t = await getToken();
  if (!t) {
    console.log(`[sms] (sozlanmagan) ${phone}: ${text}`);
    return true;
  }

  const form = new FormData();
  form.append('mobile_phone', phone.replace('+', ''));
  form.append('message', text);
  form.append('from', process.env.ESKIZ_FROM ?? '4546');

  const res = await fetch('https://notify.eskiz.uz/api/message/sms/send', {
    method: 'POST',
    headers: { Authorization: `Bearer ${t}` },
    body: form,
  });

  if (!res.ok) {
    console.error('[sms] yuborilmadi:', await res.text());
    return false;
  }
  return true;
}
