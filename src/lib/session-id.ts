/**
 * Tashrif sessiyasi identifikatori.
 * Voronka bosqichlarini bir-biriga bog'lash uchun kerak: ko'rish, bosish,
 * ariza va buyurtma bitta odamga tegishli ekanini shu ID ko'rsatadi.
 */
const KEY = 'tl_sid';

export function getSessionId(): string {
  if (typeof window === 'undefined') return '';
  let sid = sessionStorage.getItem(KEY);
  if (!sid) {
    sid = Math.random().toString(36).slice(2) + Date.now().toString(36);
    sessionStorage.setItem(KEY, sid);
  }
  return sid;
}
