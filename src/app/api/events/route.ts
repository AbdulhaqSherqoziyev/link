import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/db';
import { events } from '@/db/schema';

export const runtime = 'nodejs';

const schema = z.object({
  pageId: z.string().uuid(),
  sessionId: z.string().max(40),
  type: z.enum(['view', 'click', 'lead', 'purchase']),
  blockId: z.string().max(40).nullish(),
  value: z.number().int().nonnegative().nullish(),
  referrer: z.string().max(500).nullish(),
  source: z.string().max(32).nullish(),
  utm: z.record(z.string(), z.string()).nullish(),
  device: z.string().max(16).nullish(),
});

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());

    await db.insert(events).values({
      pageId: body.pageId,
      type: body.type,
      blockId: body.blockId ?? null,
      sessionId: body.sessionId,
      value: body.value ?? null,
      referrer: body.referrer ?? null,
      source: body.source ?? null,
      utm: body.utm ?? null,
      device: body.device ?? null,
      country: req.headers.get('x-vercel-ip-country') ?? null,
      city: req.headers.get('x-vercel-ip-city') ?? null,
    });

    // sendBeacon javobni kutmaydi — bo'sh 204 yetarli
    return new NextResponse(null, { status: 204 });
  } catch {
    // Analitika hech qachon sahifani buzmasligi kerak
    return new NextResponse(null, { status: 204 });
  }
}
