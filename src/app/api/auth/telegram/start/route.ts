import { NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import { db } from '@/db';
import { loginTokens } from '@/db/schema';
import { hashToken } from '@/lib/auth';

export const runtime = 'nodejs';

/** Bir martalik token 5 daqiqa amal qiladi */
const TTL_MIN = 5;

/**
 * Telegram orqali kirishni boshlaydi.
 * Brauzerga ikki sir qaytadi: token (t.me havolasiga) va secret (faqat brauzerda).
 */
export async function POST() {
  const bot = process.env.TELEGRAM_BOT_USERNAME;
  if (!bot)
    return NextResponse.json(
      { error: 'Telegram bot sozlanmagan. TELEGRAM_BOT_USERNAME ni to‘ldiring.' },
      { status: 503 },
    );

  const token = randomBytes(16).toString('hex');
  const secret = randomBytes(32).toString('hex');

  await db.insert(loginTokens).values({
    token,
    secretHash: hashToken(secret),
    expiresAt: new Date(Date.now() + TTL_MIN * 60_000),
  });

  return NextResponse.json({
    ok: true,
    secret,
    url: `https://t.me/${bot.replace(/^@/, '')}?start=${token}`,
    expiresIn: TTL_MIN * 60,
  });
}
