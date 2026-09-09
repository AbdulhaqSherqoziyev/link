'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const EXAMPLES = [
  'Chilonzorda go‘zallik saloni. Manikyur, kirpik, soch. Telegram orqali navbat olamiz.',
  'Uy sharoitida tort pishiraman. Instagram orqali buyurtma, yetkazib berish bor.',
  'Ingliz tili repetitori. Online va offline darslar, IELTS tayyorlov.',
];

/**
 * Yangi sahifa yaratish. AI yoqilgan bo'lsa oyna ochiladi,
 * o'chirilgan bo'lsa to'g'ridan-to'g'ri bo'sh sahifa yasaladi.
 */
export function NewPage({ aiEnabled }: { aiEnabled: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState<'ai' | 'blank' | null>(null);
  const [error, setError] = useState('');

  async function create(url: string, body: unknown, kind: 'ai' | 'blank') {
    setBusy(kind);
    setError('');
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Yasab bo‘lmadi');
      router.push(`/dashboard/p/${data.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Xatolik');
      setBusy(null);
    }
  }

  const primary = (
    <button
      type="button"
      onClick={() => (aiEnabled ? setOpen(true) : create('/api/pages', {}, 'blank'))}
      disabled={busy !== null}
      className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[var(--brand)] to-[var(--brand-2)] px-4 text-[14px] font-semibold shadow-lg shadow-[var(--brand)]/20 transition hover:shadow-xl hover:shadow-[var(--brand)]/30 active:scale-[0.98] disabled:opacity-50"
    >
      {busy === 'blank' ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--line)] border-t-white" />
      ) : (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <path d="M12 5v14M5 12h14" />
        </svg>
      )}
      Yangi sahifa
    </button>
  );

  if (!aiEnabled)
    return (
      <div className="flex flex-col items-end gap-1">
        {primary}
        {error && <p className="text-[12px] text-red-400">{error}</p>}
      </div>
    );

  return (
    <>
      {primary}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--surface-2)] p-4 backdrop-blur-sm">
          <button type="button" aria-label="Yopish" className="absolute inset-0" onClick={() => setOpen(false)} />
          <div className="relative w-full max-w-lg rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-2xl">
            <h2 className="text-lg font-bold">Sahifani AI yasab beradi</h2>
            <p className="mt-1 text-[14px] text-[var(--ink-2)]">
              Biznesingizni bir-ikki gap bilan yozing — tugmalar, matnlar, narxlar va
              dizayn tayyor bo‘ladi.
            </p>

            <textarea
              autoFocus
              rows={3}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Masalan: Toshkentda gul do‘koni. Buket yasaymiz, shahar bo‘ylab yetkazib beramiz…"
              className="mt-4 w-full resize-none rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-4 py-3 text-[15px] outline-none transition placeholder:text-[var(--ink-3)] focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand)]/25"
            />

            <div className="mt-2 flex flex-wrap gap-2">
              {EXAMPLES.map((ex) => (
                <button key={ex} type="button" onClick={() => setText(ex)}
                  className="rounded-full border border-[var(--line)] px-3 py-1.5 text-[12px] text-[var(--ink-3)] transition hover:border-[var(--line-2)] hover:text-[var(--ink-2)]">
                  {ex.slice(0, 26)}…
                </button>
              ))}
            </div>

            {error && <p className="mt-3 text-[13px] text-red-400">{error}</p>}

            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => create('/api/ai/generate', { description: text }, 'ai')}
                disabled={busy !== null || text.trim().length < 10}
                className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[var(--brand)] to-[var(--brand-2)] font-semibold transition active:scale-[0.99] disabled:opacity-40"
              >
                {busy === 'ai' ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--line)] border-t-white" />
                    AI yasayapti…
                  </>
                ) : 'Sahifa yasash'}
              </button>
              <button
                type="button"
                onClick={() => create('/api/pages', {}, 'blank')}
                disabled={busy !== null}
                className="flex min-h-12 items-center justify-center rounded-xl border border-[var(--line)] px-5 text-[14px] font-medium text-[var(--ink-2)] transition hover:bg-[var(--surface-2)] disabled:opacity-40"
              >
                Bo‘sh sahifa
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
