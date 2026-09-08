'use client';

import type { z } from 'zod';
import type { productsBlock } from '@/lib/blocks/types';
import type { Product } from '@/db/schema';
import { formatSom } from '@/lib/money';
import { useCart } from '@/components/store/cart';
import type { Dict } from '@/lib/i18n';

type Props = { block: z.infer<typeof productsBlock>; products: Product[]; dict: Dict };

export function ProductsBlock({ block, products, dict }: Props) {
  const { add, lines, setQty } = useCart();

  const list = block.productIds?.length
    ? block.productIds.map((id) => products.find((p) => p.id === id)).filter(Boolean as unknown as (p: Product | undefined) => p is Product)
    : products;

  if (!list.length) return null;

  const layout =
    block.layout === 'list'
      ? 'grid-cols-1'
      : block.layout === 'carousel'
        ? 'grid-flow-col auto-cols-[70%] overflow-x-auto snap-x snap-mandatory'
        : 'grid-cols-2';

  return (
    <div className="tl-block w-full" data-block-id={block.id}>
      {block.title && (
        <h3 className="mb-3 text-center text-lg font-semibold text-[var(--text)]">{block.title}</h3>
      )}
      <div className={`grid gap-3 ${layout} [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}>
        {list.map((p) => {
          const inCart = lines.find((l) => l.productId === p.id);
          const soldOut = p.stock !== null && p.stock <= 0;
          return (
            <div
              key={p.id}
              className="flex snap-start flex-col overflow-hidden rounded-[var(--radius)] bg-[var(--card)] backdrop-blur-sm"
            >
              {p.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element -- foydalanuvchi yuklagan rasm
                <img
                  src={p.imageUrl}
                  alt={p.title}
                  loading="lazy"
                  decoding="async"
                  className="aspect-square w-full object-cover"
                />
              )}
              <div className="flex flex-1 flex-col p-3">
                <p className="line-clamp-2 text-[14px] font-medium leading-snug text-[var(--text)]">
                  {p.title}
                </p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-[15px] font-bold text-[var(--text)]">
                    {formatSom(p.price, { currency: dict.currency })}
                  </span>
                  {p.oldPrice && (
                    <span className="text-[12px] text-[var(--muted)] line-through">
                      {formatSom(p.oldPrice, { withCurrency: false })}
                    </span>
                  )}
                </div>

                <div className="mt-3">
                  {soldOut ? (
                    <div className="flex min-h-10 items-center justify-center rounded-[var(--radius)] bg-black/20 text-[13px] text-[var(--muted)]">
                      {dict.soldOut}
                    </div>
                  ) : inCart ? (
                    <div className="flex min-h-10 items-center justify-between rounded-[var(--radius)] bg-[var(--accent)] px-1 text-[var(--accent-text)]">
                      <button
                        type="button"
                        aria-label={dict.decrease}
                        onClick={() => setQty(p.id, inCart.qty - 1)}
                        className="flex h-9 w-9 items-center justify-center text-xl leading-none active:scale-90"
                      >
                        −
                      </button>
                      <span className="font-semibold tabular-nums">{inCart.qty}</span>
                      <button
                        type="button"
                        aria-label={dict.increase}
                        onClick={() => setQty(p.id, inCart.qty + 1)}
                        className="flex h-9 w-9 items-center justify-center text-xl leading-none active:scale-90"
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        add({ productId: p.id, title: p.title, price: p.price, imageUrl: p.imageUrl })
                      }
                      className="flex min-h-10 w-full items-center justify-center rounded-[var(--radius)] bg-[var(--accent)] text-[14px] font-semibold text-[var(--accent-text)] transition active:scale-95"
                    >
                      {dict.addToCart}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
