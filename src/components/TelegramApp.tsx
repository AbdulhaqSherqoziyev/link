'use client';

import { useEffect } from 'react';

type TgWebApp = {
  ready: () => void;
  expand: () => void;
  disableVerticalSwipes?: () => void;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  initDataUnsafe?: {
    user?: { id: number; first_name?: string; last_name?: string; username?: string };
  };
  colorScheme?: 'light' | 'dark';
};

declare global {
  interface Window {
    Telegram?: { WebApp: TgWebApp };
    TelegramWebviewProxy?: unknown;
  }
}

/** Telegram ichida ochilganini aniqlaydi — skript faqat shundagina yuklanadi */
function insideTelegram(): boolean {
  return (
    typeof window !== 'undefined' &&
    (Boolean(window.TelegramWebviewProxy) ||
      Boolean(window.Telegram?.WebApp) ||
      /Telegram/i.test(navigator.userAgent))
  );
}

/**
 * Sahifa Telegram Mini App sifatida ochilganda moslashadi.
 * Oddiy brauzerda hech narsa yuklamaydi — tezlik buzilmaydi.
 */
export function TelegramApp({ headerColor }: { headerColor?: string }) {
  useEffect(() => {
    if (!insideTelegram()) return;

    const init = () => {
      const wa = window.Telegram?.WebApp;
      if (!wa) return;

      wa.ready();
      wa.expand();
      // Pastga tortganda ilova yopilib ketmasin — savatchada aylanish uchun
      wa.disableVerticalSwipes?.();

      if (headerColor) {
        wa.setHeaderColor?.(headerColor);
        wa.setBackgroundColor?.(headerColor);
      }

      // Buyurtma formasi ismni oldindan to'ldirishi uchun
      const u = wa.initDataUnsafe?.user;
      if (u) {
        const name = [u.first_name, u.last_name].filter(Boolean).join(' ');
        if (name) sessionStorage.setItem('tl_tg_name', name);
      }
    };

    if (window.Telegram?.WebApp) {
      init();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://telegram.org/js/telegram-web-app.js';
    script.async = true;
    script.onload = init;
    document.head.appendChild(script);

    return () => {
      script.onload = null;
    };
  }, [headerColor]);

  return null;
}
