/**
 * Ikonkalar inline SVG sifatida — tashqi kutubxona yuklanmaydi, sahifa tez
 * ochiladi. Lucide da Telegram/WhatsApp/TikTok kabi brendlar yo'q.
 *
 * Ikki xil ikonka bor:
 *   - brend belgilari — to'ldirilgan (`wrap`), chunki logotiplar shunday
 *     chiziladi va kichik o'lchamda tiniq ko'rinadi;
 *   - umumiy ikonkalar — chiziqli (`stroke`), chunki ular mavzu rangini
 *     oladi va matn yoniga qo'yilganda yengil turishi kerak.
 *
 * Nomlar `lib/blocks/icon-names.ts` da. U yerga nom qo'shilsa-yu, bu yerda
 * komponent yozilmasa, `Record<IconName, …>` tufayli TypeScript xato beradi.
 */
import type { ComponentType, SVGProps } from 'react';
import { ICON_NAMES, type IconName } from '@/lib/blocks/icon-names';

export { ICON_NAMES };
export type { IconName };

type P = SVGProps<SVGSVGElement>;

/**
 * To'ldirilgan ikonka — brend belgilari uchun.
 *
 * `transform` — ayrim rasmiy logotip yo'llari 24x24 katakning markazida
 * turmaydi (masalan Apple belgisi chapga surilgan). Yo'lni qayta chizish
 * o'rniga shu yerda siljitiladi: asl shakl buzilmaydi.
 */
const wrap = (name: string, d: string, transform?: string) => {
  const Icon = (p: P) => (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...p}>
      <path d={d} transform={transform} />
    </svg>
  );
  Icon.displayName = name;
  return Icon;
};

/**
 * Chiziqli ikonka.
 *
 * `strokeWidth` 2.1 — ilgari 1.8 edi va 20px dan kichik o'lchamda chiziqlar
 * xiralashib ketardi. 2.1 da ikonka tiniq turadi, lekin qo'pol ko'rinmaydi.
 */
const stroke = (name: string, children: React.ReactNode) => {
  const Icon = (p: P) => (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...p}
    >
      {children}
    </svg>
  );
  Icon.displayName = name;
  return Icon;
};

/* ──────────────────────── Brend belgilari ──────────────────────── */

