import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { exchangeCode, googleEnabled } from '@/lib/google';
import { signInWithGoogle } from '@/lib/auth';

export const runtime = 'nodejs';

const STATE_COOKIE = 'tl_oauth_state';

function back(url: URL, error: string) {
  const to = new URL('/login', url.origin);
  to.searchParams.set('error', error);
  return NextResponse.redirect(to);
}

export async function GET(req: Request) {
  const url = new URL(req.url);

  if (!googleEnabled()) return back(url, 'Google kirish sozlanmagan');

  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  if (url.searchParams.get('error')) return back(url, 'Google kirish bekor qilindi');
  if (!code || !state) return back(url, 'Google javobi to‘liq emas');

  const jar = await cookies();
  const expected = jar.get(STATE_COOKIE)?.value;
  jar.delete(STATE_COOKIE);

  // state mos kelmasa — so'rov bizdan boshlanmagan
  if (!expected || expected !== state) return back(url, 'Xavfsizlik tekshiruvi o‘tmadi');

  try {
    const profile = await exchangeCode(code);
    await signInWithGoogle({
      sub: profile.sub,
      // Tasdiqlanmagan emailni hisob bog'lash uchun ishlatmaymiz
      email: profile.email_verified ? profile.email : null,
      name: profile.name,
      picture: profile.picture,
    });
  } catch (e) {
    console.error('[google-oauth]', e);
    return back(url, 'Google bilan kirishda xatolik');
  }

  return NextResponse.redirect(new URL('/dashboard', url.origin));
}
