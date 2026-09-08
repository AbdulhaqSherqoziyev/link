import type { z } from 'zod';
import type { textBlock } from '@/lib/blocks/types';

export function TextBlock({ block }: { block: z.infer<typeof textBlock> }) {
  const align = block.align ?? 'center';
  const alignCls = { left: 'text-left', center: 'text-center', right: 'text-right' }[align];

  if (block.variant === 'h1')
    return (
      <h1 className={`tl-block text-2xl font-bold leading-tight text-[var(--text)] ${alignCls}`}>
        {block.content}
      </h1>
    );
  if (block.variant === 'h2')
    return (
      <h2 className={`tl-block text-lg font-semibold leading-snug text-[var(--text)] ${alignCls}`}>
        {block.content}
      </h2>
    );
  if (block.variant === 'quote')
    return (
      <blockquote
        className={`tl-block border-l-2 border-[var(--accent)] pl-4 text-[15px] italic text-[var(--muted)] ${alignCls}`}
      >
        {block.content}
      </blockquote>
    );
  return (
    <p className={`tl-block whitespace-pre-line text-[15px] leading-relaxed text-[var(--muted)] ${alignCls}`}>
      {block.content}
    </p>
  );
}
