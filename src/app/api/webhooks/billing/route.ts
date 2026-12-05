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

    const cycle: BillingCycle =
      parsedRef.cycle ||
      (body.subscription?.cycle === "YEARLY" ? "yearly" : null) ||
      (tenant.billingCycle === "yearly" ? "yearly" : "monthly");

    const isPaymentConfirmed =
      eventType === "PAYMENT_CONFIRMED" || eventType === "PAYMENT_RECEIVED";
    const isAuthActivated =
      eventType === "PIX_AUTOMATIC_RECURRING_AUTHORIZATION_ACTIVATED";
    const isOverdue = eventType === "PAYMENT_OVERDUE";
    const isCancelled =
      eventType === "SUBSCRIPTION_DELETED" ||
      eventType === "SUBSCRIPTION_INACTIVATED" ||
      eventType === "PIX_AUTOMATIC_RECURRING_AUTHORIZATION_CANCELLED";
    const isRefunded = eventType === "PAYMENT_REFUNDED";

    const isStaleSubEvent = Boolean(
      subId &&
        tenant.billingSubscriptionId &&
        subId !== tenant.billingSubscriptionId
    );

    const eventCreate = prisma.billingEvent.create({
      data: {
        eventId,
        provider: "asaas",
        eventType,
        tenantId: tenant.id,
        payloadJson: JSON.stringify(body).slice(0, 8000),
      },
    });

    try {
      if (isPaymentConfirmed) {
        const periodDays = cycle === "yearly" ? 365 : 30;
        await prisma.$transaction([
          eventCreate,
          prisma.tenant.update({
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
          }),
        ]);
      } else if (isAuthActivated) {
        await prisma.$transaction([
          eventCreate,
          prisma.tenant.update({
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
          }),
        ]);
      } else if (isOverdue && !isStaleSubEvent) {
        await prisma.$transaction([
          eventCreate,
          prisma.tenant.update({
            where: { id: tenant.id },
            data: { planStatus: "past_due" },
          }),
        ]);
      } else if (isRefunded && !isStaleSubEvent) {
        await prisma.$transaction([
          eventCreate,
          prisma.tenant.update({
            where: { id: tenant.id },
            data: {
              plan: "free",
              planStatus: "canceled",
              monthlyOrderLimit: 10,
              currentPeriodEnd: null,
            },
          }),
        ]);
      } else if (isCancelled && !isStaleSubEvent) {
        const hasActivePaidPeriod = Boolean(
          tenant.currentPeriodEnd &&
            new Date(tenant.currentPeriodEnd).getTime() > Date.now()
        );
        await prisma.$transaction([
          eventCreate,
          prisma.tenant.update({
            where: { id: tenant.id },
            data: hasActivePaidPeriod
              ? { planStatus: "canceled" }
              : {
                  plan: "free",
                  planStatus: "canceled",
                  monthlyOrderLimit: 10,
                },
          }),
        ]);
      } else {
        await eventCreate;
      }
    } catch (txErr) {
      const msg = txErr instanceof Error ? txErr.message : String(txErr);
      if (msg.includes("UNIQUE constraint") || msg.includes("P2002")) {
        return NextResponse.json({ ok: true, duplicate: true });
      }
      throw txErr;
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
