import {
  FREE_MONTHLY_ORDER_LIMIT,
  PLAN_PRICING,
  TRIAL_DAYS,
} from "./plan-pricing";
import { prisma } from "./prisma";
import type {
  BillingCycle,
  BillingSummaryDTO,
  PlanStatus,
  PlanTier,
} from "./types";

export { FREE_MONTHLY_ORDER_LIMIT, PLAN_PRICING, TRIAL_DAYS };

const MONTH_NAMES_PT = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

export function getCurrentMonthRangeBRT(now = new Date()): {
  startUtc: Date;
  endUtc: Date;
  monthLabel: string;
} {
  let year = now.getUTCFullYear();
  let month = now.getUTCMonth() + 1;

  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Sao_Paulo",
      year: "numeric",
      month: "2-digit",
    }).formatToParts(now);
    const yPart = parts.find((p) => p.type === "year")?.value;
    const mPart = parts.find((p) => p.type === "month")?.value;
    if (yPart && mPart) {
      year = Number(yPart);
      month = Number(mPart);
    }
  } catch {
    const brt = new Date(now.getTime() - 3 * 60 * 60 * 1000);
    year = brt.getUTCFullYear();
    month = brt.getUTCMonth() + 1;
  }

  const mm = String(month).padStart(2, "0");
  const nextYear = month === 12 ? year + 1 : year;
  const nextMonth = month === 12 ? 1 : month + 1;
  const nextMm = String(nextMonth).padStart(2, "0");

  const startUtc = new Date(`${year}-${mm}-01T00:00:00-03:00`);
  const endUtc = new Date(`${nextYear}-${nextMm}-01T00:00:00-03:00`);
  const monthName = MONTH_NAMES_PT[month - 1] || mm;

  return {
    startUtc,
    endUtc,
    monthLabel: `${monthName}/${year}`,
  };
}

export interface TenantPlanFields {
  id: string;
  isDemo?: boolean;
  plan?: string | null;
  planStatus?: string | null;
  billingCycle?: string | null;
  monthlyOrderLimit?: number | null;
  trialEndsAt?: Date | string | null;
  currentPeriodEnd?: Date | string | null;
}

export interface OrderTimestampRow {
  id: string;
  createdAt: Date | string;
  status?: string;
}

function normalizePlanTier(val: string | null | undefined): PlanTier {
  if (val === "pro" || val === "founding") return val;
  return "free";
}

function normalizePlanStatus(val: string | null | undefined): PlanStatus {
  if (val === "trialing" || val === "past_due" || val === "canceled") return val;
  return "active";
}

function normalizeBillingCycle(val: string | null | undefined): BillingCycle {
  return val === "yearly" ? "yearly" : "monthly";
}

function toIsoOrNull(val: Date | string | null | undefined): string | null {
  if (!val) return null;
  const d = val instanceof Date ? val : new Date(val);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export function computeTenantBillingSummary(
  tenant: TenantPlanFields,
  allTenantOrders: OrderTimestampRow[],
  isGatewayConfigured: boolean,
  now = new Date()
): BillingSummaryDTO {
  const { startUtc, endUtc, monthLabel } = getCurrentMonthRangeBRT(now);
  const trialIso = toIsoOrNull(tenant.trialEndsAt);
  const periodIso = toIsoOrNull(tenant.currentPeriodEnd);
  const rawPlan = normalizePlanTier(tenant.plan);
  const rawStatus = normalizePlanStatus(tenant.planStatus);
  const billingCycle = normalizeBillingCycle(tenant.billingCycle);

  const monthOrders = allTenantOrders
    .filter((o) => {
      if (o.status === "cancelado") return false;
      const dt = o.createdAt instanceof Date ? o.createdAt : new Date(o.createdAt);
      return dt.getTime() >= startUtc.getTime() && dt.getTime() < endUtc.getTime();
    })
    .sort((a, b) => {
      const ta = (a.createdAt instanceof Date ? a.createdAt : new Date(a.createdAt)).getTime();
      const tb = (b.createdAt instanceof Date ? b.createdAt : new Date(b.createdAt)).getTime();
      if (ta !== tb) return ta - tb;
      return a.id.localeCompare(b.id);
    });

  const monthlyOrderCount = monthOrders.length;

  if (tenant.isDemo) {
    return {
      plan: "pro",
      planStatus: "active",
      billingCycle: "monthly",
      monthlyOrderCount,
      monthlyOrderLimit: null,
      isUnlimited: true,
      isAtLimit: false,
      isNearLimit: false,
      lockedOrderIds: [],
      monthLabel,
      trialEndsAt: null,
      currentPeriodEnd: null,
      isGatewayConfigured,
    };
  }

  let isPaidActive =
    (rawPlan === "pro" || rawPlan === "founding") &&
    (rawStatus === "active" ||
      rawStatus === "trialing" ||
      (rawStatus === "canceled" &&
        Boolean(periodIso) &&
        now.getTime() <= new Date(periodIso!).getTime()));

  if (isPaidActive && rawStatus === "trialing" && trialIso) {
    const trialEndMs = new Date(trialIso).getTime();
    if (now.getTime() > trialEndMs + 24 * 60 * 60 * 1000) {
      isPaidActive = false;
    }
  } else if (isPaidActive && rawStatus === "active" && periodIso) {
    const periodEndMs = new Date(periodIso).getTime();
    if (now.getTime() > periodEndMs + 3 * 24 * 60 * 60 * 1000) {
      isPaidActive = false;
    }
  }

  if (isPaidActive) {
    return {
      plan: rawPlan,
      planStatus: rawStatus,
      billingCycle,
      monthlyOrderCount,
      monthlyOrderLimit: null,
      isUnlimited: true,
      isAtLimit: false,
      isNearLimit: false,
      lockedOrderIds: [],
      monthLabel,
      trialEndsAt: trialIso,
      currentPeriodEnd: periodIso,
      isGatewayConfigured,
    };
  }

  const limit =
    typeof tenant.monthlyOrderLimit === "number" && tenant.monthlyOrderLimit > 0
      ? tenant.monthlyOrderLimit
      : FREE_MONTHLY_ORDER_LIMIT;

  const lockedOrderIds = monthOrders.slice(limit).map((o) => o.id);
  const isAtLimit = monthlyOrderCount >= limit;
  const isNearLimit = !isAtLimit && monthlyOrderCount >= Math.max(1, limit - 2);

  return {
    plan: "free",
    planStatus: rawStatus === "past_due" || rawStatus === "canceled" ? rawStatus : "active",
    billingCycle,
    monthlyOrderCount,
    monthlyOrderLimit: limit,
    isUnlimited: false,
    isAtLimit,
    isNearLimit,
    lockedOrderIds,
    monthLabel,
    trialEndsAt: trialIso,
    currentPeriodEnd: periodIso,
    isGatewayConfigured,
  };
}

export async function getTenantBillingStateFromDb(
  tenant: TenantPlanFields,
  isGatewayConfigured = false
): Promise<BillingSummaryDTO> {
  if (tenant.isDemo) {
    return computeTenantBillingSummary(tenant, [], isGatewayConfigured);
  }
  const { startUtc, endUtc } = getCurrentMonthRangeBRT();
  const monthOrders = await prisma.order.findMany({
    where: {
      tenantId: tenant.id,
      status: { not: "cancelado" },
      createdAt: {
        gte: startUtc,
        lt: endUtc,
      },
    },
    select: {
      id: true,
      createdAt: true,
      status: true,
    },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  });

  return computeTenantBillingSummary(tenant, monthOrders, isGatewayConfigured);
}
