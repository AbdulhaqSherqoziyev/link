import type { z } from 'zod';
import type { pricelistBlock } from '@/lib/blocks/types';

/**
 * Narxlar ro'yxati — savatchasiz.
 * Xizmat ko'rsatuvchilar (salon, repetitor, usta) uchun: narx matn sifatida
 * yoziladi, shuning uchun «dan 100 000 so'm» yoki «kelishuv asosida» ham bo'ladi.
 */
export function PricelistBlock({ block }: { block: z.infer<typeof pricelistBlock> }) {
  if (!block.items.length) return null;

  return (
    <div className="tl-block w-full rounded-[var(--radius)] bg-[var(--card)] p-4 backdrop-blur-sm">
      {block.title && (
        <h3 className="mb-3 text-center text-lg font-semibold text-[var(--text)]">{block.title}</h3>
      )}

      <div className="flex flex-col">
        {block.items.map((item, i) => (
          <div
            key={i}
            className={`flex items-baseline gap-3 py-2.5 ${
              i > 0 ? 'border-t border-current/10' : ''
            }`}
          >
            <div className="min-w-0 flex-1">
              <p className="text-[15px] text-[var(--text)]">{item.name}</p>
              {item.note && <p className="mt-0.5 text-[12px] text-[var(--muted)]">{item.note}</p>}
            </div>
            {/* Nuqtali chiziq — menyu uslubida, narxni nomga bog'laydi */}
            <span className="hidden h-px min-w-4 flex-1 self-center border-b border-dashed border-current opacity-20 sm:block" />
            <p className="shrink-0 text-[15px] font-semibold text-[var(--text)]">{item.price}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
