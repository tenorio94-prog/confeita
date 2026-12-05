"use client";

import { useState } from "react";
import {
  Check,
  Crown,
  Loader2,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Ticket,
} from "lucide-react";
import { PLAN_PRICING } from "@/lib/plan-pricing";
import { formatTrialEndShortBR } from "@/lib/promo-coupons";
import { buildSupportWhatsAppUrl } from "@/lib/site";
import type { BillingCycle, BillingSummaryDTO } from "@/lib/types";
import { BottomSheetModal } from "./ui/BottomSheetModal";

interface UpgradePlanModalProps {
  billing: BillingSummaryDTO;
  isDemoMode: boolean;
  initialCoupon?: string;
  tenantName?: string;
  onRequireAuth: () => void;
  onClose: () => void;
}

export function UpgradePlanModal({
  billing,
  isDemoMode,
  initialCoupon = "",
  tenantName,
  onRequireAuth,
  onClose,
}: UpgradePlanModalProps) {
  const [cycle, setCycle] = useState<BillingCycle>("yearly");
  const [paymentMethod, setPaymentMethod] = useState<"pix" | "any">("pix");
  const [cpfCnpj, setCpfCnpj] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [couponInput, setCouponInput] = useState(initialCoupon);
  const [redeemingCoupon, setRedeemingCoupon] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);

  const isPaidActive =
    !isDemoMode && billing.isUnlimited && billing.planStatus !== "trialing";
  const isPromoTrial =
    !isDemoMode && billing.isUnlimited && billing.planStatus === "trialing";
  const trialEndShort = formatTrialEndShortBR(billing.trialEndsAt);
  const periodEndShort = formatTrialEndShortBR(billing.currentPeriodEnd);

  async function handleRedeemCoupon(e: React.FormEvent) {
    e.preventDefault();
    const code = couponInput.trim();
    if (!code) {
      setCouponError("Digite o código do cupom.");
      return;
    }

    if (isDemoMode) {
      window.location.href = `/entrar?mode=register&cupom=${encodeURIComponent(code)}`;
      return;
    }

    setCouponError(null);
    setRedeemingCoupon(true);
    try {
      const res = await fetch("/api/billing/redeem-coupon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setCouponError(data.error || "Não foi possível aplicar este cupom.");
        return;
      }
      window.location.href = `/painel?notice=${encodeURIComponent(
        data.message || "Cupom ativado com sucesso!"
      )}`;
    } catch {
      setCouponError("Falha de conexão ao validar o cupom. Tente novamente.");
    } finally {
      setRedeemingCoupon(false);
    }
  }

  async function handleStartTrial() {
    if (isDemoMode) {
      onClose();
      onRequireAuth();
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cycle,
          paymentMethod,
          cpfCnpj: cpfCnpj.trim(),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        mode?: string;
        checkoutUrl?: string;
        error?: string;
      };
      if (!res.ok || !data.checkoutUrl) {
        setError(
          data.error ||
            (isPromoTrial
              ? "Não foi possível iniciar sua assinatura agora."
              : "Não foi possível iniciar seus 7 dias grátis agora.")
        );
        return;
      }

      if (data.mode === "whatsapp_fallback") {
        window.open(data.checkoutUrl, "_blank", "noopener,noreferrer");
        onClose();
      } else {
        window.location.href = data.checkoutUrl;
      }
    } catch {
      setError("Falha de conexão ao iniciar assinatura. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  }

  if (isPaidActive) {
    return (
      <BottomSheetModal
        title="Meu plano e assinatura"
        subtitle="Seu Plano Profissional está ativo com pedidos ilimitados."
        onClose={onClose}
        maxWidth="lg"
        footer={
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="btn-ink px-5 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer"
            >
              Fechar
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#E6F3EC] border border-[#B6DEC9] text-[#1F5B40] p-4 space-y-1.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold">
                <Crown className="w-4 h-4 shrink-0" />
                <span>
                  Plano Profissional{" "}
                  {billing.billingCycle === "yearly" ? "Anual" : "Mensal"}
                </span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/80 text-[#1F5B40] text-[11px] font-bold">
                Ativo
              </span>
            </div>
            <p className="text-xs leading-relaxed">
              {billing.billingCycle === "yearly"
                ? "R$ 19,90/mês (plano anual)."
                : "R$ 49,90/mês (plano mensal)."}{" "}
              {periodEndShort
                ? `Próxima renovação prevista em ${periodEndShort}.`
                : `Pedidos ilimitados liberados em ${billing.monthLabel}.`}
            </p>
          </div>

          <div className="rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border-warm)] p-3.5 space-y-1.5">
            <p className="text-[11px] uppercase tracking-[0.12em] font-bold text-[var(--ink-muted)]">
              Incluído na sua assinatura
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[var(--ink)]">
              <li className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[var(--success)] shrink-0" />
                <span>Pedidos ilimitados no mês</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[var(--success)] shrink-0" />
                <span>Cardápio com fotos e cores próprias</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[var(--success)] shrink-0" />
                <span>Cobrança de sinal 50% no WhatsApp</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[var(--success)] shrink-0" />
                <span>Histórico completo de clientes</span>
              </li>
            </ul>
          </div>

          <a
            href={buildSupportWhatsAppUrl(tenantName)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost w-full min-h-[44px] px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4 text-[#1F5B40]" />
            <span>Alterar plano ou cancelar pelo suporte</span>
          </a>
        </div>
      </BottomSheetModal>
    );
  }

  return (
    <BottomSheetModal
      title={isPromoTrial ? "Meu plano e assinatura" : "Desbloqueie pedidos ilimitados"}
      subtitle={
        isPromoTrial
          ? trialEndShort
            ? `Você está no período grátis até ${trialEndShort} — sem cobrança automática.`
            : "Você está usando o Plano Profissional gratuitamente."
          : "Teste 7 dias grátis com Pix Recorrente ou Cartão — cancele antes e não pague nada."
      }
      onClose={onClose}
      maxWidth="lg"
      footer={
        <div className="space-y-2">
          <button
            type="button"
            disabled={submitting}
            onClick={handleStartTrial}
            className="btn-brand w-full min-h-[48px] rounded-xl text-sm font-bold cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>
                  {isPromoTrial
                    ? "Preparando sua assinatura..."
                    : "Preparando seus 7 dias grátis..."}
                </span>
              </>
            ) : isDemoMode ? (
              <span>Criar minha conta grátis primeiro</span>
            ) : (
              <>
                <Crown className="w-4 h-4" />
                <span>
                  {isPromoTrial
                    ? `Assinar Plano Profissional (${
                        cycle === "yearly" ? "R$ 19,90/mês no anual" : "R$ 49,90/mês"
                      })`
                    : `Começar 7 dias grátis (${
                        cycle === "yearly" ? "R$ 19,90/mês no anual" : "R$ 49,90/mês"
                      })`}
                </span>
              </>
            )}
          </button>
          <p className="text-[11px] text-center text-[var(--ink-muted)]">
            Cancele quando quiser · Sem fidelidade · Seus pedidos existentes nunca são apagados
          </p>
        </div>
      }
    >
      <div className="space-y-4">
        {isPromoTrial ? (
          <div className="rounded-2xl bg-[#E6F3EC] border border-[#B6DEC9] text-[#1F5B40] p-3.5 text-xs leading-relaxed flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <strong>
                {trialEndShort
                  ? `Pro grátis ativo até ${trialEndShort}.`
                  : "Período grátis ativo."}
              </strong>{" "}
              Se quiser continuar com pedidos ilimitados depois dessa data,
              escolha um plano abaixo para assinar quando preferir.
            </div>
          </div>
        ) : (
          <>
            {/* Resgate de cupom promocional (sem Pix e sem cartão) */}
            <form
              onSubmit={handleRedeemCoupon}
              className="rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border-warm)] p-3.5 space-y-2"
            >
              <label
                htmlFor="upgrade-coupon-input"
                className="flex items-center gap-1.5 text-xs font-bold text-[var(--ink)]"
              >
                <Ticket className="w-4 h-4 text-[var(--brand)] shrink-0" />
                <span>Tem um cupom de 1 mês grátis (R$ 0, sem Pix)?</span>
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="upgrade-coupon-input"
                  type="text"
                  value={couponInput}
                  onChange={(e) => {
                    setCouponInput(e.target.value);
                    if (couponError) setCouponError(null);
                  }}
                  placeholder="Ex.: LANCAMENTO"
                  className="input-field flex-1 px-3.5 min-h-[42px] rounded-xl text-xs sm:text-sm uppercase tracking-[0.06em] font-semibold"
                />
                <button
                  type="submit"
                  disabled={redeemingCoupon}
                  className="btn-ink px-4 min-h-[42px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1.5 shrink-0 disabled:opacity-60"
                >
                  {redeemingCoupon ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Aplicando...</span>
                    </>
                  ) : (
                    <span>Aplicar cupom</span>
                  )}
                </button>
              </div>
              {couponError && (
                <p className="text-[11px] font-semibold text-[var(--danger)]">
                  {couponError}
                </p>
              )}
            </form>

            {/* Explicação transparente do Trial de 7 dias com Pix Recorrente */}
            <div className="rounded-2xl bg-[var(--tint-butter)] border border-[var(--border-warm)] p-3.5 text-xs text-[var(--ink-soft)] leading-relaxed flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[var(--brand)] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[var(--ink)]">Como funcionam os 7 dias grátis:</strong>{" "}
                você autoriza seu Pix Recorrente (ou cartão) agora e <strong>não paga nada hoje</strong>.
                A primeira cobrança só vence daqui a 7 dias — se cancelar antes, não paga nada.
              </div>
            </div>
          </>
        )}

        {/* Escolha entre Anual (60% OFF) e Mensal */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setCycle("yearly")}
            className={`text-left rounded-2xl p-4 border-2 transition-all cursor-pointer relative ${
              cycle === "yearly"
                ? "border-[var(--brand)] bg-[var(--brand-soft)]/55 shadow-xs"
                : "border-[var(--border-warm)] bg-[var(--surface)] hover:border-[var(--border-input)]"
            }`}
          >
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--brand)] text-white text-[10px] font-bold uppercase tracking-[0.1em] mb-2">
              <Sparkles className="w-3 h-3" />
              Mais vantajoso · {PLAN_PRICING.pro_yearly.discountPercent}% OFF
            </span>
            <div className="font-display text-lg font-bold text-[var(--ink)]">
              Plano Anual
            </div>
            <p className="text-[11px] text-[var(--ink-muted)] line-through tabular-nums mt-0.5">
              De R$ 49,90/mês
            </p>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className="font-display text-2xl font-bold tabular-nums text-[var(--ink)]">
                R$ 19,90
              </span>
              <span className="text-xs text-[var(--ink-muted)]">/mês</span>
            </div>
            <p className="text-[11px] text-[var(--ink-soft)] mt-1 tabular-nums">
              Cobrança anual de R$ 238,80 (equivale a R$ 19,90/mês)
            </p>
            <p className="text-[11px] font-semibold text-[var(--success)] mt-1.5">
              Economize R$ 360/ano — menos de R$ 0,70/dia
            </p>
          </button>

          <button
            type="button"
            onClick={() => setCycle("monthly")}
            className={`text-left rounded-2xl p-4 border-2 transition-all cursor-pointer ${
              cycle === "monthly"
                ? "border-[var(--brand)] bg-[var(--brand-soft)]/55 shadow-xs"
                : "border-[var(--border-warm)] bg-[var(--surface)] hover:border-[var(--border-input)]"
            }`}
          >
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[var(--surface-subtle)] border border-[var(--border-warm)] text-[var(--ink-soft)] text-[10px] font-bold uppercase tracking-[0.1em] mb-2">
              Sem compromisso anual
            </span>
            <div className="font-display text-lg font-bold text-[var(--ink)]">
              Plano Mensal
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="font-display text-2xl font-bold tabular-nums text-[var(--ink)]">
                R$ 49,90
              </span>
              <span className="text-xs text-[var(--ink-muted)]">/mês</span>
            </div>
            <p className="text-[11px] text-[var(--ink-soft)] mt-1">
              {isPromoTrial ? "Cobrança mensal" : "Cobrança mensal após 7 dias grátis"}
            </p>
            <p className="text-[11px] text-[var(--ink-muted)] mt-1.5">
              Cancele a qualquer momento
            </p>
          </button>
        </div>

        {/* Forma de pagamento */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[var(--ink-soft)]">
            {isPromoTrial
              ? "Como prefere pagar sua assinatura?"
              : "Como prefere cadastrar os 7 dias grátis?"}
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setPaymentMethod("pix")}
              className={`min-h-[42px] px-3 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                paymentMethod === "pix"
                  ? "border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand)]"
                  : "border-[var(--border-warm)] bg-[var(--surface)] text-[var(--ink-soft)]"
              }`}
            >
              Pix Recorrente (Recomendado)
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod("any")}
              className={`min-h-[42px] px-3 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                paymentMethod === "any"
                  ? "border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand)]"
                  : "border-[var(--border-warm)] bg-[var(--surface)] text-[var(--ink-soft)]"
              }`}
            >
              Cartão de crédito ou Pix
            </button>
          </div>
        </div>

        {billing.isGatewayConfigured && (
          <div>
            <label
              htmlFor="upgrade-cpf-cnpj"
              className="block text-xs font-bold text-[var(--ink-soft)] mb-1"
            >
              CPF ou CNPJ (necessário para emissão do Pix Recorrente)
            </label>
            <input
              id="upgrade-cpf-cnpj"
              type="text"
              inputMode="numeric"
              value={cpfCnpj}
              onChange={(e) => setCpfCnpj(e.target.value)}
              placeholder="000.000.000-00"
              className="input-field w-full px-3.5 min-h-[44px] rounded-xl text-sm"
            />
          </div>
        )}

        {/* O que está incluído */}
        <div className="rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border-warm)] p-3.5 space-y-1.5">
          <p className="text-[11px] uppercase tracking-[0.12em] font-bold text-[var(--ink-muted)]">
            O que você libera na hora
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[var(--ink)]">
            <li className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-[var(--success)] shrink-0" />
              <span>Pedidos ilimitados no mês</span>
            </li>
            <li className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-[var(--success)] shrink-0" />
              <span>Desbloqueio imediato dos pedidos travados</span>
            </li>
            <li className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-[var(--success)] shrink-0" />
              <span>Cardápio com fotos e cores próprias</span>
            </li>
            <li className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-[var(--success)] shrink-0" />
              <span>Cobrança de sinal 50% no WhatsApp</span>
            </li>
          </ul>
        </div>

        {error && (
          <div className="rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] text-[#991B1B] px-3.5 py-2.5 text-xs font-semibold">
            {error}
          </div>
        )}
      </div>
    </BottomSheetModal>
  );
}
