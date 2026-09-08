'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const EXAMPLES = [
  'Chilonzorda go‘zallik saloni. Manikyur, kirpik, soch. Telegram orqali navbat olamiz.',
  'Uy sharoitida tort pishiraman. Instagram orqali buyurtma, yetkazib berish bor.',
  'Ingliz tili repetitori. Online va offline darslar, IELTS tayyorlov.',
];

export function AiCreate({ aiEnabled }: { aiEnabled: boolean }) {
  const router = useRouter();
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

  const blankButton = (
    <button
      type="button"
      onClick={() => create('/api/pages', {}, 'blank')}
      disabled={busy !== null}
      className="flex min-h-12 w-full items-center justify-center rounded-xl border border-white/15 font-semibold text-white/85 transition hover:bg-white/5 active:scale-[0.99] disabled:opacity-40"
    >
      {busy === 'blank' ? 'Yaratilmoqda…' : 'Bo‘sh sahifa yasash'}
    </button>
  );

  // --- Profilaktika holati ---
  if (!aiEnabled) {
    return (
      <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-400/15">
            <svg viewBox="0 0 24 24" className="h-4 w-4 stroke-amber-400" fill="none" strokeWidth="2" strokeLinecap="round">
              <path d="M12 8v5M12 16.5v.5" />
              <circle cx="12" cy="12" r="9" />
            </svg>
          </span>
          <div className="min-w-0">
            <h1 className="text-[15px] font-semibold">AI sahifa yasovchi profilaktikada</h1>
            <p className="mt-1 text-[14px] leading-relaxed text-white/50">
              Vaqtincha o‘chirib turibmiz. Hozircha bo‘sh sahifadan boshlang — bloklarni
              o‘zingiz qo‘shasiz, bu ham bir necha daqiqa oladi.
            </p>
          </div>
        </div>

        {error && <p className="mt-3 text-[13px] text-red-400">{error}</p>}
        <div className="mt-4">{blankButton}</div>
      </section>
    );
  }

  // --- Odatdagi holat ---
  return (
    <section className="rounded-2xl border border-[#6c8cff]/30 bg-gradient-to-br from-[#6c8cff]/15 to-transparent p-5">
      <h1 className="text-lg font-bold">Sahifani AI yasab beradi</h1>
      <p className="mt-1 text-[14px] text-white/55">
        Biznesingizni bir-ikki gap bilan yozing — tugmalar, matnlar, narxlar va dizayn tayyor
        bo‘ladi.
      </p>

      <textarea
        rows={3}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Masalan: Toshkentda gul do‘koni. Buket yasaymiz, shahar bo‘ylab yetkazib beramiz…"
        className="mt-4 w-full resize-none rounded-xl border border-white/10 bg-black/25 px-4 py-3 text-[15px] outline-none transition placeholder:text-white/25 focus:border-[#6c8cff] focus:ring-2 focus:ring-[#6c8cff]/25"
      />

      <div className="mt-2 flex flex-wrap gap-2">
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            type="button"
            onClick={() => setText(ex)}
            className="rounded-full border border-white/10 px-3 py-1.5 text-[12px] text-white/50 transition hover:border-white/25 hover:text-white/80"
          >
            {ex.slice(0, 28)}…
          </button>
        ))}
      </div>

      {error && <p className="mt-3 text-[13px] text-red-400">{error}</p>}

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={() => create('/api/ai/generate', { description: text }, 'ai')}
          disabled={busy !== null || text.trim().length < 10}
          className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#6c8cff] font-semibold transition active:scale-[0.99] disabled:opacity-40"
        >
          {busy === 'ai' ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              AI yasayapti… (20-40 soniya)
            </>
          ) : (
            'Sahifa yasash'
          )}
        </button>
        <div className="sm:w-52">{blankButton}</div>
      </div>
    </section>
  );
}