export const TelegramIcon = wrap(
  'TelegramIcon',
  'M11.94 2.06a9.94 9.94 0 1 0 0 19.88 9.94 9.94 0 0 0 0-19.88Zm4.62 6.84-1.55 7.3c-.11.52-.42.65-.86.4l-2.38-1.75-1.15 1.1c-.13.13-.24.24-.48.24l.17-2.43 4.43-4c.19-.17-.04-.27-.3-.1l-5.47 3.44-2.36-.74c-.51-.16-.52-.51.11-.76l9.22-3.55c.43-.15.8.1.62.85Z',
);
export const InstagramIcon = wrap(
  'InstagramIcon',
  'M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.8 3.8 0 0 1-1.38-.9 3.8 3.8 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41 1.27-.06 1.65-.07 4.85-.07Zm0 5.68a4.16 4.16 0 1 0 0 8.32 4.16 4.16 0 0 0 0-8.32Zm0 6.86a2.7 2.7 0 1 1 0-5.4 2.7 2.7 0 0 1 0 5.4Zm5.3-7.03a.97.97 0 1 1-1.94 0 .97.97 0 0 1 1.94 0Z',
);
export const WhatsappIcon = wrap(
  'WhatsappIcon',
  'M12.04 2c-5.5 0-9.96 4.46-9.96 9.96 0 1.76.46 3.48 1.34 5L2 22l5.16-1.35a9.94 9.94 0 0 0 4.88 1.27h.01c5.5 0 9.96-4.46 9.96-9.96S17.54 2 12.04 2Zm5.83 14.06c-.25.7-1.44 1.33-2 1.37-.51.04-1.16.06-1.87-.12-.43-.14-.98-.32-1.7-.63-2.98-1.29-4.93-4.3-5.08-4.5-.15-.2-1.22-1.62-1.22-3.09s.77-2.19 1.04-2.49c.27-.3.6-.37.79-.37h.57c.18 0 .43-.07.67.51.25.6.85 2.07.92 2.22.08.15.13.32.03.52-.1.2-.15.32-.3.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.3.76 1.25 1.63 2.03 1.12 1 2.07 1.31 2.36 1.46.3.15.47.13.64-.08.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.72.81 2.01.96.3.15.5.22.57.35.07.12.07.72-.18 1.42Z',
);
export const TiktokIcon = wrap(
  'TiktokIcon',
  'M16.6 5.82a4.28 4.28 0 0 1-1.07-2.82h-3.1v12.4a2.6 2.6 0 1 1-1.85-2.49v-3.2a5.72 5.72 0 1 0 4.96 5.67V9.03a7.3 7.3 0 0 0 4.28 1.37V7.3a4.29 4.29 0 0 1-3.22-1.48Z',
);
export const YoutubeIcon = wrap(
  'YoutubeIcon',
  'M21.58 7.19a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.82.42a2.5 2.5 0 0 0-1.76 1.77C2 8.76 2 12 2 12s0 3.24.42 4.81a2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.82-.42a2.5 2.5 0 0 0 1.76-1.77C22 15.24 22 12 22 12s0-3.24-.42-4.81ZM10 15.02V8.98L15.2 12 10 15.02Z',
);
export const FacebookIcon = wrap(
  'FacebookIcon',
  'M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06C2 17.08 5.66 21.24 10.44 22v-7.02H7.9v-2.92h2.54V9.85c0-2.52 1.49-3.91 3.77-3.91 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.92h-2.34V22C18.34 21.24 22 17.08 22 12.06Z',
);
export const MessengerIcon = wrap(
  'MessengerIcon',
  'M12 2C6.36 2 2 6.13 2 11.7c0 2.91 1.19 5.44 3.14 7.19.16.15.26.35.27.57l.05 1.78c.02.57.6.94 1.12.71l1.99-.88c.17-.07.36-.09.54-.04 1.02.28 2.1.43 3.22.43 5.64 0 10-4.13 10-9.7C22 6.13 17.64 2 12 2Zm6 7.46-2.94 4.66c-.47.74-1.47.93-2.18.4l-2.34-1.75a.6.6 0 0 0-.72 0l-3.16 2.4c-.42.32-.97-.18-.69-.63l2.94-4.66c.47-.74 1.47-.93 2.18-.4l2.34 1.75a.6.6 0 0 0 .72 0l3.16-2.4c.42-.32.97.18.69.63Z',
);
export const XIcon = wrap(
  'XIcon',
  'M17.53 3h3.05l-6.66 7.62L21.75 21h-6.1l-4.78-6.25L5.4 21H2.35l7.12-8.14L2.25 3h6.25l4.32 5.71L17.53 3Zm-1.07 16.17h1.69L7.6 4.74H5.79l10.67 14.43Z',
);
export const LinkedinIcon = wrap(
  'LinkedinIcon',
  'M6.94 5.5a1.94 1.94 0 1 1-3.88 0 1.94 1.94 0 0 1 3.88 0ZM3.3 8.98h3.4V21H3.3V8.98Zm5.6 0h3.26v1.64h.05c.45-.86 1.56-1.77 3.22-1.77 3.44 0 4.08 2.27 4.08 5.22V21h-3.4v-5.33c0-1.27-.02-2.9-1.77-2.9-1.77 0-2.04 1.38-2.04 2.81V21H8.9V8.98Z',
);
export const ThreadsIcon = wrap(
  'ThreadsIcon',
  'M16.4 11.15a6.6 6.6 0 0 0-.25-.11c-.14-2.72-1.63-4.28-4.12-4.3h-.04c-1.49 0-2.73.64-3.5 1.8l1.37.94c.57-.87 1.47-1.06 2.13-1.06h.02c.82 0 1.44.24 1.84.71.29.35.49.83.58 1.43a10.5 10.5 0 0 0-2.35-.11c-2.37.13-3.89 1.52-3.79 3.44.05.98.54 1.82 1.37 2.36.71.46 1.62.69 2.57.64 1.25-.07 2.24-.55 2.92-1.42.52-.67.85-1.53 1-2.61.61.37 1.06.86 1.31 1.44.43 1 .45 2.63-.88 3.96-1.17 1.17-2.57 1.67-4.68 1.69-2.34-.02-4.11-.77-5.26-2.23-1.08-1.37-1.63-3.35-1.65-5.88.02-2.53.58-4.51 1.65-5.88C10.79 4.5 12.56 3.75 14.9 3.73c2.36.02 4.16.78 5.35 2.25.58.72 1.02 1.63 1.31 2.68l1.6-.43c-.35-1.3-.9-2.42-1.64-3.34C19.99 2.99 17.75 2 14.9 2h-.01c-2.85.02-5.05 1-6.55 2.91C7.01 6.62 6.32 8.99 6.3 11.99v.01c.02 3 .71 5.37 2.04 7.08C9.84 21 12.04 21.98 14.89 22h.01c2.54-.02 4.32-.68 5.79-2.15 1.93-1.92 1.87-4.33 1.23-5.81-.46-1.06-1.33-1.92-2.52-2.5Zm-4.3 4.14c-1.05.06-2.14-.41-2.19-1.4-.04-.73.52-1.55 2.26-1.65a10.03 10.03 0 0 1 2.28.13c-.28 2.4-1.41 2.87-2.35 2.92Z',
);
export const AppstoreIcon = wrap(
  'AppstoreIcon',
  'M16.36 12.5c-.03-2.83 2.31-4.19 2.42-4.26-1.32-1.93-3.37-2.19-4.1-2.22-1.75-.18-3.4 1.03-4.29 1.03-.88 0-2.24-1-3.68-.98a5.44 5.44 0 0 0-4.6 2.8c-1.97 3.41-.5 8.47 1.42 11.25.94 1.36 2.06 2.89 3.53 2.83 1.41-.06 1.95-.92 3.66-.92 1.7 0 2.19.92 3.68.89 1.52-.03 2.48-1.39 3.41-2.75 1.07-1.58 1.52-3.1 1.54-3.18-.03-.01-2.96-1.14-2.99-4.5ZM13.62 4.4c.78-.94 1.3-2.25 1.16-3.55-1.12.05-2.47.75-3.28 1.69-.72.83-1.35 2.17-1.18 3.45 1.25.1 2.52-.64 3.3-1.59Z',
  // Rasmiy Apple yo'li 24x24 katakda chapga va pastga surilgan
  'translate(2.4 0.9) scale(0.92)',
);
export const PlaymarketIcon = wrap(
  'PlaymarketIcon',
  'M22.02 13.3 18.1 15.5l-3.52-3.49 3.55-3.52 3.89 2.2a1.49 1.49 0 0 1 0 2.6ZM1.34.92a1.49 1.49 0 0 0-.11.57v21.02c0 .22.04.42.12.6l11.16-11.09L1.34.93Zm12.2 10.07 3.26-3.24L3.45.2a1.47 1.47 0 0 0-.95-.18l11.04 10.97Zm0 2.07-11 10.93c.3.04.61-.02.9-.18l13.33-7.52-3.23-3.23Z',
);
export const VkIcon = wrap(
  'VkIcon',
  'M15.07 2H8.93C3.33 2 2 3.33 2 8.93v6.14C2 20.67 3.33 22 8.93 22h6.14c5.6 0 6.93-1.33 6.93-6.93V8.93C22 3.33 20.66 2 15.07 2Zm3.15 14.27h-1.46c-.55 0-.72-.44-1.71-1.44-.86-.83-1.24-.94-1.45-.94-.3 0-.38.08-.38.49v1.31c0 .35-.11.56-1.05.56-1.54 0-3.25-.94-4.45-2.68C5.85 11.1 5.35 9.2 5.35 8.81c0-.21.08-.4.49-.4h1.46c.37 0 .51.17.65.56.72 2.06 1.9 3.86 2.39 3.86.18 0 .26-.08.26-.55V10.1c-.06-.99-.58-1.07-.58-1.42 0-.17.14-.33.37-.33h2.3c.31 0 .41.16.41.53v2.88c0 .31.14.42.23.42.18 0 .33-.11.66-.44 1.03-1.16 1.77-2.94 1.77-2.94.1-.22.26-.41.63-.41h1.46c.44 0 .53.23.44.53-.19.85-1.97 3.37-1.97 3.37-.16.25-.22.36 0 .63.14.21.64.63.97 1.01.6.68 1.06 1.25 1.19 1.65.13.4-.07.6-.47.6Z',
);
export const OdnoklassnikiIcon = wrap(
  'OdnoklassnikiIcon',
  'M12 2a4.65 4.65 0 1 0 0 9.3A4.65 4.65 0 0 0 12 2Zm0 6.42a1.77 1.77 0 1 1 0-3.54 1.77 1.77 0 0 1 0 3.54Zm2.87 6.9a9.5 9.5 0 0 0 2.9-1.2 1.45 1.45 0 0 0-1.55-2.45 6.55 6.55 0 0 1-6.99 0 1.45 1.45 0 1 0-1.55 2.45c.9.57 1.87.98 2.89 1.2l-2.78 2.78a1.45 1.45 0 0 0 2.05 2.06L12 17.63l2.16 2.53a1.45 1.45 0 1 0 2.05-2.06l-2.78-2.78Z',
);
export const ViberIcon = wrap(
  'ViberIcon',
  'M11.4 1c-1.87.03-5.9.34-8.15 2.4C1.57 5.07 1 7.54 .93 10.6c-.06 3.05-.13 8.78 5.39 10.33v2.37c0 .35.4.55.68.34l1.9-1.5c1.5.1 2.9.03 4.16-.09 1.55-.15 5.36-.6 6.82-4.63.68-1.86.98-4.9.65-8.1-.4-3.86-2.1-6.15-4.84-7.24C13.8 1.24 12.6.98 11.4 1Zm.08 1.72c1.05-.02 2.1.2 3.6.79 2.2.87 3.51 2.65 3.85 5.86.3 2.86.03 5.55-.53 7.08-1.13 3.1-4.03 3.47-5.4 3.6-1.18.11-2.47.18-3.87.06l-.34-.03-1.7 1.34v-1.98l-.6-.15C1.9 17.98 2.62 13.4 2.68 10.63c.06-2.72.5-4.7 1.7-5.8 1.6-1.46 4.86-1.8 7.1-1.83Zm-.4 1.94a.62.62 0 0 0-.05 1.24c2.1.15 3.6.76 4.6 1.85 1 1.1 1.5 2.66 1.5 4.75a.62.62 0 0 0 1.25 0c0-2.34-.58-4.24-1.83-5.6-1.25-1.36-3.06-2.06-5.38-2.24h-.09Zm-2.1 1.5c-.28 0-.55.1-.79.3-.5.4-1.4 1.28-1.47 2.26-.07.9.36 1.88 1.56 3.6 1.2 1.72 2.3 2.8 3.1 3.4 1.1.82 2.2 1.3 3 1.1.8-.2 1.6-.9 1.9-1.4.3-.5.2-1-.2-1.3l-1.7-1.1c-.4-.25-.85-.15-1.1.2l-.5.65c-.2.25-.5.3-.8.15-.6-.3-1.3-.9-1.9-1.7-.6-.8-.9-1.5-1-2.1-.05-.35.1-.6.4-.75l.7-.35c.4-.2.55-.6.4-1l-.7-1.9c-.15-.4-.5-.6-.9-.6Zm2.24.75a.62.62 0 0 0-.06 1.24c1.15.11 1.94.44 2.44.95.5.5.83 1.3.94 2.45a.62.62 0 1 0 1.24-.12c-.13-1.36-.55-2.47-1.3-3.21-.74-.75-1.85-1.17-3.2-1.3h-.06Zm.17 2.36a.62.62 0 0 0-.13 1.23c.45.1.7.24.83.37.13.13.28.38.37.83a.62.62 0 0 0 1.22-.25c-.14-.66-.4-1.22-.83-1.65-.43-.44-.99-.7-1.65-.83a.62.62 0 0 0-.12-.01Z',
);
export const DiscordIcon = wrap(
  'DiscordIcon',
  'M19.27 5.33A16.4 16.4 0 0 0 15.2 4.1a.06.06 0 0 0-.07.03c-.17.32-.37.73-.5 1.05a15.2 15.2 0 0 0-4.55 0c-.14-.33-.34-.73-.52-1.05a.06.06 0 0 0-.06-.03c-1.44.25-2.81.68-4.09 1.23a.06.06 0 0 0-.03.02C2.8 9.2 2.14 12.95 2.46 16.66c0 .02.02.04.03.05a16.5 16.5 0 0 0 4.99 2.53.06.06 0 0 0 .07-.02c.39-.53.73-1.08 1.02-1.67a.06.06 0 0 0-.03-.09 11 11 0 0 1-1.56-.74.06.06 0 0 1 0-.1l.31-.25a.06.06 0 0 1 .06 0 11.8 11.8 0 0 0 10.02 0 .06.06 0 0 1 .06 0l.31.25a.06.06 0 0 1 0 .1c-.5.29-1.02.54-1.56.74a.06.06 0 0 0-.03.09c.3.58.64 1.14 1.02 1.67a.06.06 0 0 0 .07.02 16.4 16.4 0 0 0 5-2.53.06.06 0 0 0 .02-.05c.38-4.3-.64-8.01-2.72-11.31a.05.05 0 0 0-.03-.02ZM8.68 14.4c-.98 0-1.79-.9-1.79-2.01 0-1.1.79-2.01 1.8-2.01 1.01 0 1.82.91 1.8 2.01 0 1.11-.8 2.01-1.8 2.01Zm6.65 0c-.98 0-1.79-.9-1.79-2.01 0-1.1.79-2.01 1.8-2.01 1.01 0 1.82.91 1.8 2.01 0 1.11-.79 2.01-1.8 2.01Z',
);
export const TwitchIcon = wrap(
  'TwitchIcon',
  'M11.57 4.71h1.72v5.15h-1.72V4.71Zm4.72 0H18v5.15h-1.71V4.71ZM6 0 1.71 4.29v15.42h5.15V24l4.28-4.29h3.43L22.29 12V0H6Zm14.57 11.14-3.43 3.43h-3.43l-3 3v-3H6.86V1.71h13.71v9.43Z',
);
export const SpotifyIcon = wrap(
  'SpotifyIcon',
  'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.59 14.43a.62.62 0 0 1-.86.21c-2.35-1.44-5.3-1.76-8.79-.96a.62.62 0 1 1-.28-1.22c3.81-.87 7.08-.5 9.72 1.11.29.18.38.57.21.86Zm1.22-2.72a.78.78 0 0 1-1.07.26c-2.69-1.65-6.79-2.13-9.97-1.17a.78.78 0 1 1-.45-1.5c3.63-1.1 8.15-.56 11.24 1.34.37.23.48.71.25 1.07Zm.11-2.84c-3.23-1.92-8.55-2.09-11.63-1.16a.93.93 0 1 1-.54-1.79c3.54-1.07 9.42-.86 13.13 1.34a.93.93 0 1 1-.96 1.61Z',
);
/**
 * Apple Music — bog'langan ikkita nota.
 *
 * Ilgari bu yerda doira ichiga nota chizilgan yo'l bor edi, lekin bitta
 * `fill` da ichki shakl teshik bo'lmaydi: natijada to'liq qora doira
 * chiqardi. Endi faqat nota, qismlar bir-birining ustiga qo'yilgan.
 */
