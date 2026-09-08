import { createHash } from 'node:crypto';
import { tiyinToSom } from '../money';

/**
 * Click Merchant API (SHOP-API).
 * Hujjat: https://docs.click.uz/
 * Click summani SO'M da (kasr bilan) yuboradi — bazada tiyin, shuning uchun konvertatsiya bor.
 */

export const ClickError = {
  SUCCESS: 0,
  SIGN_CHECK_FAILED: -1,
  INVALID_AMOUNT: -2,
  ACTION_NOT_FOUND: -3,
  ALREADY_PAID: -4,
  USER_NOT_FOUND: -5,
  TRANSACTION_NOT_FOUND: -6,
  FAILED_TO_UPDATE: -7,
  ERROR_IN_REQUEST: -8,
  TRANSACTION_CANCELLED: -9,
} as const;

export const ClickAction = { PREPARE: 0, COMPLETE: 1 } as const;

/**
 * Imzo: md5(click_trans_id + service_id + SECRET_KEY + merchant_trans_id
 *        + [merchant_prepare_id] + amount + action + sign_time)
 */
export function checkClickSign(p: {
  click_trans_id: string;
  service_id: string;
  merchant_trans_id: string;
  merchant_prepare_id?: string;
  amount: string;
  action: string;
  sign_time: string;
  sign_string: string;
}): boolean {
  const secret = process.env.CLICK_SECRET_KEY;
  if (!secret) return false;

  const parts = [
    p.click_trans_id,
    p.service_id,
    secret,
    p.merchant_trans_id,
    p.merchant_prepare_id ?? '',
    p.amount,
    p.action,
    p.sign_time,
  ].join('');

  return createHash('md5').update(parts).digest('hex') === p.sign_string;
}

/** Click summasi bazadagi summa bilan mos kelishini tekshiradi (1 tiyin farqga yo'l qo'yamiz) */
export function clickAmountMatches(amountSom: string, expectedTiyin: number): boolean {
  const got = Math.round(parseFloat(amountSom) * 100);
  return Math.abs(got - expectedTiyin) <= 1;
}

export function clickCheckoutUrl(params: {
  orderId: string;
  amountTiyin: number;
  returnUrl: string;
}): string | null {
  const serviceId = process.env.CLICK_SERVICE_ID;
  const merchantId = process.env.CLICK_MERCHANT_ID;
  if (!serviceId || !merchantId) return null;

  const q = new URLSearchParams({
    service_id: serviceId,
    merchant_id: merchantId,
    amount: String(tiyinToSom(params.amountTiyin)),
    transaction_param: params.orderId,
    return_url: params.returnUrl,
  });

  return `https://my.click.uz/services/pay?${q.toString()}`;
}
