import { NextResponse } from 'next/server';
import { z } from 'zod';
import { eq, and, gt, lt, isNull } from 'drizzle-orm';
import { db } from '@/db';
import { loginTokens } from '@/db/schema';
import { hashToken, signInWithTelegram } from '@/lib/auth';

export const runtime = 'nodejs';

const schema = z.object({ secret: z.string().length(64) });

/**
 * Brauzer shu yo'nalishni so'rab turadi. Bot tasdiqlagach sessiya beriladi.
 * Token emas, secret so'raladi: t.me havolasini ko'rgan begona odam
 * sessiyani o'zlashtira olmasligi uchun.
 */
export async function POST(req: Request) {
  let body: z.infer<typeof schema>;
  try {
    body = schema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: 'Noto‘g‘ri so‘rov' }, { status: 400 });
  }

  // Eskirganlarini yo'l-yo'lakay tozalaymiz
  await db.delete(loginTokens).where(lt(loginTokens.expiresAt, new Date()));

  const [row] = await db
    .select()
    .from(loginTokens)
    .where(
      and(
        eq(loginTokens.secretHash, hashToken(body.secret)),
        gt(loginTokens.expiresAt, new Date()),
        // Brauzer yo'li ham bir martalik
        isNull(loginTokens.browserClaimedAt),
      ),
    )
    .limit(1);

  if (!row) return NextResponse.json({ error: 'Havola eskirdi, qaytadan urinib ko‘ring' }, { status: 410 });
  if (!row.confirmedAt || !row.telegramId) return NextResponse.json({ status: 'pending' });

  const user = await signInWithTelegram({
    id: row.telegramId,
    username: row.telegramUsername,
    name: row.telegramName,
  });

  // O'chirmaymiz: botdagi havola hali ham amal qilishi mumkin.
  // Faqat shu yo'lni yopamiz — qator muddati tugagach o'zi tozalanadi.
  await db
    .update(loginTokens)
    .set({ browserClaimedAt: new Date() })
    .where(eq(loginTokens.id, row.id));

  return NextResponse.json({ status: 'ok', userId: user.id });
}
