import { NextResponse } from 'next/server';
import { eq, and, gt, desc } from 'drizzle-orm';
import { db } from '@/db';
import { users, pages, loginTokens } from '@/db/schema';
import { randomBytes } from 'node:crypto';
import { sendMessage, escapeHtml } from '@/lib/telegram';
import { hashToken } from '@/lib/auth';

export const runtime = 'nodejs';

type TgUpdate = {
  message?: {
    chat: { id: number };
    from?: { id: number; username?: string; first_name?: string; last_name?: string };
    text?: string;
    contact?: { phone_number: string; user_id?: number };
  };
};

/**
 * Bot vazifasi: sotuvchiga chat ID sini berish va uni hisobiga bog'lash.
 * Shundan keyin arizalar/buyurtmalar shu chatga tushadi.
 */
export async function POST(req: Request) {
  // Telegram secret token bilan so'rovni tasdiqlaydi
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (secret && req.headers.get('x-telegram-bot-api-secret-token') !== secret)
    return NextResponse.json({ ok: false }, { status: 401 });

  let update: TgUpdate;
  try {
    update = await req.json();
  } catch {
    return NextResponse.json({ ok: true });
  }

  const msg = update.message;
  if (!msg) return NextResponse.json({ ok: true });

  const chatId = msg.chat.id;
  const text = (msg.text ?? '').trim();

  // Telefon ulashilsa — hisobga bog'laymiz
  if (msg.contact?.phone_number) {
    const phone = msg.contact.phone_number.startsWith('+')
      ? msg.contact.phone_number
      : `+${msg.contact.phone_number}`;

    const [user] = await db.select().from(users).where(eq(users.phone, phone)).limit(1);
    if (!user) {
      await sendMessage(
        chatId,
        `Bu raqam bilan hisob topilmadi.\nAvval saytda ro‘yxatdan o‘ting, keyin qaytib keling.`,
      );
      return NextResponse.json({ ok: true });
    }

    await db
      .update(users)
      .set({ telegramId: chatId, telegramUsername: msg.from?.username ?? null })
      .where(eq(users.id, user.id));

    // Xabarnoma chat ID si hali qo'yilmagan sahifalarga shu chatni ulaymiz
    const owned = await db.select().from(pages).where(eq(pages.userId, user.id));
    for (const p of owned) {
      if (p.notifyChatId === null)
        await db.update(pages).set({ notifyChatId: chatId }).where(eq(pages.id, p.id));
    }

    await sendMessage(
      chatId,
      `✅ Hisobingiz ulandi!\n\nEndi arizalar va buyurtmalar shu yerga keladi.\n` +
        `Sahifalaringiz: ${owned.length} ta`,
    );
    return NextResponse.json({ ok: true });
  }

  // /start <token> — saytdagi kirish so'rovini tasdiqlaydi
  const startToken = text.match(/^\/start\s+([a-f0-9]{32})$/)?.[1];
  if (startToken) {
    const [row] = await db
      .select()
      .from(loginTokens)
      .where(and(eq(loginTokens.token, startToken), gt(loginTokens.expiresAt, new Date())))
      .limit(1);

    if (!row) {
      await sendMessage(chatId, 'Havola eskirgan. Saytda qaytadan «Telegram orqali kirish» ni bosing.');
      return NextResponse.json({ ok: true });
    }

    const name = [msg.from?.first_name, msg.from?.last_name].filter(Boolean).join(' ');

    // Saytga qaytish uchun alohida bir martalik sir.
    // /start payload'i chatda ko'rinib qoladi, shuning uchun undan foydalanmaymiz.
    const linkToken = randomBytes(24).toString('hex');

    await db
      .update(loginTokens)
      .set({
        telegramId: chatId,
        telegramUsername: msg.from?.username ?? null,
        telegramName: name || null,
        confirmedAt: new Date(),
        linkTokenHash: hashToken(linkToken),
      })
      .where(eq(loginTokens.id, row.id));

    const base = process.env.NEXT_PUBLIC_APP_URL ?? '';
    const backUrl = `${base.replace(/\/$/, '')}/auth/tg?t=${linkToken}`;
    // Telegram inline tugmada localhost havolasini qabul qilmaydi —
    // lokal ishlaganda tugmasiz xabar yuboriladi, brauzer baribir o'zi kiradi
    const canLink = /^https:\/\//.test(base);

    await sendMessage(
      chatId,
      canLink
        ? `✅ <b>Tasdiqlandi, ${escapeHtml(name || 'xush kelibsiz')}!</b>\n\nDavom etish uchun pastdagi tugmani bosing.`
        : `✅ <b>Tasdiqlandi!</b>\n\nBrauzerga qayting — u yerda avtomatik kirasiz.`,
      canLink
        ? {
            replyMarkup: {
              inline_keyboard: [[{ text: '🚀  Saytga o‘tish', url: backUrl }]],
            },
          }
        : undefined,
    );
    return NextResponse.json({ ok: true });
  }

  if (text.startsWith('/start')) {
    await sendMessage(
      chatId,
      `Salom! Men <b>Taplink UZ</b> botiman.\n\n` +
        `Sahifangizga tushgan arizalar va buyurtmalarni shu yerga yuboraman.\n\n` +
        `Ulash uchun pastdagi tugmani bosib telefon raqamingizni yuboring.\n\n` +
        `Chat ID: <code>${chatId}</code>`,
      {
        replyMarkup: {
          keyboard: [[{ text: '📱 Raqamni yuborish', request_contact: true }]],
          resize_keyboard: true,
          one_time_keyboard: true,
        },
      },
    );
    return NextResponse.json({ ok: true });
  }

  if (text === '/sahifalarim') {
    const [user] = await db.select().from(users).where(eq(users.telegramId, chatId)).limit(1);
    if (!user) {
      await sendMessage(chatId, 'Avval /start bosib hisobingizni ulang.');
      return NextResponse.json({ ok: true });
    }

    const list = await db
      .select()
      .from(pages)
      .where(eq(pages.userId, user.id))
      .orderBy(desc(pages.updatedAt));

    const base = process.env.NEXT_PUBLIC_APP_URL ?? '';
    await sendMessage(
      chatId,
      list.length
        ? `<b>Sahifalaringiz:</b>\n\n` +
            list.map((p) => `• ${escapeHtml(p.title || p.slug)}\n${base}/${p.slug}`).join('\n\n')
        : 'Hali sahifa yo‘q.',
    );
    return NextResponse.json({ ok: true });
  }

  await sendMessage(chatId, 'Buyruqlar:\n/start — hisobni ulash\n/sahifalarim — sahifalar ro‘yxati');
  return NextResponse.json({ ok: true });
}
