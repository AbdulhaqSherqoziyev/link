import Image from 'next/image';
import { SITE } from '@/lib/site';

/**
 * Logotip. Bitta manba — `public/logo.png` (192px, shaffof fon).
 *
 * `next/image` kichik o'lchamga o'zi qisqartiradi va webp beradi, shuning
 * uchun 28px da ko'rsatilsa ham fayl kichik qoladi.
 */
export function Logo({ size = 28, className = '' }: { size?: number; className?: string }) {
  return (
    <Image
      src="/logo.png"
      alt=""
      width={size}
      height={size}
      className={className}
      priority
      // Bezak rasm — ekran o'quvchisi nomni yonidagi matndan oladi
      aria-hidden="true"
    />
  );
}

/**
 * Logotip + brend nomi. Sarlavhalarda shu ishlatilsin — nom va rasm
 * har joyda bir xil turishi uchun.
 */
export function LogoWordmark({
  size = 28,
  className = '',
}: {
  size?: number;
  className?: string;
}) {
  return (
    <span className={`flex items-center gap-2 font-bold text-[var(--ink)] ${className}`}>
      <Logo size={size} />
      <span>{SITE.name}</span>
    </span>
  );
}
