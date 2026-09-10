import { redirect } from 'next/navigation';
import { getUser } from '@/lib/auth';
import { googleEnabled } from '@/lib/google';
import { Logo } from '@/components/Logo';
import { SITE } from '@/lib/site';
import { LoginForm } from './LoginForm';

// Kirish sahifasi qidiruvda kerak emas — robots.ts da ham taqiqlangan
export const metadata = { title: 'Kirish', robots: { index: false, follow: false } };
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
        <div className="mb-1 flex items-center justify-center gap-2.5">
          <Logo size={34} />
          <h1 className="text-2xl font-bold text-[var(--ink)]">{SITE.name}</h1>
        </div>
        <p className="mb-8 text-center text-sm text-[var(--ink-2)]">{SITE.tagline}</p>

        <LoginForm
          telegramOn={Boolean(process.env.TELEGRAM_BOT_USERNAME)}
          googleOn={googleEnabled()}
          initialError={error ?? ''}
        />
      </div>
    </div>
  );
}
