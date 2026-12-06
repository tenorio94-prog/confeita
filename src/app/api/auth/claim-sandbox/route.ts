import { NextResponse } from "next/server";
import { z } from "zod";
import {
  buildSessionCookieHeader,
  createSession,
  hashPassword,
  isRequestSecure,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  buildPromoTenantUpgradeData,
  validatePromoCoupon,
} from "@/lib/promo-coupons";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { validateSlugFormat } from "@/lib/slugs";
import { createStarterMenuForTenant } from "@/lib/starter-menu";
import { serializeTenant } from "@/lib/tenant";

const claimSchema = z.object({
  ownerName: z.string().trim().min(2, "Informe seu nome."),
  email: z.string().trim().email("Informe um e-mail válido."),
  password: z
    .string()
    .min(6, "A senha deve ter pelo menos 6 caracteres.")
    .max(128, "Senha muito longa."),
  whatsapp: z.string().trim().min(8, "Informe um WhatsApp válido."),
  atelierName: z.string().trim().min(2, "Informe o nome da sua confeitaria."),
  slug: z.string().trim().min(3, "Escolha o link do seu catálogo."),
  primaryColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .optional()
    .default("#8E2A45"),
  dailyOrderLimit: z.number().int().min(1).max(100).optional().default(5),
  pixKey: z.string().trim().optional(),
  includeStarterMenu: z.boolean().optional().default(true),
  promoCode: z.string().trim().max(40).optional(),
});

export async function POST(request: Request) {
  try {
    const rl = await checkRateLimit(request, {
      scope: "auth_signup",
      limit: 5,
      windowSec: 3600,
    });
    if (!rl.allowed) {
      return rateLimitResponse(
        rl.retryAfterSec,
        "Muitos cadastros realizados recentemente. Aguarde um pouco e tente novamente."
      );
    }

    const body = await request.json();
    const parsed = claimSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || "Verifique os campos preenchidos.";
      return NextResponse.json(
        { error: firstIssue, details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const email = d.email.toLowerCase();
    const slugCheck = validateSlugFormat(d.slug);
    if (!slugCheck.ok) {
      return NextResponse.json({ error: slugCheck.reason }, { status: 400 });
    }

    const promoResult = d.promoCode
      ? validatePromoCoupon(d.promoCode)
      : null;
    if (promoResult && !promoResult.valid) {
      return NextResponse.json(
        { error: promoResult.message, field: "promoCode" },
        { status: 400 }
      );
    }
    const validCoupon = promoResult && promoResult.valid ? promoResult.coupon : null;

    const [existingSlug, existingUser] = await Promise.all([
      prisma.tenant.findUnique({
        where: { slug: slugCheck.slug },
        select: { id: true },
      }),
      prisma.user.findUnique({
        where: { email },
        select: { id: true },
      }),
    ]);

    if (existingSlug) {
      return NextResponse.json(
        {
          error: "Esse link já está em uso. Escolha outro endereço para seu catálogo.",
          field: "slug",
          suggestion: `${slugCheck.slug}-doces`,
        },
        { status: 409 }
      );
    }

    if (existingUser) {
      return NextResponse.json(
        {
          error: "Esse e-mail já tem conta. Clique em Entrar para acessar seu painel.",
          field: "email",
        },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(d.password);
    const tenantId = `ten_${crypto.randomUUID().replace(/-/g, "").slice(0, 20)}`;
    const userId = `usr_${crypto.randomUUID().replace(/-/g, "").slice(0, 20)}`;

    const [tenant, user] = await prisma.$transaction([
      prisma.tenant.create({
        data: {
          id: tenantId,
          name: d.atelierName,
          slug: slugCheck.slug,
          bio: "Doces e bolos artesanais feitos sob encomenda com carinho.",
          whatsapp: d.whatsapp,
          pixKey: d.pixKey && d.pixKey.length >= 3 ? d.pixKey : "",
          primaryColor: d.primaryColor,
          dailyOrderLimit: d.dailyOrderLimit,
          minLeadHours: 48,
          deliveryFee: 18,
          nextOrderSeq: 1001,
          isDemo: false,
          ...(validCoupon ? buildPromoTenantUpgradeData(validCoupon) : {}),
        },
      }),
      prisma.user.create({
        data: {
          id: userId,
          tenantId,
          name: d.ownerName,
          email,
          passwordHash,
          role: "OWNER",
        },
      }),
    ]);

    if (d.includeStarterMenu) {
      await createStarterMenuForTenant(tenant.id);
    }

    const { rawToken } = await createSession(user.id, tenant.id);

    // Non-blocking funnel tracking
    try {
      await prisma.analyticsEvent.create({
        data: {
          event: "criou_conta",
          slug: tenant.slug,
          metaJson: JSON.stringify({
            method: "claim_sandbox",
            promoCode: validCoupon?.code ?? null,
          }),
        },
      });
    } catch {
      // Non-fatal
    }

    const response = NextResponse.json(
      {
        ok: true,
        promoApplied: Boolean(validCoupon),
        promoCode: validCoupon?.code ?? null,
        promoDays: validCoupon?.durationDays ?? null,
        tenant: serializeTenant(tenant),
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      { status: 201 }
    );
    response.headers.append(
      "Set-Cookie",
      buildSessionCookieHeader(rawToken, isRequestSecure(request))
    );
    return response;
  } catch (err) {
    console.error("POST /api/auth/claim-sandbox error:", err);
    return NextResponse.json(
      { error: "Não foi possível criar sua conta agora. Tente novamente." },
      { status: 500 }
    );
  }
}
