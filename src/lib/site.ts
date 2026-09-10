/**
 * Saytning brend ma'lumotlari — bitta manba.
 *
 * Nega bitta joyda: nom, domen va tavsif SEO ning har bir burchagida
 * (sarlavha, OpenGraph, sitemap, JSON-LD, manifest) takrorlanadi. Ular
 * bir-biriga mos kelmasa Google saytni ishonchsiz deb hisoblaydi.
 *
 * Domen haqida: `taplink.uz` boshqa egaga tegishli (1995-yildan ro'yxatda),
 * shuning uchun kanonik domen — `taplink.com.uz`. Agar `taplink.uz` qo'lga
 * kiritilsa, shu yerdagi `domain` ni o'zgartirish kifoya: qolgan hamma joy
 * shu qiymatdan oladi.
 */

const domain = process.env.NEXT_PUBLIC_SITE_DOMAIN || 'taplink.com.uz';

export const SITE = {
  /** Brend nomi — logotip yonida va sarlavhalarda */
  name: 'Taplink',
  /** To'liq nom — Google natijalarida va OpenGraph'da */
  fullName: 'Taplink — O‘zbekiston uchun link-in-bio',
  domain,
  url: `https://${domain}`,
  /** Asosiy tavsif: 150-160 belgi — Google shuncha ko'rsatadi */
  description:
    'Instagram bio uchun bitta havola: tugmalar, mahsulot katalogi, buyurtma va ariza qabul qilish, Telegramga xabar. O‘zbek tilida, 1 daqiqada tayyor.',
  /** Qisqa tavsif — OpenGraph va kartochkalar uchun */
  tagline: 'Bitta havola — butun biznesingiz',
  locale: 'uz_UZ',
  /** Aloqa — JSON-LD va footer uchun */
  telegram: 'https://t.me/taplinkuz_bot',
  donate: 'https://buymeacoffee.com/abdulhaqSherqoziyev',
  author: 'Abdulhaq Sherqoziyev',
} as const;

/**
 * Kalit so'zlar. Google `keywords` metasini e'tiborga olmaydi, lekin Bing va
 * Yandex qaraydi — O'zbekistonda Yandex ulushi sezilarli.
 *
 * Tartib muhim: eng aniq (va yutish mumkin bo'lgan) so'rovlar oldinda.
 * "taplink" yakka so'rovi bo'yicha taplink.cc ni ortda qoldirib bo'lmaydi —
 * u xalqaro brend. Shuning uchun mahalliy so'rovlarga tayanamiz.
 */
export const KEYWORDS = [
  'taplink uz',
  'taplink o‘zbekcha',
  'taplink uzbekistan',
  'link in bio',
  'bio havola',
  'instagram bio link',
  'instagram uchun sahifa',
  'instagram bio uchun havola',
  'onlayn katalog yaratish',
  'telegram orqali buyurtma',
  'bitta havola',
  'multilink',
  'мультиссылка узбекистан',
  'ссылка в био',
  'сайт визитка узбекистан',
  'onlayn do‘kon yaratish',
  'biznes uchun sahifa',
  'linktree o‘zbekcha',
];
