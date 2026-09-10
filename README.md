# Taplink UZ

O‘zbekiston uchun "link-in-bio" konstruktor: Instagram bio'dagi bitta havola ortida
tugmalar, mahsulot katalogi, Payme/Click to‘lov va Telegram xabarnomasi.

Taplink.cc dan asosiy farqi: mahalliy to‘lov tizimlari, Telegram integratsiyasi,
AI sahifa yasovchi va to‘liq savdo voronkasi analitikasi.

## Nima ishlaydi

| Qism | Holati |
|---|---|
| Ommaviy sahifa (18 xil blok, 6 tema) | ✅ |
| **Rasm yuklash** — avatar, mahsulot, galereya (R2 yoki lokal) | ✅ |
| **Buyurtma va arizalarni boshqarish** — holat o‘zgartirish | ✅ |
| SEO (sarlavha, tavsif, ulashish rasmi) va o‘z domeni | ✅ |
| 29 ta ikonka: brend ranglari, rang va uslub tanlash | ✅ |
| Narxlar ro‘yxati, ish vaqti, galereya, sharhlar, ajratuvchi | ✅ |
| Telefon bloki — bosilsa qo‘ng‘iroq, Telegram/WhatsApp tugmalari | ✅ |
| Yandex xaritadan joy tanlash, sahifada xarita ko‘rsatish | ✅ API kaliti kerak emas |
| Tugma o‘lchami (3 xil), ko‘rinishi (4 xil) va o‘z rangi | ✅ |
| AI sahifa yasovchi (Claude Opus 5) | ⏸ **profilaktikada** — kod joyida, `AI_GENERATOR_ENABLED=true` bilan yoqiladi |
| Bo‘sh sahifa yasash | ✅ AI o‘chiq bo‘lganda asosiy yo‘l |
| Drag-drop redaktor + jonli ko‘rinish | ✅ |
| Mahsulot katalogi va savatcha | ✅ |
| Naqd to‘lov (yetkazib berishda) | ✅ hozirgi yagona usul |
| Qo‘llab-quvvatlash bloki (BuyMeACoffee) | ✅ |
| Payme / Click | ⏸ **o‘chirilgan** — kod joyida, `PAYMENTS_ENABLED=true` bilan yoqiladi |
| Telegram bot xabarnomasi | ✅ kod tayyor, bot tokeni kerak |
| Telegram Mini App | ✅ |
| Analitika: ko‘rish → bosish → ariza → to‘lov | ✅ |
| Kirish: **Telegram bot orqali** | ✅ tavsiya etiladi — bepul, SMS kerak emas |
| Kirish: **Google OAuth2** | ✅ kalitlar berilsa ishlaydi |
| Kirish: telefon + SMS kod | ✅ zaxira usul (SMS'siz kod konsolga chiqadi) |
| Uz / Ru / En (ommaviy sahifa) | ✅ |

## Ishga tushirish

```bash
npm install
createdb taplink
cp .env.example .env.local     # DATABASE_URL va SESSION_SECRET ni to‘ldiring
npx drizzle-kit push           # jadvallarni yaratadi
npx tsx --env-file=.env.local scripts/seed.ts   # namuna sahifa (ixtiyoriy)
npm run dev
```

`http://localhost:3000` ochiladi. Kirish uchun istalgan telefon raqamni kiriting —
SMS sozlanmagan bo‘lsa tasdiqlash kodi **terminal logiga** chiqadi.

## Sozlamalar (.env.local)

Bularsiz ham ishlaydi, lekin tegishli qism o‘chiq bo‘ladi:

| O‘zgaruvchi | Nima uchun | Bo‘lmasa |
|---|---|---|
| `TELEGRAM_BOT_TOKEN` + `TELEGRAM_BOT_USERNAME` | Telegram orqali kirish va buyurtma xabarlari | Telegram tugmasi ko‘rinmaydi |
| `GOOGLE_CLIENT_ID` + `GOOGLE_CLIENT_SECRET` | Google orqali kirish | Google tugmasi ko‘rinmaydi |
| `AI_GENERATOR_ENABLED` | AI sahifa yasovchini yoqadi | Panel «profilaktikada» deb ko‘rsatadi, bo‘sh sahifa yasaladi |
| `ANTHROPIC_API_KEY` | AI ishlashi uchun (yuqoridagi yoqilgan bo‘lsa) | AI tugmasi xato qaytaradi |
| `PAYMENTS_ENABLED` | Payme/Click ni yoqadi | Buyurtma faqat naqd olinadi |
| `R2_*` (5 ta) | Rasmlar Cloudflare R2 da saqlanadi | Rasmlar `public/uploads/` ga yoziladi — **faqat lokal uchun** |
| `TELEGRAM_BOT_TOKEN` | Buyurtma xabarnomalari | Xabar yuborilmaydi, buyurtma saqlanadi |
| `ESKIZ_EMAIL` / `ESKIZ_PASSWORD` | SMS kodlari | Kod konsolga chiqadi |
| `PAYME_MERCHANT_ID` / `PAYME_KEY` | Payme to‘lovi | To‘lov havolasi `null` |
| `CLICK_SERVICE_ID` / `CLICK_SECRET_KEY` | Click to‘lovi | To‘lov havolasi `null` |

## Hozirgi model: bepul + donat

Xizmat butunlay bepul. Sahifada onlayn to‘lov yo‘q — buyurtma naqd olinadi
(yetkazib berishda). Sotuvchi xohlasa sahifasiga **«Qo‘llab-quvvatlash»** blokini
qo‘shib, o‘z BuyMeACoffee (yoki Patreon va h.k.) havolasini qo‘yadi.

Payme/Click kodi o‘chirilgan holda repozitoriyda qoladi: merchant shartnoma
paydo bo‘lsa `PAYMENTS_ENABLED=true` qilinadi va checkout'da to‘lov usullari
qayta paydo bo‘ladi. O‘chiq holatda buyurtma yo‘nalishi ham, webhook'lar ham
server tomonda rad etadi — faqat interfeysda yashirilgani yetarli emas.

## Rasm saqlash

Rasm yuklashdan oldin brauzerda kichraytiriladi (eng katta tomoni 1400px,
webp). Telefondagi 5 MB lik surat odatda 100-250 KB ga tushadi — sekin
mobil internet uchun bu muhim.

Cloudflare R2 sozlanmagan bo'lsa rasmlar `public/uploads/` ga yoziladi.
Bu **faqat lokal ishlab chiqish uchun**: serverless muhitda diskka yozib
bo'lmaydi va deploy'da fayllar yo'qoladi. Ishlab turgan saytda R2 kerak:

```
R2_ACCOUNT_ID=...          # Cloudflare panelidan
R2_ACCESS_KEY_ID=...       # R2 -> Manage API Tokens
R2_SECRET_ACCESS_KEY=...
R2_BUCKET=taplink
R2_PUBLIC_URL=https://pub-xxxx.r2.dev   # bucket -> Public access
```

## Kirish usullari

Uchtasi ham bir vaqtda ishlaydi; foydalanuvchi o‘ziga qulayini tanlaydi.
Sozlanmagan usul kirish sahifasida umuman ko‘rinmaydi.

### 1. Telegram (tavsiya etiladi)

`@BotFather` da bot yarating, so‘ng `.env.local` ga:

```
TELEGRAM_BOT_TOKEN=123456789:AAH...
TELEGRAM_BOT_USERNAME=sizning_bot
```

Oqim: foydalanuvchi tugmani bosadi → bot `t.me` havolasi ochiladi → `Start`
bosiladi → brauzerda avtomatik kiradi.

Bundan tashqari bot **«🚀 Saytga o‘tish»** inline tugmasini yuboradi — brauzer
yopilgan yoki telefonda boshqa ilovaga o‘tib ketilgan bo‘lsa ham bir bosishda
kiriladi. Bu tugma faqat sayt HTTPS domenda turganda chiqadi: Telegram inline
tugmada `localhost` havolasini qabul qilmaydi.

**Lokalda:** Telegram webhook'ni faqat ommaviy HTTPS manzilga yubora oladi,
shuning uchun `localhost` da webhook ishlamaydi. Buning o‘rniga alohida
terminalda «tinglovchi»ni ishga tushiring — tunnel kerak emas:

```bash
npx tsx --env-file=.env.local scripts/bot-poll.ts
```

**Ishlab turgan saytda** bu skript kerak emas, webhook ishlatiladi:

```bash
npx tsx --env-file=.env.local scripts/set-webhook.ts https://domen.uz
```

**Xavfsizlik:** ikkita sir ishlatiladi. `token` `t.me` havolasida ko‘rinadi
(Telegram chatiga ham tushadi), `secret` esa faqat brauzerda qoladi. Sessiya
faqat `secret` bilan olinadi — havolani ko‘rgan begona odam kira olmaydi.
Token bir martalik va 5 daqiqa amal qiladi.

### 2. Google

[console.cloud.google.com](https://console.cloud.google.com) → APIs & Services →
Credentials → **Create OAuth client ID** → Web application.

**Authorized redirect URI** ga aynan shuni qo‘shing:

```
http://localhost:3000/api/auth/google/callback     # ishlab chiqish uchun
https://sizning-domen.uz/api/auth/google/callback  # ishlab turgan sayt uchun
```

So‘ng `.env.local` ga `GOOGLE_CLIENT_ID` va `GOOGLE_CLIENT_SECRET`.

### 3. Telefon + SMS

Zaxira usul. `ESKIZ_EMAIL`/`ESKIZ_PASSWORD` bo‘lmasa kod terminalga chiqadi —
ishlab chiqish uchun yetarli, lekin real foydalanuvchilar uchun emas.

## Telegram botni ulash (xabarnomalar uchun)

```bash
npx tsx --env-file=.env.local scripts/set-webhook.ts https://sizning-domeningiz.uz
```

Keyin botga `/start` yozib telefon raqamni yuboring — hisob ulanadi va
arizalar/buyurtmalar shu chatga tusha boshlaydi.

## To‘lov webhook manzillari

Merchant kabinetida ko‘rsatiladigan manzillar:

- Payme: `https://domen.uz/api/payments/payme`
- Click: `https://domen.uz/api/payments/click`

## Muhim texnik qarorlar

- **Pul tiyinda saqlanadi** (`bigint`). Payme ham tiyinda ishlaydi, Click esa
  so‘mda — konvertatsiya faqat `lib/money.ts` da.
- **Narxlar har doim bazadan olinadi.** Klient yuborgan summaga ishonilmaydi.
- **Voronka unikal sessiya bo‘yicha sanaladi**, hodisa bo‘yicha emas — aks holda
  bir odamning bir necha bosishi konversiyani 100% dan oshirib yuborardi.
- **Bloklar JSONB da**, zod bilan tekshiriladi. Yangi blok qo‘shish:
  `lib/blocks/types.ts` ga variant + `components/blocks/` ga renderer.
- **Sahifa keshlanadi**, saqlanganda `{ expire: 0 }` bilan darhol tozalanadi.