export const ApplemusicIcon = wrap(
  'ApplemusicIcon',
  'M8.9 5.4 19.1 3.3v2.8L8.9 8.2V5.4Z M8.9 5.9h2v11.4h-2Z M17.1 3.8h2v11.4h-2Z M9.9 14.7a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4Z M18.1 12.6a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4Z',
);
export const SoundcloudIcon = wrap(
  'SoundcloudIcon',
  'M1.18 12.9c-.08 0-.13.06-.14.14l-.2 1.86.2 1.83c.01.08.06.13.14.13.07 0 .13-.05.14-.13l.23-1.83-.23-1.86c-.01-.08-.07-.14-.14-.14Zm1.14-.9c-.09 0-.16.07-.17.16l-.26 2.74.26 2.66c.01.09.08.16.17.16.08 0 .15-.07.16-.16l.3-2.66-.3-2.74c-.01-.09-.08-.16-.16-.16Zm1.2-.5c-.1 0-.19.08-.2.19l-.25 3.21.25 3.1c.01.11.1.19.2.19.1 0 .18-.08.19-.19l.28-3.1-.28-3.21c-.01-.11-.09-.19-.19-.19Zm1.24-.3c-.12 0-.21.1-.22.22l-.24 3.48.24 3.35c.01.13.1.22.22.22.11 0 .2-.09.21-.22l.27-3.35-.27-3.48c-.01-.12-.1-.22-.21-.22Zm2.5-1.63c-.13 0-.24.11-.25.25l-.2 5.06.2 3.23c.01.14.12.25.25.25.14 0 .24-.11.25-.25l.23-3.23-.23-5.06c-.01-.14-.11-.25-.25-.25Zm-1.25.9c-.13 0-.23.1-.24.23l-.22 4.18.22 3.29c.01.13.11.23.24.23.12 0 .23-.1.24-.23l.25-3.29-.25-4.18c-.01-.13-.12-.23-.24-.23Zm3.78-1.76c-.16 0-.28.13-.29.29l-.17 5.96.17 3.15c.01.16.13.29.29.29s.28-.13.29-.29l.2-3.15-.2-5.96a.29.29 0 0 0-.29-.29Zm-1.27-.26c-.15 0-.26.12-.27.27l-.18 6.24.18 3.17c.01.15.12.27.27.27s.27-.12.27-.27l.21-3.17-.21-6.24c0-.15-.12-.27-.27-.27Zm2.55.2c-.17 0-.3.14-.31.31l-.16 6.02.16 3.1c.01.18.14.31.31.31.17 0 .3-.13.31-.31l.18-3.1-.18-6.02a.31.31 0 0 0-.31-.31Zm1.3-.44c-.19 0-.33.15-.34.34l-.15 6.44.15 3.05c.01.19.15.34.34.34.18 0 .32-.15.33-.34l.17-3.05-.17-6.44a.33.33 0 0 0-.33-.34Zm1.42 12.19h6.29a3.4 3.4 0 0 0 .16-6.8 4.65 4.65 0 0 0-6.28-3.4c-.2.08-.26.16-.26.32v9.53c0 .17.13.32.29.35Z',
);
export const PinterestIcon = wrap(
  'PinterestIcon',
  'M12 2a10 10 0 0 0-3.65 19.31c-.09-.78-.17-1.98.04-2.83.19-.78 1.2-4.97 1.2-4.97s-.31-.61-.31-1.52c0-1.42.83-2.48 1.85-2.48.87 0 1.3.66 1.3 1.45 0 .88-.56 2.2-.85 3.42-.24 1.02.51 1.86 1.52 1.86 1.83 0 3.23-1.93 3.23-4.7 0-2.46-1.77-4.18-4.29-4.18-2.92 0-4.64 2.19-4.64 4.46 0 .88.34 1.83.76 2.35.09.1.1.19.07.29-.08.31-.24.98-.28 1.11-.04.18-.15.22-.34.13-1.26-.59-2.05-2.43-2.05-3.91 0-3.18 2.31-6.1 6.67-6.1 3.5 0 6.22 2.5 6.22 5.83 0 3.48-2.19 6.28-5.24 6.28-1.02 0-1.98-.53-2.31-1.16l-.63 2.4c-.23.87-.84 1.97-1.25 2.64A10 10 0 1 0 12 2Z',
);
export const SnapchatIcon = wrap(
  'SnapchatIcon',
  'M12.2 2c2.63 0 4.6 1.9 4.75 4.53.04.7.02 1.4-.02 2.1-.01.2.06.27.25.3.3.05.6.02.88-.09.5-.19.98.06 1.06.55.06.4-.14.68-.55.85-.34.14-.7.24-1.05.36-.55.19-.72.5-.5 1.04.79 1.9 2.13 3.14 4.15 3.62.5.12.66.34.6.79-.06.4-.34.56-.68.67-.63.2-1.28.3-1.94.35-.24.02-.35.11-.4.35-.05.24-.13.47-.2.7-.13.41-.35.53-.77.45a5.6 5.6 0 0 0-2.34-.02c-.62.13-1.13.48-1.63.85-1.2.9-2.53 1.14-3.97.75a5.1 5.1 0 0 1-1.6-.83c-.55-.4-1.11-.75-1.8-.83a5.5 5.5 0 0 0-1.78.08c-.5.1-.71-.02-.85-.5-.06-.22-.14-.44-.19-.66-.05-.23-.17-.32-.4-.34-.66-.05-1.32-.15-1.95-.36-.35-.11-.6-.3-.65-.7-.05-.42.12-.63.6-.75 2.02-.5 3.36-1.73 4.15-3.62.22-.53.05-.85-.5-1.04-.36-.12-.72-.22-1.06-.36-.4-.17-.6-.45-.54-.85.08-.5.56-.74 1.06-.55.28.11.58.14.88.09.2-.04.26-.1.25-.3a17.6 17.6 0 0 1-.02-2.1C7.5 3.9 9.46 2 12.1 2h.1Z',
);
export const RedditIcon = wrap(
  'RedditIcon',
  'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm5.8 11.22c.02.15.03.3.03.46 0 2.35-2.73 4.25-6.1 4.25s-6.1-1.9-6.1-4.25c0-.16.01-.31.04-.46a1.53 1.53 0 1 1 1.7-2.48 7.48 7.48 0 0 1 4.05-1.28l.77-3.6a.32.32 0 0 1 .38-.25l2.53.54a1.1 1.1 0 1 1-.14.62l-2.22-.47-.68 3.18c1.5.05 2.86.5 3.9 1.24a1.53 1.53 0 1 1 1.84 2.5ZM8.87 12.4a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2Zm5.4 3.72c-.6.6-1.72.65-2.05.65-.33 0-1.46-.05-2.05-.65a.22.22 0 0 1 .31-.31c.38.37 1.17.5 1.74.5.57 0 1.37-.13 1.74-.5a.22.22 0 1 1 .31.31Zm-.14-1.52a1.1 1.1 0 1 1 0-2.2 1.1 1.1 0 0 1 0 2.2Z',
);
export const GithubIcon = wrap(
  'GithubIcon',
  'M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48l-.01-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.5 9.5 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85l-.01 2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z',
);
export const BehanceIcon = wrap(
  'BehanceIcon',
  'M7.44 5.5c.68 0 1.3.06 1.86.18.56.12 1.03.31 1.43.58.4.27.7.63.92 1.08.21.45.32 1 .32 1.66 0 .71-.16 1.3-.49 1.78-.32.47-.8.86-1.44 1.16.87.25 1.52.69 1.95 1.32.43.63.64 1.39.64 2.27 0 .72-.14 1.34-.42 1.86-.28.52-.65.95-1.12 1.28-.47.33-1 .58-1.61.73-.6.16-1.22.24-1.86.24H1V5.5h6.44Zm-.38 5.44c.56 0 1.02-.13 1.38-.4.36-.26.53-.7.53-1.3 0-.33-.06-.6-.18-.82a1.3 1.3 0 0 0-.49-.5 2.1 2.1 0 0 0-.7-.25 4.6 4.6 0 0 0-.83-.07H3.97v3.34h3.09Zm.17 5.71c.31 0 .6-.03.88-.09.28-.06.53-.16.74-.3.21-.14.38-.33.5-.57.13-.24.19-.55.19-.93 0-.73-.2-1.25-.61-1.56-.41-.31-.96-.47-1.64-.47H3.97v3.92h3.26ZM16.6 16.6c.4.39.98.58 1.73.58.54 0 1-.13 1.39-.4.39-.28.63-.57.72-.87h2.22c-.36 1.1-.9 1.89-1.63 2.36-.73.47-1.62.7-2.66.7-.72 0-1.38-.11-1.96-.35a4.1 4.1 0 0 1-1.48-1 4.4 4.4 0 0 1-.94-1.55 5.7 5.7 0 0 1-.33-1.98c0-.7.11-1.35.34-1.95a4.5 4.5 0 0 1 2.44-2.6 4.9 4.9 0 0 1 1.93-.37c.79 0 1.48.15 2.07.46.6.31 1.08.72 1.46 1.24.38.52.65 1.11.82 1.78.16.66.22 1.36.17 2.09h-6.5c0 .77.22 1.48.61 1.86h-.4Zm3.02-5.06c-.32-.35-.87-.54-1.55-.54-.44 0-.81.08-1.1.23-.29.15-.53.33-.7.55-.18.22-.3.45-.37.7-.07.24-.11.46-.12.65h4.44c-.13-.7-.3-1.23-.6-1.59ZM15.2 6.55h5.4v1.32h-5.4V6.55Z',
);
export const DribbbleIcon = wrap(
  'DribbbleIcon',
  'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm6.6 4.61a8.47 8.47 0 0 1 1.92 5.3 20.3 20.3 0 0 0-5.9-.28 26 26 0 0 0-.74-1.66c2.3-.94 3.83-2.28 4.72-3.36ZM12 3.48c1.98 0 3.79.74 5.16 1.96-.75.94-2.13 2.2-4.33 3.05a34 34 0 0 0-3.5-5.05c.87-.24 1.75-.36 2.67-.36Zm-4.3.95a41 41 0 0 1 3.53 5.02 27 27 0 0 1-7.51 1 8.55 8.55 0 0 1 3.98-6.02ZM3.47 12v-.26a29 29 0 0 0 8.47-1.19c.24.46.46.93.67 1.4-3.1.9-5.62 3.03-7.16 5.78A8.47 8.47 0 0 1 3.47 12Zm3.1 6.83a11.2 11.2 0 0 1 6.62-5.4 35 35 0 0 1 1.83 6.5 8.5 8.5 0 0 1-8.45-1.1Zm10 .27a37 37 0 0 0-1.7-6.15c1.85-.28 3.7-.05 5.44.37a8.53 8.53 0 0 1-3.74 5.78Z',
);
export const VimeoIcon = wrap(
  'VimeoIcon',
  'M22.4 7.42c-.1 2.17-1.62 5.15-4.55 8.93C14.72 20.3 12.16 22 10.1 22c-1.28 0-2.36-1.18-3.24-3.53l-1.77-6.5c-.66-2.36-1.36-3.53-2.11-3.53-.17 0-.74.34-1.71 1.02L.22 8.13c1.09-.96 2.16-1.91 3.22-2.87 1.45-1.26 2.54-1.92 3.27-1.99 1.72-.16 2.78 1.01 3.17 3.53.42 2.71.71 4.4.88 5.06.49 2.24 1.03 3.35 1.62 3.35.46 0 1.15-.72 2.07-2.17.92-1.45 1.41-2.55 1.48-3.3.14-1.32-.38-1.99-1.55-1.99-.55 0-1.12.13-1.7.38 1.13-3.7 3.29-5.5 6.48-5.4 2.36.07 3.48 1.6 3.34 4.59Z',
);
export const YandexIcon = wrap(
  'YandexIcon',
  'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1.62 15.6h-1.9v-4.03l-2.6 4.03H7.05l2.86-4.26c-1.34-.5-2.14-1.6-2.14-3.2 0-2.2 1.44-3.48 3.6-3.48h2.25v10.94Zm-1.9-9.44h-.53c-1.06 0-1.9.66-1.9 2.02 0 1.3.72 1.94 1.9 1.94h.53V8.16Z',
);

