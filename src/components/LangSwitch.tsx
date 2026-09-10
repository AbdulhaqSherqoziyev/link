'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { ADMIN_LOCALES, ADMIN_LOCALE_SHORT, type AdminLocale } from '@/lib/i18n-admin';
import { setLang } from '@/app/lang-action';

/**
 * Panel tilini almashtirish: o'zbekcha, ruscha, inglizcha.
 *
 * Tanlov cookie'ga server tomonda yoziladi (`setLang`), chunki sahifa SSR
 * qilinadi — til birinchi chizishdayoq to'g'ri bo'lishi kerak.
 */
export function LangSwitch({ value }: { value: AdminLocale }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  function pick(next: AdminLocale) {
    if (next === value || pending) return;
    start(async () => {
      await setLang(next);
      router.refresh();
    });
  }

  return (
    <div
      title="Til / Язык / Language"
      className={`flex shrink-0 items-center rounded-lg border border-[var(--line)] bg-[var(--surface-2)] p-0.5 transition ${
        pending ? 'opacity-60' : ''
      }`}
    >
      {ADMIN_LOCALES.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => pick(l)}
          aria-pressed={value === l}
          className={`rounded-md px-1.5 py-1 text-[11.5px] font-semibold transition sm:px-2 ${
            value === l
              ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
              : 'text-[var(--ink-3)] hover:text-[var(--ink-2)]'
          }`}
        >
          {ADMIN_LOCALE_SHORT[l]}
        </button>
      ))}
    </div>
  );
}
