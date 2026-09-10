import { NextResponse } from 'next/server';
import { getUser } from '@/lib/auth';
import { uploadImage, validateImage } from '@/lib/storage';

export const runtime = 'nodejs';
// Sekin mobil internetda yuklash cho'zilishi mumkin
export const maxDuration = 60;

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Avval tizimga kiring' }, { status: 401 });

  let file: File | null = null;
  try {
    const form = await req.formData();
    const f = form.get('file');
    if (f instanceof File) file = f;
  } catch {
    return NextResponse.json({ error: 'Faylni o‘qib bo‘lmadi' }, { status: 400 });
  }

  if (!file) return NextResponse.json({ error: 'Fayl yuborilmadi' }, { status: 400 });

  const problem = validateImage(file);
  if (problem) return NextResponse.json({ error: problem }, { status: 400 });

  try {
    const { url } = await uploadImage(file, user.id);
    return NextResponse.json({ ok: true, url });
  } catch (e) {
    console.error('[upload]', e);
    return NextResponse.json({ error: 'Yuklab bo‘lmadi, qaytadan urinib ko‘ring' }, { status: 502 });
  }
}
