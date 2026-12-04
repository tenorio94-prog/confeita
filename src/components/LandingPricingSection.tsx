import Link from "next/link";
import { ArrowRight, Check, ShieldCheck, Sparkles } from "lucide-react";

export function LandingPricingSection() {
  return (
    <section
      id="planos"
      className="max-w-6xl mx-auto px-5 sm:px-8 py-20 lg:py-28 space-y-10"
    >
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold tracking-[0.12em] uppercase text-[#6E564C]">
            04 / Planos sem pegadinha
          </span>
          <span className="h-px flex-1 bg-[#7A2E1C]/12" />
        </div>
        <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.06] max-w-2xl text-[var(--ink)]">
          Comece grátis — e só pague quando sua cozinha estiver lotada.
        </h2>
        <p className="text-sm sm:text-base text-[#4A3B35] max-w-2xl">
          Compare os 3 planos lado a lado. Sem taxa escondida e sem fidelidade:
          escolha o que cabe no momento da sua confeitaria.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
        {/* 1. Plano Grátis */}
        <div className="bg-white rounded-3xl border border-[#7A2E1C]/18 shadow-[0_12px_28px_-14px_rgba(110,45,28,0.12)] p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <span className="inline-flex px-3 py-1 rounded-full text-xs font-bold bg-[#F6EFEA] border border-[#7A2E1C]/12 text-[#4A3B35]">
              Para começar
            </span>
            <h3 className="font-display text-2xl font-bold text-[var(--ink)]">
              Plano Grátis
            </h3>
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-4xl font-bold tabular-nums text-[var(--ink)]">
                R$ 0
              </span>
              <span className="text-xs text-[#6E564C]">/mês para sempre</span>
            </div>
            <p className="text-sm text-[#4A3B35] leading-relaxed">
              Ideal para testar com suas primeiras clientes sem gastar nada.
            </p>
            <ul className="space-y-2.5 pt-1 text-xs sm:text-sm text-[#4A3B35]">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#2F5D46] shrink-0 mt-0.5" />
                <span>
                  Até <strong>10 encomendas por mês</strong>
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#2F5D46] shrink-0 mt-0.5" />
                <span>Link próprio para colocar no Instagram</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#2F5D46] shrink-0 mt-0.5" />
                <span>Agenda com limite diário e envio no WhatsApp</span>
              </li>
            </ul>
          </div>
          <Link
            href="/entrar?mode=register"
            className="btn-secondary-warm w-full min-h-[48px] rounded-[12px] text-sm font-bold inline-flex items-center justify-center"
          >
            Criar conta grátis
          </Link>
        </div>

        {/* 2. Plano Profissional Mensal */}
        <div className="bg-white rounded-3xl border border-[#7A2E1C]/18 shadow-[0_12px_28px_-14px_rgba(110,45,28,0.12)] p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <span className="inline-flex px-3 py-1 rounded-full text-xs font-bold bg-[#F6EFEA] border border-[#7A2E1C]/12 text-[#4A3B35]">
              Sem compromisso anual
            </span>
            <h3 className="font-display text-2xl font-bold text-[var(--ink)]">
              Profissional Mensal
            </h3>
            <div className="space-y-1">
              <div className="flex items-baseline gap-1.5">
                <span className="font-display text-4xl font-bold tabular-nums text-[var(--ink)]">
                  R$ 49,90
                </span>
                <span className="text-sm font-semibold text-[#4A3B35]">
                  /mês
                </span>
              </div>
              <p className="text-xs font-semibold text-[#6E564C]">
                Pagamento mês a mês · cancele quando quiser
              </p>
            </div>
            <p className="text-sm text-[#4A3B35] leading-relaxed">
              Para quem prefere pagar mês a mês sem compromisso de 1 ano.
            </p>
            <ul className="space-y-2.5 pt-1 text-xs sm:text-sm text-[#4A3B35]">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#2F5D46] shrink-0 mt-0.5" />
                <span>
                  <strong>Encomendas ilimitadas</strong> no mês
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#2F5D46] shrink-0 mt-0.5" />
                <span>Fotos próprias, alertas de alergia e histórico</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#2F5D46] shrink-0 mt-0.5" />
                <span>7 dias grátis antes de cobrar</span>
              </li>
            </ul>
          </div>
          <Link
            href="/entrar?mode=register"
            className="btn-secondary-warm w-full min-h-[48px] rounded-[12px] text-sm font-bold inline-flex items-center justify-center gap-1.5"
          >
            <span>Testar mensal 7 dias grátis</span>
          </Link>
        </div>

        {/* 3. Plano Profissional Anual (Protagonista em cacau profundo) */}
        <div className="bg-[#241B18] text-[#FAF6F0] rounded-3xl p-6 sm:p-7 border border-[#7A2E1C]/30 shadow-[0_18px_40px_-16px_rgba(36,27,24,0.38)] flex flex-col justify-between gap-6 relative">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#2F5D46] text-white">
              <Sparkles className="w-3.5 h-3.5" />
              Mais vantajoso · Economize 60%
            </span>
            <h3 className="font-display text-2xl font-bold text-white">
              Profissional Anual
            </h3>
            <div className="space-y-1">
              <p className="text-xs text-[#D7C9BE] line-through tabular-nums">
                De R$ 49,90/mês
              </p>
              <div className="flex items-baseline gap-1.5">
                <span className="font-display text-4xl font-bold tabular-nums text-white">
                  R$ 19,90
                </span>
                <span className="text-sm font-semibold text-[#E7DDD3]">
                  /mês
                </span>
              </div>
              <p className="text-xs font-semibold text-[#D7C9BE] tabular-nums">
                Cobrado anualmente: 12x de R$ 19,90 (R$ 238,80/ano)
              </p>
            </div>

            <p className="text-sm font-semibold text-[#9AE0BC]">
              Economize R$ 360 por ano — menos de R$ 0,70/dia.
            </p>
            <p className="text-sm text-[#E7DDD3] leading-relaxed">
              Pedidos ilimitados, fotos próprias no cardápio, alertas de alergia
              e histórico completo de clientes.
            </p>
            <div className="rounded-xl bg-white/10 border border-white/15 px-3.5 py-2.5 text-xs font-semibold text-[#FAF6F0] flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[#9AE0BC] shrink-0 mt-0.5" />
              <span>
                Você não paga nada hoje · 7 dias grátis com Pix Recorrente ou
                cartão · Cancele em 1 mensagem no WhatsApp antes dos 7 dias.
              </span>
            </div>
          </div>
          <Link
            href="/entrar?mode=register"
            className="btn-brand w-full min-h-[48px] rounded-[12px] text-sm font-bold inline-flex items-center justify-center gap-2"
          >
            <span>Testar anual 7 dias grátis</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
