import { NextResponse } from 'next/server';
import { eq, and } from 'drizzle-orm';
import { db } from '@/db';
import { orders, payments, pages } from '@/db/schema';
import { ClickError, ClickAction, checkClickSign, clickAmountMatches } from '@/lib/payments/click';
import { sendMessage } from '@/lib/telegram';
import { formatSom } from '@/lib/money';
import { paymentsEnabled } from '@/lib/features';

export const runtime = 'nodejs';

/** Click form-urlencoded yuboradi, JSON emas */
export async function POST(req: Request) {
  // Onlayn to'lov o'chirilgan — provayder ham kira olmaydi
  if (!paymentsEnabled())
    return NextResponse.json({ error: ClickError.ACTION_NOT_FOUND, error_note: 'Disabled' });

  const form = await req.formData();
  const p = Object.fromEntries([...form.entries()].map(([k, v]) => [k, String(v)])) as Record<string, string>;

  const base = {
    click_trans_id: p.click_trans_id,
    merchant_trans_id: p.merchant_trans_id,
  };

  const fail = (error: number, note: string) =>
    NextResponse.json({ ...base, error, error_note: note });

  if (
    !checkClickSign({
      click_trans_id: p.click_trans_id,
      service_id: p.service_id,
      merchant_trans_id: p.merchant_trans_id,
      merchant_prepare_id: p.merchant_prepare_id,
      amount: p.amount,
      action: p.action,
      sign_time: p.sign_time,
      sign_string: p.sign_string,
    })
  ) {
    return fail(ClickError.SIGN_CHECK_FAILED, 'Imzo noto‘g‘ri');
  }

  const action = Number(p.action);
  if (action !== ClickAction.PREPARE && action !== ClickAction.COMPLETE)
    return fail(ClickError.ACTION_NOT_FOUND, 'Action topilmadi');

  const orderId = p.merchant_trans_id;
  if (!/^[0-9a-f-]{36}$/i.test(orderId)) return fail(ClickError.USER_NOT_FOUND, 'Buyurtma topilmadi');

  const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
  if (!order) return fail(ClickError.USER_NOT_FOUND, 'Buyurtma topilmadi');

  if (!clickAmountMatches(p.amount, order.total))
    return fail(ClickError.INVALID_AMOUNT, 'Summa mos emas');

  // Click o'z tomonida xatolik bo'lsa manfiy error yuboradi
  if (Number(p.error) < 0) {
    await db
      .update(payments)
      .set({ state: -1, cancelledAt: new Date() })
      .where(and(eq(payments.provider, 'click'), eq(payments.providerTxnId, p.click_trans_id)));
    return fail(ClickError.TRANSACTION_CANCELLED, 'Tranzaksiya bekor qilindi');
  }

  if (action === ClickAction.PREPARE) {
    if (order.status === 'paid') return fail(ClickError.ALREADY_PAID, 'Allaqachon to‘langan');

    const [existing] = await db
      .select()
      .from(payments)
      .where(and(eq(payments.provider, 'click'), eq(payments.providerTxnId, p.click_trans_id)))
      .limit(1);

    const txn =
      existing ??
      (
        await db
          .insert(payments)
          .values({
            orderId: order.id,
            provider: 'click',
            providerTxnId: p.click_trans_id,
            amount: order.total,
            state: 1,
          })
          .returning()
      )[0];

    return NextResponse.json({
      ...base,
      merchant_prepare_id: txn.id,
      error: ClickError.SUCCESS,
      error_note: 'Success',
    });
  }

  // COMPLETE
  const [txn] = await db
    .select()
    .from(payments)
    .where(and(eq(payments.provider, 'click'), eq(payments.providerTxnId, p.click_trans_id)))
    .limit(1);

  if (!txn) return fail(ClickError.TRANSACTION_NOT_FOUND, 'Tranzaksiya topilmadi');
  if (txn.id !== p.merchant_prepare_id)
    return fail(ClickError.TRANSACTION_NOT_FOUND, 'prepare_id mos emas');
  if (txn.state === 2) return fail(ClickError.ALREADY_PAID, 'Allaqachon to‘langan');
  if (txn.state < 0) return fail(ClickError.TRANSACTION_CANCELLED, 'Bekor qilingan');

  const now = new Date();
  await db.transaction(async (tx) => {
    await tx.update(payments).set({ state: 2, performedAt: now }).where(eq(payments.id, txn.id));
    await tx.update(orders).set({ status: 'paid' }).where(eq(orders.id, order.id));
  });

  const [page] = await db.select().from(pages).where(eq(pages.id, order.pageId)).limit(1);
  if (page?.notifyChatId) {
    await sendMessage(
      page.notifyChatId,
      `✅ <b>To‘lov qabul qilindi</b>\nBuyurtma №${order.number} — ${formatSom(order.total)} (Click)`,
    );
  }

  return NextResponse.json({
    ...base,
    merchant_confirm_id: txn.id,
    error: ClickError.SUCCESS,
    error_note: 'Success',
  });
}
