'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { isAdminLocale } from '@/lib/i18n-admin';
import { LANG_COOKIE } from '@/lib/admin-locale';

/**
 * Panel tilini almashtiradi.
 *
 * Cookie brauzerda emas, server tomonda o'rnatiladi: sahifa SSR qilingani
 * uchun til birinchi chizishdayoq to'g'ri bo'lishi kerak. Brauzerda
 * yozilsa, sahifa avval eski tilda chiqib, keyin sakrab o'zgarardi.
 */
export async function setLang(locale: string) {
  if (!isAdminLocale(locale)) return;

  const jar = await cookies();
  jar.set(LANG_COOKIE, locale, {
    path: '/',
    maxAge: 365 * 24 * 60 * 60, // 1 yil — brauzer yopilsa ham esda qolsin
    sameSite: 'lax',
    httpOnly: false, // maxfiy emas; kelajakda klientdan ham o'qish kerak bo'lishi mumkin
  });

  revalidatePath('/dashboard', 'layout');
}
