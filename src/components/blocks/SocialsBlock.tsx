import type { z } from 'zod';
import type { socialsBlock } from '@/lib/blocks/types';
import { socialIcons } from './icons';
import { safeUrl } from '@/lib/utils';

const sizes = { sm: 'h-9 w-9', md: 'h-11 w-11', lg: 'h-14 w-14' };
const iconSizes = { sm: 'h-4 w-4', md: 'h-5 w-5', lg: 'h-6 w-6' };

export function SocialsBlock({ block }: { block: z.infer<typeof socialsBlock> }) {
  const size = block.size ?? 'md';
  return (
    <div className="tl-block flex flex-wrap items-center justify-center gap-3">
      {block.items.map((item, i) => {
        const Icon = socialIcons[item.network];
        return (
          <a
            key={`${item.network}-${i}`}
            href={safeUrl(item.url)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={item.network}
            data-block-id={block.id}
            data-track-click={item.network}
            className={`flex ${sizes[size]} items-center justify-center rounded-full
              bg-[var(--card)] text-[var(--text)] backdrop-blur-sm transition-all duration-200
              hover:scale-110 hover:bg-[var(--accent)] hover:text-[var(--accent-text)] active:scale-95`}
          >
            <Icon className={iconSizes[size]} />
          </a>
        );
      })}
    </div>
  );
}
