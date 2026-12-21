# Taplink UZ — loyiha ko‘rsatmalari

O‘zbekiston uchun link-in-bio konstruktor. Next.js 16 (App Router) + Postgres + Drizzle.
Interfeys tili — **o‘zbekcha**, kod izohlari ham o‘zbekcha.

## Tuzilma

```
src/app/[slug]/          ommaviy sahifa (SSR, keshlanadi)
src/app/dashboard/       boshqaruv paneli va redaktor
src/app/api/             REST yo‘llari (auth, ai, orders, leads, payments, telegram)
src/components/blocks/   sahifa bloklari — server komponentlar (tezlik uchun)
src/components/editor/   drag-drop redaktor
src/components/analytics/ grafiklar
src/lib/                 blocks/types.ts, money.ts, payments/, telegram.ts, ai.ts, i18n.ts
src/db/schema.ts         Drizzle sxemasi
```

## Qat'iy qoidalar

- **Pul faqat tiyinda** (`bigint`). Formatlash va konvertatsiya — `lib/money.ts`.
  `toLocaleString` ishlatilmaydi: server ICU'siga bog'liq bo'lib qoladi.
- **Buyurtma narxi bazadan olinadi.** Klientdan kelgan summa e'tiborga olinmaydi.
- **Analitikada voronka bosqichlari unikal sessiya bo'yicha** sanaladi
  (`count(distinct session_id)`), hodisa bo'yicha emas.
- **Bloklar server komponent bo'lib qolsin.** Klient kerak bo'lsa (forma, taymer,
  savatcha) — faqat o'sha blok `'use client'` bo'ladi. Analitika bitta klient
  skript orqali event delegation bilan ishlaydi.
- **Sahifa o'zgargach `invalidatePage(slug)`** chaqirilsin, aks holda mijoz eski
  sahifani ko'radi.
- **Grafik yozishdan oldin `dataviz` skilini o'qing** va palitrani
  `scripts/validate_palette.js` bilan tekshiring. Hozirgi ranglar
  `components/analytics/tokens.ts` da, hammasi tekshiruvdan o'tgan.
- **Claude API bilan ishlashdan oldin `claude-api` skilini o'qing.**
  Model: `claude-opus-5`.
- **Kirishning uchta yo'li bor** (Telegram, Google, telefon) va hammasi
  `lib/auth.ts` dagi `createSession(userId)` da tugaydi. Yangi usul qo'shsangiz
  ham shu funksiyaga keling — cookie sozlamalari bir joyda qolsin.
- **`users` jadvalida uchala identifikator ham ixtiyoriy** (`phone`,
  `telegram_id`, `google_id`). Postgres unique indeksda NULL'lar teng emas,
  shuning uchun identifikatorsiz qatorlar bir-biriga xalaqit bermaydi.
- **O'chirilgan imkoniyatlar `lib/features.ts` da.** Hozir AI yasovchi
  (`AI_GENERATOR_ENABLED`) va onlayn to'lov (`PAYMENTS_ENABLED`) o'chiq.
  O'chirishni **server tomonda ham** amalga oshiring — interfeysda yashirish
  yetarli emas, yo'nalish ham rad etishi kerak.

## Ranglar

Admin qismi (kirish, panel, redaktor, statistika, bosh sahifa) **kunduzgi**.
Ranglar `globals.css` dagi `.tl-app` blokida CSS o'zgaruvchi sifatida:
`--app-bg`, `--surface`, `--surface-2`, `--line`, `--line-2`,
`--ink`, `--ink-2`, `--ink-3`, `--brand`, `--brand-2`, `--ok-bg`, `--ok-ink`.

Yangi UI yozganda `text-white/50` kabi qattiq ranglar emas, shu tokenlardan
foydalaning — keyinchalik tungi rejim qo'shish bir joyda hal bo'ladi.

**Ommaviy bio-sahifalar bunga kirmaydi**: ular foydalanuvchi tanlagan
mavzuda (`lib/theme.ts`), o'z `--bg`, `--text`, `--accent` o'zgaruvchilari bilan.

