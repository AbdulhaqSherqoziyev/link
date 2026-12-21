import {
  pgTable,
  uuid,
  text,
  varchar,
  timestamp,
  jsonb,
  integer,
  bigint,
  boolean,
  index,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import type { Blocks, Theme, SeoMeta } from '@/lib/blocks/types';

/**
 * Pul birligi: hamma summa TIYIN da saqlanadi (1 so'm = 100 tiyin).
 * Payme ham tiyinda ishlaydi, shuning uchun konvertatsiya shart emas.
 */

/**
 * Foydalanuvchi uchta yo'l bilan kirishi mumkin: Telegram, Google yoki telefon.
 * Shuning uchun uchala identifikator ham ixtiyoriy — lekin kamida bittasi bo'ladi.
 * Postgres unique indeksda NULL'lar bir-biriga teng emas, shuning uchun
 * identifikatori yo'q foydalanuvchilar bir-biriga xalaqit bermaydi.
 */
export const users = pgTable(
  'users',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    phone: varchar('phone', { length: 20 }),
    name: text('name'),
    email: text('email'),
    avatarUrl: text('avatar_url'),
    telegramId: bigint('telegram_id', { mode: 'number' }),
    telegramUsername: text('telegram_username'),
    googleId: text('google_id'),
    locale: varchar('locale', { length: 5 }).notNull().default('uz'),
    plan: varchar('plan', { length: 20 }).notNull().default('free'),
    planExpiresAt: timestamp('plan_expires_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex('users_phone_idx').on(t.phone),
    uniqueIndex('users_telegram_idx').on(t.telegramId),
    uniqueIndex('users_google_idx').on(t.googleId),
    index('users_email_idx').on(t.email),
  ],
);

/**
 * Telegram orqali kirish uchun bir martalik token.
 *
 * Ikkita sir ishlatiladi:
 *  - token  — t.me havolasida ko'rinadi, Telegram chatiga ham tushadi
 *  - secret — faqat brauzerda qoladi
 * Tasdiqlash token bilan, sessiyani olish esa secret bilan bo'ladi. Shu tufayli
 * havolani ko'rgan begona odam sessiyani o'zlashtira olmaydi.
 */
export const loginTokens = pgTable(
  'login_tokens',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    token: varchar('token', { length: 64 }).notNull(),
    secretHash: varchar('secret_hash', { length: 64 }).notNull(),
    /**
     * Botdagi inline tugma uchun uchinchi sir.
     * Brauzer yopilgan bo'lsa ham foydalanuvchi shu havola bilan kiradi.
     */
    linkTokenHash: varchar('link_token_hash', { length: 64 }),
    /** Bot tasdiqlagach to'ldiriladi */
    telegramId: bigint('telegram_id', { mode: 'number' }),
    telegramUsername: text('telegram_username'),
    telegramName: text('telegram_name'),
    confirmedAt: timestamp('confirmed_at', { withTimezone: true }),
    /** Har yo'l alohida bir martalik: brauzer va havola bir-biriga xalaqit bermaydi */
    browserClaimedAt: timestamp('browser_claimed_at', { withTimezone: true }),
    linkClaimedAt: timestamp('link_claimed_at', { withTimezone: true }),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex('login_tokens_token_idx').on(t.token)],
);

