'use client';

/** Tez tanlash uchun — mavzularga mos, bir-biridan farqlanadigan ranglar */
const PRESETS = ['#ffffff', '#0b0b0b', '#e1306c', '#229ed9', '#25d366', '#f59e0b'];

export function ColorPicker({
  value,
  onChange,
  autoLabel = 'Avtomatik',
}: {
  value?: string;
  onChange: (color: string | undefined) => void;
  autoLabel?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        onClick={() => onChange(undefined)}
        className={`rounded-lg border px-2.5 py-1.5 text-[12px] transition ${
          !value ? 'border-[var(--brand)] text-[var(--ink)]' : 'border-[var(--line)] text-[var(--ink-3)] hover:text-[var(--ink)]'
        }`}
      >
        {autoLabel}
      </button>

      {PRESETS.map((c) => (
        <button
          key={c}
          type="button"
          aria-label={c}
          onClick={() => onChange(c)}
          style={{ background: c }}
          className={`h-5 w-5 rounded-full border-2 transition ${
            value?.toLowerCase() === c ? 'border-[var(--brand)] scale-110' : 'border-[var(--line-2)]'
          }`}
        />
      ))}

      {/* Ixtiyoriy rang */}
      <label className="relative h-5 w-5 cursor-pointer overflow-hidden rounded-full border-2 border-[var(--line-2)]">
        <span
          className="absolute inset-0"
          style={{ background: 'conic-gradient(red,yellow,lime,aqua,blue,magenta,red)' }}
        />
        <input
          type="color"
          value={value ?? '#ffffff'}
          onChange={(e) => onChange(e.target.value)}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
      </label>
    </div>
  );
}
