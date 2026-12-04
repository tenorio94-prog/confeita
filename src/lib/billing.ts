import { env } from "cloudflare:workers";
import { addDaysISO, cleanPhone, todayISO } from "./format";
import { PLAN_PRICING, TRIAL_DAYS } from "./plans";
import { prisma } from "./prisma";
import { SUPPORT_WHATSAPP_NUMBER } from "./site";
import type { BillingCycle } from "./types";

type BillingWorkerEnv = {
  ASAAS_API_KEY?: string;
  ASAAS_API_BASE_URL?: string;
  ASAAS_WEBHOOK_TOKEN?: string;
};

function getBillingEnv(): {
  apiKey: string;
  baseUrl: string;
  webhookToken: string;
} {
  const w = env as unknown as BillingWorkerEnv;
  const apiKey = (w?.ASAAS_API_KEY || process.env.ASAAS_API_KEY || "").trim();
  const baseUrl = (
    w?.ASAAS_API_BASE_URL ||
    process.env.ASAAS_API_BASE_URL ||
    "https://api.asaas.com/v3"
  )
    .trim()
    .replace(/\/$/, "");
  const webhookToken = (
    w?.ASAAS_WEBHOOK_TOKEN ||
    process.env.ASAAS_WEBHOOK_TOKEN ||
    ""
  ).trim();
  return { apiKey, baseUrl, webhookToken };
}

export function isBillingGatewayConfigured(): boolean {
  return Boolean(getBillingEnv().apiKey);
}

function timingSafeEqualStr(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const bufA = enc.encode(a);
  const bufB = enc.encode(b);
  if (bufA.length !== bufB.length) return false;
  let diff = 0;
  for (let i = 0; i < bufA.length; i++) {
    diff |= bufA[i] ^ bufB[i];
  }
  return diff === 0;
}

export function verifyBillingWebhookToken(request: Request): {
  ok: boolean;
  status?: number;
  error?: string;
} {
  const { webhookToken } = getBillingEnv();
  if (!webhookToken) {
    return {
      ok: false,
      status: 503,
      error: "ASAAS_WEBHOOK_TOKEN não configurado.",
    };
  }
  const incoming = (request.headers.get("asaas-access-token") || "").trim();
  if (!incoming || !timingSafeEqualStr(incoming, webhookToken)) {
    return {
      ok: false,
      status: 401,
      error: "Token de webhook inválido.",
    };
  }
  return { ok: true };
}

export interface CheckoutSessionResult {
  ok: boolean;
  mode: "asaas_redirect" | "whatsapp_fallback";
  checkoutUrl: string;
  message: string;
  subscriptionId?: string;
  nextDueDate?: string;
  error?: string;
}