Rangli fonli tugmalarda matn oq bo'lishi kerak (`text-white`), aks holda
oq rejimda o'qib bo'lmaydi.

## Ikonkalar

Barcha ikonkalar `components/blocks/icons.tsx` da. Yangi ikonka qo'shish:

1. `stroke('Nom', <jsx/>)` yoki `wrap('Nom', 'svg-path')` bilan yarating
2. `allIcons` ga qo'shing
3. `ICON_LABELS` ga o'zbekcha nom yozing
4. **`lib/blocks/types.ts` dagi `socialsBlock.network` enum'iga ham qo'shing** —
   aks holda ijtimoiy blokda tanlansa saqlashda zod xato beradi
5. Brend rangi bo'lsa `socialColors` ga qo'shing

## Bloklar to'ldirilganligi

`lib/blocks/ready.ts` dagi `isBlockReady()` bitta manba: ommaviy sahifa
tayyor bo'lmagan blokni **umuman ko'rsatmaydi**, redaktor esa uni
«to'ldirilmagan» deb belgilaydi. Yangi blok qo'shsangiz shu funksiyaga ham
qoida yozing — aks holda foydalanuvchi bo'sh blokni bilmagan holda e'lon
qiladi.

Shu sababli `makeBlock()` da namunaviy matn bo'lmasligi kerak: «Xizmat
nomi» kabi qiymatlar jonli sahifaga chiqib ketadi.

## Xarita

Yandex'ning interaktiv JS xaritasi API kalitini talab qiladi, shuning uchun
joy tanlash kalitsiz yo'l bilan ishlaydi: foydalanuvchi Yandex xaritani
ochadi, joyni topadi va havolani nusxalab tashlaydi.
`MapPicker.parseLocation` uni ajratib oladi — `ll=`, `whatshere[point]=`
yoki oddiy `41.31, 69.24` juftligi.

Koordinata tartibi: juftlikda ikkalasi ham 90 dan kichik bo'lsa, tartibni
faqat joylashuv aytadi. Shuning uchun `inUzbekistan()` tekshiruvi bor —
nuqta mamlakatdan tashqarida, teskarisi esa ichida bo'lsa, almashtiriladi.

Ko'rsatish uchun `yandex.uz/map-widget/v1/` iframe'i ishlatiladi — u ham
kalit talab qilmaydi.

## UTM havolalar

`/dashboard/p/[id]/utm` — media-reja: sotuvchi jadval to'ldiradi
(Tur · Joy · Til · Format), har qatorga havola yasaladi (`utm_links`).
Belgilar `lib/utm.ts` dagi `rowTags()` da: source = joy, medium = tur,
campaign = kampaniya, content = til + format. Sotuvchi belgilarni ko'rmaydi.

- Sessiya **birinchi** kelgan UTM'iga biriktiriladi; bosish/ariza/buyurtma
  sessiya orqali bog'lanadi (`getUtmReport`). Bosqichlar unikal sessiyada.
- Kun va soat **Toshkent vaqtida**, davr to'liq kunlar («7 kun» = bugun + 6).
- Bo'sh belgi `''`, NULL emas — unique indeks takror havolaga yo'l qo'ymasin.
- `medium` dagi tarmoq nomlari (`telegram`, `instagram`...) Analytics
  skriptidagi `NETWORKS` bilan bir xil bo'lsin — referrer yashirilganda
  «Trafik qayerdan keladi» shundan aniqlanadi.

## Yangi blok qo'shish

1. `lib/blocks/types.ts` — zod sxemasiga variant qo'shing
2. `components/blocks/<Nom>Block.tsx` — renderer
3. `components/blocks/index.tsx` — registrga ulang (TypeScript `never` bilan eslatadi)
4. `components/editor/BlockFields.tsx` — sozlama maydonlari
5. `components/editor/AddBlock.tsx` — `makeBlock` ga standart qiymat

## Tekshirish

```bash
npx tsc --noEmit     # tiplar
npm run build        # to'liq build
npm run lint
```

Baza o'zgarsa: `npx drizzle-kit push`.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
