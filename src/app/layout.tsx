import type { Metadata } from 'next';
import { Inter, Manrope, Playfair_Display, JetBrains_Mono } from 'next/font/google';
import './globals.css';

// Faqat Inter oldindan yuklanadi. Qolganlari tema tanlansagina tortiladi —
// shu tufayli sahifa yengil qoladi.
const inter = Inter({ variable: '--font-inter', subsets: ['latin', 'cyrillic'], display: 'swap' });
const manrope = Manrope({ variable: '--font-manrope', subsets: ['latin', 'cyrillic'], display: 'swap', preload: false });
const playfair = Playfair_Display({ variable: '--font-playfair', subsets: ['latin'], display: 'swap', preload: false });
const mono = JetBrains_Mono({ variable: '--font-mono-tl', subsets: ['latin'], display: 'swap', preload: false });

export const metadata: Metadata = {
  title: 'Taplink UZ — bitta havola, butun biznesingiz',
  description:
    'Instagram bio uchun sahifa: tugmalar, katalog, Payme/Click to‘lov va Telegram xabarnoma. 1 daqiqada tayyor.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="uz"
      className={`${inter.variable} ${manrope.variable} ${playfair.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="tl-app min-h-full">{children}</body>
    </html>
  );
}
