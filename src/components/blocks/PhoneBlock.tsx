import type { z } from 'zod';
import type { phoneBlock } from '@/lib/blocks/types';
import { PhoneIcon, TelegramIcon, WhatsappIcon } from './icons';

/** +998901234567 -> +998 90 123 45 67 */
export function formatPhone(raw: string): string {
  const d = raw.replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('998'))
    return `+${d.slice(0, 3)} ${d.slice(3, 5)} ${d.slice(5, 8)} ${d.slice(8, 10)} ${d.slice(10)}`;
  return raw;
}

/**
 * Telefon raqami — bosilsa qo'ng'iroq qiladi.
 * O'zbekistonda mijozlarning katta qismi hali ham qo'ng'iroq qilishni afzal
 * ko'radi, shuning uchun raqam ko'rinib turishi va bir bosishda terilishi kerak.
 */
export function PhoneBlock({ block }: { block: z.infer<typeof phoneBlock> }) {
  const digits = block.number.replace(/\D/g, '');
  if (!digits) return null;

  const extras = [
    block.showTelegram && { Icon: TelegramIcon, href: `https://t.me/+${digits}`, label: 'Telegram' },
    block.showWhatsapp && { Icon: WhatsappIcon, href: `https://wa.me/${digits}`, label: 'WhatsApp' },
  ].filter(Boolean) as { Icon: typeof TelegramIcon; href: string; label: string }[];

  return (
    <div className="tl-block w-full">
      {block.title && (
        <p className="mb-2 text-center text-[13px] text-[var(--muted)]">{block.title}</p>
      )}

      <div className="flex gap-2">
        <a
          href={`tel:+${digits}`}
          data-block-id={block.id}
          data-track-click="phone"
          className="flex min-h-14 min-w-0 flex-1 items-center justify-center gap-2 rounded-[var(--radius)] bg-[var(--accent)] px-3 font-semibold text-[var(--accent-text)] shadow-lg shadow-black/10 transition active:scale-[0.98]"
        >
          <PhoneIcon className="h-5 w-5 shrink-0 opacity-90" />
          <span className="whitespace-nowrap text-[15px] tracking-wide sm:text-[17px]">{formatPhone(block.number)}</span>
        </a>

        {extras.map(({ Icon, href, label }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            data-block-id={block.id}
            data-track-click={label.toLowerCase()}
            className="flex min-h-14 w-12 shrink-0 items-center justify-center rounded-[var(--radius)] bg-[var(--card)] text-[var(--text)] backdrop-blur-sm transition active:scale-95"
          >
            <Icon className="h-5 w-5" />
          </a>
        ))}
      </div>
    </div>
  );
}
