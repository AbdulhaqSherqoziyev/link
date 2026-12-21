'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { CopyLink } from '@/app/dashboard/CopyLink';
import {
  UTM_KINDS,
  UTM_LANGS,
  UTM_BATCH_LIMIT,
  buildUtmUrl,
  kindLabel,
  langLabel,
  parseSheet,
  type PlanRow,
} from '@/lib/utm';

type Row = PlanRow & { key: number };

type Created = PlanRow & {
  id: string;
  source: string;
  medium: string;
  campaign: string;
  content: string;
  existed: boolean;
};

const FORMATS = ['Post', 'Post + video', 'Stories', 'Reels', 'Lenta', 'Maqola', 'Repost'];

let seq = 0;
const blank = (base?: Partial<PlanRow>): Row => ({
  key: ++seq,
  kind: base?.kind ?? 'telegram',
  place: '',
  lang: base?.lang ?? 'uz',
  format: '',
});

/**
 * Media-reja jadvali: qayerga reklama berilsa — shu yerga yoziladi,
 * bitta tugma bilan hammasiga havola chiqadi.
 * Google Sheets'dan nusxalangan qatorlar istalgan katakka joylanadi.
 */
export function PlanBuilder({
  pageId,
  pageUrl,
  campaigns,
}: {
  pageId: string;
  pageUrl: string;
  campaigns: string[];
}) {
  const router = useRouter();
  const [campaign, setCampaign] = useState('');
  const [rows, setRows] = useState<Row[]>(() => [blank(), blank({ kind: 'instagram' }), blank({ kind: 'maqola' })]);
  const [pending, start] = useTransition();
  const [error, setError] = useState('');
  const [created, setCreated] = useState<{ campaign: string; links: Created[] } | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const filled = rows.filter((r) => r.place.trim());

  function update(key: number, patch: Partial<PlanRow>) {
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
    setError('');
  }

  function remove(key: number) {
    setRows((rs) => (rs.length > 1 ? rs.filter((r) => r.key !== key) : [blank()]));
  }

  function addRow() {
    if (rows.length >= UTM_BATCH_LIMIT) return;
    // Yangi qator oldingisining turi va tilini oladi — odatda ketma-ket bir xil bo'ladi
    const last = rows[rows.length - 1];
    setRows((rs) => [...rs, blank(last)]);
  }

  /** Jadvaldan nusxa: bir nechta katak yoki qator bo'lsa — jadvalni o'zimiz to'ldiramiz */
  function onPaste(e: React.ClipboardEvent) {
    const text = e.clipboardData.getData('text/plain');
    if (!text.includes('\t') && !text.includes('\n')) return; // oddiy matn — odatdagidek
    const parsed = parseSheet(text);
    if (!parsed.length) return;
    e.preventDefault();
    setRows((rs) => {
      const kept = rs.filter((r) => r.place.trim());
      return [...kept, ...parsed.map((p) => ({ ...p, key: ++seq }))].slice(0, UTM_BATCH_LIMIT);
    });
    setError('');
  }

  function submit() {
    if (!filled.length || pending) return;
    setError('');
    start(async () => {
      try {
        const res = await fetch(`/api/pages/${pageId}/utm`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            campaign: campaign.trim(),
            rows: filled.map(({ kind, place, lang, format }) => ({
              kind,
              place: place.trim(),
              lang,
              format: format.trim(),
            })),
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error ?? 'Saqlab bo‘lmadi');
        setCreated({ campaign: campaign.trim(), links: data.links });
        setCopiedAll(false);
        router.refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Xatolik');
      }
    });
  }

  function reset() {
    setCreated(null);
    setCampaign('');
    setRows([blank(), blank({ kind: 'instagram' }), blank({ kind: 'maqola' })]);
  }

  async function copyAll() {
    if (!created) return;
    // Google Sheets'ga qaytarib joylash uchun — ustunlar Tab bilan
    const lines = [
      ['Tur', 'Joy', 'Til', 'Format', 'Havola'].join('\t'),
      ...created.links.map((l) =>
        [kindLabel(l.kind), l.place, langLabel(l.lang), l.format, buildUtmUrl(pageUrl, l)].join('\t'),
      ),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2000);
    } catch {
      /* ruxsat berilmasa jim o'tamiz */
    }
  }

  // Keng ekranda jadval kataklari (fonsiz), telefonda oddiy maydonlar (fonli)
  const cellBase =
    'w-full min-w-0 rounded-md border border-transparent px-2.5 py-2 text-[14px] text-[var(--ink)] outline-none transition placeholder:text-[var(--ink-3)] hover:border-[var(--line)] focus:border-[var(--brand)] focus:bg-[var(--surface)]';
  const cell = `${cellBase} bg-[var(--surface-2)] sm:bg-transparent`;

  // ---------- Natija ----------
  if (created)
    return (
      <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--ok-bg)] text-[var(--ok-ink)]">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="m5 13 4 4L19 7" />
            </svg>
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-[16px] font-semibold">Tayyor! {created.links.length} ta havola</h2>
            <p className="text-[13px] text-[var(--ink-3)]">
              Har birini o‘z joyiga bering. Natijalar pastda ko‘rinadi.
            </p>
          </div>
          <button
            type="button"
            onClick={copyAll}
            className="rounded-lg bg-[var(--brand)] px-4 py-2.5 text-[13px] font-semibold text-white shadow-sm transition active:scale-95"
          >
            {copiedAll ? 'Nusxalandi ✓' : 'Hammasini nusxalash'}
          </button>
        </div>
        <p className="mt-2 text-[12px] text-[var(--ink-3)]">
          «Hammasini nusxalash» jadval ko‘rinishida oladi — Google Sheets yoki Excel’ga to‘g‘ridan-to‘g‘ri joylasa bo‘ladi.
        </p>

        <div className="mt-4 overflow-hidden rounded-xl border border-[var(--line)]">
          {created.links.map((l, i) => {
            const url = buildUtmUrl(pageUrl, l);
            return (
              <div
                key={l.id}
                className="flex flex-col gap-1 border-b border-[var(--line)] px-3 py-2.5 last:border-b-0 sm:flex-row sm:items-center sm:gap-3"
              >
                <div className="flex min-w-0 items-center gap-2 sm:w-[44%]">
                  <span className="w-5 shrink-0 text-[12px] tabular-nums text-[var(--ink-3)]">{i + 1}</span>
                  <span className="shrink-0 rounded-md bg-[var(--surface-2)] px-2 py-0.5 text-[12px] font-medium text-[var(--ink-2)]">
                    {kindLabel(l.kind)}
                  </span>
                  <span className="truncate text-[14px] font-medium">{l.place}</span>
                  {l.lang && <span className="shrink-0 text-[12px] text-[var(--ink-3)]">{langLabel(l.lang)}</span>}
                  {l.existed && (
                    <span className="shrink-0 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] text-amber-700">avvaldan bor</span>
                  )}
                </div>
                <div className="flex min-w-0 flex-1 items-center gap-1 pl-7 sm:pl-0">
                  <span className="min-w-0 flex-1 truncate font-mono text-[12px] text-[var(--ink-3)]">{url}</span>
                  <span className="shrink-0">
                    <CopyLink url={url} />
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={reset}
          className="mt-4 rounded-lg border border-[var(--line-2)] bg-[var(--surface)] px-3.5 py-2 text-[13px] font-medium text-[var(--ink-2)] shadow-sm transition hover:border-[var(--brand)] hover:text-[var(--brand)]"
        >
          + Yana havolalar yaratish
        </button>
      </section>
    );

  // ---------- Jadval ----------
  return (
    <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-sm">
      <h2 className="text-[16px] font-semibold">Havolalar yaratish</h2>
      <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-3)]">
        Qayerga reklama berasiz — jadvalga yozing. Har biriga alohida havola chiqadi va pastda qaysi biri
        nechta mijoz olib kelganini ko‘rasiz.
      </p>

      {/* 1. Kampaniya */}
      <label className="mt-5 block">
        <span className="flex items-center gap-2 text-[13px] font-medium text-[var(--ink-2)]">
          <Step n={1} /> Kampaniya nomi
          <span className="font-normal text-[var(--ink-3)]">— ixtiyoriy</span>
        </span>
        <input
          value={campaign}
          onChange={(e) => setCampaign(e.target.value)}
          list="utm-campaigns"
          maxLength={60}
          placeholder="Masalan: Yangi yil aksiyasi"
          className="mt-2 w-full rounded-lg border border-[var(--line)] bg-[var(--surface-2)] px-3 py-2.5 text-[14px] text-[var(--ink)] outline-none transition placeholder:text-[var(--ink-3)] focus:border-[var(--brand)] sm:max-w-sm"
        />
        <datalist id="utm-campaigns">
          {campaigns.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </label>

      {/* 2. Joylar */}
      <p className="mt-5 flex items-center gap-2 text-[13px] font-medium text-[var(--ink-2)]">
        <Step n={2} /> Qayerlarga beriladi?
      </p>

      <div className="mt-2 overflow-hidden rounded-xl border border-[var(--line)]" onPaste={onPaste}>
        {/* Sarlavha — keng ekranda */}
        <div className="hidden grid-cols-[28px_150px_minmax(0,1fr)_92px_minmax(0,1fr)_36px] border-b border-[var(--line)] bg-[var(--surface-2)] text-[12px] font-medium text-[var(--ink-3)] sm:grid">
          <span className="px-2 py-2 text-center">#</span>
          <span className="px-2.5 py-2">Tur</span>
          <span className="px-2.5 py-2">Joy (kanal, sayt, bloger)</span>
          <span className="px-2.5 py-2">Til</span>
          <span className="px-2.5 py-2">Format</span>
          <span />
        </div>

        {rows.map((r, i) => (
          <div
            key={r.key}
            className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_36px] items-center gap-1 border-b border-[var(--line)] p-2 last:border-b-0 sm:grid-cols-[28px_150px_minmax(0,1fr)_92px_minmax(0,1fr)_36px] sm:gap-0 sm:p-0"
          >
            <span className="hidden text-center text-[12px] tabular-nums text-[var(--ink-3)] sm:block">{i + 1}</span>

            <select
              value={r.kind}
              onChange={(e) => update(r.key, { kind: e.target.value as PlanRow['kind'] })}
              aria-label="Tur"
              className={`${cellBase} cursor-pointer bg-[var(--surface-2)] font-medium sm:rounded-none sm:border-y-0 sm:py-2.5`}
            >
              {UTM_KINDS.map((k) => (
                <option key={k.id} value={k.id}>{k.label}</option>
              ))}
            </select>

            <input
              value={r.place}
              onChange={(e) => update(r.key, { place: e.target.value })}
              placeholder="Masalan: Kun.uz"
              aria-label="Joy"
              maxLength={80}
              className={`${cell} col-span-3 row-start-2 sm:col-span-1 sm:row-start-auto`}
            />

            <select
              value={r.lang}
              onChange={(e) => update(r.key, { lang: e.target.value as PlanRow['lang'] })}
              aria-label="Til"
              className={`${cell} cursor-pointer`}
            >
              {UTM_LANGS.map((l) => (
                <option key={l.id} value={l.id}>{l.label}</option>
              ))}
            </select>

            <input
              value={r.format}
              onChange={(e) => update(r.key, { format: e.target.value })}
              placeholder="Post, Stories…"
              aria-label="Format"
              list="utm-formats"
              maxLength={80}
              className={`${cell} col-span-3 row-start-3 sm:col-span-1 sm:row-start-auto`}
            />

            <button
              type="button"
              onClick={() => remove(r.key)}
              aria-label={`${i + 1}-qatorni o‘chirish`}
              title="Qatorni o‘chirish"
              className="col-start-3 row-start-1 flex h-8 w-8 items-center justify-center justify-self-center rounded-md text-[var(--ink-3)] transition hover:bg-[var(--surface-2)] hover:text-red-600 sm:col-start-auto sm:row-start-auto"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
        ))}
      </div>
      <datalist id="utm-formats">
        {FORMATS.map((f) => (
          <option key={f} value={f} />
        ))}
      </datalist>

      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button
          type="button"
          onClick={addRow}
          disabled={rows.length >= UTM_BATCH_LIMIT}
          className="rounded-lg px-2 py-1.5 text-[13px] font-medium text-[var(--brand)] transition hover:bg-[var(--brand)]/10 disabled:opacity-40"
        >
          + Qator qo‘shish
        </button>
        <span className="text-[12px] text-[var(--ink-3)]">
          Maslahat: Google Sheets’dagi jadvalingizni (Tur · Joy · Til · Format) nusxalab, istalgan katakka joylang —
          qatorlar o‘zi to‘ladi.
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[var(--line)] pt-4">
        <button
          type="button"
          onClick={submit}
          disabled={!filled.length || pending}
          className="rounded-lg bg-[var(--brand)] px-5 py-2.5 text-[14px] font-semibold text-white shadow-sm transition active:scale-95 disabled:bg-[var(--surface-2)] disabled:text-[var(--ink-3)] disabled:shadow-none"
        >
          {pending
            ? 'Yaratilmoqda…'
            : filled.length
              ? `${filled.length} ta havola yaratish`
              : 'Havolalarni yaratish'}
        </button>
        {!filled.length && (
          <span className="text-[12px] text-[var(--ink-3)]">Kamida bitta joy nomini yozing</span>
        )}
        {error && <span className="text-[13px] text-red-600">{error}</span>}
      </div>
    </section>
  );
}

function Step({ n }: { n: number }) {
  return (
    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--brand)] text-[11px] font-bold text-white">
      {n}
    </span>
  );
}
