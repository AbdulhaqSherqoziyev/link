import { cookies } from 'next/headers';
import { adminDict, isAdminLocale, type AdminLocale, type AdminDict } from './i18n-admin';

/** Panel tili shu cookie'da saqlanadi */
export const LANG_COOKIE = 'tl_lang';

/**
 * Panel tilini o'qiydi.
 *
 * Cookie server tomonda o'qiladi, chunki sahifa SSR qilinadi: agar tilni
 * faqat brauzerda aniqlasak, birinchi chizishda o'zbekcha chiqib, keyin
 * ruschaga sakrab ketardi.
 */
export async function getAdminLocale(): Promise<AdminLocale> {
  const jar = await cookies();
  const v = jar.get(LANG_COOKIE)?.value;
  return isAdminLocale(v) ? v : 'uz';
}

export async function getAdminDict(): Promise<{ locale: AdminLocale; t: AdminDict }> {
  const locale = await getAdminLocale();
  return { locale, t: adminDict(locale) };
}
