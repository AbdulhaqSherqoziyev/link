import { NextResponse } from 'next/server';
import { eq, and, gte, lte } from 'drizzle-orm';
import { db } from '@/db';
import { orders, payments, pages } from '@/db/schema';
import {
  PaymeError,
  PaymeState,
  paymeErrorResponse,
  checkPaymeAuth,
} from '@/lib/payments/payme';
import { sendMessage } from '@/lib/telegram';
import { formatSom } from '@/lib/money';
import { paymentsEnabled } from '@/lib/features';

export const runtime = 'nodejs';

/** Payme tranzaksiyani 12 soat ichida yakunlashni talab qiladi */
const TIMEOUT_MS = 12 * 60 * 60 * 1000;

type Rpc = { id?: unknown; method?: string; params?: Record<string, unknown> };

export async function POST(req: Request) {
  // Onlayn to'lov o'chirilgan — provayder ham kira olmaydi
  if (!paymentsEnabled())
    return NextResponse.json(
      paymeErrorResponse(null, PaymeError.METHOD_NOT_FOUND, 'To‘lov o‘chirilgan'),
    );

  if (!checkPaymeAuth(req.headers.get('authorization'))) {
    return NextResponse.json(
      paymeErrorResponse(null, PaymeError.ACCESS_DENIED, 'Ruxsat yo‘q'),
      { status: 200 },
    );
  }

  let rpc: Rpc;
  try {
    rpc = await req.json();
  } catch {
    return NextResponse.json(paymeErrorResponse(null, PaymeError.TRANSPORT, 'JSON buzuq'));
  }

  const { id, method, params = {} } = rpc;

  try {
    switch (method) {
      case 'CheckPerformTransaction':
        return NextResponse.json(await checkPerform(id, params));
      case 'CreateTransaction':
        return NextResponse.json(await createTransaction(id, params));
      case 'PerformTransaction':
        return NextResponse.json(await performTransaction(id, params));
      case 'CancelTransaction':
        return NextResponse.json(await cancelTransaction(id, params));
      case 'CheckTransaction':
        return NextResponse.json(await checkTransaction(id, params));
      case 'GetStatement':
        return NextResponse.json(await getStatement(id, params));
      default:
        return NextResponse.json(
          paymeErrorResponse(id, PaymeError.METHOD_NOT_FOUND, 'Metod topilmadi'),
        );
    }
  } catch (e) {
    console.error('[payme]', e);
    return NextResponse.json(paymeErrorResponse(id, PaymeError.TRANSPORT, 'Ichki xato'));
  }
}

function orderIdOf(params: Record<string, unknown>): string | null {
  const account = params.account as Record<string, string> | undefined;
  return account?.order_id ?? null;
}

async function loadOrder(orderId: string | null) {
  if (!orderId || !/^[0-9a-f-]{36}$/i.test(orderId)) return null;
  const [row] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
  return row ?? null;
}

async function checkPerform(id: unknown, params: Record<string, unknown>) {
  const order = await loadOrder(orderIdOf(params));
  if (!order) return paymeErrorResponse(id, PaymeError.ORDER_NOT_FOUND, 'Buyurtma topilmadi');
  if (order.status === 'paid')
    return paymeErrorResponse(id, PaymeError.ORDER_ALREADY_PAID, 'Buyurtma allaqachon to‘langan');
  if (Number(params.amount) !== order.total)
    return paymeErrorResponse(id, PaymeError.INVALID_AMOUNT, 'Summa mos emas');

  return { id, result: { allow: true } };
}

async function createTransaction(id: unknown, params: Record<string, unknown>) {
  const txnId = String(params.id);
  const [existing] = await db
    .select()
    .from(payments)
    .where(and(eq(payments.provider, 'payme'), eq(payments.providerTxnId, txnId)))
    .limit(1);

  if (existing) {
    if (existing.state !== PaymeState.CREATED)
      return paymeErrorResponse(id, PaymeError.CANT_PERFORM, 'Tranzaksiya holati mos emas');
    if (Date.now() - existing.createdAt.getTime() > TIMEOUT_MS) {
      await db
        .update(payments)
        .set({ state: PaymeState.CANCELLED, reason: 4, cancelledAt: new Date() })
        .where(eq(payments.id, existing.id));
      return paymeErrorResponse(id, PaymeError.CANT_PERFORM, 'Vaqt tugadi');
    }
    return {
      id,
      result: {
        create_time: existing.createdAt.getTime(),
        transaction: existing.id,
        state: existing.state,
      },
    };
  }

  const check = await checkPerform(id, params);
  if ('error' in check) return check;

  const order = (await loadOrder(orderIdOf(params)))!;
  const [created] = await db
    .insert(payments)
    .values({
      orderId: order.id,
      provider: 'payme',
      providerTxnId: txnId,
      amount: order.total,
      state: PaymeState.CREATED,
      providerTime: Number(params.time) || null,
    })
    .returning();

  return {
    id,
    result: { create_time: created.createdAt.getTime(), transaction: created.id, state: created.state },
  };
}

