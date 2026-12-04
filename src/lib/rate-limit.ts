import { NextResponse } from "next/server";
import { sha256Hex } from "./auth";
import { prisma } from "./prisma";

export function getClientIp(request: Request): string {
  const cfIp = request.headers.get("cf-connecting-ip");
  if (cfIp && cfIp.trim()) return cfIp.trim();

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  return "unknown";
}

export async function checkRateLimit(
  request: Request,
  opts: { scope: string; limit: number; windowSec: number }
): Promise<{ allowed: boolean; retryAfterSec: number }> {
  try {
    const nowMs = Date.now();
    const windowMs = opts.windowSec * 1000;
    const windowSlot = Math.floor(nowMs / windowMs);
    const ipHash = (
      await sha256Hex(`${opts.scope}:${getClientIp(request)}`)
    ).slice(0, 20);
    const key = `${opts.scope}:${windowSlot}:${ipHash}`;
    const expiresAt = new Date((windowSlot + 1) * windowMs + 60_000);

    const row = await prisma.rateLimitBucket.upsert({
      where: { key },
      create: { key, count: 1, expiresAt },
      update: { count: { increment: 1 } },
      select: { count: true },
    });

    if (Math.random() < 0.02) {
      void prisma.rateLimitBucket
        .deleteMany({ where: { expiresAt: { lt: new Date(nowMs) } } })
        .catch(() => undefined);
    }

    if (row.count > opts.limit) {
      const windowEndMs = (windowSlot + 1) * windowMs;
      const retryAfterSec = Math.max(1, Math.ceil((windowEndMs - nowMs) / 1000));
      return { allowed: false, retryAfterSec };
    }

    return { allowed: true, retryAfterSec: 0 };
  } catch {
    return { allowed: true, retryAfterSec: 0 };
  }
}

export function rateLimitResponse(
  retryAfterSec: number,
  message = "Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente novamente."
): NextResponse {
  return NextResponse.json(
    { error: message },
    {
      status: 429,
      headers: {
        "Retry-After": String(Math.max(1, retryAfterSec)),
      },
    }
  );
}
