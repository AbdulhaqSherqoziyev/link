import { paymeCheckoutUrl } from './payme';
import { clickCheckoutUrl } from './click';

export type PaymentMethod = 'payme' | 'click' | 'cash';

/**
 * Buyurtma uchun to'lov havolasini qaytaradi.
 * 'cash' uchun null — to'lov yetkazib berishda olinadi.
 * Provayder sozlanmagan bo'lsa ham null (buyurtma baribir saqlanadi).
 */
export function buildPaymentUrl(
  method: PaymentMethod,
  params: { orderId: string; amountTiyin: number; slug: string },
): string | null {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
  const returnUrl = `${base}/${params.slug}?paid=1`;

  if (method === 'payme')
    return paymeCheckoutUrl({ orderId: params.orderId, amountTiyin: params.amountTiyin, returnUrl });
  if (method === 'click')
    return clickCheckoutUrl({ orderId: params.orderId, amountTiyin: params.amountTiyin, returnUrl });
  return null;
}

export { PaymeError, PaymeState, paymeErrorResponse, checkPaymeAuth } from './payme';
export { ClickError, ClickAction, checkClickSign, clickAmountMatches } from './click';
