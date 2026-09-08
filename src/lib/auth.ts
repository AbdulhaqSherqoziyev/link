import { randomBytes, createHash } from 'node:crypto';
import { cookies } from 'next/headers';
import { eq, and, gt, desc } from 'drizzle-orm';
import { db } from '@/db';
import { users, sessions, otpCodes, type User } from '@/db/schema';

const COOKIE = 'tl_session';
const SESSION_DAYS = 30;
const OTP_TTL_MIN = 5;
const OTP_MAX_ATTEMPTS = 5;

/** +998 90 123 45 67 -> +998901234567 */
export function normalizePhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 9) return `+998${digits}`;
  if (digits.length === 12 && digits.startsWith('998')) return `+${digits}`;
  return null;
}

export async function createOtp(phone: string): Promise<string> {
  const code = String(Math.floor(100000 + Math.random() * 900000));
  await db.insert(otpCodes).values({
    phone,
    code: hash(code),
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

  if (row.code !== hash(code)) return false;

  // Ishlatilgan kod qayta ishlamasin
  await db.delete(otpCodes).where(eq(otpCodes.id, row.id));
  return true;
}

/** Foydalanuvchini topadi yoki yaratadi, sessiya cookie o'rnatadi */
export async function signIn(phone: string): Promise<User> {
  let [user] = await db.select().from(users).where(eq(users.phone, phone)).limit(1);
  if (!user) [user] = await db.insert(users).values({ phone }).returning();

  const token = randomBytes(32).toString('hex');
  await db.insert(sessions).values({
    userId: user.id,
    token: hash(token),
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

  return user;
}

export async function getUser(): Promise<User | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;

  const [row] = await db
    .select({ user: users })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.token, hash(token)), gt(sessions.expiresAt, new Date())))
    .limit(1);

  return row?.user ?? null;
}

export async function signOut() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.delete(sessions).where(eq(sessions.token, hash(token)));
  jar.delete(COOKIE);
}

function hash(s: string) {
  return createHash('sha256').update(s).digest('hex');
}
