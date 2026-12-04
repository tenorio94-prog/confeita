import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import { createBillingCheckoutSession } from "@/lib/billing";
import { prisma } from "@/lib/prisma";
import { APP_URL, IS_PRODUCTION } from "@/lib/site";

const checkoutSchema = z.object({
  cycle: z.enum(["monthly", "yearly"]).default("yearly"),
  paymentMethod: z.enum(["pix", "any"]).optional().default("pix"),
  cpfCnpj: z.string().optional().default(""),
});

export async function POST(request: Request) {
  try {
    const session = await requireSession(request);
    if (!session) {
      return NextResponse.json(
        { error: "Crie sua conta grátis para ativar seu plano.", requiresAuth: true },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dados inválidos para iniciar assinatura." },
        { status: 400 }
      );
    }

    const origin = IS_PRODUCTION
      ? APP_URL
      : new URL(request.url).origin || APP_URL;
    const result = await createBillingCheckoutSession({
      tenant: session.tenant,
      user: session.user,
      cycle: parsed.data.cycle,
      paymentMethod: parsed.data.paymentMethod,
      cpfCnpj: parsed.data.cpfCnpj,
      origin,
    });

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error || "Não foi possível iniciar o pagamento." },
        { status: 400 }
      );
    }

    try {
      await prisma.analyticsEvent.create({
        data: {
          event: "iniciou_checkout_plano",
          slug: session.tenant.slug,
          metaJson: JSON.stringify({
            cycle: parsed.data.cycle,
            paymentMethod: parsed.data.paymentMethod,
            mode: result.mode,
          }),
        },
      });
    } catch {
      // non-fatal
    }

    return NextResponse.json({
      ok: true,
      mode: result.mode,
      checkoutUrl: result.checkoutUrl,
      message: result.message,
      nextDueDate: result.nextDueDate,
    });
  } catch (err) {
    console.error("POST /api/billing/checkout error:", err);
    return NextResponse.json(
      { error: "Não foi possível iniciar sua assinatura agora." },
      { status: 500 }
    );
  }
}
