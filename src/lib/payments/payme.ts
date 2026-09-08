import { createHash } from 'node:crypto';

/**
 * Payme (Paycom) merchant API.
 * Hujjat: https://developer.help.paycom.uz/
 * Summa doim TIYIN da.
 */

export const PaymeError = {
  TRANSPORT: -32300,
  ACCESS_DENIED: -32504,
  METHOD_NOT_FOUND: -32601,
  INVALID_AMOUNT: -31001,
  TRANSACTION_NOT_FOUND: -31003,
  CANT_PERFORM: -31008,
  CANT_CANCEL: -31007,
  ORDER_NOT_FOUND: -31050,
  ORDER_ALREADY_PAID: -31051,
} as const;

export const PaymeState = {
  CREATED: 1,
  PERFORMED: 2,
  CANCELLED: -1,
  CANCELLED_AFTER_PERFORM: -2,
} as const;

export function paymeErrorResponse(id: unknown, code: number, message: string) {
  return {
    id: id ?? null,
    error: { code, message: { uz: message, ru: message, en: message } },
  };
}

/** Merchant kabinetdagi kalit bilan Basic auth ni tekshiradi */
export function checkPaymeAuth(header: string | null): boolean {
  const keys = [process.env.PAYME_KEY, process.env.PAYME_TEST_KEY].filter(Boolean) as string[];
  if (!keys.length || !header?.startsWith('Basic ')) return false;

  const decoded = Buffer.from(header.slice(6), 'base64').toString('utf8');
  const idx = decoded.indexOf(':');
  if (idx === -1) return false;
  const login = decoded.slice(0, idx);
  const password = decoded.slice(idx + 1);
  if (login !== 'Paycom') return false;

  // timing-safe emas, lekin uzunliklar teng bo'lmasa ham to'g'ri natija beradi
  return keys.some((k) => hash(k) === hash(password));
}

function hash(s: string) {
  return createHash('sha256').update(s).digest('hex');
}

/** To'lov sahifasiga havola yasaydi */
export function paymeCheckoutUrl(params: {
  orderId: string;
  amountTiyin: number;
  returnUrl: string;
}): string | null {
  const merchant = process.env.PAYME_MERCHANT_ID;
  if (!merchant) return null;

  const payload = [
    `m=${merchant}`,
    `ac.order_id=${params.orderId}`,
    `a=${params.amountTiyin}`,
    `c=${params.returnUrl}`,
  ].join(';');

  return `https://checkout.paycom.uz/${Buffer.from(payload).toString('base64')}`;
}
