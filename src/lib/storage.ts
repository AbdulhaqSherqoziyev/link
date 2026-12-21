import { AwsClient } from 'aws4fetch';
import { randomBytes } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Rasm saqlash.
 *
 * Cloudflare R2 sozlangan bo'lsa — o'sha yerga (S3 API orqali).
 * Sozlanmagan bo'lsa — public/uploads/ ga yoziladi, shunda lokalda ham
 * darrov ishlaydi. Ishlab turgan saytda R2 kalitlarini qo'ying: serverless
 * muhitda diskka yozib bo'lmaydi.
 *
 * aws4fetch ishlatilgan (5KB), @aws-sdk/client-s3 emas (~2MB) — bizga
 * faqat imzolangan PUT kerak.
 */

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'] as const;
const MAX_BYTES = 6 * 1024 * 1024;

export type UploadResult = { url: string };

export function r2Configured(): boolean {
  return Boolean(
    process.env.R2_ACCOUNT_ID &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY &&
      process.env.R2_BUCKET &&
      process.env.R2_PUBLIC_URL,
  );
}

/** Fayl turi va hajmini tekshiradi. Xato bo'lsa sababini qaytaradi. */
export function validateImage(file: File): string | null {
  if (!ALLOWED.includes(file.type as (typeof ALLOWED)[number]))
    return 'Faqat JPG, PNG, WEBP yoki GIF rasm yuklash mumkin';
  if (file.size > MAX_BYTES) return 'Rasm hajmi 6 MB dan oshmasligi kerak';
  if (file.size === 0) return 'Fayl bo‘sh';
  return null;
}

function extFor(type: string): string {
  return { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' }[type] ?? 'bin';
}

/** Nomni biz yasaymiz — foydalanuvchi fayl nomiga ishonmaymiz */
function makeKey(userId: string, type: string): string {
  const d = new Date();
  const ym = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
  return `${ym}/${userId.slice(0, 8)}-${randomBytes(8).toString('hex')}.${extFor(type)}`;
}

export async function uploadImage(file: File, userId: string): Promise<UploadResult> {
  const key = makeKey(userId, file.type);
  const body = new Uint8Array(await file.arrayBuffer());

  if (r2Configured()) {
    const client = new AwsClient({
      accessKeyId: process.env.R2_ACCESS_KEY_ID!,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
      service: 's3',
      region: 'auto',
    });

    const endpoint = `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${process.env.R2_BUCKET}/${key}`;
    const res = await client.fetch(endpoint, {
      method: 'PUT',
      body,
      headers: {
        'Content-Type': file.type,
        // Rasm nomi tasodifiy, shuning uchun uzoq keshlash xavfsiz
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });

    if (!res.ok) throw new Error(`R2 yuklash xatosi ${res.status}: ${await res.text()}`);

    const base = process.env.R2_PUBLIC_URL!.replace(/\/$/, '');
    return { url: `${base}/${key}` };
  }

  // Lokal zaxira.
  // turbopackIgnore — Turbopack bu papkani build'ga qo'shishga urinmasin:
  // serverda public/uploads loyihadan tashqariga symlink, ichida rasm paydo
  // bo'lgach build «points out of the filesystem root» deb yiqilardi.
  const root = join(/* turbopackIgnore: true */ process.cwd(), 'public', 'uploads');
  await mkdir(join(root, key.split('/')[0]), { recursive: true });
  await writeFile(join(root, key), body);
  return { url: `/uploads/${key}` };
}
