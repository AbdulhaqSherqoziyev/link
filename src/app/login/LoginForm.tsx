'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

type Mode = 'choose' | 'tg-waiting' | 'phone' | 'code';

export function LoginForm({
  telegramOn,
  googleOn,
  initialError,
}: {
  telegramOn: boolean;
  googleOn: boolean;
  initialError: string;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>('choose');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initialError);
  const [tgUrl, setTgUrl] = useState('');
  const secretRef = useRef<string | null>(null);

  async function post(url: string, body?: unknown) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? 'Xatolik');
    return data;
  }

  // Telegram tasdiqlashini kutamiz
  useEffect(() => {
    if (mode !== 'tg-waiting' || !secretRef.current) return;

    let stopped = false;
    const timer = setInterval(async () => {
      try {
        const data = await post('/api/auth/telegram/claim', { secret: secretRef.current });
        if (stopped || data.status !== 'ok') return;
        clearInterval(timer);
        router.push('/dashboard');
        router.refresh();
      } catch (e) {
        clearInterval(timer);
        if (!stopped) {
          setError(e instanceof Error ? e.message : 'Xatolik');
          setMode('choose');
        }
      }
    }, 2000);

    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [mode, router]);

  async function startTelegram() {
    setBusy(true);
    setError('');
    try {
      const data = await post('/api/auth/telegram/start');
      secretRef.current = data.secret;
      setTgUrl(data.url);
      setMode('tg-waiting');
      window.open(data.url, '_blank', 'noopener');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Xatolik');
    } finally {
      setBusy(false);
    }
  }

  async function submitPhone(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (mode === 'phone') {
        await post('/api/auth/otp', { phone });
        setMode('code');
      } else {
        await post('/api/auth/verify', { phone, code });
        router.push('/dashboard');
        router.refresh();
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Xatolik');
    } finally {
      setBusy(false);
    }
  }

  const input =
    'w-full rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-4 py-3.5 text-[16px] text-[var(--ink)] outline-none transition placeholder:text-[var(--ink-3)] focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand)]/25';
  const bigButton =
    'flex min-h-13 w-full items-center justify-center gap-2.5 rounded-xl py-3.5 font-semibold transition active:scale-[0.98] disabled:opacity-50';

  // --- Telegram tasdiqlanishini kutish ---
  if (mode === 'tg-waiting')
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--line-2)] border-t-[#229ED9]" />
        <div>
          <p className="font-medium text-[var(--ink)]">Telegram’da tasdiqlang</p>
          <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-3)]">
            Ochilgan botda <b className="text-[var(--ink-2)]">Start</b> tugmasini bosing —
            shu yerda avtomatik kirasiz.
          </p>
        </div>

        <a href={tgUrl} target="_blank" rel="noopener noreferrer" className="text-[13px] text-[var(--brand)] underline">
          Telegram ochilmadimi? Shu yerni bosing
        </a>

        {error && <p className="text-[13px] text-red-400">{error}</p>}

        <button
          type="button"
          onClick={() => {
            secretRef.current = null;
            setMode('choose');
          }}
          className="text-[13px] text-[var(--ink-3)] underline"
        >
          Bekor qilish
        </button>
      </div>
    );

  // --- Telefon raqam oqimi ---
  if (mode === 'phone' || mode === 'code')
    return (
      <form onSubmit={submitPhone} className="flex flex-col gap-3">
        {mode === 'phone' ? (
          <input
            autoFocus type="tel" inputMode="tel" placeholder="+998 90 123 45 67"
            value={phone} onChange={(e) => setPhone(e.target.value)} className={input}
          />
        ) : (
          <>
            <p className="text-center text-[13px] text-[var(--ink-2)]">{phone} raqamiga kod yuborildi</p>
            <input
              autoFocus inputMode="numeric" maxLength={6} placeholder="123456"
              value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              className={`${input} text-center text-2xl tracking-[0.4em]`}
            />
          </>
        )}

        {error && <p className="text-center text-[13px] text-red-400">{error}</p>}

        <button type="submit" disabled={busy} className={`${bigButton} bg-[var(--brand)] text-white`}>
          {busy ? 'Kuting…' : mode === 'phone' ? 'Kod olish' : 'Kirish'}
        </button>

        <button
          type="button"
          onClick={() => {
            setMode(mode === 'code' ? 'phone' : 'choose');
            setCode('');
            setError('');
          }}
          className="text-[13px] text-[var(--ink-3)] underline"
        >
          {mode === 'code' ? 'Raqamni o‘zgartirish' : 'Orqaga'}
        </button>
      </form>
    );

  // --- Kirish usulini tanlash ---
  return (
    <div className="flex flex-col gap-3">
      {telegramOn && (
        <button
          type="button" onClick={startTelegram} disabled={busy}
          className={`${bigButton} bg-[#229ED9] text-white`}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
            <path d="M11.94 2.06a9.94 9.94 0 1 0 0 19.88 9.94 9.94 0 0 0 0-19.88Zm4.62 6.84-1.55 7.3c-.11.52-.42.65-.86.4l-2.38-1.75-1.15 1.1c-.13.13-.24.24-.48.24l.17-2.43 4.43-4c.19-.17-.04-.27-.3-.1l-5.47 3.44-2.36-.74c-.51-.16-.52-.51.11-.76l9.22-3.55c.43-.15.8.1.62.85Z" />
          </svg>
          Telegram orqali kirish
        </button>
      )}

      {googleOn && (
        // Link emas, tugma: OAuth to'liq sahifa yo'naltirishini talab qiladi,
        // klient tomonda o'tish bu yerda ishlamaydi
        <button
          type="button"
          onClick={() => {
            // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- bu yo'nalish tashqi domenga (accounts.google.com) 307 qaytaradi; router.push() uni kuza olmaydi
            window.location.href = '/api/auth/google';
          }}
          className={`${bigButton} bg-white text-[#1f1f1f]`}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5">
            <path fill="#4285F4" d="M23.5 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.58v3h3.86c2.26-2.08 3.57-5.15 3.57-8.82Z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A11.99 11.99 0 0 0 12 24Z" />
            <path fill="#FBBC05" d="M5.27 14.29a7.2 7.2 0 0 1 0-4.58V6.62H1.29a12 12 0 0 0 0 10.76l3.98-3.09Z" />
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.69 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75Z" />
          </svg>
          Google bilan kirish
        </button>
      )}

      {(telegramOn || googleOn) && (
        <div className="my-1 flex items-center gap-3">
          <span className="h-px flex-1 bg-[var(--surface-2)]" />
          <span className="text-[12px] text-[var(--ink-3)]">yoki</span>
          <span className="h-px flex-1 bg-[var(--surface-2)]" />
        </div>
      )}

      <button
        type="button" onClick={() => setMode('phone')}
        className={`${bigButton} border border-[var(--line)] text-[var(--ink-2)] hover:bg-[var(--surface-2)]`}
      >
        Telefon raqam bilan
      </button>

      {error && <p className="text-center text-[13px] text-red-400">{error}</p>}
    </div>
  );
}
