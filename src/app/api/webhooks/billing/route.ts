import { NextResponse } from "next/server";
import { verifyBillingWebhookToken } from "@/lib/billing";
import { TRIAL_DAYS } from "@/lib/plans";
import { prisma } from "@/lib/prisma";
import type { BillingCycle } from "@/lib/types";

interface AsaasWebhookPayload {
  id?: string;
  event?: string;
  payment?: {
    id?: string;
    customer?: string;
    subscription?: string;
    externalReference?: string;
    value?: number;
    status?: string;
  };
  subscription?: {
    id?: string;
    customer?: string;
    externalReference?: string;
    cycle?: string;
    status?: string;
  };
  authorization?: {
    id?: string;
    customer?: string;
    subscription?: string;
    externalReference?: string;
    status?: string;
  };
}

function parseExternalReference(ref?: string | null): {
  tenantId: string | null;
  cycle: BillingCycle | null;
} {
  if (!ref || typeof ref !== "string") return { tenantId: null, cycle: null };
  const parts = ref.split(":");
  if (parts[0] === "tenant" && parts[1]) {
    const cycle = parts[2] === "yearly" ? "yearly" : parts[2] === "monthly" ? "monthly" : null;
    return { tenantId: parts[1], cycle };
  }
  return { tenantId: null, cycle: null };
}

export async function POST(request: Request) {
  try {
    const tokenCheck = verifyBillingWebhookToken(request);
    if (!tokenCheck.ok) {
      return NextResponse.json(
        { error: tokenCheck.error || "Não autorizado." },
        { status: tokenCheck.status || 401 }
      );
    }

    const body = (await request.json().catch(() => ({}))) as AsaasWebhookPayload;
    const eventType = (body.event || "").trim();
    if (!eventType) {
      return NextResponse.json({ error: "Evento ausente." }, { status: 400 });
    }

    const entityId =
      body.payment?.id ||
      body.subscription?.id ||
      body.authorization?.id ||
      String(Date.now());
    const eventId = (body.id || `${eventType}:${entityId}`).trim();

    const existingEvent = await prisma.billingEvent.findUnique({
      where: { eventId },
      select: { id: true },
    });
    if (existingEvent) {
      return NextResponse.json({ ok: true, duplicate: true });
    }

    const extRefRaw =
      body.payment?.externalReference ||
      body.subscription?.externalReference ||
      body.authorization?.externalReference ||
      null;
    const parsedRef = parseExternalReference(extRefRaw);
    const subId =
      body.payment?.subscription ||
      body.subscription?.id ||
      body.authorization?.subscription ||
      null;
    const custId =
      body.payment?.customer ||
      body.subscription?.customer ||
      body.authorization?.customer ||
      null;

    let tenant = parsedRef.tenantId
      ? await prisma.tenant.findUnique({ where: { id: parsedRef.tenantId } })
      : null;

    if (!tenant && subId) {
      tenant = await prisma.tenant.findFirst({
        where: { billingSubscriptionId: subId },
      });
    }
    if (!tenant && custId) {
      tenant = await prisma.tenant.findFirst({
        where: { billingCustomerId: custId },
      });
    }

    await prisma.billingEvent.create({
      data: {
        eventId,
        provider: "asaas",
        eventType,
        tenantId: tenant?.id || null,
        payloadJson: JSON.stringify(body).slice(0, 8000),
      },
    });

    if (!tenant) {
      return NextResponse.json({ ok: true, ignored: "tenant_not_found" });
    }

    const cycle: BillingCycle =
      parsedRef.cycle ||
      (body.subscription?.cycle === "YEARLY" ? "yearly" : null) ||
      (tenant.billingCycle === "yearly" ? "yearly" : "monthly");

    const isPaymentConfirmed =
      eventType === "PAYMENT_CONFIRMED" || eventType === "PAYMENT_RECEIVED";
    const isAuthActivated =
      eventType === "PIX_AUTOMATIC_RECURRING_AUTHORIZATION_ACTIVATED" ||
      eventType === "PIX_AUTOMATIC_RECURRING_AUTHORIZATION_CREATED";

    if (isPaymentConfirmed) {
      const periodDays = cycle === "yearly" ? 365 : 30;
      await prisma.tenant.update({
        where: { id: tenant.id },
        data: {
          plan: "pro",
          planStatus: "active",
          billingCycle: cycle,
          monthlyOrderLimit: null,
          billingProvider: "asaas",
          ...(custId ? { billingCustomerId: custId } : {}),
          ...(subId ? { billingSubscriptionId: subId } : {}),
          currentPeriodEnd: new Date(Date.now() + periodDays * 86400 * 1000),
        },
      });
    } else if (isAuthActivated) {
      await prisma.tenant.update({
        where: { id: tenant.id },
        data: {
          plan: "pro",
          planStatus: "trialing",
          billingCycle: cycle,
          monthlyOrderLimit: null,
          billingProvider: "asaas",
          ...(custId ? { billingCustomerId: custId } : {}),
          ...(subId ? { billingSubscriptionId: subId } : {}),
          trialEndsAt: new Date(Date.now() + TRIAL_DAYS * 86400 * 1000),
          currentPeriodEnd: null,
        },
      });
    }

    if (isPaymentConfirmed || isAuthActivated) {
      try {
        await prisma.analyticsEvent.create({
          data: {
            event: "assinou_plano",
            slug: tenant.slug,
            metaJson: JSON.stringify({ eventType, cycle }),
          },
        });
      } catch {
        // non-fatal
      }
    } else if (eventType === "PAYMENT_OVERDUE") {
      await prisma.tenant.update({
        where: { id: tenant.id },
        data: { planStatus: "past_due" },
      });
    } else if (
      eventType === "SUBSCRIPTION_DELETED" ||
      eventType === "SUBSCRIPTION_INACTIVATED" ||
      eventType === "PIX_AUTOMATIC_RECURRING_AUTHORIZATION_CANCELLED" ||
      eventType === "PAYMENT_REFUNDED"
    ) {
      await prisma.tenant.update({
        where: { id: tenant.id },
        data: {
          plan: "free",
          planStatus: "canceled",
          monthlyOrderLimit: 10,
        },
      });
    }

    return NextResponse.json({ ok: true, processed: true });
  } catch (err) {
    console.error("POST /api/webhooks/billing error:", err);
    return NextResponse.json(
      { error: "Erro ao processar webhook." },
      { status: 500 }
    );
  }
}