/* ── Aloqa ── */

export const PhoneIcon = wrap(
  'PhoneIcon',
  'M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.4 21 3 13.6 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2Z',
);
export const EmailIcon = wrap(
  'EmailIcon',
  'M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 4-8 5-8-5V6l8 5 8-5v2Z',
);
export const WebsiteIcon = wrap(
  'WebsiteIcon',
  'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm6.92 6h-2.95a15.6 15.6 0 0 0-1.38-3.56A8.03 8.03 0 0 1 18.92 8ZM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96ZM4.26 14a7.9 7.9 0 0 1 0-4h3.38a16.5 16.5 0 0 0 0 4H4.26Zm.82 2h2.95c.33 1.27.8 2.47 1.38 3.56A8 8 0 0 1 5.08 16Zm2.95-8H5.08a8 8 0 0 1 4.33-3.56A15.6 15.6 0 0 0 8.03 8ZM12 19.96A13.3 13.3 0 0 1 10.09 16h3.82A13.3 13.3 0 0 1 12 19.96ZM14.34 14H9.66a14.7 14.7 0 0 1 0-4h4.68a14.7 14.7 0 0 1 0 4Zm.25 5.56c.58-1.09 1.05-2.29 1.38-3.56h2.95a8 8 0 0 1-4.33 3.56ZM16.36 14a16.5 16.5 0 0 0 0-4h3.38a7.9 7.9 0 0 1 0 4h-3.38Z',
);

