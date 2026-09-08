import { NextResponse } from 'next/server';
import { z } from 'zod';
import { normalizePhone, verifyOtp, signInWithPhone } from '@/lib/auth';

export const runtime = 'nodejs';

const schema = z.object({ phone: z.string(), code: z.string().length(6) });

export async function POST(req: Request) {
  let body: z.infer<typeof schema>;
  try {
    body = schema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: 'Kod 6 raqamdan iborat bo‘lishi kerak' }, { status: 400 });
  }

  const phone = normalizePhone(body.phone);
  if (!phone) return NextResponse.json({ error: 'Telefon raqam noto‘g‘ri' }, { status: 400 });

  if (!(await verifyOtp(phone, body.code)))
    return NextResponse.json({ error: 'Kod noto‘g‘ri yoki eskirgan' }, { status: 401 });

  const user = await signInWithPhone(phone);
  return NextResponse.json({ ok: true, userId: user.id });
}
