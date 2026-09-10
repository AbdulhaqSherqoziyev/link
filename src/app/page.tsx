import Link from 'next/link';
import type { Metadata } from 'next';
import { getUser } from '@/lib/auth';
import { SITE } from '@/lib/site';
import { LogoWordmark } from '@/components/Logo';
import { FaqLd, SoftwareApplicationLd } from '@/components/JsonLd';
import {
  InstagramIcon, TelegramIcon, WhatsappIcon, PhoneIcon,
  CartIcon, ChatIcon, StarIcon, PercentIcon, FireIcon,
} from '@/components/blocks/icons';

/**
 * Bosh sahifa — saytning SEO jihatidan eng muhim sahifasi.
 *
 * Sarlavhada "link in bio" va "Instagram" bor: odamlar aynan shu so'zlar
 * bilan qidiradi. Brend nomi oxirida — Google sarlavhani qisqartirsa,
 * eng muhim so'zlar kesilib qolmasin.
 */
export const metadata: Metadata = {
  title: {
    absolute: `${SITE.name} — Instagram bio uchun link in bio sahifa | O‘zbekiston`,
  },
  description:
    'Instagram bio uchun bepul sahifa: tugmalar, mahsulot katalogi, buyurtma va ariza. Buyurtma to‘g‘ridan-to‘g‘ri Telegram’ga tushadi. O‘zbek tilida, 1 daqiqada tayyor.',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: SITE.url,
    siteName: SITE.name,
    title: `${SITE.name} — Instagram bio uchun link in bio sahifa`,
    description:
      'Bepul link-in-bio konstruktor: tugmalar, katalog, buyurtma va Telegramga xabar. O‘zbek tilida.',
  },
};

const SUPPORT_URL = SITE.donate;

/**
 * Savol-javob. Ikki vazifasi bor: odam savoliga javob beradi va Google
 * natijasida ochiladigan ro'yxat bo'lib chiqishi mumkin (FAQPage).
 * Shuning uchun savollar odamlar aynan yozadigan shaklda yozilgan.
 */
const FAQ = [
  {
    q: 'Taplink nima va u nima uchun kerak?',
    a: 'Taplink — Instagram, TikTok yoki Telegram profilidagi bitta havola ostiga barcha kerakli narsani yig‘adigan sahifa: aloqa tugmalari, mahsulot katalogi, buyurtma formasi va manzil. Ijtimoiy tarmoqlar bio qismiga faqat bitta havola qo‘yishga ruxsat beradi — shu havola ortida to‘liq sahifa turadi.',
  },
  {
    q: 'Taplink.uz bepulmi?',
    a: 'Ha, butunlay bepul. Sahifa yaratish, bloklar qo‘shish, buyurtma qabul qilish va statistika — hammasi to‘lovsiz. Yashirin tarif yo‘q.',
  },
  {
    q: 'Buyurtmalar qayerga tushadi?',
    a: 'Mijoz buyurtma yoki ariza qoldirsa, u darhol sizning Telegram hisobingizga xabar bo‘lib keladi va boshqaruv panelida saqlanadi. Saytni doim ochib turish shart emas.',
  },
  {
    q: 'Domen yoki hosting kerakmi?',
    a: 'Yo‘q. Sahifangiz darhol taplink.com.uz/nomingiz ko‘rinishidagi havolada ochiladi. O‘z domeningiz bo‘lsa, uni ham ulash mumkin.',
  },
  {
    q: 'Sahifa qancha vaqtda tayyor bo‘ladi?',
    a: 'Telegram yoki Google orqali kirasiz, bloklarni tanlaysiz va havolani nusxalab olasiz — odatda 1-5 daqiqa oladi. Dasturlash bilimi kerak emas.',
  },
  {
    q: 'To‘lovni onlayn qabul qilsa bo‘ladimi?',
    a: 'Hozircha buyurtmalar naqd yoki o‘zaro kelishuv asosida rasmiylashtiriladi — mijoz buyurtma qoldiradi, siz bog‘lanasiz. Payme va Click orqali onlayn to‘lov tayyorlanmoqda.',
  },
];

const STEPS = [
  {
    n: '1',
    title: 'Sahifa yasang',
    text: 'Bloklarni qo‘shasiz: tugmalar, aloqa, mahsulot katalogi, savol-javob. Bir necha daqiqa oladi.',
  },
  {
    n: '2',
    title: 'Havolani bioga qo‘ying',
    text: 'Instagram, Telegram yoki TikTok bio’ga. Mijoz bosadi va hamma narsani bitta joyda ko‘radi.',
  },
  {
    n: '3',
    title: 'Buyurtmani qabul qiling',
    text: 'Mijoz mahsulot tanlaydi va buyurtma beradi. Kim, nima, qancha — hammasi Telegram’ingizga tushadi.',
  },
];

