/**
 * Ommaviy sahifa matnlari. Sahifa egasi tilni tanlaydi — mijoz shu tilda ko'radi.
 * Foydalanuvchi o'zi yozgan matnlar (tugma nomlari, FAQ) tarjima qilinmaydi.
 */
export const LOCALES = ['uz', 'ru', 'en'] as const;
export type Locale = (typeof LOCALES)[number];

export const LOCALE_NAMES: Record<Locale, string> = {
  uz: 'O‘zbekcha',
  ru: 'Русский',
  en: 'English',
};

const dict = {
  uz: {
    addToCart: 'Savatga',
    soldOut: 'Tugagan',
    checkout: 'Buyurtma berish',
    yourOrder: 'Buyurtmangiz',
    yourName: 'Ismingiz',
    address: 'Manzil (ixtiyoriy)',
    confirm: 'Tasdiqlash',
    sending: 'Yuborilmoqda…',
    orderAccepted: 'Buyurtmangiz qabul qilindi',
    willContact: 'Tez orada siz bilan bog‘lanamiz.',
    close: 'Yopish',
    payByCard: 'Karta orqali',
    payOnDelivery: 'Yetkazib berishda',
    cash: 'Naqd',
    watchVideo: 'Videoni ko‘rish',
    promoEnded: 'Aksiya tugadi',
    days: 'kun',
    hours: 'soat',
    minutes: 'daqiqa',
    seconds: 'soniya',
    madeWith: 'Taplink UZ bilan yaratilgan',
    currency: 'so‘m',
    error: 'Xatolik yuz berdi',
    increase: 'Ko‘paytirish',
    decrease: 'Kamaytirish',
  },
  ru: {
    addToCart: 'В корзину',
    soldOut: 'Нет в наличии',
    checkout: 'Оформить заказ',
    yourOrder: 'Ваш заказ',
    yourName: 'Ваше имя',
    address: 'Адрес (необязательно)',
    confirm: 'Подтвердить',
    sending: 'Отправляем…',
    orderAccepted: 'Заказ принят',
    willContact: 'Скоро свяжемся с вами.',
    close: 'Закрыть',
    payByCard: 'Картой',
    payOnDelivery: 'При получении',
    cash: 'Наличные',
    watchVideo: 'Смотреть видео',
    promoEnded: 'Акция завершена',
    days: 'дн',
    hours: 'час',
    minutes: 'мин',
    seconds: 'сек',
    madeWith: 'Сделано на Taplink UZ',
    currency: 'сум',
    error: 'Произошла ошибка',
    increase: 'Увеличить',
    decrease: 'Уменьшить',
  },
  en: {
    addToCart: 'Add to cart',
    soldOut: 'Sold out',
    checkout: 'Checkout',
    yourOrder: 'Your order',
    yourName: 'Your name',
    address: 'Address (optional)',
    confirm: 'Confirm',
    sending: 'Sending…',
    orderAccepted: 'Order received',
    willContact: 'We will contact you shortly.',
    close: 'Close',
    payByCard: 'By card',
    payOnDelivery: 'On delivery',
    cash: 'Cash',
    watchVideo: 'Watch video',
    promoEnded: 'Promotion ended',
    days: 'd',
    hours: 'h',
    minutes: 'min',
    seconds: 'sec',
    madeWith: 'Made with Taplink UZ',
    currency: 'UZS',
    error: 'Something went wrong',
    increase: 'Increase',
    decrease: 'Decrease',
  },
} as const;

/** Kalitlar qat'iy, qiymatlar oddiy string — aks holda uz literal turlari ru/en ni rad etadi */
export type Dict = Record<keyof (typeof dict)['uz'], string>;

const dicts: Record<Locale, Dict> = dict;

export function getDict(locale: string | null | undefined): Dict {
  return dicts[(locale ?? 'uz') as Locale] ?? dicts.uz;
}

/** Sahifa <html lang> uchun */
export function htmlLang(locale: string | null | undefined): string {
  return LOCALES.includes(locale as Locale) ? (locale as Locale) : 'uz';
}