/* ──────────────────────── Umumiy ikonkalar ──────────────────────── */

export const CartIcon = stroke('CartIcon', (
  <>
    <path d="M2.5 3.5H5l2.2 10.7a1.8 1.8 0 0 0 1.8 1.4h7.6a1.8 1.8 0 0 0 1.8-1.4L20.5 7H6" />
    <circle cx="9.5" cy="19.5" r="1.4" />
    <circle cx="17" cy="19.5" r="1.4" />
  </>
));
export const ShopIcon = stroke('ShopIcon', (
  <>
    <path d="M4 9v10a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V9" />
    <path d="M3 4h18l1 5a3 3 0 0 1-5.5 1.7A3 3 0 0 1 12 10a3 3 0 0 1-5.5.7A3 3 0 0 1 2 9l1-5Z" />
    <path d="M9.5 20v-5h5v5" />
  </>
));
export const TagIcon = stroke('TagIcon', (
  <>
    <path d="M3 12V4h8l9 9-8 8-9-9Z" />
    <circle cx="7.5" cy="7.5" r="1.3" />
  </>
));
export const PercentIcon = stroke('PercentIcon', (
  <>
    <path d="M6 18 18 6" />
    <circle cx="7.5" cy="7.5" r="2.2" />
    <circle cx="16.5" cy="16.5" r="2.2" />
  </>
));
export const TruckIcon = stroke('TruckIcon', (
  <>
    <path d="M3 6.5h11v10H3zM14 10h3.6l3.4 3.3v3.2h-7" />
    <circle cx="7" cy="18.5" r="1.7" />
    <circle cx="17.5" cy="18.5" r="1.7" />
  </>
));
export const WalletIcon = stroke('WalletIcon', (
  <>
    <path d="M20 8V6.5a1.5 1.5 0 0 0-1.5-1.5H5a2 2 0 0 0 0 4h13.5A1.5 1.5 0 0 1 20 10.5V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7" />
    <circle cx="16.5" cy="14" r="1.2" />
  </>
));
export const CardIcon = stroke('CardIcon', (
  <>
    <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
    <path d="M2.5 10h19M6 15h4" />
  </>
));
export const GiftIcon = stroke('GiftIcon', (
  <>
    <rect x="3" y="11" width="18" height="10" rx="1.5" />
    <path d="M2.5 11V8.5h19V11M12 8.5V21" />
    <path d="M12 8.5S9.6 8.4 8.6 6.9A2 2 0 0 1 12 5a2 2 0 0 1 3.4 1.9c-1 1.5-3.4 1.6-3.4 1.6Z" />
  </>
));
export const StarIcon = stroke('StarIcon', (
  <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z" />
));
export const HeartIcon = stroke('HeartIcon', (
  <path d="M12 20S4.5 15.6 4.5 10.6A4 4 0 0 1 12 8.2a4 4 0 0 1 7.5 2.4C19.5 15.6 12 20 12 20Z" />
));
export const FireIcon = stroke('FireIcon', (
  <path d="M12 3s5 4.2 5 8.4a5 5 0 0 1-10 0c0-1.6.8-2.9 1.6-3.6.3 1 1 2 2 2 1.5 0 1.4-4.1 1.4-6.8Z" />
));
export const ChatIcon = stroke('ChatIcon', (
  <path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-6.4A8 8 0 1 1 21 12Z" />
));
export const CalendarIcon = stroke('CalendarIcon', (
  <>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </>
));
export const ClockIcon = stroke('ClockIcon', (
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5.2l3.4 2" />
  </>
));
export const UserIcon = stroke('UserIcon', (
  <>
    <circle cx="12" cy="8" r="3.8" />
    <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
  </>
));
export const PlayIcon = stroke('PlayIcon', (
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M10.2 8.4 16 12l-5.8 3.6V8.4Z" />
  </>
));
export const CameraIcon = stroke('CameraIcon', (
  <>
    <path d="M4 8h3l1.5-2.2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" />
    <circle cx="12" cy="13.2" r="3.2" />
  </>
));
export const ImageIcon = stroke('ImageIcon', (
  <>
    <rect x="3" y="4.5" width="18" height="15" rx="2" />
    <circle cx="8.5" cy="9.5" r="1.6" />
    <path d="m3.5 17 4.8-4.5a1.6 1.6 0 0 1 2.2 0l3.3 3.2m-1 1.3 2.3-2.2a1.6 1.6 0 0 1 2.2 0l3.2 3" />
  </>
));
export const MusicIcon = stroke('MusicIcon', (
  <>
    <path d="M9 18V5.5l10-2V16" />
    <circle cx="6.8" cy="18" r="2.2" />
    <circle cx="16.8" cy="16" r="2.2" />
  </>
));
export const HeadphonesIcon = stroke('HeadphonesIcon', (
  <>
    <path d="M4 15v-2.5a8 8 0 1 1 16 0V15" />
    <path d="M4 15a2 2 0 0 1 2-2h1v6H6a2 2 0 0 1-2-2v-2ZM20 15a2 2 0 0 0-2-2h-1v6h1a2 2 0 0 0 2-2v-2Z" />
  </>
));
export const HomeIcon = stroke('HomeIcon', (
  <>
    <path d="M3.5 10.5 12 3.5l8.5 7" />
    <path d="M5.5 9.7V20h13V9.7" />
    <path d="M9.8 20v-5.2h4.4V20" />
  </>
));
export const BookIcon = stroke('BookIcon', (
  <>
    <path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H19v15H5.5A1.5 1.5 0 0 0 4 19.5v-15Z" />
    <path d="M4 19.5A1.5 1.5 0 0 1 5.5 18H19v3H5.5A1.5 1.5 0 0 1 4 19.5Z" />
  </>
));
export const DownloadIcon = stroke('DownloadIcon', (
  <>
    <path d="M12 3.5v11" />
    <path d="m7.5 10.5 4.5 4.5 4.5-4.5" />
    <path d="M4 17.5v1.5a1.5 1.5 0 0 0 1.5 1.5h13a1.5 1.5 0 0 0 1.5-1.5v-1.5" />
  </>
));
export const LinkIcon = stroke('LinkIcon', (
  <>
    <path d="M10 13.5a3.6 3.6 0 0 0 5.4.4l2.6-2.6a3.6 3.6 0 0 0-5.1-5.1l-1.5 1.5" />
    <path d="M14 10.5a3.6 3.6 0 0 0-5.4-.4L6 12.7a3.6 3.6 0 0 0 5.1 5.1l1.5-1.5" />
  </>
));
export const SearchIcon = stroke('SearchIcon', (
  <>
    <circle cx="10.8" cy="10.8" r="6.3" />
    <path d="m15.5 15.5 4 4" />
  </>
));
export const SettingsIcon = stroke('SettingsIcon', (
  <>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 14.5a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1Z" />
  </>
));
export const BellIcon = stroke('BellIcon', (
  <>
    <path d="M18 8.5a6 6 0 1 0-12 0c0 6-2 7.5-2 7.5h16s-2-1.5-2-7.5Z" />
    <path d="M13.7 20a2 2 0 0 1-3.4 0" />
  </>
));
export const BookmarkIcon = stroke('BookmarkIcon', (
  <path d="M6 4.5h12v16l-6-4.3-6 4.3v-16Z" />
));
export const TrophyIcon = stroke('TrophyIcon', (
  <>
    <path d="M7 4h10v6a5 5 0 0 1-10 0V4Z" />
    <path d="M7 5.5H4.5v1.8A3.2 3.2 0 0 0 7.7 10.5M17 5.5h2.5v1.8a3.2 3.2 0 0 1-3.2 3.2" />
    <path d="M12 15v3.5M8.5 20.5h7" />
  </>
));
export const BulbIcon = stroke('BulbIcon', (
  <>
    <path d="M9 17.5a6 6 0 1 1 6 0v1.2a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 9 18.7v-1.2Z" />
    <path d="M10 21.5h4" />
  </>
));
export const RocketIcon = stroke('RocketIcon', (
  <>
    <path d="M13.5 4.5c3 2 5 5.5 5 9.5l-3.5 3-4.5-4.5 3-8Z" />
    <path d="M13.5 4.5c-4 0-7.5 2-9.5 5l3 3.5" />
    <path d="M8 16c-1.5.5-2.5 2-3 4.5 2.5-.5 4-1.5 4.5-3" />
  </>
));
export const KeyIcon = stroke('KeyIcon', (
  <>
    <circle cx="8" cy="8" r="4.2" />
    <path d="m11 11 8 8M16.5 16.5l2-2M14 14l1.5-1.5" />
  </>
));
export const CarIcon = stroke('CarIcon', (
  <>
    <path d="M4 16v2.5M20 16v2.5" />
    <path d="M3 15.5v-3l1.8-4.3A2 2 0 0 1 6.6 7h10.8a2 2 0 0 1 1.8 1.2L21 12.5v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z" />
    <path d="M3.5 12.5h17M7 15h1M16 15h1" />
  </>
));
export const CoffeeIcon = stroke('CoffeeIcon', (
  <>
    <path d="M3.5 9h13v6.5a4 4 0 0 1-4 4h-5a4 4 0 0 1-4-4V9Z" />
    <path d="M16.5 10.5H18a2.5 2.5 0 0 1 0 5h-1.5" />
    <path d="M7 3v2.5M11 3v2.5" />
  </>
));
export const FoodIcon = stroke('FoodIcon', (
  <>
    <path d="M6 3v8a2.5 2.5 0 0 0 5 0V3M8.5 11v10" />
    <path d="M6 3v5M11 3v5" />
    <path d="M17 3c-1.5 1.5-2 3.5-2 5.5 0 1.5.7 2.5 2 2.5V21" />
  </>
));
export const ScissorsIcon = stroke('ScissorsIcon', (
  <>
    <circle cx="6.5" cy="6.5" r="2.5" />
    <circle cx="6.5" cy="17.5" r="2.5" />
    <path d="M8.7 8.2 20 19M20 5 8.7 15.8" />
  </>
));
export const DumbbellIcon = stroke('DumbbellIcon', (
  <>
    <path d="M4 9v6M7 7.5v9M17 7.5v9M20 9v6" />
    <path d="M7 12h10" />
  </>
));
export const GraduationIcon = stroke('GraduationIcon', (
  <>
    <path d="m2.5 8.5 9.5-4.5 9.5 4.5-9.5 4.5-9.5-4.5Z" />
    <path d="M6.5 10.5v5c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5v-5" />
    <path d="M21 9v5" />
  </>
));
export const MedicalIcon = stroke('MedicalIcon', (
  <>
    <rect x="3" y="6.5" width="18" height="13" rx="2.5" />
    <path d="M8.5 6.5V5a1.5 1.5 0 0 1 1.5-1.5h4A1.5 1.5 0 0 1 15.5 5v1.5" />
    <path d="M12 10v6M9 13h6" />
  </>
));
export const PinIcon = stroke('PinIcon', (
  <>
    <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z" />
    <circle cx="12" cy="10" r="2.6" />
  </>
));
export const LinesIcon = stroke('LinesIcon', <path d="M4 8h16M4 16h16" />);
export const SpaceIcon = stroke('SpaceIcon', (
  <>
    <path d="M12 4v5M12 15v5" />
    <path d="M9 7l3-3 3 3M9 17l3 3 3-3" />
    <path d="M4 12h16" strokeDasharray="3 3" />
  </>
));