const FEATURES = [
  {
    Icon: PercentIcon,
    title: 'Butunlay bepul',
    text: 'Pullik tarif yo‘q, komissiya yo‘q, karta so‘ralmaydi.',
  },
  {
    Icon: TelegramIcon,
    title: 'Buyurtma Telegram’ga tushadi',
    text: 'Kim, nima, qancha, telefon raqami — darhol telefoningizda. DM’da yozishmalar kerak emas.',
  },
  {
    Icon: CartIcon,
    title: 'Mahsulot katalogi',
    text: 'Narxlar, rasmlar, savatcha va buyurtma formasi. To‘lov yetkazib berishda naqd.',
  },
  {
    Icon: StarIcon,
    title: 'Haqiqiy analitika',
    text: 'Ko‘rish → bosish → ariza → buyurtma. Qaysi tugma ishlayotgani ko‘rinadi.',
  },
  {
    Icon: ChatIcon,
    title: 'Telegram Mini App',
    text: 'Sahifa Telegram ichida ham xuddi shunday ochiladi va ishlaydi.',
  },
  {
    Icon: FireIcon,
    title: 'Tez ochiladi',
    text: 'Mobil internetda ham bir soniyada. Sekin sahifa — ketgan mijoz.',
  },
];

/** Mahsulotning o'zini ko'rsatadigan maket — matn emas, ko'rinish ishontiradi */
function PhoneMockup() {
  const socials = [
    { Icon: InstagramIcon, bg: '#E1306C' },
    { Icon: TelegramIcon, bg: '#229ED9' },
    { Icon: WhatsappIcon, bg: '#25D366' },
    { Icon: PhoneIcon, bg: '#34C759' },
  ];

  return (
    <div className="tl-float relative mx-auto w-[280px] shrink-0 sm:w-[300px]">
      {/* Orqadagi yorug'lik */}
      <div className="absolute -inset-8 z-0 rounded-[3rem] bg-[radial-gradient(ellipse_at_center,rgba(194,69,107,0.35),transparent_70%)] blur-2xl" />

      <div className="relative z-10 rounded-[2.4rem] border-[9px] border-[#15161c] bg-[#15161c] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)]">
        <div className="relative overflow-hidden rounded-[1.8rem]" style={{ background: 'linear-gradient(165deg,#2b1055 0%,#7b2d7e 52%,#c2456b 100%)' }}>
          {/* Notch */}
          <div className="absolute left-1/2 top-0 z-10 h-5 w-20 -translate-x-1/2 rounded-b-2xl bg-[#15161c]" />

          <div className="flex flex-col items-center px-4 pb-6 pt-9">
            <div className="h-16 w-16 rounded-full bg-white/25 ring-2 ring-white/25" />
            <p className="mt-2.5 text-[15px] font-bold text-white">Dilnoza Beauty</p>
            <p className="mt-0.5 text-[11px] text-white/60">Toshkent · Chilonzor</p>

            <div className="mt-3.5 flex gap-2">
              {socials.map(({ Icon, bg }, i) => (
                <span key={i} style={{ background: bg }} className="flex h-8 w-8 items-center justify-center rounded-full shadow-lg shadow-black/20">
                  <Icon className="h-4 w-4 text-white" />
                </span>
              ))}
            </div>

            <div className="mt-4 w-full rounded-2xl bg-white/12 px-3 py-2.5 text-center backdrop-blur-sm">
              <p className="text-[12px] font-semibold text-white">Onlayn navbat olish</p>
              <p className="text-[10px] text-white/55">Bir bosishda</p>
            </div>

            <div className="mt-2 grid w-full grid-cols-2 gap-2">
              {[
                { t: 'Manikyur', p: '130 000' },
                { t: 'Pedikyur', p: '100 000' },
              ].map((it) => (
                <div key={it.t} className="rounded-xl bg-white/12 p-2 backdrop-blur-sm">
                  <div className="mb-1.5 h-10 w-full rounded-lg bg-white/15" />
                  <p className="text-[10px] leading-tight text-white">{it.t}</p>
                  <p className="text-[11px] font-bold text-white">{it.p} so‘m</p>
                </div>
              ))}
            </div>

            {/* Savatcha paneli */}
            <div className="mt-2.5 flex w-full items-center justify-between rounded-xl bg-[#ffd166] px-3 py-2 text-[#3a1c1c] shadow-lg">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-black/20 text-[9px] font-bold">2</span>
              <span className="text-[11px] font-bold">Buyurtma berish</span>
              <span className="text-[11px] font-bold">230 000</span>
            </div>
          </div>
        </div>
      </div>

      {/* Telegram xabarnomasi — asosiy ustunlikni ko'rsatadi */}
      <div className="tl-float-slow absolute -right-5 -bottom-12 z-20 w-[200px] rounded-xl border border-white/10 bg-[#171820e6] p-3 shadow-2xl backdrop-blur-md sm:-right-14">
        <div className="flex items-center gap-1.5">
          <TelegramIcon className="h-3.5 w-3.5 text-[#229ED9]" />
          <span className="text-[10px] font-semibold text-white">Yangi buyurtma №42</span>
        </div>
        <p className="mt-1 text-[10px] leading-snug text-white/55">
          Nodira · +998 90 123 45 67
          <br />
          Manikyur ×2 — 230 000 so‘m
        </p>
      </div>
    </div>
  );
}

