import { randomBytes } from 'node:crypto';

/**
 * Google OAuth2 — "authorization code" oqimi.
 * Tashqi kutubxona ishlatilmaydi: uch dona HTTP so'rov, xolos.
 */

const AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';

export function googleEnabled(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

export function redirectUri(): string {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
  return `${base.replace(/\/$/, '')}/api/auth/google/callback`;
}

export function newState(): string {
  return randomBytes(16).toString('hex');
}

export function authUrl(state: string): string {
  const q = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: redirectUri(),
    response_type: 'code',
    scope: 'openid email profile',
    state,
    // Har safar hisob tanlash oynasi chiqsin — bir necha hisobli foydalanuvchilar uchun
    prompt: 'select_account',
  });
  return `${AUTH_URL}?${q.toString()}`;
}

export type GoogleProfile = {
  sub: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
};

/**
 * Kodni profilga almashtiradi.
 *
 * id_token imzosi alohida tekshirilmaydi: token Google'dan TLS orqali,
 * bizning client_secret bilan qilingan server-server so'rovda kelgan —
 * Google hujjatlari shu holatda tekshirishni shart emas deydi.
 */
export async function exchangeCode(code: string): Promise<GoogleProfile> {
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: redirectUri(),
      grant_type: 'authorization_code',
    }),
  });

  if (!res.ok) throw new Error(`Google token xatosi: ${await res.text()}`);

  const body = (await res.json()) as { id_token?: string };
  if (!body.id_token) throw new Error('Google id_token qaytarmadi');

  const payload = body.id_token.split('.')[1];
  if (!payload) throw new Error('id_token buzuq');

  const json = Buffer.from(payload.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');
  const profile = JSON.parse(json) as GoogleProfile;

  if (!profile.sub) throw new Error('Google profilida sub yo‘q');
  return profile;
}
