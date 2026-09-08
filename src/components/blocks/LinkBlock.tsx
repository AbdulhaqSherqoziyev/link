import type { z } from 'zod';
import type { linkBlock } from '@/lib/blocks/types';
import { allIcons } from './icons';
import { safeUrl } from '@/lib/utils';

type Props = { block: z.infer<typeof linkBlock>; fill: string };

/**
 * Asosiy tugma. Balandligi 56px — barmoq bilan bosish uchun qulay
 * (Apple tavsiyasi 44px, biz mobil savdo uchun kattaroq olamiz).
 */
export function LinkBlock({ block, fill }: Props) {
  const style = block.style ?? fill;
  const Icon = block.icon && block.icon in allIcons
    ? allIcons[block.icon as keyof typeof allIcons]
    : null;

  const variants: Record<string, string> = {
    solid: 'bg-[var(--accent)] text-[var(--accent-text)] shadow-lg shadow-black/10',
    outline: 'border-2 border-current text-[var(--text)]',
    soft: 'bg-[var(--card)] text-[var(--text)]',
    ghost: 'text-[var(--text)]',
    glass:
      'bg-[var(--card)] text-[var(--text)] backdrop-blur-md border border-white/10 shadow-lg shadow-black/20',
  };

  return (
    <a
      href={safeUrl(block.url)}
      target="_blank"
      rel="noopener noreferrer"
      data-block-id={block.id}
      data-track-click="link"
      className={`tl-block group relative flex min-h-14 w-full items-center gap-3 px-4 py-3.5
        rounded-[var(--radius)] font-medium transition-all duration-200
        active:scale-[0.98] hover:brightness-110 ${variants[style] ?? variants.solid}`}
    >
      {Icon && (
        <Icon
          className="h-5 w-5 shrink-0 opacity-90"
          style={block.iconColor ? { color: block.iconColor } : undefined}
        />
      )}
      <span className="flex min-w-0 flex-1 flex-col items-center text-center">
        <span className="truncate text-[15px] leading-tight">{block.text}</span>
        {block.subtitle && (
          <span className="mt-0.5 truncate text-[12px] font-normal opacity-70">
            {block.subtitle}
          </span>
        )}
      </span>
      {block.badge && (
        <span className="absolute -top-2 right-3 rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[var(--accent-text)] shadow">
          {block.badge}
        </span>
      )}
      {Icon && <span className="h-5 w-5 shrink-0" aria-hidden />}
    </a>
  );
}