/* ──────────────────────── Ro'yxatlar ──────────────────────── */

/**
 * Barcha ikonkalar. `Record<IconName, …>` — `icon-names.ts` dagi biror nom
 * uchun komponent yozilmasa TypeScript shu yerda xato beradi.
 */
export const allIcons: Record<IconName, ComponentType<P>> = {
  instagram: InstagramIcon,
  telegram: TelegramIcon,
  whatsapp: WhatsappIcon,
  youtube: YoutubeIcon,
  tiktok: TiktokIcon,
  facebook: FacebookIcon,
  messenger: MessengerIcon,
  x: XIcon,
  linkedin: LinkedinIcon,
  threads: ThreadsIcon,
  appstore: AppstoreIcon,
  playmarket: PlaymarketIcon,
  vk: VkIcon,
  odnoklassniki: OdnoklassnikiIcon,
  viber: ViberIcon,
  discord: DiscordIcon,
  twitch: TwitchIcon,
  spotify: SpotifyIcon,
  applemusic: ApplemusicIcon,
  soundcloud: SoundcloudIcon,
  pinterest: PinterestIcon,
  snapchat: SnapchatIcon,
  reddit: RedditIcon,
  github: GithubIcon,
  behance: BehanceIcon,
  dribbble: DribbbleIcon,
  vimeo: VimeoIcon,
  yandex: YandexIcon,
  phone: PhoneIcon,
  email: EmailIcon,
  website: WebsiteIcon,
  pin: PinIcon,
  cart: CartIcon,
  shop: ShopIcon,
  tag: TagIcon,
  percent: PercentIcon,
  truck: TruckIcon,
  wallet: WalletIcon,
  card: CardIcon,
  gift: GiftIcon,
  star: StarIcon,
  heart: HeartIcon,
  fire: FireIcon,
  chat: ChatIcon,
  calendar: CalendarIcon,
  clock: ClockIcon,
  user: UserIcon,
  play: PlayIcon,
  camera: CameraIcon,
  image: ImageIcon,
  music: MusicIcon,
  headphones: HeadphonesIcon,
  home: HomeIcon,
  book: BookIcon,
  download: DownloadIcon,
  link: LinkIcon,
  search: SearchIcon,
  settings: SettingsIcon,
  bell: BellIcon,
  bookmark: BookmarkIcon,
  trophy: TrophyIcon,
  bulb: BulbIcon,
  rocket: RocketIcon,
  key: KeyIcon,
  car: CarIcon,
  coffee: CoffeeIcon,
  food: FoodIcon,
  scissors: ScissorsIcon,
  dumbbell: DumbbellIcon,
  graduation: GraduationIcon,
  medical: MedicalIcon,
  lines: LinesIcon,
  space: SpaceIcon,
};

