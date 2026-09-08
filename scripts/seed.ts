import 'dotenv/config';
import { db } from '../src/db';
import { users, pages, products } from '../src/db/schema';
import { themePresets } from '../src/lib/theme';
import { somToTiyin } from '../src/lib/money';
import type { Blocks } from '../src/lib/blocks/types';
import { eq } from 'drizzle-orm';

async function main() {
  const phone = '+998901234567';
  await db.delete(users).where(eq(users.phone, phone));

  const [user] = await db.insert(users).values({ phone, name: 'Dilnoza', plan: 'pro' }).returning();

  const blocks: Blocks = [
    { id: 'b1', type: 'socials', items: [
      { network: 'instagram', url: 'https://instagram.com/dilnoza.beauty' },
      { network: 'telegram', url: 'https://t.me/dilnoza_beauty' },
      { network: 'phone', url: 'tel:+998901234567' },
    ], size: 'md' },
    { id: 'b2', type: 'link', text: 'Onlayn navbat olish', url: 'https://t.me/dilnoza_beauty', icon: 'telegram', subtitle: 'Bir bosishda', badge: 'TEZ' },
    { id: 'b3', type: 'timer', title: 'Yangi yil aksiyasi tugashiga', endsAt: new Date(Date.now() + 3 * 86400000).toISOString(), expiredText: 'Aksiya tugadi' },
    { id: 'b4', type: 'products', title: 'Mahsulotlar', layout: 'grid' },
    { id: 'b5', type: 'text', variant: 'h2', content: 'Nima uchun bizni tanlashadi?', align: 'center' },
    { id: 'b6', type: 'faq', items: [
      { q: 'Qancha vaqt oladi?', a: 'O‘rtacha 40–60 daqiqa, xizmat turiga qarab.' },
      { q: 'Oldindan to‘lash kerakmi?', a: 'Yo‘q, xizmatdan keyin naqd yoki karta orqali to‘lashingiz mumkin.' },
      { q: 'Bekor qilsam bo‘ladimi?', a: 'Ha, kamida 3 soat oldin xabar bersangiz bemalol.' },
    ] },
    { id: 'b7', type: 'map', title: 'Bizning manzil', address: 'Toshkent, Chilonzor 9-mavze, 42-uy' },
    { id: 'b8', type: 'form', title: 'Savolingiz bormi?', description: 'Yozib qoldiring, qo‘ng‘iroq qilamiz', fields: [
      { key: 'name', label: 'Ismingiz', type: 'text', required: true },
      { key: 'phone', label: 'Telefon', type: 'phone', required: true },
      { key: 'msg', label: 'Savolingiz', type: 'textarea' },
    ], submitText: 'Yuborish', successText: 'Rahmat! Tez orada bog‘lanamiz.' },
  ];

  const [page] = await db.insert(pages).values({
    userId: user.id,
    slug: 'dilnoza',
    title: 'Dilnoza Beauty',
    bio: 'Toshkentdagi go‘zallik saloni 💅\nChilonzor, 9-mavze',
    avatarUrl: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=200&h=200&fit=crop',
    theme: themePresets.sunset,
    blocks,
    published: true,
  }).returning();

  await db.insert(products).values([
    { pageId: page.id, title: 'Manikyur + gel-lak', price: somToTiyin(120000), oldPrice: somToTiyin(150000), imageUrl: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=400&h=400&fit=crop', position: 0 },
    { pageId: page.id, title: 'Soch turmagi', price: somToTiyin(80000), imageUrl: 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?w=400&h=400&fit=crop', position: 1 },
    { pageId: page.id, title: 'Kirpik qo‘yish', price: somToTiyin(200000), imageUrl: 'https://images.unsplash.com/photo-1583001931096-959e9a1a6223?w=400&h=400&fit=crop', position: 2 },
    { pageId: page.id, title: 'Qosh korreksiyasi', price: somToTiyin(60000), imageUrl: 'https://images.unsplash.com/photo-1571875257727-256c39da42af?w=400&h=400&fit=crop', position: 3 },
  ]);

  console.log(`Tayyor: http://localhost:3000/${page.slug}`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
