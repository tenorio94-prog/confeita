import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import { isBillingGatewayConfigured } from "@/lib/billing";
import { computeTenantBillingSummary } from "@/lib/plans";
import { prisma } from "@/lib/prisma";
import {
  buildPromoTenantUpgradeData,
  validatePromoCoupon,
} from "@/lib/promo-coupons";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { assertSameOrigin } from "@/lib/security";

const redeemSchema = z.object({
  code: z.string().trim().min(1, "Digite o código do cupom.").max(40),
});

export async function POST(request: Request) {
  try {
    const csrfError = assertSameOrigin(request);
    if (csrfError) return csrfError;

    const rl = await checkRateLimit(request, {
      scope: "redeem_coupon",
      limit: 10,
      windowSec: 3600,
    });
    if (!rl.allowed) {
      return rateLimitResponse(
        rl.retryAfterSec,
        "Muitas tentativas de cupom em pouco tempo. Aguarde alguns minutos."
      );
    }

    const session = await requireSession(request);
    if (!session) {
      return NextResponse.json(
        { error: "Faça login para aplicar seu cupom promocional." },
        { status: 401 }
      );
    }

    if (session.tenant.isDemo) {
      return NextResponse.json(
        { error: "Crie sua conta gratuita para aplicar um cupom promocional." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const parsed = redeemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Digite o código do cupom." },
        { status: 400 }
      );
    }

    const check = validatePromoCoupon(parsed.data.code);
    if (!check.valid) {
      return NextResponse.json({ error: check.message }, { status: 400 });
    }

    const billing = computeTenantBillingSummary(
      session.tenant,
      [],
      isBillingGatewayConfigured()
    );
    if (billing.isUnlimited) {
      return NextResponse.json(
        { error: "Sua conta já está com o Plano Profissional ativo." },
        { status: 409 }
      );
    }

    if (session.tenant.trialEndsAt !== null) {
      return NextResponse.json(
        {
          error:
            "Sua conta já utilizou um período promocional gratuito anteriormente.",
        },
        { status: 409 }
      );
    }

    const updated = await prisma.tenant.update({
      where: { id: session.tenant.id },
      data: buildPromoTenantUpgradeData(check.coupon),
    });

    try {
      await prisma.analyticsEvent.create({
        data: {
          event: "resgatou_cupom",
          slug: session.tenant.slug,
          metaJson: JSON.stringify({
            code: check.coupon.code,
            days: check.coupon.durationDays,
          }),
        },
      });
    } catch {
      // Non-fatal
    }

    return NextResponse.json({
      ok: true,
      code: check.coupon.code,
      durationDays: check.coupon.durationDays,
      trialEndsAt: updated.trialEndsAt
        ? updated.trialEndsAt.toISOString()
        : null,
      message: `Cupom ${check.coupon.code} ativado! Você ganhou ${check.coupon.durationDays} dias de Plano Profissional por R$ 0 (sem Pix e sem cartão).`,
    });
  } catch (err) {
    console.error("POST /api/billing/redeem-coupon error:", err);
    return NextResponse.json(
      { error: "Não foi possível aplicar o cupom agora. Tente novamente." },
      { status: 500 }
    );
  }
}
