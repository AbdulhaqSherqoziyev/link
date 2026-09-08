import Link from 'next/link';
import { redirect } from 'next/navigation';
import { desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { pages, leads, orders, events } from '@/db/schema';
import { getUser } from '@/lib/auth';
import { AiCreate } from './AiCreate';
import { aiGeneratorEnabled } from '@/lib/features';
import { count, sum, and } from 'drizzle-orm';
import { formatSom } from '@/lib/money';

export const metadata = { title: 'Boshqaruv — Taplink UZ' };
export const dynamic = 'force-dynamic';

export default async function Dashboard() {
  const user = await getUser();
  if (!user) redirect('/login');

  const list = await db
    .select()
    .from(pages)
    .where(eq(pages.userId, user.id))
    .orderBy(desc(pages.updatedAt));

  // Umumiy ko'rsatkichlar — bitta so'rovda
  const stats = await Promise.all(
    list.map(async (p) => {
      const [[v], [l], [o]] = await Promise.all([
        db
          .select({ n: count() })
          .from(events)
          .where(and(eq(events.pageId, p.id), eq(events.type, 'view'))),
        db.select({ n: count() }).from(leads).where(eq(leads.pageId, p.id)),
        db
          .select({ n: count(), total: sum(orders.total) })
          .from(orders)
          .where(eq(orders.pageId, p.id)),
      ]);
      return { views: v.n, leads: l.n, orders: o.n, revenue: Number(o.total ?? 0) };
    }),
  );

  return (
    <div className="min-h-dvh bg-[#0b1020] text-white">
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
          <span className="font-bold">Taplink UZ</span>
          <form action="/api/auth/logout" method="post">
            <button className="text-[13px] text-white/50 transition hover:text-white">
              Chiqish
            </button>
          </form>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        <AiCreate aiEnabled={aiGeneratorEnabled()} />

        <h2 className="mb-3 mt-10 text-[15px] font-semibold text-white/70">
          Sahifalaringiz ({list.length})
        </h2>

        {list.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-white/15 px-4 py-10 text-center text-sm text-white/40">
            Hali sahifa yo‘q. Yuqoridagi tugmadan boshlang.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {list.map((p, i) => (
              <div
                key={p.id}
                className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4"
              >
                {p.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- foydalanuvchi avatari
                  <img src={p.avatarUrl} alt="" className="h-12 w-12 rounded-full object-cover" />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-lg font-bold">
                    {(p.title || p.slug)[0]?.toUpperCase()}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{p.title || p.slug}</p>
                  <p className="truncate text-[13px] text-white/40">
                    /{p.slug}
                    {!p.published && ' · qoralama'}
                  </p>
                  <p className="mt-1 text-[12px] text-white/35">
                    {stats[i].views} ko‘rish · {stats[i].leads} ariza · {stats[i].orders} buyurtma
                    {stats[i].revenue > 0 && ` · ${formatSom(stats[i].revenue)}`}
                  </p>
                </div>

                <div className="flex shrink-0 gap-2">
                  <Link
                    href={`/${p.slug}`}
                    target="_blank"
                    className="rounded-lg border border-white/15 px-3 py-2 text-[13px] transition hover:bg-white/5"
                  >
                    Ko‘rish
                  </Link>
                  <Link
                    href={`/dashboard/p/${p.id}`}
                    className="rounded-lg bg-[#6c8cff] px-3 py-2 text-[13px] font-medium transition active:scale-95"
                  >
                    Tahrirlash
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
