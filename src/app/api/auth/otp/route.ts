import { NextResponse } from 'next/server';
import { z } from 'zod';
import { normalizePhone, createOtp } from '@/lib/auth';
import { sendSms } from '@/lib/sms';

export const runtime = 'nodejs';

const schema = z.object({ phone: z.string().min(9).max(20) });

export async function POST(req: Request) {
  let body: z.infer<typeof schema>;
  try {
    body = schema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: 'Telefon raqam noto‘g‘ri' }, { status: 400 });
  }

  const phone = normalizePhone(body.phone);
  if (!phone)
    return NextResponse.json(
      { error: 'Raqamni +998 90 123 45 67 ko‘rinishida kiriting' },
      { status: 400 },
    );

  const code = await createOtp(phone);
  await sendSms(phone, `Taplink UZ tasdiqlash kodi: ${code}`);

  return NextResponse.json({ ok: true, phone });
}
