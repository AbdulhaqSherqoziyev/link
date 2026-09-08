# Taplink UZ

O‘zbekiston uchun "link-in-bio" konstruktor: Instagram bio'dagi bitta havola ortida
tugmalar, mahsulot katalogi, Payme/Click to‘lov va Telegram xabarnomasi.

Taplink.cc dan asosiy farqi: mahalliy to‘lov tizimlari, Telegram integratsiyasi,
AI sahifa yasovchi va to‘liq savdo voronkasi analitikasi.

## Nima ishlaydi

| Qism | Holati |
|---|---|
| Ommaviy sahifa (11 xil blok, 6 tema) | ✅ |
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
| Kirish: telefon + SMS kod | ✅ SMS'siz ham ishlaydi (kod konsolga chiqadi) |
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
| `AI_GENERATOR_ENABLED` | AI sahifa yasovchini yoqadi | Panel «profilaktikada» deb ko‘rsatadi, bo‘sh sahifa yasaladi |
| `ANTHROPIC_API_KEY` | AI ishlashi uchun (yuqoridagi yoqilgan bo‘lsa) | AI tugmasi xato qaytaradi |
| `PAYMENTS_ENABLED` | Payme/Click ni yoqadi | Buyurtma faqat naqd olinadi |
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

## Telegram botni ulash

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
