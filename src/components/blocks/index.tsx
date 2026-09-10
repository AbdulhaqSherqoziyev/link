import type { Block } from '@/lib/blocks/types';
import type { Product } from '@/db/schema';
import type { Theme } from '@/lib/blocks/types';
import type { Dict } from '@/lib/i18n';
import { isBlockReady } from '@/lib/blocks/ready';

import { LinkBlock } from './LinkBlock';
import { SocialsBlock } from './SocialsBlock';
import { TextBlock } from './TextBlock';
import { ImageBlock } from './ImageBlock';
import { VideoBlock } from './VideoBlock';
import { FormBlock } from './FormBlock';
import { ProductsBlock } from './ProductsBlock';
import { FaqBlock } from './FaqBlock';
import { TimerBlock } from './TimerBlock';
import { MapBlock } from './MapBlock';
import { DonateBlock } from './DonateBlock';
import { PricelistBlock } from './PricelistBlock';
import { HoursBlock } from './HoursBlock';
import { GalleryBlock } from './GalleryBlock';
import { ReviewsBlock } from './ReviewsBlock';
import { DividerBlock } from './DividerBlock';
import { PhoneBlock } from './PhoneBlock';
import { SpacerBlock } from './SpacerBlock';

type Ctx = { pageId: string; products: Product[]; theme: Theme; dict: Dict };

/** Blokni turiga qarab kerakli komponentga uzatadi */
export function RenderBlock({ block, ctx }: { block: Block; ctx: Ctx }) {
  if (block.hidden) return null;
  // To'ldirilmagan blok e'lon qilinmaydi — namunaviy matn sahifaga chiqmasin
  if (!isBlockReady(block)) return null;

  switch (block.type) {
    case 'link':
      return <LinkBlock block={block} fill={ctx.theme.buttonFill} />;
    case 'socials':
      return <SocialsBlock block={block} />;
    case 'text':
      return <TextBlock block={block} />;
    case 'image':
      return <ImageBlock block={block} />;
    case 'video':
      return <VideoBlock block={block} dict={ctx.dict} />;
    case 'form':
      return <FormBlock block={block} pageId={ctx.pageId} />;
    case 'products':
      return <ProductsBlock block={block} products={ctx.products} dict={ctx.dict} />;
    case 'faq':
      return <FaqBlock block={block} />;
    case 'timer':
      return <TimerBlock block={block} dict={ctx.dict} />;
    case 'map':
      return <MapBlock block={block} />;
    case 'phone':
      return <PhoneBlock block={block} />;
    case 'donate':
      return <DonateBlock block={block} />;
    case 'pricelist':
      return <PricelistBlock block={block} />;
    case 'hours':
      return <HoursBlock block={block} />;
    case 'gallery':
      return <GalleryBlock block={block} />;
    case 'reviews':
      return <ReviewsBlock block={block} />;
    case 'divider':
      return <DividerBlock block={block} />;
    case 'spacer':
      return <SpacerBlock block={block} />;
    default: {
      // Yangi blok turi qo'shilsa TypeScript shu yerda xato beradi
      const _never: never = block;
      void _never;
      return null;
    }
  }
}

/** Sahifada savatcha kerakmi? */
export function hasProducts(blocks: Block[]): boolean {
  return blocks.some((b) => b.type === 'products' && !b.hidden);
}
