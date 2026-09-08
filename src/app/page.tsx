import Link from 'next/link';
import { getUser } from '@/lib/auth';

export const metadata = {
  title: 'Taplink UZ — bitta havola, butun biznesingiz',
  description:
    'Instagram bio uchun bepul sahifa: tugmalar, mahsulot katalogi va buyurtma. Buyurtma to‘g‘ridan-to‘g‘ri Telegram’ga tushadi.',
};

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
    title: 'Butunlay bepul',
    text: 'Pullik tarif yo‘q, komissiya yo‘q, karta so‘ralmaydi. Yoqsa — sahifangizga qo‘llab-quvvatlash tugmasini qo‘yasiz.',
  },
  {
    title: 'Buyurtma Telegram’ga tushadi',
    text: 'Kim, nima, qancha, telefon raqami — hammasi darhol telefoningizda. DM’da yozishmalar kerak emas.',
  },
  {
    title: 'Mahsulot katalogi va savatcha',
    text: 'Narxlar, rasmlar, savatcha va buyurtma formasi. To‘lov yetkazib berishda naqd olinadi.',
  },
  {
    title: 'Haqiqiy analitika',
    text: 'Ko‘rish → bosish → ariza → buyurtma. Qaysi tugma ishlayotgani va mijoz qayerdan kelayotgani ko‘rinadi.',
  },
  {
    title: 'Telegram Mini App',
    text: 'Sahifa Telegram ichida ham xuddi shunday ochiladi va ishlaydi.',
  },
  {
    title: 'Tez ochiladi',
    text: 'Mobil internetda ham bir soniyada. Sekin sahifa — ketgan mijoz.',
  },
];

export default async function Landing() {
  const user = await getUser();

  return (
    <div className="min-h-dvh bg-[#0b1020] text-white">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-5">
        <span className="font-bold">Taplink UZ</span>
        <Link
          href={user ? '/dashboard' : '/login'}
          className="rounded-lg bg-[#6c8cff] px-4 py-2 text-[13px] font-semibold transition active:scale-95"
        >
          {user ? 'Boshqaruv paneli' : 'Kirish'}
        </Link>
      </header>

      <main className="mx-auto max-w-5xl px-4">
        {/* Hero */}
        <section className="py-16 text-center sm:py-24">
          <h1 className="mx-auto max-w-3xl text-4xl font-bold leading-[1.1] sm:text-6xl">
            Bitta havola —
            <br />
            <span className="bg-gradient-to-r from-[#6c8cff] to-[#c2456b] bg-clip-text text-transparent">
              butun biznesingiz
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-[16px] leading-relaxed text-white/55">
            Instagram bio uchun bepul sahifa. Tugmalar, mahsulot katalogi va
            buyurtma formasi — hammasi bitta havolada. Mijoz buyurtma bersa,
            xabar to‘g‘ridan-to‘g‘ri Telegram’ingizga tushadi.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href={user ? '/dashboard' : '/login'}
              className="flex min-h-13 w-full items-center justify-center rounded-xl bg-[#6c8cff] px-7 font-semibold transition active:scale-[0.98] sm:w-auto"
            >
              Bepul boshlash
            </Link>
            <Link
              href="/dilnoza"
              className="flex min-h-13 w-full items-center justify-center rounded-xl border border-white/15 px-7 font-medium text-white/80 transition hover:bg-white/5 sm:w-auto"
            >
              Namunani ko‘rish
            </Link>
          </div>

          <p className="mt-4 text-[13px] text-white/35">
            Butunlay bepul · Karta talab qilinmaydi
          </p>
        </section>

        {/* Qanday ishlaydi */}
        <section className="border-t border-white/10 py-16">
          <h2 className="text-center text-2xl font-bold">Qanday ishlaydi</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.n}>
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#6c8cff] font-bold">
                  {s.n}
                </div>
                <h3 className="mt-4 font-semibold">{s.title}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-white/50">{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Imkoniyatlar */}
        <section className="border-t border-white/10 py-16">
          <h2 className="text-center text-2xl font-bold">Nimasi bilan farq qiladi</h2>
          <p className="mx-auto mt-2 max-w-lg text-center text-[15px] text-white/45">
            Xalqaro xizmatlar Telegram bilan ishlamaydi va pul so‘raydi.
            Biz bepulmiz va Telegram’dan boshladik.
          </p>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <h3 className="font-semibold">{f.title}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-white/50">{f.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Yakuniy chaqiruv */}
        <section className="border-t border-white/10 py-16 text-center">
          <h2 className="text-2xl font-bold">Sahifangizni hozir yasang</h2>
          <p className="mx-auto mt-2 max-w-md text-[15px] text-white/50">
            Telefon raqamingiz bilan kiring — bir daqiqadan keyin havolangiz tayyor bo‘ladi.
          </p>
          <Link
            href={user ? '/dashboard' : '/login'}
            className="mx-auto mt-6 flex min-h-13 w-full max-w-xs items-center justify-center rounded-xl bg-[#6c8cff] font-semibold transition active:scale-[0.98]"
          >
            Boshlash
          </Link>
        </section>
      </main>

      <footer className="border-t border-white/10 py-8 text-center text-[13px] text-white/30">
        Taplink UZ · O‘zbekistondagi kichik bizneslar uchun
      </footer>
    </div>
  );
}