/**
 * Ijtimoiy blokda ishlatiladigan ikonkalar — brend rangi bor.
 * Qolganlari mavzu rangini oladi.
 */
export const socialColors: Partial<Record<IconName, string>> = {
  instagram: '#E1306C',
  telegram: '#229ED9',
  whatsapp: '#25D366',
  youtube: '#FF0000',
  tiktok: '#000000',
  facebook: '#1877F2',
  messenger: '#0084FF',
  x: '#000000',
  linkedin: '#0A66C2',
  threads: '#000000',
  appstore: '#0D96F6',
  playmarket: '#01875F',
  vk: '#0077FF',
  odnoklassniki: '#EE8208',
  viber: '#7360F2',
  discord: '#5865F2',
  twitch: '#9146FF',
  spotify: '#1DB954',
  applemusic: '#FA243C',
  soundcloud: '#FF5500',
  pinterest: '#BD081C',
  snapchat: '#FFB800',
  reddit: '#FF4500',
  github: '#181717',
  behance: '#1769FF',
  dribbble: '#EA4C89',
  vimeo: '#1AB7EA',
  yandex: '#FC3F1D',
  phone: '#34C759',
  email: '#EA4335',
  website: '#6B7280',
};

export const ICON_LABELS: Record<IconName, string> = {
  instagram: 'Instagram',
  telegram: 'Telegram',
  whatsapp: 'WhatsApp',
  youtube: 'YouTube',
  tiktok: 'TikTok',
  facebook: 'Facebook',
  messenger: 'Messenger',
  x: 'X (Twitter)',
  linkedin: 'LinkedIn',
  threads: 'Threads',
  appstore: 'App Store',
  playmarket: 'Play Market',
  vk: 'VK',
  odnoklassniki: 'Odnoklassniki',
  viber: 'Viber',
  discord: 'Discord',
  twitch: 'Twitch',
  spotify: 'Spotify',
  applemusic: 'Apple Music',
  soundcloud: 'SoundCloud',
  pinterest: 'Pinterest',
  snapchat: 'Snapchat',
  reddit: 'Reddit',
  github: 'GitHub',
  behance: 'Behance',
  dribbble: 'Dribbble',
  vimeo: 'Vimeo',
  yandex: 'Yandex',
  phone: 'Telefon',
  email: 'Email',
  website: 'Sayt',
  pin: 'Manzil',
  cart: 'Savat',
  shop: 'Do‘kon',
  tag: 'Narx',
  percent: 'Chegirma',
  truck: 'Yetkazish',
  wallet: 'Hamyon',
  card: 'Karta',
  gift: 'Sovg‘a',
  star: 'Yulduz',
  heart: 'Yurak',
  fire: 'Ommabop',
  chat: 'Xabar',
  calendar: 'Kalendar',
  clock: 'Soat',
  user: 'Profil',
  play: 'Video',
  camera: 'Kamera',
  image: 'Rasm',
  music: 'Musiqa',
  headphones: 'Naushnik',
  home: 'Uy',
  book: 'Kitob',
  download: 'Yuklab olish',
  link: 'Havola',
  search: 'Qidiruv',
  settings: 'Sozlama',
  bell: 'Bildirishnoma',
  bookmark: 'Saqlangan',
  trophy: 'Yutuq',
  bulb: 'G‘oya',
  rocket: 'Boshlash',
  key: 'Kalit',
  car: 'Avtomobil',
  coffee: 'Kafe',
  food: 'Ovqat',
  scissors: 'Sartaroshxona',
  dumbbell: 'Sport zali',
  graduation: 'Kurslar',
  medical: 'Tibbiyot',
  lines: 'Chiziqlar',
  space: 'Bo‘sh joy',
};

/** Brend rangi bor ikonkalar. Qolganlari mavzu rangini oladi. */
export function brandColor(name: string): string | null {
  return socialColors[name as IconName] ?? null;
}
