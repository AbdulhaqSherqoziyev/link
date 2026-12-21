'use client';

import { useEffect } from 'react';
import { getSessionId } from '@/lib/session-id';

/**
 * Bitta klient skript butun sahifani kuzatadi (event delegation).
 * Shu tufayli bloklar server komponent bo'lib qolaveradi — JS minimal.
 */
export function Analytics({ pageId }: { pageId: string }) {
  useEffect(() => {
    const sid = getSessionId();

    const send = (payload: Record<string, unknown>) => {
      const body = JSON.stringify({ pageId, sessionId: sid, ...payload });
      // sendBeacon sahifa yopilsa ham yetib boradi
      if (navigator.sendBeacon) {
        navigator.sendBeacon('/api/events', new Blob([body], { type: 'application/json' }));
      } else {
        fetch('/api/events', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body,
          keepalive: true,
        }).catch(() => {});
      }
    };

    const utm = readUtm();
    send({
      type: 'view',
      referrer: document.referrer || null,
      source: pickSource(detectSource(document.referrer), utm),
      utm,
      device: /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'mobile' : 'desktop',
    });

    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement)?.closest<HTMLElement>('[data-track-click]');
      if (!el) return;
      send({
        type: 'click',
        blockId: el.dataset.blockId ?? null,
        target: el.dataset.trackClick ?? null,
      });
    };

    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, [pageId]);

  return null;
}

/** Trafik qayerdan kelganini aniqlaydi — voronka uchun eng muhim maydon */
function detectSource(referrer: string): string {
  if (!referrer) return 'direct';
  const r = referrer.toLowerCase();
  if (r.includes('instagram')) return 'instagram';
  if (r.includes('t.me') || r.includes('telegram')) return 'telegram';
  if (r.includes('tiktok')) return 'tiktok';
  if (r.includes('facebook')) return 'facebook';
  if (r.includes('youtube')) return 'youtube';
  if (r.includes('google')) return 'google';
  if (r.includes('yandex')) return 'yandex';
  return 'other';
}

const NETWORKS = new Set(['instagram', 'telegram', 'tiktok', 'facebook', 'youtube', 'google', 'yandex']);

/**
 * Instagram va Telegram ilovalari referrer'ni ko'pincha yashiradi —
 * bunday tashrif "direct" bo'lib qolardi. UTM havolada tarmoq nomi
 * bo'lsa, o'shani olamiz: panel yasagan havolada tarmoq — medium
 * (source = joy nomi, masalan kun-uz), boshqa joyda yasalganida
 * odatda source. Referrer aniq bo'lsa, u ustun turadi.
 */
function pickSource(fromReferrer: string, utm: Record<string, string> | null): string {
  if (fromReferrer !== 'direct' && fromReferrer !== 'other') return fromReferrer;
  for (const v of [utm?.source, utm?.medium]) {
    const s = v?.toLowerCase();
    if (s && NETWORKS.has(s)) return s;
  }
  return fromReferrer;
}

function readUtm(): Record<string, string> | null {
  const p = new URLSearchParams(location.search);
  const utm: Record<string, string> = {};
  for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']) {
    const v = p.get(k);
    if (v) utm[k.replace('utm_', '')] = v.slice(0, 100);
  }
  return Object.keys(utm).length ? utm : null;
}
