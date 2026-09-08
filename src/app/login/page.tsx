import { redirect } from 'next/navigation';
import { getUser } from '@/lib/auth';
import { LoginForm } from './LoginForm';

export const metadata = { title: 'Kirish — Taplink UZ' };

export default async function LoginPage() {
  if (await getUser()) redirect('/dashboard');

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#0b1020] px-4">
      <div className="w-full max-w-sm">
        <h1 className="mb-1 text-center text-2xl font-bold text-white">Taplink UZ</h1>
        <p className="mb-8 text-center text-sm text-white/50">
          Bitta havola — butun biznesingiz
        </p>
        <LoginForm />
      </div>
    </div>
  );
}
