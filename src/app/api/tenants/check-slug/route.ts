import { NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { normalizeSlug, validateSlugFormat } from "@/lib/slugs";

async function findFreeSuggestion(baseSlug: string): Promise<string> {
  const candidates = [
    `${baseSlug}-atelie`,
    `${baseSlug}-doces`,
    `${baseSlug}-2`,
    `${baseSlug}-3`,
  ];
  for (const cand of candidates) {
    const check = validateSlugFormat(cand);
    if (!check.ok) continue;
    const exists = await prisma.tenant.findUnique({
      where: { slug: check.slug },
      select: { id: true },
    });
    if (!exists) return check.slug;
  }
  return `${baseSlug}-${Math.floor(10 + Math.random() * 89)}`;
}

export async function GET(request: Request) {
  try {
    const rl = await checkRateLimit(request, {
      scope: "check_slug",
      limit: 30,
      windowSec: 300,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        {
          available: false,
          normalized: "",
          reason: "Muitas verificações em pouco tempo. Aguarde alguns instantes.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(Math.max(1, rl.retryAfterSec)) },
        }
      );
    }

    const url = new URL(request.url);
    const raw = url.searchParams.get("slug") || "";
    const normalized = normalizeSlug(raw);
    const formatCheck = validateSlugFormat(raw);

    if (!formatCheck.ok) {
      return NextResponse.json({
        available: false,
        normalized,
        reason: formatCheck.reason,
        suggestion: normalized.length >= 3 ? await findFreeSuggestion(normalized) : undefined,
      });
    }

    const session = await getSessionFromRequest(request);
    const existing = await prisma.tenant.findUnique({
      where: { slug: formatCheck.slug },
      select: { id: true },
    });

    if (existing && (!session || existing.id !== session.tenant.id)) {
      return NextResponse.json({
        available: false,
        normalized: formatCheck.slug,
        reason: "Esse endereço já está em uso por outra confeitaria.",
        suggestion: await findFreeSuggestion(formatCheck.slug),
      });
    }

    return NextResponse.json({
      available: true,
      normalized: formatCheck.slug,
    });
  } catch (err) {
    console.error("GET /api/tenants/check-slug error:", err);
    return NextResponse.json(
      { available: false, normalized: "", reason: "Não foi possível verificar agora." },
      { status: 500 }
    );
  }
}
