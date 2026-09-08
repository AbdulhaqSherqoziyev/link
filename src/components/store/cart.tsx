'use client';

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from 'react';

export type CartLine = { productId: string; title: string; price: number; qty: number; imageUrl?: string | null };

type CartCtx = {
  lines: CartLine[];
  total: number;
  count: number;
  add: (line: Omit<CartLine, 'qty'>) => void;
  setQty: (productId: string, qty: number) => void;
  clear: () => void;
};

const Ctx = createContext<CartCtx | null>(null);

/** Barqaror havola — aks holda useSyncExternalStore cheksiz qayta render qiladi */
const EMPTY: CartLine[] = [];

/**
 * localStorage — tashqi manba, shuning uchun useSyncExternalStore.
 * useEffect ichida setState chaqirish kaskadli renderlarga olib keladi.
 */
function createCartStore(key: string) {
  let lines: CartLine[] = EMPTY;
  let loaded = false;
  const listeners = new Set<() => void>();

  const load = () => {
    if (loaded) return;
    loaded = true;
    try {
      const raw = localStorage.getItem(key);
      if (raw) lines = JSON.parse(raw);
    } catch {
      /* buzilgan ma'lumotga e'tibor bermaymiz */
    }
  };

  return {
    subscribe(listener: () => void) {
      load();
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSnapshot: () => lines,
    // Serverda localStorage yo'q — bo'sh savatcha bilan render qilinadi
    getServerSnapshot: () => EMPTY,
    set(next: CartLine[]) {
      lines = next;
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* xotira to'lgan bo'lishi mumkin — savatcha baribir ishlayveradi */
      }
      listeners.forEach((l) => l());
    },
  };
}

export function CartProvider({ pageId, children }: { pageId: string; children: React.ReactNode }) {
  const store = useMemo(() => createCartStore(`tl_cart_${pageId}`), [pageId]);
  const lines = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);

  const add = useCallback(
    (line: Omit<CartLine, 'qty'>) => {
      const found = store.getSnapshot().find((l) => l.productId === line.productId);
      store.set(
        found
          ? store.getSnapshot().map((l) =>
              l.productId === line.productId ? { ...l, qty: l.qty + 1 } : l,
            )
          : [...store.getSnapshot(), { ...line, qty: 1 }],
      );
    },
    [store],
  );

  const setQty = useCallback(
    (productId: string, qty: number) => {
      store.set(
        qty <= 0
          ? store.getSnapshot().filter((l) => l.productId !== productId)
          : store.getSnapshot().map((l) => (l.productId === productId ? { ...l, qty } : l)),
      );
    },
    [store],
  );

  const clear = useCallback(() => store.set(EMPTY), [store]);

  const value = useMemo(
    () => ({
      lines,
      total: lines.reduce((s, l) => s + l.price * l.qty, 0),
      count: lines.reduce((s, l) => s + l.qty, 0),
      add,
      setQty,
      clear,
    }),
    [lines, add, setQty, clear],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useCart faqat CartProvider ichida ishlaydi');
  return ctx;
}
