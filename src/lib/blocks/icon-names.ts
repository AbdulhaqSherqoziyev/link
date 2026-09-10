/**
 * Ikonka nomlari — bitta manba.
 *
 * Ilgari bu ro'yxat ikki joyda takrorlanardi: `icons.tsx` da komponentlar,
 * `types.ts` da zod enum'i. Biri yangilanib ikkinchisi qolib ketsa,
 * foydalanuvchi ikonkani tanlay olardi-yu, saqlashda zod xato berardi.
 *
 * Endi ikkalasi ham shu ro'yxatdan oladi:
 *   - `allIcons` — `Record<IconName, ...>` bo'lgani uchun biror nom uchun
 *     komponent yozilmasa TypeScript xato beradi;
 *   - `ICON_LABELS` — xuddi shunday, o'zbekcha nom yozilmasa xato;
 *   - zod enum — to'g'ridan-to'g'ri shu massivdan quriladi.
 *
 * Ya'ni yangi ikonka qo'shish uchun shu yerga nom yozish kifoya — qolgan
 * joylarni kompilyator o'zi eslatadi.
 */
export const ICON_NAMES = [
  // — Ijtimoiy tarmoqlar va ilovalar —
  'instagram',
  'telegram',
  'whatsapp',
  'youtube',
  'tiktok',
  'facebook',
  'messenger',
  'x',
  'linkedin',
  'threads',
  'appstore',
  'playmarket',
  'vk',
  'odnoklassniki',
  'viber',
  'discord',
  'twitch',
  'spotify',
  'applemusic',
  'soundcloud',
  'pinterest',
  'snapchat',
  'reddit',
  'github',
  'behance',
  'dribbble',
  'vimeo',
  'yandex',

  // — Aloqa —
  'phone',
  'email',
  'website',
  'pin',

  // — Savdo —
  'cart',
  'shop',
  'tag',
  'percent',
  'truck',
  'wallet',
  'card',
  'gift',

  // — Umumiy —
  'star',
  'heart',
  'fire',
  'chat',
  'calendar',
  'clock',
  'user',
  'play',
  'camera',
  'image',
  'music',
  'headphones',
  'home',
  'book',
  'download',
  'link',
  'search',
  'settings',
  'bell',
  'bookmark',
  'trophy',
  'bulb',
  'rocket',
  'key',
  'car',
  'coffee',
  'food',
  'scissors',
  'dumbbell',
  'graduation',
  'medical',

  // — Tartib (ko'rinmaydigan bloklar uchun) —
  'lines',
  'space',
] as const;

export type IconName = (typeof ICON_NAMES)[number];

/**
 * Tanlash oynasida guruhlab ko'rsatiladi — 70 dan ortiq ikonkani
 * bitta uzun ro'yxatda ko'rsatish noqulay.
 */
export const ICON_GROUPS: { label: string; icons: readonly IconName[] }[] = [
  {
    label: 'Ijtimoiy tarmoqlar',
    icons: [
      'instagram', 'telegram', 'whatsapp', 'youtube', 'tiktok', 'facebook',
      'messenger', 'x', 'linkedin', 'threads', 'vk', 'odnoklassniki',
      'viber', 'discord', 'twitch', 'pinterest', 'snapchat', 'reddit',
      'github', 'behance', 'dribbble',
    ],
  },
  {
    label: 'Ilova va musiqa',
    icons: ['appstore', 'playmarket', 'spotify', 'applemusic', 'soundcloud', 'vimeo', 'yandex'],
  },
  {
    label: 'Aloqa',
    icons: ['phone', 'email', 'website', 'pin', 'chat'],
  },
  {
    label: 'Savdo',
    icons: ['cart', 'shop', 'tag', 'percent', 'truck', 'wallet', 'card', 'gift'],
  },
  {
    label: 'Umumiy',
    icons: [
      'star', 'heart', 'fire', 'calendar', 'clock', 'user', 'play', 'camera',
      'image', 'music', 'headphones', 'home', 'book', 'download', 'link',
      'search', 'settings', 'bell', 'bookmark', 'trophy', 'bulb', 'rocket',
      'key', 'car', 'coffee', 'food', 'scissors', 'dumbbell', 'graduation',
      'medical', 'lines', 'space',
    ],
  },
];
