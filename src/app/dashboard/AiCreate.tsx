'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const EXAMPLES = [
  'Chilonzorda go‘zallik saloni. Manikyur, kirpik, soch. Telegram orqali navbat olamiz.',
  'Uy sharoitida tort pishiraman. Instagram orqali buyurtma, yetkazib berish bor.',
  'Ingliz tili repetitori. Online va offline darslar, IELTS tayyorlov.',
];

export function AiCreate() {
  const router = useRouter();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function create() {
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Yasab bo‘lmadi');
      router.push(`/dashboard/p/${data.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Xatolik');
      setBusy(false);
    }
  }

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

      <button
        type="button"
        onClick={create}
        disabled={busy || text.trim().length < 10}
        className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#6c8cff] font-semibold transition active:scale-[0.99] disabled:opacity-40"
      >
        {busy ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            AI yasayapti… (20-40 soniya)
          </>
        ) : (
          'Sahifa yasash'
        )}
      </button>
    </section>
  );
}
