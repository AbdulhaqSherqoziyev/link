import type { Theme } from './blocks/types';

/**
 * Tayyor palitralar. Taplink shablonlaridan farqi — bularning hammasi
 * kontrast bo'yicha tekshirilgan va mobil ekranda o'qish oson.
 */
export const themePresets: Record<string, Theme> = {
  midnight: {
    preset: 'midnight',
    bg: 'linear-gradient(160deg,#0b1020 0%,#161a35 55%,#0e1327 100%)',
    bgStyle: 'gradient',
    text: '#f2f4ff',
    muted: '#9aa3c7',
    accent: '#6c8cff',
    accentText: '#ffffff',
    card: 'rgba(255,255,255,0.07)',
    font: 'inter',
    radius: 'lg',
    buttonFill: 'glass',
    animate: true,
  },
  sand: {
    preset: 'sand',
    bg: '#f6f1e8',
    bgStyle: 'solid',
    text: '#231d16',
    muted: '#7c6f5f',
    accent: '#c2703a',
    accentText: '#ffffff',
    card: 'rgba(35,29,22,0.05)',
    font: 'playfair',
    radius: 'md',
    buttonFill: 'solid',
    animate: true,
  },
  mint: {
    preset: 'mint',
    bg: 'linear-gradient(180deg,#e9fbf3 0%,#d4f5e6 100%)',
    bgStyle: 'gradient',
    text: '#0d2b21',
    muted: '#4d7566',
    accent: '#0f9d70',
    accentText: '#ffffff',
    card: 'rgba(13,43,33,0.06)',
    font: 'manrope',
    radius: 'full',
    buttonFill: 'solid',
    animate: true,
  },
  ink: {
    preset: 'ink',
    bg: '#0a0a0a',
    bgStyle: 'solid',
    text: '#fafafa',
    muted: '#8a8a8a',
    accent: '#fafafa',
    accentText: '#0a0a0a',
    card: 'rgba(255,255,255,0.06)',
    font: 'mono',
    radius: 'none',
    buttonFill: 'outline',
    animate: false,
  },
  sunset: {
    preset: 'sunset',
    bg: 'linear-gradient(165deg,#2b1055 0%,#7b2d7e 50%,#c2456b 100%)',
    bgStyle: 'gradient',
    text: '#fff5fa',
    muted: '#e0b7d0',
    accent: '#ffd166',
    accentText: '#3a1c1c',
    card: 'rgba(255,255,255,0.10)',
    font: 'manrope',
    radius: 'lg',
    buttonFill: 'glass',
    animate: true,
  },
  paper: {
    preset: 'paper',
    bg: '#ffffff',
    bgStyle: 'solid',
    text: '#101318',
    muted: '#6b7280',
    accent: '#2563eb',
    accentText: '#ffffff',
    card: 'rgba(16,19,24,0.04)',
    font: 'inter',
    radius: 'md',
    buttonFill: 'soft',
    animate: true,
  },
};

export const defaultTheme = themePresets.midnight;

export const radiusPx: Record<Theme['radius'], string> = {
  none: '0px',
  sm: '6px',
  md: '12px',
  lg: '18px',
  full: '999px',
};

export const fontStack: Record<Theme['font'], string> = {
  inter: "'Inter', system-ui, -apple-system, sans-serif",
  manrope: "'Manrope', system-ui, -apple-system, sans-serif",
  playfair: "'Playfair Display', Georgia, serif",
  mono: "'JetBrains Mono', ui-monospace, monospace",
};

/** Temani CSS o'zgaruvchilarga aylantiradi — bloklar shulardan foydalanadi */
export function themeToCssVars(t: Theme): React.CSSProperties {
  return {
    '--bg': t.bg,
    '--text': t.text,
    '--muted': t.muted,
    '--accent': t.accent,
    '--accent-text': t.accentText,
    '--card': t.card,
    '--radius': radiusPx[t.radius],
    '--font': fontStack[t.font],
  } as React.CSSProperties;
}