export async function createBillingCheckoutSession(params: {
  tenant: {
    id: string;
    name: string;
    slug: string;
    whatsapp: string;
    billingCustomerId?: string | null;
  };
  user: {
    name: string;
    email: string;
  };
  cycle: BillingCycle;
  paymentMethod: "pix" | "any";
  cpfCnpj?: string;
  origin: string;
}): Promise<CheckoutSessionResult> {
  const { apiKey, baseUrl } = getBillingEnv();
  const planSpec =
    params.cycle === "yearly" ? PLAN_PRICING.pro_yearly : PLAN_PRICING.pro_monthly;
  const nextDueDate = addDaysISO(todayISO(), TRIAL_DAYS);

  if (!apiKey) {
    const planLabel =
      params.cycle === "yearly"
        ? "Plano Profissional Anual (R$ 19,90/mês · R$ 238,80/ano)"
        : "Plano Profissional Mensal (R$ 49,90/mês)";
    const text = [
      `Olá! Quero ativar os 7 dias grátis do ${planLabel} no Confeita.`,
      `Confeitaria: ${params.tenant.name} (/${params.tenant.slug})`,
      `E-mail da conta: ${params.user.email}`,
      `Forma preferida: ${params.paymentMethod === "pix" ? "Pix Recorrente" : "Pix ou Cartão"}`,
    ].join("\n");
    const checkoutUrl = `https://wa.me/${SUPPORT_WHATSAPP_NUMBER}?text=${encodeURIComponent(
      text
    )}`;
    return {
      ok: true,
      mode: "whatsapp_fallback",
      checkoutUrl,
      nextDueDate,
      message:
        "Abrimos seu atendimento para ativar os 7 dias grátis com Pix Recorrente.",
    };
  }

  try {
    let customerId = (params.tenant.billingCustomerId || "").trim();
    const cleanedCpfCnpj = (params.cpfCnpj || "").replace(/\D/g, "");

    if (!customerId) {
      const custRes = await fetch(`${baseUrl}/customers`, {
        method: "POST",
        headers: {
          access_token: apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: params.user.name || params.tenant.name,
          email: params.user.email,
          mobilePhone: cleanPhone(params.tenant.whatsapp),
          ...(cleanedCpfCnpj.length >= 11 ? { cpfCnpj: cleanedCpfCnpj } : {}),
          externalReference: params.tenant.id,
          notificationDisabled: false,
        }),
      });
      const custData = (await custRes.json()) as {
        id?: string;
        errors?: { description?: string }[];
      };
      if (!custRes.ok || !custData.id) {
        const msg =
          custData.errors?.[0]?.description ||
          "Não foi possível preparar seu cadastro de cobrança (verifique o CPF/CNPJ).";
        return {
          ok: false,
          mode: "asaas_redirect",
          checkoutUrl: "",
          message: msg,
          error: msg,
        };
      }
      customerId = custData.id;
    }

    const billingType = params.paymentMethod === "pix" ? "PIX" : "UNDEFINED";
    const subRes = await fetch(`${baseUrl}/subscriptions`, {
      method: "POST",
      headers: {
        access_token: apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        customer: customerId,
        billingType,
        value: planSpec.price,
        nextDueDate,
        cycle: params.cycle === "yearly" ? "YEARLY" : "MONTHLY",
        description: `Confeita ${planSpec.name} — ${TRIAL_DAYS} dias grátis`,
        externalReference: `tenant:${params.tenant.id}:${params.cycle}`,
        pixAutomaticAuthorizationMode: "OPTIONAL",
        callback: {
          successUrl: `${params.origin}/painel?assinatura=sucesso`,
          autoRedirect: true,
        },
      }),
    });

    const subData = (await subRes.json()) as {
      id?: string;
      errors?: { description?: string }[];
    };

    if (!subRes.ok || !subData.id) {
      const msg =
        subData.errors?.[0]?.description ||
        "Não foi possível iniciar sua assinatura agora.";
      return {
        ok: false,
        mode: "asaas_redirect",
        checkoutUrl: "",
        message: msg,
        error: msg,
      };
    }

    let invoiceUrl = `${params.origin}/painel?assinatura=sucesso`;
    try {
      const payRes = await fetch(
        `${baseUrl}/subscriptions/${encodeURIComponent(subData.id)}/payments?limit=1`,
        {
          headers: { access_token: apiKey },
        }
      );
      if (payRes.ok) {
        const payList = (await payRes.json()) as {
          data?: { invoiceUrl?: string; bankSlipUrl?: string }[];
        };
        const firstPay = payList.data?.[0];
        if (firstPay?.invoiceUrl) {
          invoiceUrl = firstPay.invoiceUrl;
        }
      }
    } catch {
      // fallback to callback URL
    }

    await prisma.tenant.update({
      where: { id: params.tenant.id },
      data: {
        billingProvider: "asaas",
        billingCustomerId: customerId,
        billingSubscriptionId: subData.id,
        billingCycle: params.cycle,
        trialEndsAt: new Date(Date.now() + TRIAL_DAYS * 86400 * 1000),
      },
    });

    return {
      ok: true,
      mode: "asaas_redirect",
      checkoutUrl: invoiceUrl,
      subscriptionId: subData.id,
      nextDueDate,
      message: "Redirecionando para autorizar seus 7 dias grátis...",
    };
  } catch (err) {
    console.error("Asaas checkout error:", err);
    return {
      ok: false,
      mode: "asaas_redirect",
      checkoutUrl: "",
      message: "Falha ao conectar com o gateway de pagamento.",
      error: "Falha ao conectar com o gateway de pagamento.",
    };
  }
}
