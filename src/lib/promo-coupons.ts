export interface PromoCouponDef {
  code: string;
  durationDays: number;
  expiresAtISO: string;
  label: string;
}

export const DEFAULT_PROMO_COUPONS: PromoCouponDef[] = [
  {
    code: "LANCAMENTO",
    durationDays: 30,
    expiresAtISO: "2026-12-31T23:59:59-03:00",
    label: "1 mês de Plano Profissional por R$ 0",
  },
];

export function normalizePromoCode(raw: string): string {
  return (raw || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
}

export function getAvailablePromoCoupons(): PromoCouponDef[] {
  const merged = new Map<string, PromoCouponDef>();
  for (const coupon of DEFAULT_PROMO_COUPONS) {
    const code = normalizePromoCode(coupon.code);
    if (code) {
      merged.set(code, { ...coupon, code });
    }
  }

  try {
    const rawEnv =
      typeof process !== "undefined" ? process.env?.PROMO_COUPONS_JSON : undefined;
    if (rawEnv) {
      const parsed = JSON.parse(rawEnv) as unknown;
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (
            item &&
            typeof item === "object" &&
            typeof (item as PromoCouponDef).code === "string" &&
            typeof (item as PromoCouponDef).durationDays === "number" &&
            Number.isFinite((item as PromoCouponDef).durationDays) &&
            (item as PromoCouponDef).durationDays > 0 &&
            typeof (item as PromoCouponDef).expiresAtISO === "string" &&
            typeof (item as PromoCouponDef).label === "string"
          ) {
            const def = item as PromoCouponDef;
            const code = normalizePromoCode(def.code);
            if (code) {
              merged.set(code, { ...def, code });
            }
          }
        }
      }
    }
  } catch {
    // Ignore malformed PROMO_COUPONS_JSON
  }

  return Array.from(merged.values());
}

export type PromoValidationResult =
  | { valid: true; coupon: PromoCouponDef }
  | { valid: false; reason: "empty" | "not_found" | "expired"; message: string };

export function validatePromoCoupon(
  rawCode: string,
  now = new Date()
): PromoValidationResult {
  const normalized = normalizePromoCode(rawCode);
  if (!normalized) {
    return {
      valid: false,
      reason: "empty",
      message: "Digite o código do cupom.",
    };
  }

  const found = getAvailablePromoCoupons().find((c) => c.code === normalized);
  if (!found) {
    return {
      valid: false,
      reason: "not_found",
      message: "Cupom não encontrado. Confira o código e tente novamente.",
    };
  }

  const expiresMs = new Date(found.expiresAtISO).getTime();
  if (Number.isFinite(expiresMs) && now.getTime() > expiresMs) {
    return {
      valid: false,
      reason: "expired",
      message: "Este cupom expirou e não está mais disponível para resgate.",
    };
  }

  return { valid: true, coupon: found };
}

export function buildPromoTenantUpgradeData(
  coupon: PromoCouponDef,
  now = new Date()
) {
  const trialEndsAt = new Date(
    now.getTime() + coupon.durationDays * 24 * 60 * 60 * 1000
  );
  return {
    plan: "pro" as const,
    planStatus: "trialing" as const,
    billingCycle: "monthly" as const,
    monthlyOrderLimit: null,
    billingProvider: "manual" as const,
    trialEndsAt,
  };
}

export function formatTrialEndShortBR(
  iso: string | null | undefined
): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      timeZone: "America/Sao_Paulo",
      day: "2-digit",
      month: "2-digit",
    }).format(d);
  } catch {
    return null;
  }
}
