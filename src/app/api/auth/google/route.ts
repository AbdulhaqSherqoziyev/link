import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { googleEnabled, newState, authUrl } from '@/lib/google';

export const runtime = 'nodejs';

const STATE_COOKIE = 'tl_oauth_state';

/** Foydalanuvchini Google roziligi sahifasiga yuboradi */
export async function GET() {
  if (!googleEnabled())
    return NextResponse.json({ error: 'Google kirish sozlanmagan' }, { status: 503 });

  const state = newState();
  const jar = await cookies();

  // CSRF himoyasi: state cookie'da ham, so'rovda ham bo'ladi va mos kelishi kerak
  jar.set(STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 600,
  });

  return NextResponse.redirect(authUrl(state));
}
