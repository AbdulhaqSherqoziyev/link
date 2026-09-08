'use client';

import type { Theme } from '@/lib/blocks/types';
import { themePresets, radiusPx } from '@/lib/theme';

const NAMES: Record<string, string> = {
  midnight: 'Tungi',
  sand: 'Qum',
  mint: 'Yalpiz',
  ink: 'Siyoh',
  sunset: 'Shafaq',
  paper: 'Qog‘oz',
};

export function ThemePicker({
  value,
  onChange,
}: {
  value: Theme;
  onChange: (t: Theme) => void;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <h3 className="mb-3 text-[13px] font-semibold text-white/60">Dizayn</h3>

      <div className="grid grid-cols-3 gap-2">
        {Object.entries(themePresets).map(([key, preset]) => (
          <button
            key={key}
            type="button"
            onClick={() => onChange(preset)}
            className={`overflow-hidden rounded-xl border-2 transition ${
              value.preset === key ? 'border-[#6c8cff]' : 'border-transparent hover:border-white/20'
            }`}
          >
            <div style={{ background: preset.bg }} className="flex h-14 items-center justify-center">
              <span
                style={{
                  background: preset.accent,
                  color: preset.accentText,
                  borderRadius: radiusPx[preset.radius],
                }}
                className="px-3 py-1 text-[10px] font-semibold"
              >
                Aa
              </span>
            </div>
            <div className="bg-white/5 py-1 text-[11px] text-white/60">{NAMES[key] ?? key}</div>
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-col gap-3">
        <label className="flex items-center justify-between text-[13px] text-white/60">
          Tugma shakli
          <select
            value={value.radius}
            onChange={(e) => onChange({ ...value, radius: e.target.value as Theme['radius'] })}
            className="rounded-lg border border-white/10 bg-black/30 px-2 py-1.5 text-[13px] text-white outline-none"
          >
            <option value="none">Burchakli</option>
            <option value="sm">Biroz yumaloq</option>
            <option value="md">Yumaloq</option>
            <option value="lg">Ko‘proq yumaloq</option>
            <option value="full">To‘liq yumaloq</option>
          </select>
        </label>

        <label className="flex items-center justify-between text-[13px] text-white/60">
          Tugma to‘ldirilishi
          <select
            value={value.buttonFill}
            onChange={(e) =>
              onChange({ ...value, buttonFill: e.target.value as Theme['buttonFill'] })
            }
            className="rounded-lg border border-white/10 bg-black/30 px-2 py-1.5 text-[13px] text-white outline-none"
          >
            <option value="solid">To‘liq rang</option>
            <option value="outline">Chiziqli</option>
            <option value="soft">Yumshoq</option>
            <option value="glass">Shisha</option>
          </select>
        </label>

        <label className="flex items-center justify-between text-[13px] text-white/60">
          Animatsiya
          <input
            type="checkbox"
            checked={value.animate}
            onChange={(e) => onChange({ ...value, animate: e.target.checked })}
            className="h-4 w-4 accent-[#6c8cff]"
          />
        </label>
      </div>
    </div>
  );
}
