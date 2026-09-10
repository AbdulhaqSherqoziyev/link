import type { Block } from './types';

/**
 * Blok e'lon qilishga tayyormi?
 *
 * Bitta joyda turadi, chunki ikki tomon bir xil qoidaga amal qilishi kerak:
 *  - ommaviy sahifa tayyor bo'lmagan blokni umuman ko'rsatmaydi
 *  - redaktor esa uni «to'ldirilmagan» deb belgilaydi
 *
 * Aks holda foydalanuvchi bilmagan holda yarim bo'sh sahifa e'lon qiladi.
 */
export function isBlockReady(b: Block): boolean {
  const has = (s?: string | null) => Boolean(s && s.trim());

  switch (b.type) {
    case 'link':
      return has(b.text) && isRealUrl(b.url);
    case 'socials':
      return b.items.some((i) => isRealUrl(i.url));
    case 'text':
      return has(b.content);
    case 'image':
      return has(b.url);
    case 'video':
      return has(b.url);
    case 'form':
      return b.fields.length > 0;
    case 'products':
      return true; // mahsulotlar alohida boshqariladi
    case 'faq':
      return b.items.some((i) => has(i.q));
    case 'timer':
      return has(b.endsAt);
    case 'map':
      return has(b.address) || (typeof b.lat === 'number' && typeof b.lng === 'number');
    case 'phone':
      // +998 yetarli emas — to'liq raqam kerak
      return b.number.replace(/\D/g, '').length >= 9;
    case 'donate':
      return isRealUrl(b.url);
    case 'pricelist':
      return b.items.some((i) => has(i.name));
    case 'hours':
      return b.days.some((d) => has(d.day) && has(d.time));
    case 'gallery':
      return b.images.some((i) => has(i.url));
    case 'reviews':
      return b.items.some((i) => has(i.text));
    case 'divider':
    case 'spacer':
      return true;
  }
}

/** «https://» yoki bo'sh havola haqiqiy manzil emas */
function isRealUrl(url: string): boolean {
  const u = url.trim();
  if (!u) return false;
  if (/^https?:\/\/$/i.test(u)) return false;
  // t.me/ yoki buymeacoffee.com/ kabi tugallanmagan manzillar
  if (/^https?:\/\/[^/]+\/$/i.test(u) && u.split('/').filter(Boolean).length <= 2) return false;
  return true;
}
