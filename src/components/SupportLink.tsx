import { SITE } from '@/lib/site';

/**
 * BuyMeACoffee havolasi.
 *
 * Ilgari faqat bosh sahifada edi va foydalanuvchi kirgandan keyin uni
 * boshqa ko'rmasdi — aynan sahifasini yasab, foydani ko'rgan odam esa
 * qo'llab-quvvatlashga eng tayyor payt. Shuning uchun panelda ham turadi.
 *
 * Ikki ko'rinishi bor:
 *   - `compact` — sarlavhadagi kichik tugma (telefonda faqat ikonka);
 *   - `banner`  — panel pastidagi to'liq karta.
 */

const COFFEE = '#f0b429';
const COFFEE_INK = '#3a2a06';

function CupIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3.5 9h13v6.5a4 4 0 0 1-4 4h-5a4 4 0 0 1-4-4V9Z" />
      <path d="M16.5 10.5H18a2.5 2.5 0 0 1 0 5h-1.5" />
      <path d="M7 3v2.5M11 3v2.5" />
    </svg>
  );
}

export function SupportLink({
  variant = 'compact',
  label = 'Qahva',
  title = 'Loyiha bepul va shunday qoladi',
  text,
  button = 'Qahva ulashish',
}: {
  variant?: 'compact' | 'banner';
  /** Ixcham tugmadagi matn */
  label?: string;
  title?: string;
  /** Brend nomidan keyin keladigan matn */
  text?: string;
  button?: string;
}) {
  if (variant === 'banner') {
    return (
      <a
        href={SITE.donate}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-10 flex flex-col items-center gap-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 text-center transition hover:border-[var(--line-2)] sm:flex-row sm:text-left"
      >
        <span
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
          style={{ background: COFFEE, color: COFFEE_INK }}
        >
          <CupIcon className="h-6 w-6" />
        </span>

        <span className="flex-1">
          <span className="block font-semibold text-[var(--ink)]">{title}</span>
          <span className="mt-1 block text-[13px] leading-relaxed text-[var(--ink-2)]">
            {SITE.name}{' '}
            {text ?? 'bitta odam tomonidan yasalyapti. Foydali bo‘lgan bo‘lsa, bir piyola qahva ulashing.'}
          </span>
        </span>

        <span
          className="flex min-h-10 shrink-0 items-center justify-center rounded-xl px-5 text-[14px] font-semibold"
          style={{ background: COFFEE, color: COFFEE_INK }}
        >
          {button}
        </span>
      </a>
    );
  }

  return (
    <a
      href={SITE.donate}
      target="_blank"
      rel="noopener noreferrer"
      title="Loyihani qo‘llab-quvvatlash"
      className="flex min-h-9 items-center gap-1.5 rounded-lg border px-2.5 text-[13px] font-medium transition hover:brightness-95"
      style={{ borderColor: COFFEE, background: `${COFFEE}1f`, color: COFFEE_INK }}
    >
      <CupIcon className="h-4 w-4" />
      {/* Telefonda faqat ikonka — sarlavha siqilib qolmasin */}
      <span className="hidden sm:inline">{label}</span>
    </a>
  );
}
