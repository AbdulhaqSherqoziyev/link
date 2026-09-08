import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { z } from 'zod';
import { nanoid } from 'nanoid';
import type { Blocks, Theme } from './blocks/types';
import { themePresets } from './theme';
import { somToTiyin } from './money';

/**
 * AI sahifa yasovchi — bizning asosiy ustunligimiz.
 * Foydalanuvchi biznesini bir gap bilan yozadi, Claude to'liq sahifani yasaydi.
 * Taplink'da bu 30-60 daqiqalik qo'l mehnati.
 */

const socialNetwork = z.enum([
  'instagram', 'telegram', 'whatsapp', 'youtube', 'tiktok',
  'facebook', 'phone', 'email', 'website',
]);

// AI generatsiyasi uchun soddalashtirilgan blok sxemasi.
// Bloklarning to'liq turlari types.ts da — bu faqat AI yasay oladigan qismi.
const genBlock = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('link'),
    text: z.string().describe('Tugma matni, o‘zbekcha, 30 belgigacha'),
    url: z.string().describe('To‘liq havola yoki tel:/mailto:'),
    icon: socialNetwork.nullable().describe('Ikonka, kerak bo‘lmasa null'),
    subtitle: z.string().nullable().describe('Kichik izoh yoki null'),
    badge: z.string().nullable().describe('«YANGI», «-20%» kabi yorliq yoki null'),
  }),
  z.object({
    type: z.literal('socials'),
    items: z.array(z.object({ network: socialNetwork, url: z.string() })),
  }),
  z.object({
    type: z.literal('text'),
    variant: z.enum(['h1', 'h2', 'p', 'quote']),
    content: z.string(),
  }),
  z.object({
    type: z.literal('products'),
    title: z.string().describe('Katalog sarlavhasi, masalan «Mahsulotlarimiz»'),
  }),
  z.object({
    type: z.literal('faq'),
    title: z.string(),
    items: z.array(z.object({ q: z.string(), a: z.string() })),
  }),
  z.object({
    type: z.literal('form'),
    title: z.string(),
    description: z.string(),
    fields: z.array(
      z.object({
        key: z.string().describe('lotin harflarida kalit: name, phone, msg'),
        label: z.string(),
        type: z.enum(['text', 'phone', 'email', 'textarea']),
        required: z.boolean(),
      }),
    ),
  }),
  z.object({
    type: z.literal('map'),
    title: z.string(),
    address: z.string(),
  }),
]);

const generatedPage = z.object({
  title: z.string().describe('Biznes nomi, 40 belgigacha'),
  bio: z.string().describe('1-2 qatorli tavsif, emoji bilan, 120 belgigacha'),
  theme: z
    .enum(['midnight', 'sand', 'mint', 'ink', 'sunset', 'paper'])
    .describe('Biznes turiga eng mos palitra'),
  blocks: z.array(genBlock).describe('4-9 ta blok, mantiqiy tartibda'),
  products: z
    .array(
      z.object({
        title: z.string(),
        description: z.string(),
        priceSom: z.number().describe('Narx SO‘MDA, tiyinsiz'),
      }),
    )
    .describe('Taklif qilinadigan mahsulot/xizmatlar. Katalog kerak bo‘lmasa bo‘sh massiv'),
});

export type GeneratedPage = z.infer<typeof generatedPage>;

const SYSTEM = `Sen O'zbekistondagi kichik bizneslar uchun "link-in-bio" sahifalar yasaysan.

Sahifa Instagram bio'dan ochiladi, telefon ekranida ko'riladi va mijozni harakatga
undashi kerak: yozish, qo'ng'iroq qilish, buyurtma berish.

Qoidalar:
- Matnlar O'ZBEK TILIDA, lotin alifbosida, sodda va jonli. Rasmiy uslubdan qoch.
- Birinchi blok odatda socials (aloqa ikonkalari), keyin asosiy harakat tugmasi.
- Telegram va telefon deyarli har doim kerak — O'zbekistonda savdo shu yerda bo'ladi.
- Mahsulot sotadigan biznesga products bloki va real narxlar ber (so'mda, bozor narxiga yaqin).
- Xizmat ko'rsatadigan biznesga form bloki (ariza qoldirish) ber.
- FAQ ga faqat mijoz haqiqatan so'raydigan savollarni yoz.
- Havolalar noma'lum bo'lsa taxminiy joy-egallovchi yoz: https://t.me/username
- Bloklar soni 4 tadan 9 tagacha. Ortiqcha blok qo'shma — sahifa uzun bo'lsa mijoz ketadi.

Tema tanlash: sunset/mint — go'zallik va oziq-ovqat; midnight/ink — texnika va xizmat;
sand/paper — hunarmandchilik, kafe, kitob.`;

let client: Anthropic | null = null;
function getClient(): Anthropic {
  if (!client) {
    if (!process.env.ANTHROPIC_API_KEY)
      throw new Error('ANTHROPIC_API_KEY sozlanmagan — .env.local ni tekshiring');
    client = new Anthropic();
  }
  return client;
}

/** Foydalanuvchi tavsifidan to'liq sahifa yasaydi */
export async function generatePage(description: string): Promise<GeneratedPage> {
  const message = await getClient().messages.parse({
    model: 'claude-opus-5',
    max_tokens: 16000,
    system: SYSTEM,
    // medium — sahifa yasash murakkab vazifa emas, tezlik muhimroq
    output_config: { effort: 'medium', format: zodOutputFormat(generatedPage) },
    messages: [
      {
        role: 'user',
        content: `Shu biznes uchun sahifa yasab ber:\n\n${description}`,
      },
    ],
  });

  if (message.stop_reason === 'refusal')
    throw new Error('So‘rov qabul qilinmadi, boshqacha ta’riflab ko‘ring');
  if (!message.parsed_output) throw new Error('AI javobini o‘qib bo‘lmadi, qayta urinib ko‘ring');

  return message.parsed_output;
}

/** AI natijasini bazaga yoziladigan ko'rinishga aylantiradi */
export function toPageData(gen: GeneratedPage): {
  title: string;
  bio: string;
  theme: Theme;
  blocks: Blocks;
  products: { title: string; description: string; price: number; position: number }[];
} {
  const blocks: Blocks = gen.blocks.map((b) => {
    const id = nanoid(10);
    switch (b.type) {
      case 'link':
        return {
          id,
          type: 'link',
          text: b.text,
          url: b.url,
          ...(b.icon ? { icon: b.icon } : {}),
          ...(b.subtitle ? { subtitle: b.subtitle } : {}),
          ...(b.badge ? { badge: b.badge } : {}),
        };
      case 'socials':
        return { id, type: 'socials', items: b.items, size: 'md' };
      case 'text':
        return { id, type: 'text', variant: b.variant, content: b.content, align: 'center' };
      case 'products':
        return { id, type: 'products', title: b.title, layout: 'grid' };
      case 'faq':
        return { id, type: 'faq', title: b.title, items: b.items };
      case 'form':
        return {
          id,
          type: 'form',
          title: b.title,
          description: b.description,
          fields: b.fields,
          submitText: 'Yuborish',
          successText: 'Rahmat! Tez orada bog‘lanamiz.',
        };
      case 'map':
        return { id, type: 'map', title: b.title, address: b.address };
    }
  });

  return {
    title: gen.title,
    bio: gen.bio,
    theme: themePresets[gen.theme] ?? themePresets.midnight,
    blocks,
    products: gen.products.map((p, i) => ({
      title: p.title,
      description: p.description,
      price: somToTiyin(p.priceSom),
      position: i,
    })),
  };
}
