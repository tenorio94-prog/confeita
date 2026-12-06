import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";

const ALLOWED_EVENTS = [
  "visitou_hero",
  "personalizou_atelier",
  "simulou_pedido",
] as const;

const eventSchema = z.object({
  event: z.enum(ALLOWED_EVENTS),
  slug: z.string().max(80).optional().default(""),
  meta: z.record(z.string(), z.unknown()).optional().default({}),
});

export async function POST(request: Request) {
  try {
    const rl = await checkRateLimit(request, {
      scope: "events",
      limit: 60,
      windowSec: 300,
    });
    if (!rl.allowed) {
      return rateLimitResponse(rl.retryAfterSec, "Limite de eventos atingido.");
    }

    const body = await request.json().catch(() => null);
    const parsed = eventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const { event, slug, meta } = parsed.data;
    const safeSlug = slug.slice(0, 80);
    const safeMetaJson = JSON.stringify(meta).slice(0, 1000);

    // Structured log for Cloudflare Workers Observability
    console.log(
      JSON.stringify({
        type: "funnel_event",
        event,
        slug: safeSlug,
        meta: safeMetaJson,
        ts: new Date().toISOString(),
      })
    );

    try {
      await prisma.analyticsEvent.create({
        data: {
          event,
          slug: safeSlug,
          metaJson: safeMetaJson,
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
