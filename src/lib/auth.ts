import { randomBytes, createHash } from 'node:crypto';
import { cookies } from 'next/headers';
import { eq, and, gt, desc, isNotNull } from 'drizzle-orm';
import { db } from '@/db';
import { users, sessions, otpCodes, type User } from '@/db/schema';

const COOKIE = 'tl_session';
const SESSION_DAYS = 30;
const OTP_TTL_MIN = 5;
const OTP_MAX_ATTEMPTS = 5;

export function hashToken(s: string) {
  return createHash('sha256').update(s).digest('hex');
}

/** +998 90 123 45 67 -> +998901234567 */
export function normalizePhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 9) return `+998${digits}`;
  if (digits.length === 12 && digits.startsWith('998')) return `+${digits}`;
  return null;
}

// ---------- Sessiya ----------

/** Sessiya yaratadi va cookie o'rnatadi. Barcha kirish yo'llari shu yerda tugaydi. */
export async function createSession(userId: string): Promise<void> {
  const token = randomBytes(32).toString('hex');
  await db.insert(sessions).values({
    userId,
    token: hashToken(token),
    expiresAt: new Date(Date.now() + SESSION_DAYS * 86_400_000),
  });

  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_DAYS * 86_400,
  });
}

export async function getUser(): Promise<User | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;

  const [row] = await db
    .select({ user: users })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.token, hashToken(token)), gt(sessions.expiresAt, new Date())))
    .limit(1);

  return row?.user ?? null;
}

export async function signOut() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.delete(sessions).where(eq(sessions.token, hashToken(token)));
  jar.delete(COOKIE);
}

// ---------- Telefon + SMS kod ----------

export async function createOtp(phone: string): Promise<string> {
  const code = String(Math.floor(100000 + Math.random() * 900000));
  await db.insert(otpCodes).values({
    phone,
    code: hashToken(code),
    expiresAt: new Date(Date.now() + OTP_TTL_MIN * 60_000),
  });
  return code;
}

export async function verifyOtp(phone: string, code: string): Promise<boolean> {
  const [row] = await db
    .select()
    .from(otpCodes)
    .where(and(eq(otpCodes.phone, phone), gt(otpCodes.expiresAt, new Date())))
    .orderBy(desc(otpCodes.createdAt))
    .limit(1);

  if (!row || row.attempts >= OTP_MAX_ATTEMPTS) return false;

  await db.update(otpCodes).set({ attempts: row.attempts + 1 }).where(eq(otpCodes.id, row.id));
  if (row.code !== hashToken(code)) return false;

  await db.delete(otpCodes).where(eq(otpCodes.id, row.id));
  return true;
}

export async function signInWithPhone(phone: string): Promise<User> {
  let [user] = await db.select().from(users).where(eq(users.phone, phone)).limit(1);
  if (!user) [user] = await db.insert(users).values({ phone }).returning();

  await createSession(user.id);
  return user;
}

// ---------- Telegram ----------

export async function signInWithTelegram(tg: {
  id: number;
  username?: string | null;
  name?: string | null;
}): Promise<User> {
  let [user] = await db.select().from(users).where(eq(users.telegramId, tg.id)).limit(1);

  if (user) {
    // Nom yoki username o'zgargan bo'lishi mumkin
    await db
      .update(users)
      .set({ telegramUsername: tg.username ?? null, name: user.name ?? tg.name ?? null })
      .where(eq(users.id, user.id));
  } else {
    [user] = await db
      .insert(users)
      .values({
        telegramId: tg.id,
        telegramUsername: tg.username ?? null,
        name: tg.name ?? null,
      })
      .returning();
  }

  await createSession(user.id);
  return user;
}

// ---------- Google ----------

export async function signInWithGoogle(g: {
  sub: string;
  email?: string | null;
  name?: string | null;
  picture?: string | null;
}): Promise<User> {
  let [user] = await db.select().from(users).where(eq(users.googleId, g.sub)).limit(1);

  // Google hisobi yangi, lekin shu email bilan foydalanuvchi bor bo'lsa —
  // yangi hisob yaratmay, mavjudiga bog'laymiz
  if (!user && g.email) {
    const [byEmail] = await db
      .select()
      .from(users)
      .where(and(eq(users.email, g.email), isNotNull(users.email)))
      .limit(1);

    if (byEmail) {
      [user] = await db
        .update(users)
        .set({
          googleId: g.sub,
          name: byEmail.name ?? g.name ?? null,
          avatarUrl: byEmail.avatarUrl ?? g.picture ?? null,
        })
        .where(eq(users.id, byEmail.id))
        .returning();
    }
  }

  if (!user) {
    [user] = await db
      .insert(users)
      .values({
        googleId: g.sub,
        email: g.email ?? null,
        name: g.name ?? null,
        avatarUrl: g.picture ?? null,
      })
      .returning();
  }

  await createSession(user.id);
  return user;
}