export const pages = pgTable(
  'pages',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    slug: varchar('slug', { length: 40 }).notNull(),
    customDomain: text('custom_domain'),
    title: text('title').notNull().default(''),
    bio: text('bio').notNull().default(''),
    avatarUrl: text('avatar_url'),
    theme: jsonb('theme').$type<Theme>().notNull(),
    blocks: jsonb('blocks').$type<Blocks>().notNull().default([]),
    seo: jsonb('seo').$type<SeoMeta>(),
    /** Mijozlar sahifani qaysi tilda ko'radi */
    locale: varchar('locale', { length: 5 }).notNull().default('uz'),
    published: boolean('published').notNull().default(false),
    /** Sotuvchiga xabar boradigan Telegram chat id */
    notifyChatId: bigint('notify_chat_id', { mode: 'number' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex('pages_slug_idx').on(t.slug),
    uniqueIndex('pages_domain_idx').on(t.customDomain),
    index('pages_user_idx').on(t.userId),
  ],
);

export const products = pgTable(
  'products',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    pageId: uuid('page_id')
      .notNull()
      .references(() => pages.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    description: text('description'),
    /** tiyinda */
    price: bigint('price', { mode: 'number' }).notNull(),
    oldPrice: bigint('old_price', { mode: 'number' }),
    imageUrl: text('image_url'),
    /** null = cheksiz */
    stock: integer('stock'),
    position: integer('position').notNull().default(0),
    active: boolean('active').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('products_page_idx').on(t.pageId, t.position)],
);

export const leads = pgTable(
  'leads',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    pageId: uuid('page_id')
      .notNull()
      .references(() => pages.id, { onDelete: 'cascade' }),
    blockId: varchar('block_id', { length: 40 }),
    name: text('name'),
    phone: varchar('phone', { length: 20 }),
    message: text('message'),
    fields: jsonb('fields').$type<Record<string, string>>(),
    status: varchar('status', { length: 20 }).notNull().default('new'),
    /** Sotuvchining o'zi uchun eslatma. Mijoz buni ko'rmaydi. */
    note: text('note'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('leads_page_idx').on(t.pageId, t.createdAt)],
);

export type OrderItem = {
  productId: string;
  title: string;
  price: number;
  qty: number;
};

export const orders = pgTable(
  'orders',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    pageId: uuid('page_id')
      .notNull()
      .references(() => pages.id, { onDelete: 'cascade' }),
    /** qisqa, mijozga ko'rsatiladigan raqam: #1042 */
    number: integer('number').notNull(),
    customerName: text('customer_name').notNull(),
    customerPhone: varchar('customer_phone', { length: 20 }).notNull(),
    address: text('address'),
    comment: text('comment'),
    items: jsonb('items').$type<OrderItem[]>().notNull(),
    /** tiyinda */
    total: bigint('total', { mode: 'number' }).notNull(),
    /** payme | click | cash */
    paymentMethod: varchar('payment_method', { length: 20 }).notNull(),
    /** new | paid | shipped | done | cancelled */
    status: varchar('status', { length: 20 }).notNull().default('new'),
    /** Sotuvchining o'zi uchun eslatma. Mijoz buni ko'rmaydi. */
    note: text('note'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index('orders_page_idx').on(t.pageId, t.createdAt),
    uniqueIndex('orders_page_number_idx').on(t.pageId, t.number),
  ],
);

/**
 * Payme merchant API talabiga mos tranzaksiya jadvali.
 * state: 1 created | 2 performed | -1 cancelled(before perform) | -2 cancelled(after perform)
 */
export const payments = pgTable(
  'payments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    orderId: uuid('order_id')
      .notNull()
      .references(() => orders.id, { onDelete: 'cascade' }),
    provider: varchar('provider', { length: 20 }).notNull(),
    providerTxnId: text('provider_txn_id').notNull(),
    amount: bigint('amount', { mode: 'number' }).notNull(),
    state: integer('state').notNull().default(1),
    reason: integer('reason'),
    /** provayder yuborgan vaqt (ms) */
    providerTime: bigint('provider_time', { mode: 'number' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    performedAt: timestamp('performed_at', { withTimezone: true }),
    cancelledAt: timestamp('cancelled_at', { withTimezone: true }),
  },
  (t) => [
    uniqueIndex('payments_provider_txn_idx').on(t.provider, t.providerTxnId),
    index('payments_order_idx').on(t.orderId),
  ],
);

/**
 * Voronka eventlari: view -> click -> lead -> purchase.
 * Bitta jadval, tur bo'yicha ajratiladi — agregatsiya oson.
 */
export const events = pgTable(
  'events',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
    pageId: uuid('page_id')
      .notNull()
      .references(() => pages.id, { onDelete: 'cascade' }),
    /** view | click | lead | purchase */
    type: varchar('type', { length: 16 }).notNull(),
    blockId: varchar('block_id', { length: 40 }),
    sessionId: varchar('session_id', { length: 40 }).notNull(),
    /** tiyinda, faqat purchase uchun */
    value: bigint('value', { mode: 'number' }),
    referrer: text('referrer'),
    /** instagram | telegram | direct | google ... */
    source: varchar('source', { length: 32 }),
    utm: jsonb('utm').$type<Record<string, string>>(),
    device: varchar('device', { length: 16 }),
    country: varchar('country', { length: 2 }),
    city: text('city'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index('events_page_time_idx').on(t.pageId, t.createdAt),
    index('events_page_type_idx').on(t.pageId, t.type, t.createdAt),
    index('events_session_idx').on(t.sessionId),
  ],
);

/**
 * UTM havolalar — media-rejaning qatorlari.
 * Sotuvchi jadval to'ldiradi (Tur · Joy · Til · Format), har qatorga
 * alohida "belgili" havola yasaladi. Statistikada kim qaysi havoladan
 * kelgani shu belgilar bo'yicha ajratiladi (events.utm bilan solishtiriladi).
 *
 * Bo'sh belgi NULL emas, '' — aks holda unique indeks bir xil havolani
 * ikki marta saqlashga yo'l qo'yardi (Postgres'da NULL'lar teng emas)
 * va statistika ikki joyda sanalardi.
 */
export const utmLinks = pgTable(
  'utm_links',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    pageId: uuid('page_id')
      .notNull()
      .references(() => pages.id, { onDelete: 'cascade' }),
    /** telegram | instagram | maqola | ... — lib/utm.ts UTM_KINDS */
    kind: varchar('kind', { length: 20 }).notNull(),
    /** Sotuvchi yozganicha: «Kun.uz», «Aziza bloger» */
    place: text('place').notNull(),
    /** uz | ru | uz-ru | en | '' */
    lang: varchar('lang', { length: 8 }).notNull().default(''),
    format: text('format').notNull().default(''),
    /** Kampaniya nomi yozilganicha — ekranda shu ko'rinadi */
    campaignName: text('campaign_name').notNull().default(''),
    source: varchar('source', { length: 50 }).notNull(),
    medium: varchar('medium', { length: 50 }).notNull().default(''),
    campaign: varchar('campaign', { length: 50 }).notNull().default(''),
    content: varchar('content', { length: 50 }).notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index('utm_links_page_idx').on(t.pageId, t.createdAt),
    uniqueIndex('utm_links_tags_idx').on(t.pageId, t.source, t.medium, t.campaign, t.content),
  ],
);

export const sessions = pgTable(
  'sessions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    token: varchar('token', { length: 64 }).notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex('sessions_token_idx').on(t.token)],
);

/** SMS orqali kirish kodlari */
export const otpCodes = pgTable(
  'otp_codes',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    phone: varchar('phone', { length: 20 }).notNull(),
    // sha256 hash saqlanadi — kodning o'zi bazada yotmaydi
    code: varchar('code', { length: 64 }).notNull(),
    attempts: integer('attempts').notNull().default(0),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('otp_phone_idx').on(t.phone, t.createdAt)],
);

export type User = typeof users.$inferSelect;
export type LoginToken = typeof loginTokens.$inferSelect;
export type Page = typeof pages.$inferSelect;
export type Product = typeof products.$inferSelect;
export type Lead = typeof leads.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type Payment = typeof payments.$inferSelect;
export type EventRow = typeof events.$inferSelect;
export type UtmLink = typeof utmLinks.$inferSelect;
