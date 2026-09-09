'use client';

import { useState } from 'react';
import { nanoid } from 'nanoid';
import type { Block, BlockType } from '@/lib/blocks/types';
import { BLOCK_LABELS } from './BlockCard';

const ORDER: BlockType[] = [
  'link', 'socials', 'text', 'products', 'form', 'faq', 'donate', 'image', 'video', 'timer', 'map', 'spacer',
];

/** Yangi blokni bo'sh, lekin ishlaydigan holatda yaratadi */
export function makeBlock(type: BlockType): Block {
  const id = nanoid(10);
  switch (type) {
    case 'link':
      return { id, type, text: 'Yangi tugma', url: 'https://' };
    case 'socials':
      return { id, type, items: [{ network: 'telegram', url: 'https://t.me/' }], size: 'md' };
    case 'text':
      return { id, type, variant: 'p', content: 'Matn kiriting', align: 'center' };
    case 'image':
      return { id, type, url: '', ratio: 'auto' };
    case 'video':
      return { id, type, url: '' };
    case 'form':
      return {
        id, type,
        title: 'Ariza qoldiring',
        fields: [
          { key: 'name', label: 'Ismingiz', type: 'text', required: true },
          { key: 'phone', label: 'Telefon', type: 'phone', required: true },
        ],
        submitText: 'Yuborish',
        successText: 'Rahmat! Tez orada bog‘lanamiz.',
      };
    case 'products':
      return { id, type, title: 'Mahsulotlar', layout: 'grid' };
    case 'faq':
      return { id, type, title: 'Ko‘p so‘raladigan savollar', items: [{ q: '', a: '' }] };
    case 'timer':
      return {
        id, type,
        title: 'Aksiya tugashiga',
        endsAt: new Date(Date.now() + 3 * 86400000).toISOString(),
      };
    case 'map':
      return { id, type, title: 'Bizning manzil', address: '' };
    case 'donate':
      return {
        id, type,
        title: 'Ishimni qo‘llab-quvvatlang',
        description: 'Agar foydali bo‘lgan bo‘lsa, bir piyola qahva ulashing.',
        url: 'https://buymeacoffee.com/',
        buttonText: 'Qahva ulashish',
      };
    case 'spacer':
      return { id, type, size: 'md' };
  }
}

export function AddBlock({ onAdd }: { onAdd: (b: Block) => void }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--line-2)] text-[14px] text-[var(--ink-2)] transition hover:border-[var(--brand)] hover:text-[var(--ink)]"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <path d="M12 5v14M5 12h14" />
        </svg>
        Blok qo‘shish
      </button>

      {open && (
        <div className="absolute bottom-full left-0 right-0 z-20 mb-2 grid grid-cols-2 gap-1 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-2 shadow-2xl">
          {ORDER.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => {
                onAdd(makeBlock(type));
                setOpen(false);
              }}
              className="rounded-lg px-3 py-2 text-left text-[13px] text-[var(--ink-2)] transition hover:bg-[var(--surface-2)]"
            >
              {BLOCK_LABELS[type]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
