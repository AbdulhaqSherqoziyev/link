'use client';

import { useEffect, useState } from 'react';
import { nanoid } from 'nanoid';
import type { Block, BlockType } from '@/lib/blocks/types';
import {
  CartIcon, ChatIcon, StarIcon, ClockIcon, CalendarIcon, PinIcon,
  CameraIcon, PlayIcon, UserIcon, TelegramIcon, LinesIcon, SpaceIcon, TagIcon,
  PhoneIcon,
} from '@/components/blocks/icons';

type Meta = {
  type: BlockType;
  label: string;
  hint: string;
  Icon: (p: React.SVGProps<SVGSVGElement>) => React.JSX.Element;
};

/** Katalog: nomi, qisqa izohi va ikonkasi bilan */
export const CATALOG: Meta[] = [
  { type: 'link', label: 'Tugma', hint: 'Havolaga olib boruvchi tugma', Icon: TelegramIcon },
  { type: 'socials', label: 'Ijtimoiy tarmoqlar', hint: 'Ikonkalar qatori', Icon: ChatIcon },
  { type: 'phone', label: 'Telefon raqami', hint: 'Bosilsa qo‘ng‘iroq qiladi', Icon: PhoneIcon },
  { type: 'products', label: 'Mahsulotlar', hint: 'Katalog, savatcha bilan', Icon: CartIcon },
  { type: 'pricelist', label: 'Narxlar ro‘yxati', hint: 'Xizmatlar va narxlari', Icon: TagIcon },
  { type: 'form', label: 'Ariza formasi', hint: 'Mijoz ma’lumotini oladi', Icon: UserIcon },
  { type: 'hours', label: 'Ish vaqti', hint: 'Haftalik jadval', Icon: ClockIcon },
  { type: 'gallery', label: 'Galereya', hint: 'Bir nechta rasm', Icon: CameraIcon },
  { type: 'reviews', label: 'Sharhlar', hint: 'Mijozlar fikri', Icon: StarIcon },
  { type: 'faq', label: 'Savol-javob', hint: 'Ochiladigan savollar', Icon: UserIcon },
  { type: 'text', label: 'Matn', hint: 'Sarlavha yoki matn', Icon: LinesIcon },
  { type: 'image', label: 'Rasm', hint: 'Bitta rasm', Icon: CameraIcon },
  { type: 'video', label: 'Video', hint: 'YouTube havolasi', Icon: PlayIcon },
  { type: 'timer', label: 'Taymer', hint: 'Aksiya tugashiga sanoq', Icon: CalendarIcon },
  { type: 'map', label: 'Manzil', hint: 'Xaritaga havola', Icon: PinIcon },
  { type: 'donate', label: 'Qo‘llab-quvvatlash', hint: 'BuyMeACoffee havolasi', Icon: StarIcon },
  { type: 'divider', label: 'Ajratuvchi', hint: 'Chiziq yoki sarlavha', Icon: LinesIcon },
  { type: 'spacer', label: 'Bo‘sh joy', hint: 'Bloklar orasiga joy', Icon: SpaceIcon },
];

/** Yangi blokni bo'sh, lekin darrov ishlaydigan holatda yaratadi */
export function makeBlock(type: BlockType): Block {
  const id = nanoid(10);
  switch (type) {
    case 'link':
      return { id, type, text: 'Yangi tugma', url: 'https://' };
    case 'socials':
      return { id, type, items: [{ network: 'telegram', url: 'https://t.me/' }], size: 'md', style: 'filled' };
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
      return { id, type, title: 'Aksiya tugashiga', endsAt: new Date(Date.now() + 3 * 86400000).toISOString() };
    case 'map':
      return { id, type, title: 'Bizning manzil', address: '', showMap: true, zoom: 16 };
    case 'phone':
      return { id, type, number: '+998', showTelegram: false, showWhatsapp: false };
    case 'donate':
      return {
        id, type,
        title: 'Ishimni qo‘llab-quvvatlang',
        description: 'Agar foydali bo‘lgan bo‘lsa, bir piyola qahva ulashing.',
        url: 'https://buymeacoffee.com/',
        buttonText: 'Qahva ulashish',
      };
    case 'pricelist':
      return {
        id, type,
        title: 'Narxlar',
        items: [{ name: 'Xizmat nomi', price: 'dan 100 000 so‘m' }],
      };
    case 'hours':
      return {
        id, type,
        title: 'Ish vaqti',
        days: [
          { day: 'Dush–Juma', time: '09:00 – 19:00' },
          { day: 'Shanba', time: '10:00 – 17:00' },
          { day: 'Yakshanba', time: 'Dam olish' },
        ],
      };
    case 'gallery':
      return { id, type, images: [], layout: 'grid' };
    case 'reviews':
      return {
        id, type,
        title: 'Mijozlar fikri',
        items: [{ author: 'Mijoz ismi', text: 'Sharh matni', rating: 5 }],
      };
    case 'divider':
      return { id, type, style: 'line' };
    case 'spacer':
      return { id, type, size: 'md' };
  }
}

/**
 * Blok tanlash oynasi.
 * Ilgari tugma ustida ochiladigan ro'yxat edi — ro'yxat uzayganda ekrandan
 * chiqib ketardi va uni ko'rib bo'lmasdi. Endi markazda, o'zi skrollanadi.
 */
export function AddBlock({ onAdd }: { onAdd: (b: Block) => void }) {
  const [open, setOpen] = useState(false);

  // Escape bilan yopilsin, ochiq turganda orqa fon skrollanmasin
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[var(--line-2)] text-[14px] font-medium text-[var(--ink-2)] transition hover:border-[var(--brand)] hover:bg-[var(--brand)]/5 hover:text-[var(--brand)]"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <path d="M12 5v14M5 12h14" />
        </svg>
        Blok qo‘shish
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#0b1020]/40 p-0 backdrop-blur-sm sm:items-center sm:p-4">
          <button type="button" aria-label="Yopish" className="absolute inset-0" onClick={() => setOpen(false)} />

          <div className="relative flex max-h-[85vh] w-full max-w-2xl flex-col rounded-t-2xl border border-[var(--line)] bg-[var(--surface)] shadow-2xl sm:rounded-2xl">
            <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-4">
              <h2 className="text-[16px] font-semibold text-[var(--ink)]">Blok qo‘shish</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Yopish"
                className="rounded-lg p-1.5 text-[var(--ink-3)] transition hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Ro'yxat o'zi skrollanadi — oyna ekrandan chiqib ketmaydi */}
            <div className="grid gap-2 overflow-y-auto p-4 sm:grid-cols-2">
              {CATALOG.map(({ type, label, hint, Icon }) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => {
                    onAdd(makeBlock(type));
                    setOpen(false);
                  }}
                  className="flex items-start gap-3 rounded-xl border border-[var(--line)] p-3 text-left transition hover:border-[var(--brand)] hover:bg-[var(--brand)]/5"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-2)] text-[var(--ink-2)]">
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[14px] font-medium text-[var(--ink)]">{label}</span>
                    <span className="block text-[12px] leading-snug text-[var(--ink-3)]">{hint}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
