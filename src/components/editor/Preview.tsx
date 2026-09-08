'use client';

import type { Blocks, Theme } from '@/lib/blocks/types';
import type { Product } from '@/db/schema';
import { themeToCssVars } from '@/lib/theme';
import { RenderBlock } from '@/components/blocks';
import { CartProvider } from '@/components/store/cart';
import { getDict } from '@/lib/i18n';

type Props = {
  pageId: string;
  title: string;
  bio: string;
  avatarUrl: string | null;
  theme: Theme;
  blocks: Blocks;
  products: Product[];
  locale: string;
};

/** Telefon ramkasidagi jonli ko'rinish — haqiqiy sahifa komponentlaridan yasaladi */
export function Preview({ pageId, title, bio, avatarUrl, theme, blocks, products, locale }: Props) {
  const dict = getDict(locale);
  return (
    <div className="mx-auto w-[320px] shrink-0">
      <div className="relative rounded-[2.2rem] border-[10px] border-black bg-black shadow-2xl">
        <div className="absolute left-1/2 top-0 z-10 h-5 w-24 -translate-x-1/2 rounded-b-2xl bg-black" />
        <div
          style={{ ...themeToCssVars(theme), background: theme.bg }}
          className="h-[600px] overflow-y-auto rounded-[1.6rem] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <CartProvider pageId={`preview_${pageId}`}>
            <div className="flex flex-col items-center px-4 pb-10 pt-8">
              <header className="mb-5 flex flex-col items-center text-center">
                {avatarUrl && (
                  // eslint-disable-next-line @next/next/no-img-element -- foydalanuvchi avatari
                  <img
                    src={avatarUrl}
                    alt=""
                    className="mb-3 h-20 w-20 rounded-full object-cover ring-2 ring-white/20"
                  />
                )}
                {title && <h1 className="text-lg font-bold text-[var(--text)]">{title}</h1>}
                {bio && (
                  <p className="mt-1.5 whitespace-pre-line text-[13px] leading-relaxed text-[var(--muted)]">
                    {bio}
                  </p>
                )}
              </header>

              <div className="flex w-full flex-col gap-2.5">
                {blocks.map((b) => (
                  <RenderBlock key={b.id} block={b} ctx={{ pageId, products, theme, dict }} />
                ))}
              </div>

              {blocks.length === 0 && (
                <p className="mt-10 text-center text-[13px] text-[var(--muted)]">
                  Chapdan blok qo‘shing
                </p>
              )}
            </div>
          </CartProvider>
        </div>
      </div>
    </div>
  );
}
