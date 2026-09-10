/**
 * Yuklanayotgan paytdagi ko'rinish.
 *
 * Serverga ping ~120ms bo'lgani uchun sahifa ochilishi yarim soniya oladi.
 * Busiz brauzer eski sahifada qotib turadi va foydalanuvchi bosish
 * ishlamadi deb o'ylaydi. Skelet darhol chiqadi — kutish sezilmaydi.
 */
export default function Loading() {
  return (
    <div className="relative min-h-dvh bg-[var(--app-bg)]">
      <div className="border-b border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-5 py-4">
          <div className="h-5 w-5 rounded bg-[var(--surface-2)]" />
          <div className="h-4 w-44 rounded bg-[var(--surface-2)]" />
        </div>
      </div>

      <div className="mx-auto max-w-5xl animate-pulse px-5 py-6">
        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-[76px] rounded-xl border border-[var(--line)] bg-[var(--surface)]" />
          ))}
        </div>
        <div className="mb-4 flex gap-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-10 w-32 rounded-xl border border-[var(--line)] bg-[var(--surface)]" />
          ))}
        </div>
        <div className="mb-3 h-10 rounded-xl border border-[var(--line)] bg-[var(--surface)]" />
        <div className="flex flex-col gap-2.5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-32 rounded-2xl border border-[var(--line)] bg-[var(--surface)]" />
          ))}
        </div>
      </div>
    </div>
  );
}
