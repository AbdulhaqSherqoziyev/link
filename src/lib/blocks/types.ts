import { z } from 'zod';

/**
 * Sahifa bloklari. Har blok JSONB ichida saqlanadi.
 * Yangi blok qo'shish = shu yerga variant + registry ga renderer.
 */

const base = { id: z.string().max(40), hidden: z.boolean().optional() };

export const linkBlock = z.object({
  ...base,
  type: z.literal('link'),
  text: z.string().max(80),
  url: z.string().max(2000),
  /** Ikonka nomi — icons.tsx dagi allIcons kalitlari */
  icon: z.string().max(32).optional(),
  /** Ikonka rangi. Bo'sh bo'lsa tugma rangini oladi. */
  iconColor: z.string().max(32).optional(),
  subtitle: z.string().max(120).optional(),
  /** tugma ustidagi kichik yorliq: "YANGI", "-20%" */
  badge: z.string().max(16).optional(),
  style: z.enum(['solid', 'outline', 'soft', 'ghost']).optional(),
  /** Tugma balandligi va matn kattaligi */
  size: z.enum(['sm', 'md', 'lg']).optional(),
  /** Tugmaning o'z rangi. Bo'sh bo'lsa mavzu rangini oladi. */
  bgColor: z.string().max(32).optional(),
  textColor: z.string().max(32).optional(),
});

export const socialsBlock = z.object({
  ...base,
  type: z.literal('socials'),
  items: z
    .array(
      z.object({
        // Ijtimoiy tarmoqlar + umumiy ikonkalar. Ro'yxat icons.tsx dagi
        // allIcons bilan bir xil bo'lishi kerak.
        network: z.enum([
          'instagram', 'telegram', 'whatsapp', 'youtube', 'tiktok',
          'facebook', 'x', 'linkedin', 'phone', 'email', 'website',
          'cart', 'calendar', 'star', 'heart', 'gift', 'chat', 'play',
          'camera', 'music', 'clock', 'fire', 'percent', 'truck', 'user', 'pin',
          'lines', 'space', 'tag',
        ]),
        url: z.string().max(2000),
        /** Shu ikonka uchun alohida rang. Bo'sh bo'lsa uslubdan olinadi. */
        color: z.string().max(32).optional(),
      }),
    )
    .max(12),
  size: z.enum(['sm', 'md', 'lg']).optional(),
  /**
   * soft   — mavzu rangida (sokin)
   * brand  — ikonka brend rangida
   * filled — brend rangi fon, ikonka oq
   */
  style: z.enum(['soft', 'brand', 'filled']).optional(),
  shape: z.enum(['circle', 'rounded']).optional(),
});

export const textBlock = z.object({
  ...base,
  type: z.literal('text'),
  variant: z.enum(['h1', 'h2', 'p', 'quote']).default('p'),
  content: z.string().max(2000),
  align: z.enum(['left', 'center', 'right']).optional(),
});

export const imageBlock = z.object({
  ...base,
  type: z.literal('image'),
  url: z.string().max(2000),
  alt: z.string().max(200).optional(),
  caption: z.string().max(200).optional(),
  ratio: z.enum(['1:1', '4:3', '16:9', 'auto']).optional(),
  link: z.string().max(2000).optional(),
});

export const videoBlock = z.object({
  ...base,
  type: z.literal('video'),
  /** YouTube yoki Instagram havolasi */
  url: z.string().max(2000),
  title: z.string().max(120).optional(),
});

export const formField = z.object({
  key: z.string().max(32),
  label: z.string().max(60),
  type: z.enum(['text', 'phone', 'email', 'textarea', 'select']),
  required: z.boolean().optional(),
  options: z.array(z.string().max(60)).max(20).optional(),
});

export const formBlock = z.object({
  ...base,
  type: z.literal('form'),
  title: z.string().max(120).optional(),
  description: z.string().max(300).optional(),
  fields: z.array(formField).max(10),
  submitText: z.string().max(40).default('Yuborish'),
  successText: z.string().max(200).default('Rahmat! Tez orada bog‘lanamiz.'),
});

export const productsBlock = z.object({
  ...base,
  type: z.literal('products'),
  title: z.string().max(120).optional(),
  layout: z.enum(['grid', 'list', 'carousel']).default('grid'),
  /** bo'sh = shu sahifaning barcha mahsulotlari */
  productIds: z.array(z.string()).max(60).optional(),
});

export const faqBlock = z.object({
  ...base,
  type: z.literal('faq'),
  title: z.string().max(120).optional(),
  items: z
    .array(z.object({ q: z.string().max(200), a: z.string().max(1000) }))
    .max(30),
});

export const timerBlock = z.object({
  ...base,
  type: z.literal('timer'),
  title: z.string().max(120).optional(),
  /** ISO sana */
  endsAt: z.string(),
  expiredText: z.string().max(120).optional(),
});