export default async function Landing() {
  const user = await getUser();
  const cta = user ? '/dashboard' : '/login';

  return (
    <div className="relative min-h-dvh overflow-x-hidden bg-[var(--app-bg)] text-[var(--ink)]">
      {/* Fon effektlari */}
      {/* Fon effektlari: z-0 — sahifa foni ustida, kontent ostida.
          -z-10 bo'lsa ular fon rangining ortida qolib ko'rinmaydi. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[900px] overflow-hidden">
        <div className="absolute left-1/2 top-[-14%] h-[560px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(79,110,247,0.13),transparent_66%)] blur-3xl" />
        <div className="absolute right-[-12%] top-[26%] h-[440px] w-[560px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(194,69,107,0.10),transparent_66%)] blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(17,23,38,0.055)_1px,transparent_0)] [background-size:24px_24px] [mask-image:linear-gradient(to_bottom,black,transparent_78%)]" />
      </div>

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <LogoWordmark size={30} className="text-[17px]" />
        <Link
          href={cta}
          className="rounded-xl bg-[var(--surface-2)] px-4 py-2 text-[13px] font-semibold backdrop-blur-sm transition hover:bg-[var(--surface-2)]"
        >
          {user ? 'Boshqaruv paneli' : 'Kirish'}
        </Link>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-5">
        {/* Hero */}
        <section className="grid items-center gap-12 py-12 lg:grid-cols-[1.05fr_auto] lg:gap-8 lg:py-20">
          <div className="tl-rise text-center lg:text-left">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--surface-2)] px-3 py-1 text-[12px] text-[var(--ink-2)] backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--ok-ink)]" />
              Butunlay bepul · O‘zbekiston uchun
            </span>

            <h1 className="mt-5 text-[2.6rem] font-bold leading-[1.05] tracking-tight sm:text-6xl">
              Bitta havola —
              <br />
              <span className="bg-gradient-to-r from-[#3b5bdb] via-[#7048e8] to-[#c2255c] bg-clip-text text-transparent">
                butun biznesingiz
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-lg text-[16px] leading-relaxed text-[var(--ink-2)] lg:mx-0">
              Instagram bio uchun sahifa. Tugmalar, mahsulot katalogi va buyurtma formasi —
              hammasi bitta havolada. Mijoz buyurtma bersa, xabar to‘g‘ridan-to‘g‘ri
              Telegram’ingizga tushadi.
            </p>

            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row lg:justify-start">
              <Link
                href={cta}
                className="group flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[var(--brand)] to-[var(--brand-2)] px-7 font-semibold shadow-lg shadow-[var(--brand)]/25 transition hover:shadow-xl hover:shadow-[var(--brand)]/35 active:scale-[0.98] sm:w-auto"
              >
                Bepul boshlash
                <svg viewBox="0 0 24 24" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
              <Link
                href="/dilnoza"
                className="flex min-h-13 w-full items-center justify-center rounded-2xl border border-[var(--line)] px-7 font-medium text-[var(--ink-2)] backdrop-blur-sm transition hover:bg-[var(--surface-2)] sm:w-auto"
              >
                Namunani ko‘rish
              </Link>
            </div>

            <p className="mt-4 text-[13px] text-[var(--ink-3)]">Karta talab qilinmaydi · 2 daqiqada tayyor</p>
          </div>

          <div className="tl-rise-slow">
            <PhoneMockup />
          </div>
        </section>

        {/* Qanday ishlaydi */}
        <section className="border-t border-[var(--line)] py-16 sm:py-20">
          <h2 className="text-center text-[1.75rem] font-bold sm:text-3xl">Qanday ishlaydi</h2>
          <div className="mt-12 grid gap-8 sm:grid-cols-3 sm:gap-6">
            {STEPS.map((s, i) => (
              <div key={s.n} className="relative">
                {i < STEPS.length - 1 && (
                  <span className="absolute left-11 top-5 hidden h-px w-[calc(100%-2rem)] bg-gradient-to-r from-white/15 to-transparent sm:block" />
                )}
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--brand)] to-[var(--brand-2)] font-bold shadow-lg shadow-[var(--brand)]/20">
                  {s.n}
                </div>
                <h3 className="mt-4 font-semibold">{s.title}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-2)]">{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Imkoniyatlar */}
        <section className="border-t border-[var(--line)] py-16 sm:py-20">
          <h2 className="text-center text-[1.75rem] font-bold sm:text-3xl">Nimasi bilan farq qiladi</h2>
          <p className="mx-auto mt-3 max-w-lg text-center text-[15px] leading-relaxed text-[var(--ink-3)]">
            Xalqaro xizmatlar Telegram bilan ishlamaydi va pul so‘raydi.
            Biz bepulmiz va Telegram’dan boshladik.
          </p>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ Icon, title, text }) => (
              <div
                key={title}
                className="group rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 transition duration-300 hover:-translate-y-0.5 hover:border-[var(--line)] hover:bg-[var(--surface-2)]"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--surface-2)] text-[var(--ink-2)] transition group-hover:bg-[var(--brand)]/12 group-hover:text-[var(--brand)]">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-semibold">{title}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-2)]">{text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Qo'llab-quvvatlash */}
        <section className="border-t border-[var(--line)] py-16 sm:py-20">
          <div className="relative overflow-hidden rounded-3xl border border-[#f0c14b]/40 bg-gradient-to-br from-[#fff7e0] to-[var(--surface)] p-8 sm:p-10">
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(240,193,75,0.22),transparent_70%)] blur-2xl" />

            <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:items-center sm:text-left">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#f0b429] text-[#3a2a06]">
                <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
                  <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8Z" />
                  <path d="M6 2v3M10 2v3M14 2v3" />
                </svg>
              </span>

              <div className="flex-1">
                <h2 className="text-xl font-bold">Loyiha bepul va shunday qoladi</h2>
                <p className="mt-1.5 max-w-xl text-[14px] leading-relaxed text-[var(--ink-2)]">
                  Taplink UZ bitta odam tomonidan yasalyapti. Foydali bo‘lgan bo‘lsa,
                  bir piyola qahva ulashing — bu ishni davom ettirishga yordam beradi.
                </p>
              </div>

              <a
                href={SUPPORT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-12 shrink-0 items-center justify-center rounded-2xl bg-[#f0b429] px-6 font-semibold text-[#3a2a06] shadow-lg shadow-[#f0b429]/30 transition hover:brightness-105 active:scale-[0.98]"
              >
                Qahva ulashish ☕
              </a>
            </div>
          </div>
        </section>

        {/* Savol-javob — ham odam uchun, ham qidiruv uchun */}
        <section className="border-t border-[var(--line)] py-16 sm:py-20">
          <h2 className="text-center text-[1.75rem] font-bold sm:text-4xl">Ko‘p so‘raladigan savollar</h2>
          <div className="mx-auto mt-9 max-w-2xl space-y-3">
            {FAQ.map((item) => (
              <details
                key={item.q}
                className="group rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-5 py-4 transition hover:border-[var(--line-2)]"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-semibold text-[var(--ink)]">
                  {item.q}
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4 shrink-0 text-[var(--ink-3)] transition group-open:rotate-45"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </summary>
                <p className="mt-3 text-[14px] leading-relaxed text-[var(--ink-2)]">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Yakuniy chaqiruv */}
        <section className="border-t border-[var(--line)] py-16 text-center sm:py-24">
          <h2 className="text-[1.75rem] font-bold sm:text-4xl">Sahifangizni hozir yasang</h2>
          <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-[var(--ink-2)]">
            Telegram yoki Google bilan kiring — bir necha daqiqadan keyin havolangiz tayyor.
          </p>
          <Link
            href={cta}
            className="mx-auto mt-7 flex min-h-13 w-full max-w-xs items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[var(--brand)] to-[var(--brand-2)] font-semibold shadow-lg shadow-[var(--brand)]/25 transition hover:shadow-xl hover:shadow-[var(--brand)]/35 active:scale-[0.98]"
          >
            Boshlash
          </Link>
        </section>
      </main>

      <footer className="relative z-10 border-t border-[var(--line)]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 py-8 text-[13px] text-[var(--ink-3)] sm:flex-row">
          <span className="flex items-center gap-2">
            <LogoWordmark size={22} className="text-[13px] font-semibold" />
            <span className="text-[var(--ink-3)]">· O‘zbekistondagi kichik bizneslar uchun</span>
          </span>
          <div className="flex items-center gap-4">
            <Link href="/dilnoza" className="transition hover:text-[var(--ink-2)]">Namuna</Link>
            <a href={SUPPORT_URL} target="_blank" rel="noopener noreferrer" className="transition hover:text-[var(--ink-2)]">
              Qo‘llab-quvvatlash
            </a>
          </div>
        </div>
      </footer>

      <SoftwareApplicationLd />
      <FaqLd items={FAQ} />
    </div>
  );
}
