import type { z } from 'zod';
import type { spacerBlock } from '@/lib/blocks/types';

const heights = { sm: 'h-2', md: 'h-6', lg: 'h-12' };

export function SpacerBlock({ block }: { block: z.infer<typeof spacerBlock> }) {
  return <div className={heights[block.size ?? 'md']} aria-hidden />;
}
