'use client';

import type { Product } from '@/db/schema';
import { tiyinToSom, somToTiyin } from '@/lib/money';

export type DraftProduct = {
  id?: string;
  title: string;
  description: string | null;
  price: number;
  oldPrice: number | null;
  imageUrl: string | null;
  stock: number | null;
  active: boolean;
};

export function toDraft(p: Product): DraftProduct {
  return {
    id: p.id,
    title: p.title,
    description: p.description,
    price: p.price,
    oldPrice: p.oldPrice,
    imageUrl: p.imageUrl,
    stock: p.stock,
    active: p.active,
  };
}

const input =
  'w-full rounded-lg border border-[var(--line)] bg-[var(--surface-2)] px-3 py-2 text-[13px] text-[var(--ink)] outline-none transition placeholder:text-[var(--ink-3)] focus:border-[var(--brand)]';

export function ProductsEditor({
  items,
  onChange,
}: {
  items: DraftProduct[];
  onChange: (items: DraftProduct[]) => void;
}) {
  const patch = (i: number, p: Partial<DraftProduct>) =>
    onChange(items.map((it, j) => (j === i ? { ...it, ...p } : it)));

  return (
    <div className="flex flex-col gap-3">
      {items.map((p, i) => (
        <div key={p.id ?? i} className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3">
          <div className="flex items-start gap-3">
            {p.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- foydalanuvchi rasmi
              <img src={p.imageUrl} alt="" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
            ) : (
              <div className="h-14 w-14 shrink-0 rounded-lg bg-[var(--surface-2)]" />
            )}
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <input className={input} placeholder="Mahsulot nomi" value={p.title}
                onChange={(e) => patch(i, { title: e.target.value })} />
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input className={input} inputMode="numeric" placeholder="Narx"
                    value={p.price ? tiyinToSom(p.price) : ''}
                    onChange={(e) => patch(i, { price: somToTiyin(Number(e.target.value.replace(/\D/g, '')) || 0) })} />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-[var(--ink-3)]">so‘m</span>
                </div>
                <input className={`${input} flex-1`} inputMode="numeric" placeholder="Eski narx"
                  value={p.oldPrice ? tiyinToSom(p.oldPrice) : ''}
                  onChange={(e) => {
                    const n = Number(e.target.value.replace(/\D/g, ''));
                    patch(i, { oldPrice: n ? somToTiyin(n) : null });
                  }} />
              </div>
              <input className={input} placeholder="Rasm URL" value={p.imageUrl ?? ''}
                onChange={(e) => patch(i, { imageUrl: e.target.value || null })} />
            </div>
            <button type="button" aria-label="O'chirish"
              onClick={() => onChange(items.filter((_, j) => j !== i))}
              className="px-1 text-[var(--ink-3)] transition hover:text-red-400">×</button>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={() =>
          onChange([...items, {
            title: '', description: null, price: 0, oldPrice: null,
            imageUrl: null, stock: null, active: true,
          }])
        }
        className="flex min-h-11 items-center justify-center rounded-xl border border-dashed border-[var(--line-2)] text-[13px] text-[var(--ink-2)] transition hover:border-[var(--brand)] hover:text-[var(--ink)]"
      >
        + Mahsulot qo‘shish
      </button>
    </div>
  );
}
