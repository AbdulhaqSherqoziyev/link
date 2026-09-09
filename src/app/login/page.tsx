import { redirect } from 'next/navigation';
import { getUser } from '@/lib/auth';
import { googleEnabled } from '@/lib/google';
import { LoginForm } from './LoginForm';

export const metadata = { title: 'Kirish — Taplink UZ' };
export const dynamic = 'force-dynamic';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await getUser()) redirect('/dashboard');
  const { error } = await searchParams;

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[var(--app-bg)] px-4 py-10">
      <div className="w-full max-w-sm">
        <h1 className="mb-1 text-center text-2xl font-bold text-[var(--ink)]">Taplink UZ</h1>
        <p className="mb-8 text-center text-sm text-[var(--ink-2)]">
          Bitta havola — butun biznesingiz
        </p>

        <LoginForm
          telegramOn={Boolean(process.env.TELEGRAM_BOT_USERNAME)}
          googleOn={googleEnabled()}
          initialError={error ?? ''}
        />
      </div>
    </div>
  );
}
