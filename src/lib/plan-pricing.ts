export const FREE_MONTHLY_ORDER_LIMIT = 10;
export const TRIAL_DAYS = 7;

export const PLAN_PRICING = {
  free: {
    id: "free" as const,
    name: "Grátis",
    monthlyPrice: 0,
    annualPrice: 0,
    orderLimit: FREE_MONTHLY_ORDER_LIMIT,
  },
  pro_monthly: {
    id: "pro_monthly" as const,
    plan: "pro" as const,
    cycle: "monthly" as const,
    name: "Profissional Mensal",
    price: 49.9,
    displayMonthly: 49.9,
    trialDays: TRIAL_DAYS,
  },
  pro_yearly: {
    id: "pro_yearly" as const,
    plan: "pro" as const,
    cycle: "yearly" as const,
    name: "Profissional Anual",
    price: 238.8,
    displayMonthly: 19.9,
    discountPercent: 60,
    trialDays: TRIAL_DAYS,
  },
  founding: {
    id: "founding" as const,
    plan: "founding" as const,
    cycle: "monthly" as const,
    name: "Fundadora",
    price: 29.0,
    displayMonthly: 29.0,
    trialDays: TRIAL_DAYS,
  },
} as const;