export const mapBlock = z.object({
  ...base,
  type: z.literal('map'),
  title: z.string().max(120).optional(),
  address: z.string().max(300),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
  /** Xaritani sahifada ko'rsatish yoki faqat havola qoldirish */
  showMap: z.boolean().optional(),
  zoom: z.number().int().min(3).max(19).optional(),
});

export const phoneBlock = z.object({
  ...base,
  type: z.literal('phone'),
  title: z.string().max(120).optional(),
  /** +998901234567 ko'rinishida saqlanadi */
  number: z.string().max(20),
  /** Telegram/WhatsApp tugmalari ham chiqsinmi */
  showTelegram: z.boolean().optional(),
  showWhatsapp: z.boolean().optional(),
});

export const donateBlock = z.object({
  ...base,
  type: z.literal('donate'),
  title: z.string().max(120).optional(),
  description: z.string().max(300).optional(),
  /** BuyMeACoffee yoki boshqa qo'llab-quvvatlash havolasi */
  url: z.string().max(2000),
  buttonText: z.string().max(40).optional(),
});


export const pricelistBlock = z.object({
  ...base,
  type: z.literal('pricelist'),
  title: z.string().max(120).optional(),
  items: z
    .array(
      z.object({
        name: z.string().max(120),
        /** Matn sifatida: «dan 100 000 so'm», «kelishuv asosida» ham bo'lishi mumkin */
        price: z.string().max(60),
        note: z.string().max(200).optional(),
      }),
    )
    .max(40),
});

export const hoursBlock = z.object({
  ...base,
  type: z.literal('hours'),
  title: z.string().max(120).optional(),
  days: z.array(z.object({ day: z.string().max(40), time: z.string().max(40) })).max(10),
});

export const galleryBlock = z.object({
  ...base,
  type: z.literal('gallery'),
  title: z.string().max(120).optional(),
  images: z.array(z.object({ url: z.string().max(2000), caption: z.string().max(120).optional() })).max(30),
  layout: z.enum(['grid', 'carousel']).default('grid'),
});

export const reviewsBlock = z.object({
  ...base,
  type: z.literal('reviews'),
  title: z.string().max(120).optional(),
  items: z
    .array(
      z.object({
        author: z.string().max(80),
        text: z.string().max(600),
        rating: z.number().int().min(1).max(5).optional(),
      }),
    )
    .max(30),
});

export const dividerBlock = z.object({
  ...base,
  type: z.literal('divider'),
  style: z.enum(['line', 'dots', 'label']).default('line'),
  label: z.string().max(60).optional(),
});

export const spacerBlock = z.object({
  ...base,
  type: z.literal('spacer'),
  size: z.enum(['sm', 'md', 'lg']).default('md'),
});

export const blockSchema = z.discriminatedUnion('type', [
  linkBlock,
  socialsBlock,
  textBlock,
  imageBlock,
  videoBlock,
  formBlock,
  productsBlock,
  faqBlock,
  timerBlock,
  mapBlock,
  phoneBlock,
  donateBlock,
  pricelistBlock,
  hoursBlock,
  galleryBlock,
  reviewsBlock,
  dividerBlock,
  spacerBlock,
]);

export const blocksSchema = z.array(blockSchema).max(100);

export type Block = z.infer<typeof blockSchema>;
export type Blocks = z.infer<typeof blocksSchema>;
export type BlockType = Block['type'];
export type FormField = z.infer<typeof formField>;

/** Tema — sahifaning butun ko'rinishi shu obyektdan chiqadi */
export const themeSchema = z.object({
  /** tayyor palitra nomi */
  preset: z.string().max(32).default('midnight'),
  bg: z.string().max(200),
  bgStyle: z.enum(['solid', 'gradient', 'image']).default('solid'),
  bgImage: z.string().max(2000).optional(),
  text: z.string().max(32),
  muted: z.string().max(32),
  accent: z.string().max(32),
  accentText: z.string().max(32),
  card: z.string().max(64),
  font: z.enum(['inter', 'manrope', 'playfair', 'mono']).default('inter'),
  radius: z.enum(['none', 'sm', 'md', 'lg', 'full']).default('lg'),
  buttonFill: z.enum(['solid', 'outline', 'soft', 'glass']).default('solid'),
  /** sahifaga jonlilik beradi, lekin tezlikni buzmaydi */
  animate: z.boolean().default(true),
});

export type Theme = z.infer<typeof themeSchema>;

export const seoSchema = z.object({
  title: z.string().max(70).optional(),
  description: z.string().max(200).optional(),
  ogImage: z.string().max(2000).optional(),
  noindex: z.boolean().optional(),
});

export type SeoMeta = z.infer<typeof seoSchema>;
