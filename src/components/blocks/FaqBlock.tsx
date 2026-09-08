import type { z } from 'zod';
import type { faqBlock } from '@/lib/blocks/types';

/** Native <details> — JS kerak emas, shuning uchun tez va SEO uchun yaxshi */
export function FaqBlock({ block }: { block: z.infer<typeof faqBlock> }) {
  return (
    <div className="tl-block w-full">
      {block.title && (
        <h3 className="mb-3 text-center text-lg font-semibold text-[var(--text)]">{block.title}</h3>
      )}
      <div className="flex flex-col gap-2">
        {block.items.map((item, i) => (
          <details
            key={i}
            className="group overflow-hidden rounded-[var(--radius)] bg-[var(--card)] backdrop-blur-sm"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 text-[15px] font-medium text-[var(--text)] [&::-webkit-details-marker]:hidden">
              <span>{item.q}</span>
              <svg
                className="h-4 w-4 shrink-0 opacity-60 transition-transform duration-200 group-open:rotate-45"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
            </summary>
            <div className="px-4 pb-4 text-[14px] leading-relaxed text-[var(--muted)]">{item.a}</div>
          </details>
        ))}
      </div>
    </div>
  );
}
