import type { z } from 'zod';
import type { socialsBlock } from '@/lib/blocks/types';
import { allIcons, brandColor } from './icons';
import { safeUrl } from '@/lib/utils';

const sizes = { sm: 'h-9 w-9', md: 'h-11 w-11', lg: 'h-14 w-14' };
const iconSizes = { sm: 'h-4 w-4', md: 'h-5 w-5', lg: 'h-6 w-6' };

export function SocialsBlock({ block }: { block: z.infer<typeof socialsBlock> }) {
  const size = block.size ?? 'md';
  const style = block.style ?? 'soft';
  const radius = block.shape === 'rounded' ? 'rounded-[var(--radius)]' : 'rounded-full';

  return (
    <div className="tl-block flex flex-wrap items-center justify-center gap-3">
      {block.items.map((item, i) => {
        const Icon = allIcons[item.network];
        // Oddiy ikonkalarda brend rangi yo'q — mavzu urg'u rangini olamiz
        const brand = item.color ?? brandColor(item.network) ?? 'var(--accent)';

        // Uslub ikonkaning rangi va fonini belgilaydi
        const styleProps =
          style === 'filled'
            ? { background: brand, color: '#ffffff' }
            : style === 'brand'
              ? { color: brand }
              : undefined;

        return (
          <a
            key={`${item.network}-${i}`}
            href={safeUrl(item.url)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={item.network}
            data-block-id={block.id}
            data-track-click={item.network}
            style={styleProps}
            className={`flex ${sizes[size]} ${radius} items-center justify-center transition-all duration-200
              hover:scale-110 active:scale-95 ${
                style === 'filled'
                  ? 'shadow-lg shadow-black/15'
                  : 'bg-[var(--card)] text-[var(--text)] backdrop-blur-sm'
              }`}
          >
            <Icon className={iconSizes[size]} />
          </a>
        );
      })}
    </div>
  );
}