async function performTransaction(id: unknown, params: Record<string, unknown>) {
  const txnId = String(params.id);
  const [txn] = await db
    .select()
    .from(payments)
    .where(and(eq(payments.provider, 'payme'), eq(payments.providerTxnId, txnId)))
    .limit(1);

  if (!txn) return paymeErrorResponse(id, PaymeError.TRANSACTION_NOT_FOUND, 'Tranzaksiya topilmadi');

  if (txn.state === PaymeState.PERFORMED)
    return {
      id,
      result: { transaction: txn.id, perform_time: txn.performedAt!.getTime(), state: txn.state },
    };

  if (txn.state !== PaymeState.CREATED)
    return paymeErrorResponse(id, PaymeError.CANT_PERFORM, 'Tranzaksiya bekor qilingan');

  if (Date.now() - txn.createdAt.getTime() > TIMEOUT_MS) {
    await db
      .update(payments)
      .set({ state: PaymeState.CANCELLED, reason: 4, cancelledAt: new Date() })
      .where(eq(payments.id, txn.id));
    return paymeErrorResponse(id, PaymeError.CANT_PERFORM, 'Vaqt tugadi');
  }

  const now = new Date();
  await db.transaction(async (tx) => {
    await tx
      .update(payments)
      .set({ state: PaymeState.PERFORMED, performedAt: now })
      .where(eq(payments.id, txn.id));
    await tx.update(orders).set({ status: 'paid' }).where(eq(orders.id, txn.orderId));
  });

  await notifyPaid(txn.orderId, txn.amount, 'Payme');

  return { id, result: { transaction: txn.id, perform_time: now.getTime(), state: PaymeState.PERFORMED } };
}

async function cancelTransaction(id: unknown, params: Record<string, unknown>) {
  const txnId = String(params.id);
  const [txn] = await db
    .select()
    .from(payments)
    .where(and(eq(payments.provider, 'payme'), eq(payments.providerTxnId, txnId)))
    .limit(1);

  if (!txn) return paymeErrorResponse(id, PaymeError.TRANSACTION_NOT_FOUND, 'Tranzaksiya topilmadi');

  if (txn.state < 0)
    return {
      id,
      result: { transaction: txn.id, cancel_time: txn.cancelledAt!.getTime(), state: txn.state },
    };

  const now = new Date();
  const newState =
    txn.state === PaymeState.PERFORMED ? PaymeState.CANCELLED_AFTER_PERFORM : PaymeState.CANCELLED;

  await db.transaction(async (tx) => {
    await tx
      .update(payments)
      .set({ state: newState, reason: Number(params.reason) || null, cancelledAt: now })
      .where(eq(payments.id, txn.id));
    await tx.update(orders).set({ status: 'cancelled' }).where(eq(orders.id, txn.orderId));
  });

  return { id, result: { transaction: txn.id, cancel_time: now.getTime(), state: newState } };
}

async function checkTransaction(id: unknown, params: Record<string, unknown>) {
  const txnId = String(params.id);
  const [txn] = await db
    .select()
    .from(payments)
    .where(and(eq(payments.provider, 'payme'), eq(payments.providerTxnId, txnId)))
    .limit(1);

  if (!txn) return paymeErrorResponse(id, PaymeError.TRANSACTION_NOT_FOUND, 'Tranzaksiya topilmadi');

  return {
    id,
    result: {
      create_time: txn.createdAt.getTime(),
      perform_time: txn.performedAt?.getTime() ?? 0,
      cancel_time: txn.cancelledAt?.getTime() ?? 0,
      transaction: txn.id,
      state: txn.state,
      reason: txn.reason ?? null,
    },
  };
}

async function getStatement(id: unknown, params: Record<string, unknown>) {
  const from = new Date(Number(params.from));
  const to = new Date(Number(params.to));

  const rows = await db
    .select()
    .from(payments)
    .where(
      and(eq(payments.provider, 'payme'), gte(payments.createdAt, from), lte(payments.createdAt, to)),
    );

  return {
    id,
    result: {
      transactions: rows.map((t) => ({
        id: t.providerTxnId,
        time: t.providerTime ?? t.createdAt.getTime(),
        amount: t.amount,
        account: { order_id: t.orderId },
        create_time: t.createdAt.getTime(),
        perform_time: t.performedAt?.getTime() ?? 0,
        cancel_time: t.cancelledAt?.getTime() ?? 0,
        transaction: t.id,
        state: t.state,
        reason: t.reason ?? null,
      })),
    },
  };
}

/** To'lov o'tgach sotuvchiga xabar */
async function notifyPaid(orderId: string, amount: number, provider: string) {
  const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
  if (!order) return;
  const [page] = await db.select().from(pages).where(eq(pages.id, order.pageId)).limit(1);
  if (!page?.notifyChatId) return;

  await sendMessage(
    page.notifyChatId,
    `✅ <b>To‘lov qabul qilindi</b>\nBuyurtma №${order.number} — ${formatSom(amount)} (${provider})`,
  );
}
