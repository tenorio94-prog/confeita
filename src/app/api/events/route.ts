import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const ALLOWED_EVENTS = [
  "visitou_hero",
  "personalizou_atelier",
  "simulou_pedido",
  "criou_conta",
  "recebeu_1o_pedido_real",
] as const;

const eventSchema = z.object({
  event: z.enum(ALLOWED_EVENTS),
  slug: z.string().max(80).optional().default(""),
  meta: z.record(z.string(), z.unknown()).optional().default({}),
});

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = eventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const { event, slug, meta } = parsed.data;

    // Structured log for Cloudflare Workers Observability
    console.log(
      JSON.stringify({
        type: "funnel_event",
        event,
        slug,
        meta,
        ts: new Date().toISOString(),
      })
    );

    try {
      await prisma.$executeRawUnsafe(
        `CREATE TABLE IF NOT EXISTS "AnalyticsEvent" (
          "id" TEXT NOT NULL PRIMARY KEY,
          "event" TEXT NOT NULL,
          "slug" TEXT NOT NULL DEFAULT '',
          "metaJson" TEXT NOT NULL DEFAULT '{}',
          "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        )`
      );
      await prisma.analyticsEvent.create({
        data: {
          event,
          slug: slug.slice(0, 80),
          metaJson: JSON.stringify(meta).slice(0, 1000),
        },
      });
    } catch {
      // Non-fatal: observability log already recorded
    }

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
