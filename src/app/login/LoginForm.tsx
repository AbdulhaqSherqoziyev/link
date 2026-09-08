'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function LoginForm() {
  const router = useRouter();
  const [step, setStep] = useState<'phone' | 'code'>('phone');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function post(url: string, body: unknown) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? 'Xatolik');
    return data;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (step === 'phone') {
        await post('/api/auth/otp', { phone });
        setStep('code');
      } else {
        await post('/api/auth/verify', { phone, code });
        router.push('/dashboard');
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Xatolik');
    } finally {
      setBusy(false);
    }
  }

  const input =
    'w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3.5 text-[16px] text-white outline-none transition placeholder:text-white/30 focus:border-[#6c8cff] focus:ring-2 focus:ring-[#6c8cff]/25';

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      {step === 'phone' ? (
        <input
          autoFocus
          type="tel"
          inputMode="tel"
          placeholder="+998 90 123 45 67"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className={input}
        />
      ) : (
        <>
          <p className="text-center text-[13px] text-white/50">
            {phone} raqamiga kod yuborildi
          </p>
          <input
            autoFocus
            inputMode="numeric"
            maxLength={6}
            placeholder="123456"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            className={`${input} text-center text-2xl tracking-[0.4em]`}
          />
        </>
      )}

      {error && <p className="text-center text-[13px] text-red-400">{error}</p>}

      <button
        type="submit"
        disabled={busy}
        className="mt-1 flex min-h-13 w-full items-center justify-center rounded-xl bg-[#6c8cff] py-3.5 font-semibold text-white transition active:scale-[0.98] disabled:opacity-60"
      >
        {busy ? 'Kuting…' : step === 'phone' ? 'Kod olish' : 'Kirish'}
      </button>

      {step === 'code' && (
        <button
          type="button"
          onClick={() => {
            setStep('phone');
            setCode('');
            setError('');
          }}
          className="text-[13px] text-white/40 underline"
        >
          Raqamni o‘zgartirish
        </button>
      )}
    </form>
  );
}
