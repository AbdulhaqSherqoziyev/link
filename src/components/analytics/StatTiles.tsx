import { formatSom } from '@/lib/money';
import { pct } from './tokens';
import type { Funnel } from '@/lib/analytics';

/**
 * Bir qatorlik asosiy raqamlar. Bu grafik emas — bitta son o'zi javob,
 * shuning uchun ortiqcha bezak qo'shilmaydi.
 */
export function StatTiles({ funnel }: { funnel: Funnel }) {
  const tiles = [
    { label: 'Tashrif buyuruvchilar', value: funnel.visitors.toLocaleString('en-US').replace(/,/g, ' ') },
    {
      label: 'Bosishlar',
      value: funnel.clicks.toLocaleString('en-US').replace(/,/g, ' '),
      hint: `tashrifning ${pct(funnel.clicks, funnel.visitors)}`,
    },
    {
      label: 'Arizalar',
      value: funnel.leads.toLocaleString('en-US').replace(/,/g, ' '),
      hint: `tashrifning ${pct(funnel.leads, funnel.visitors)}`,
    },
    {
      label: 'Buyurtmalar',
      value: funnel.purchases.toLocaleString('en-US').replace(/,/g, ' '),
      hint: `tashrifning ${pct(funnel.purchases, funnel.visitors)}`,
    },
    { label: 'Tushum', value: formatSom(funnel.revenue) },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {tiles.map((t) => (
        <div key={t.label} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
          <p className="text-[12px] text-white/45">{t.label}</p>
          <p className="mt-1.5 text-2xl font-bold tabular-nums text-white">{t.value}</p>
          {t.hint && <p className="mt-0.5 text-[11px] text-white/35">{t.hint}</p>}
        </div>
      ))}
    </div>
  );
}
