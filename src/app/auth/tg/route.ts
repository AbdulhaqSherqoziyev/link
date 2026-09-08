import { NextResponse } from 'next/server';
import { eq, and, gt, isNull } from 'drizzle-orm';
import { db } from '@/db';
import { loginTokens } from '@/db/schema';
import { hashToken, signInWithTelegram, getUser } from '@/lib/auth';

export const runtime = 'nodejs';

/**
 * Botdagi «Saytga o'tish» tugmasi shu yerga olib keladi.
 * Brauzer yopilgan yoki telefonda boshqa ilovada bo'lsa ham foydalanuvchi kiradi.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const t = url.searchParams.get('t');

  if (!t) return NextResponse.redirect(new URL('/login', url.origin));

  const [row] = await db
    .select()
    .from(loginTokens)
    .where(
      and(
        eq(loginTokens.linkTokenHash, hashToken(t)),
        gt(loginTokens.expiresAt, new Date()),
        // Havola bir martalik. Brauzer orqali kirish bunga xalaqit bermaydi —
        // u boshqa maydonni belgilaydi.
        isNull(loginTokens.linkClaimedAt),
      ),
    )
    .limit(1);

  if (!row || !row.telegramId) {
    // Allaqachon kirgan bo'lsa — bu havolani ikkinchi marta bosgan, xato emas
    if (await getUser()) return NextResponse.redirect(new URL('/dashboard', url.origin));

    const to = new URL('/login', url.origin);
    to.searchParams.set('error', 'Havola eskirgan, qaytadan urinib ko‘ring');
    return NextResponse.redirect(to);
  }

  await db
    .update(loginTokens)
    .set({ linkClaimedAt: new Date() })
    .where(eq(loginTokens.id, row.id));

  await signInWithTelegram({
    id: row.telegramId,
    username: row.telegramUsername,
    name: row.telegramName,
  });

  return NextResponse.redirect(new URL('/dashboard', url.origin));
}
