import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { SITE } from '@/lib/site';

/**
 * Havola ulashilganda chiqadigan rasm (Telegram, Facebook, X, WhatsApp).
 *
 * Statik PNG o'rniga shu yerda chiziladi — matn `lib/site.ts` dan olinadi,
 * ya'ni brend nomi o'zgarsa rasm ham o'zi yangilanadi.
 */
export const alt = `${SITE.name} — ${SITE.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// Logotipni fayldan o'qib, rasm ichiga joylaymiz. Tashqi manzil bo'lsa
// rasm yasalayotganda tarmoq kerak bo'lardi — bu ishonchsiz.
const logo = await readFile(join(process.cwd(), 'public', 'logo-512.png'));
const logoSrc = `data:image/png;base64,${logo.toString('base64')}`;

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'center',
          padding: '0 88px',
          background: 'linear-gradient(135deg,#0e1024 0%,#1b1740 48%,#2b1236 100%)',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Yumshoq yorug'lik — fon jonli ko'rinsin */}
        <div
          style={{
            position: 'absolute',
            top: -180,
            right: -120,
            width: 620,
            height: 620,
            borderRadius: 999,
            background: 'radial-gradient(circle,rgba(120,110,255,0.42),rgba(120,110,255,0) 68%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: -220,
            left: -140,
            width: 560,
            height: 560,
            borderRadius: 999,
            background: 'radial-gradient(circle,rgba(240,70,140,0.30),rgba(240,70,140,0) 68%)',
          }}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
          <img src={logoSrc} width={104} height={104} alt="" />
          <div style={{ fontSize: 60, fontWeight: 700, color: '#ffffff', letterSpacing: -1 }}>
            {SITE.name}
          </div>
        </div>

        <div
          style={{
            marginTop: 40,
            fontSize: 68,
            fontWeight: 700,
            color: '#ffffff',
            lineHeight: 1.12,
            letterSpacing: -1.5,
            maxWidth: 900,
          }}
        >
          Bitta havola — butun biznesingiz
        </div>

        <div style={{ marginTop: 26, fontSize: 32, color: '#b9bede', lineHeight: 1.4, maxWidth: 880 }}>
          Instagram bio uchun sahifa: tugmalar, katalog, buyurtma va Telegramga xabar
        </div>

        <div
          style={{
            marginTop: 44,
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            fontSize: 28,
            color: '#ffffff',
            background: 'rgba(255,255,255,0.12)',
            border: '1px solid rgba(255,255,255,0.22)',
            borderRadius: 999,
            padding: '14px 30px',
          }}
        >
          {SITE.domain}
        </div>
      </div>
    ),
    size,
  );
}
