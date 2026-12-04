"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";

export function LandingPricingSection() {
  const [cycle, setCycle] = useState<"yearly" | "monthly">("yearly");

  return (
    <section id="planos" className="max-w-6xl mx-auto px-5 sm:px-8 pb-16 sm:pb-20 space-y-8">
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <span className="editorial-index text-[var(--brand)]">
            04 / Planos sem pegadinha
          </span>
          <span className="h-px flex-1 bg-[var(--border-warm)]" />
        </div>
        <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-[1.06] max-w-2xl">
          Comece grátis — e só pague quando sua cozinha estiver lotada.
        </h2>
        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <p className="text-sm text-[var(--ink-soft)] max-w-xl">
            Sem taxa escondida e sem fidelidade. Escolha entre pagamento anual com desconto ou mensal:
          </p>
          <div
            role="group"
            aria-label="Escolha o tipo de cobrança"
            className="inline-grid grid-cols-2 p-1 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-warm)]"
          >
            <button
              type="button"
              onClick={() => setCycle("yearly")}
              className={`px-3.5 min-h-[38px] rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                cycle === "yearly"
                  ? "bg-white text-[var(--ink)] shadow-xs"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              Anual (60% OFF)
            </button>
            <button
              type="button"
              onClick={() => setCycle("monthly")}
              className={`px-3.5 min-h-[38px] rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                cycle === "monthly"
                  ? "bg-white text-[var(--ink)] shadow-xs"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              Mensal
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="surface-card rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <span className="inline-flex px-3 py-1 rounded-full text-xs font-bold bg-[var(--surface-subtle)] text-[var(--ink-soft)]">
              Para começar
            </span>
            <h3 className="font-display text-2xl font-bold text-[var(--ink)]">
              Plano Grátis
            </h3>
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-4xl font-bold tabular-nums text-[var(--ink)]">
                R$ 0
              </span>
              <span className="text-xs text-[var(--ink-muted)]">/mês para sempre</span>
            </div>
            <p className="text-sm text-[var(--ink-soft)] leading-relaxed">
              Até <strong>10 encomendas por mês</strong>, seu link próprio, agenda com limite diário e cobrança de sinal 50% no WhatsApp.
            </p>
          </div>
          <Link
            href="/entrar?mode=register"
            className="btn-ghost w-full min-h-[46px] rounded-[10px] text-sm font-bold inline-flex items-center justify-center"
          >
            Criar conta grátis
          </Link>
        </div>

        <div className="surface-editorial rounded-3xl p-6 sm:p-8 border-2 border-[var(--brand)] flex flex-col justify-between gap-6 relative">
          <div className="space-y-3">
            <span className="inline-flex px-3 py-1 rounded-full text-xs font-bold bg-[var(--brand)] text-white">
              7 dias grátis · {cycle === "yearly" ? "Economize 60% no anual" : "Sem compromisso anual"}
            </span>
            <h3 className="font-display text-2xl font-bold text-[var(--ink)]">
              Plano Profissional
            </h3>
            {cycle === "yearly" ? (
              <div className="space-y-1">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-display text-4xl font-bold tabular-nums text-[var(--ink)]">
                    R$ 19,90
                  </span>
                  <span className="text-sm font-semibold text-[var(--ink-soft)]">
                    /mês
                  </span>
                </div>
                <p className="text-xs font-semibold text-[var(--ink-soft)] tabular-nums">
                  Cobrado anualmente: 12x de R$ 19,90 (R$ 238,80/ano)
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-display text-4xl font-bold tabular-nums text-[var(--ink)]">
                    R$ 49,90
                  </span>
                  <span className="text-sm font-semibold text-[var(--ink-soft)]">
                    /mês
                  </span>
                </div>
                <p className="text-xs font-semibold text-[var(--ink-soft)]">
                  Pagamento mensal · cancele quando quiser
                </p>
              </div>
            )}

            <p className="text-sm font-semibold text-[var(--success)]">
              {cycle === "yearly"
                ? "Menos de R$ 0,70 por dia — mais barato que 1 brigadeiro."
                : "Menos que 1 bolo simples por mês para organizar toda sua cozinha."}
            </p>
            <p className="text-sm text-[var(--ink-soft)] leading-relaxed">
              Pedidos ilimitados, fotos próprias no cardápio, alertas de alergia e histórico completo de clientes.
            </p>
            <div className="rounded-xl bg-[var(--tint-butter)] border border-[var(--border-warm)] px-3.5 py-2.5 text-xs font-semibold text-[var(--ink)] flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[var(--brand)] shrink-0 mt-0.5" />
              <span>
                Você não paga nada hoje · 7 dias grátis com Pix Recorrente ou cartão · Cancele em 1 mensagem no WhatsApp antes dos 7 dias.
              </span>
            </div>
          </div>
          <Link
            href="/entrar?mode=register"
            className="btn-brand w-full min-h-[46px] rounded-[10px] text-sm font-bold inline-flex items-center justify-center gap-2"
          >
            <span>Testar 7 dias grátis</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
