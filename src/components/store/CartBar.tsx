'use client';

import { useState } from 'react';
import { useCart } from './cart';
import { formatSom } from '@/lib/money';
import { getSessionId } from '@/lib/session-id';
import type { Dict } from '@/lib/i18n';

type PayMethod = 'payme' | 'click' | 'cash';

function payMethods(dict: Dict): { id: PayMethod; label: string; hint: string }[] {
  return [
    { id: 'payme', label: 'Payme', hint: dict.payByCard },
    { id: 'click', label: 'Click', hint: dict.payByCard },
    { id: 'cash', label: dict.cash, hint: dict.payOnDelivery },
  ];
}

/**
 * Savatcha paneli + checkout. Taplink'da bu yo'q — u yerda mijoz
 * DM ga yozishi kerak. Bu yerda buyurtma 3 ta maydonda tugaydi.
 */
export function CartBar({
  pageId,
  dict,
  paymentsOn,
}: {
  pageId: string;
  dict: Dict;
  /** Onlayn to'lov yoqilganmi. O'chiq bo'lsa buyurtma naqd olinadi. */
  paymentsOn: boolean;
}) {
  const methods = payMethods(dict);
  const money = (v: number) => formatSom(v, { currency: dict.currency });
  const { lines, total, count, setQty, clear } = useCart();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [method, setMethod] = useState<PayMethod>('cash');
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [error, setError] = useState('');
  const [orderNo, setOrderNo] = useState<number | null>(null);

  // Telegram Mini App ichida ism allaqachon ma'lum — mijoz qayta yozmasin.
  // Oyna ochilganda o'qiymiz: bu hodisa, effekt emas.
  function openSheet() {
    if (!name) setName(sessionStorage.getItem('tl_tg_name') ?? '');
    setOpen(true);
  }

  if (!count && state !== 'done') return null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState('sending');
    setError('');
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pageId,
          sessionId: getSessionId(),
          customerName: name,
          customerPhone: phone,
          address,
          paymentMethod: method,
          items: lines.map((l) => ({ productId: l.productId, qty: l.qty })),
        }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? 'Buyurtma yuborilmadi');

      if (body.paymentUrl) {
        clear();
        window.location.href = body.paymentUrl;
        return;
      }
      setOrderNo(body.number ?? null);
      setState('done');
      clear();
    } catch (err) {
      setState('error');
      setError(err instanceof Error ? err.message : dict.error);
    }
  }

  const inputCls =
    'w-full rounded-[var(--radius)] border border-white/10 bg-[var(--card)] px-4 py-3 text-[15px] text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/25';

  if (state === 'done')
    return (
      <div className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-[520px] p-3">
        <div className="rounded-[var(--radius)] bg-[var(--accent)] p-4 text-center text-[var(--accent-text)] shadow-2xl">
          <p className="font-semibold">
            {dict.orderAccepted}
            {orderNo ? ` — №${orderNo}` : ''}
          </p>
          <p className="mt-1 text-[13px] opacity-85">{dict.willContact}</p>
          <button
            type="button"
            onClick={() => {
              setState('idle');
              setOpen(false);
            }}
            className="mt-3 text-[13px] underline opacity-80"
          >
            {dict.close}
          </button>
        </div>
      </div>
    );

  return (
    <>
      {/* Pastdagi doimiy panel */}
      <div className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[520px] p-3">
        <button
          type="button"
          onClick={openSheet}
          className="flex min-h-14 w-full items-center justify-between gap-3 rounded-[var(--radius)] bg-[var(--accent)] px-5 text-[var(--accent-text)] shadow-2xl shadow-black/30 transition active:scale-[0.98]"
        >
          <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-black/20 px-2 text-[13px] font-bold tabular-nums">
            {count}
          </span>
          <span className="font-semibold">{dict.checkout}</span>
          <span className="font-bold tabular-nums">{money(total)}</span>
        </button>
      </div>

      {/* Checkout oynasi */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm">
          <button
            type="button"
            aria-label="Yopish"
            className="absolute inset-0"
            onClick={() => setOpen(false)}
          />
          <div className="relative max-h-[92vh] w-full max-w-[520px] overflow-y-auto rounded-t-3xl bg-[var(--bg)] p-5 pb-8 shadow-2xl">
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[var(--muted)] opacity-40" />
            <h2 className="mb-4 text-lg font-semibold text-[var(--text)]">{dict.yourOrder}</h2>

            <div className="mb-5 flex flex-col gap-2">
              {lines.map((l) => (
                <div key={l.productId} className="flex items-center gap-3 rounded-[var(--radius)] bg-[var(--card)] p-2">
                  {l.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element -- foydalanuvchi rasmi
                    <img src={l.imageUrl} alt="" className="h-12 w-12 rounded-lg object-cover" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] text-[var(--text)]">{l.title}</p>
                    <p className="text-[13px] text-[var(--muted)]">{money(l.price)}</p>
                  </div>
                  <div className="flex items-center gap-2 text-[var(--text)]">
                    <button type="button" aria-label={dict.decrease} onClick={() => setQty(l.productId, l.qty - 1)} className="h-7 w-7 rounded-full bg-[var(--card)] text-lg leading-none">−</button>
                    <span className="w-5 text-center tabular-nums">{l.qty}</span>
                    <button type="button" aria-label={dict.increase} onClick={() => setQty(l.productId, l.qty + 1)} className="h-7 w-7 rounded-full bg-[var(--card)] text-lg leading-none">+</button>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={submit} className="flex flex-col gap-3">
              <input required placeholder={dict.yourName} value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
              <input required type="tel" inputMode="tel" placeholder="+998 90 123 45 67" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputCls} />
              <input placeholder={dict.address} value={address} onChange={(e) => setAddress(e.target.value)} className={inputCls} />

              {paymentsOn ? (
                <div className="mt-1 grid grid-cols-3 gap-2">
                  {methods.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMethod(m.id)}
                      className={`flex flex-col items-center rounded-[var(--radius)] border px-2 py-3 transition ${
                        method === m.id
                          ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--text)]'
                          : 'border-white/10 bg-[var(--card)] text-[var(--muted)]'
                      }`}
                    >
                      <span className="text-[14px] font-semibold">{m.label}</span>
                      <span className="mt-0.5 text-[11px] opacity-70">{m.hint}</span>
                    </button>
                  ))}
                </div>
              ) : (
                // Onlayn to'lov o'chirilgan — tanlov ko'rsatilmaydi, chalkashlik bo'lmasin
                <p className="mt-1 rounded-[var(--radius)] bg-[var(--card)] px-4 py-3 text-center text-[13px] text-[var(--muted)]">
                  {dict.payOnDelivery}
                </p>
              )}

              {error && <p className="text-center text-[13px] text-red-400">{error}</p>}

              <button
                type="submit"
                disabled={state === 'sending'}
                className="mt-2 flex min-h-14 w-full items-center justify-between rounded-[var(--radius)] bg-[var(--accent)] px-5 font-semibold text-[var(--accent-text)] transition active:scale-[0.98] disabled:opacity-60"
              >
                <span>{state === 'sending' ? dict.sending : dict.confirm}</span>
                <span className="tabular-nums">{money(total)}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
