/**
 * Brend ikonkalari inline SVG sifatida — tashqi kutubxona yuklanmaydi,
 * sahifa tez ochiladi. Lucide da Telegram/WhatsApp/TikTok yo'q.
 */
import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement>;
const wrap = (name: string, d: string) => {
  const Icon = (p: P) => (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...p}>
      <path d={d} />
    </svg>
  );
  Icon.displayName = name;
  return Icon;
};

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
export const XIcon = wrap(
  'XIcon',
  'M17.53 3h3.05l-6.66 7.62L21.75 21h-6.1l-4.78-6.25L5.4 21H2.35l7.12-8.14L2.25 3h6.25l4.32 5.71L17.53 3Zm-1.07 16.17h1.69L7.6 4.74H5.79l10.67 14.43Z',
);
export const LinkedinIcon = wrap(
  'LinkedinIcon',
  'M6.94 5.5a1.94 1.94 0 1 1-3.88 0 1.94 1.94 0 0 1 3.88 0ZM3.3 8.98h3.4V21H3.3V8.98Zm5.6 0h3.26v1.64h.05c.45-.86 1.56-1.77 3.22-1.77 3.44 0 4.08 2.27 4.08 5.22V21h-3.4v-5.33c0-1.27-.02-2.9-1.77-2.9-1.77 0-2.04 1.38-2.04 2.81V21H8.9V8.98Z',
);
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


/** Kontur ikonkalar uchun — ijtimoiy tarmoq belgilaridan farqli, chiziqli uslub */
const stroke = (name: string, children: React.ReactNode) => {
  const Icon = (p: P) => (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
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

export const CartIcon = stroke('CartIcon', (
  <>
    <path d="M2.5 3.5H5l2.2 10.7a1.8 1.8 0 0 0 1.8 1.4h7.6a1.8 1.8 0 0 0 1.8-1.4L20.5 7H6" />
    <circle cx="9.5" cy="19.5" r="1.4" />
    <circle cx="17" cy="19.5" r="1.4" />
  </>
));
export const CalendarIcon = stroke('CalendarIcon', (
  <>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </>
));
export const StarIcon = stroke('StarIcon', (
  <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z" />
));
export const HeartIcon = stroke('HeartIcon', (
  <path d="M12 20S4.5 15.6 4.5 10.6A4 4 0 0 1 12 8.2a4 4 0 0 1 7.5 2.4C19.5 15.6 12 20 12 20Z" />
));
export const GiftIcon = stroke('GiftIcon', (
  <>
    <rect x="3" y="11" width="18" height="10" rx="1.5" />
    <path d="M2.5 11V8.5h19V11M12 8.5V21" />
    <path d="M12 8.5S9.6 8.4 8.6 6.9A2 2 0 0 1 12 5a2 2 0 0 1 3.4 1.9c-1 1.5-3.4 1.6-3.4 1.6Z" />
  </>
));
export const ChatIcon = stroke('ChatIcon', (
  <path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-6.4A8 8 0 1 1 21 12Z" />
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
export const MusicIcon = stroke('MusicIcon', (
  <>
    <path d="M9 18V5.5l10-2V16" />
    <circle cx="6.8" cy="18" r="2.2" />
    <circle cx="16.8" cy="16" r="2.2" />
  </>
));
export const ClockIcon = stroke('ClockIcon', (
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5.2l3.4 2" />
  </>
));
export const FireIcon = stroke('FireIcon', (
  <path d="M12 3s5 4.2 5 8.4a5 5 0 0 1-10 0c0-1.6.8-2.9 1.6-3.6.3 1 1 2 2 2 1.5 0 1.4-4.1 1.4-6.8Z" />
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
export const UserIcon = stroke('UserIcon', (
  <>
    <circle cx="12" cy="8" r="3.8" />
    <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
  </>
));
export const PinIcon = stroke('PinIcon', (
  <>
    <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z" />
    <circle cx="12" cy="10" r="2.6" />
  </>
));

export const socialIcons = {
  instagram: InstagramIcon,
  telegram: TelegramIcon,
  whatsapp: WhatsappIcon,
  youtube: YoutubeIcon,
  tiktok: TiktokIcon,
  facebook: FacebookIcon,
  x: XIcon,
  linkedin: LinkedinIcon,
  phone: PhoneIcon,
  email: EmailIcon,
  website: WebsiteIcon,
} as const;

export const socialColors: Record<keyof typeof socialIcons, string> = {
  instagram: '#E1306C',
  telegram: '#229ED9',
  whatsapp: '#25D366',
  youtube: '#FF0000',
  tiktok: '#000000',
  facebook: '#1877F2',
  x: '#000000',
  linkedin: '#0A66C2',
  phone: '#34C759',
  email: '#EA4335',
  website: '#6B7280',
};

/**
 * Blokda tanlash mumkin bo'lgan barcha ikonkalar.
 * Ijtimoiy tarmoqlarning brend rangi bor, oddiylariniki yo'q (mavzu rangini oladi).
 */
export const LinesIcon = stroke('LinesIcon', (
  <path d="M4 8h16M4 16h16" />
));
export const SpaceIcon = stroke('SpaceIcon', (
  <>
    <path d="M12 4v5M12 15v5" />
    <path d="M9 7l3-3 3 3M9 17l3 3 3-3" />
    <path d="M4 12h16" strokeDasharray="3 3" />
  </>
));
export const TagIcon = stroke('TagIcon', (
  <>
    <path d="M3 12V4h8l9 9-8 8-9-9Z" />
    <circle cx="7.5" cy="7.5" r="1.3" />
  </>
));

export const allIcons = {
  ...socialIcons,
  cart: CartIcon,
  calendar: CalendarIcon,
  star: StarIcon,
  heart: HeartIcon,
  gift: GiftIcon,
  chat: ChatIcon,
  play: PlayIcon,
  camera: CameraIcon,
  music: MusicIcon,
  clock: ClockIcon,
  fire: FireIcon,
  percent: PercentIcon,
  truck: TruckIcon,
  user: UserIcon,
  pin: PinIcon,
  lines: LinesIcon,
  space: SpaceIcon,
  tag: TagIcon,
} as const;

export type IconName = keyof typeof allIcons;

export const ICON_LABELS: Record<IconName, string> = {
  instagram: 'Instagram', telegram: 'Telegram', whatsapp: 'WhatsApp',
  youtube: 'YouTube', tiktok: 'TikTok', facebook: 'Facebook',
  x: 'X', linkedin: 'LinkedIn', phone: 'Telefon', email: 'Email',
  website: 'Sayt', cart: 'Savat', calendar: 'Kalendar', star: 'Yulduz',
  heart: 'Yurak', gift: 'Sovg‘a', chat: 'Xabar', play: 'Video',
  camera: 'Kamera', music: 'Musiqa', clock: 'Soat', fire: 'Ommabop',
  percent: 'Chegirma', truck: 'Yetkazish', user: 'Profil', pin: 'Manzil',
  lines: 'Chiziqlar', space: 'Bo‘sh joy', tag: 'Narx',
};

/** Brend rangi bor ikonkalar. Qolganlari mavzu rangini oladi. */
export function brandColor(name: string): string | null {
  return name in socialColors ? socialColors[name as keyof typeof socialColors] : null;
}
