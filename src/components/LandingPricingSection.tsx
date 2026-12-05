import Link from "next/link";
import { ArrowRight, Check, ShieldCheck, Sparkles } from "lucide-react";

export function LandingPricingSection({
  couponCode,
}: {
  couponCode?: string | null;
}) {
  const registerHref = couponCode
    ? `/entrar?mode=register&cupom=${encodeURIComponent(couponCode)}`
    : "/entrar?mode=register";

  return (
    <section
      id="planos"
      className="max-w-6xl mx-auto px-5 sm:px-8 py-20 lg:py-28 space-y-10"
    >
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold tracking-[0.12em] uppercase text-[var(--ink-muted)]">
            04 / Planos sem pegadinha
          </span>
          <span className="h-px flex-1 bg-[#7A2E1C]/12" />
        </div>
        <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.06] max-w-2xl text-[var(--ink)]">
          Comece grátis — e só pague quando sua cozinha estiver lotada.
        </h2>
        <p className="text-sm sm:text-base text-[var(--ink-soft)] max-w-2xl">
          Compare os 3 planos lado a lado. Sem taxa escondida e sem fidelidade:
          escolha o que cabe no momento da sua confeitaria.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
        {/* 1. Plano Grátis */}
        <div className="bg-white rounded-3xl border border-[#7A2E1C]/18 shadow-[0_12px_28px_-14px_rgba(110,45,28,0.12)] p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <span className="inline-flex px-3 py-1 rounded-full text-xs font-bold bg-[#F6EFEA] border border-[#7A2E1C]/12 text-[var(--ink-soft)]">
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
              Ideal para testar com suas primeiras clientes sem gastar nada.
            </p>
            <ul className="space-y-2.5 pt-1 text-xs sm:text-sm text-[var(--ink-soft)]">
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
            href={registerHref}
            className="btn-secondary-warm w-full min-h-[48px] rounded-xl text-sm font-bold inline-flex items-center justify-center"
          >
            Criar conta grátis
          </Link>
        </div>

        {/* 2. Plano Profissional Mensal */}
        <div className="bg-white rounded-3xl border border-[#7A2E1C]/18 shadow-[0_12px_28px_-14px_rgba(110,45,28,0.12)] p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <span className="inline-flex px-3 py-1 rounded-full text-xs font-bold bg-[#F6EFEA] border border-[#7A2E1C]/12 text-[var(--ink-soft)]">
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
                <span className="text-sm font-semibold text-[var(--ink-soft)]">
                  /mês
                </span>
              </div>
              <p className="text-xs font-semibold text-[var(--ink-muted)]">
                Pagamento mês a mês · cancele quando quiser
              </p>
            </div>
            <p className="text-sm text-[var(--ink-soft)] leading-relaxed">
              Para quem prefere pagar mês a mês sem compromisso de 1 ano.
            </p>
            <ul className="space-y-2.5 pt-1 text-xs sm:text-sm text-[var(--ink-soft)]">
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
            href={registerHref}
            className="btn-secondary-warm w-full min-h-[48px] rounded-xl text-sm font-bold inline-flex items-center justify-center gap-1.5"
          >
            <span>Testar mensal 7 dias grátis</span>
          </Link>
        </div>

        {/* 3. Plano Profissional Anual (Protagonista claro com borda terracota) */}
        <div className="bg-white text-[var(--ink)] rounded-3xl p-6 sm:p-7 border-2 border-[var(--brand)] shadow-[0_18px_40px_-18px_rgba(140,59,43,0.22)] flex flex-col justify-between gap-6 relative">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#2F5D46] text-white">
              <Sparkles className="w-3.5 h-3.5" />
              Mais vantajoso · Economize 60%
            </span>
            <h3 className="font-display text-2xl font-bold text-[var(--ink)]">
              Profissional Anual
            </h3>
            <div className="space-y-1">
              <p className="text-xs text-[var(--ink-muted)] line-through tabular-nums">
                De R$ 49,90/mês
              </p>
              <div className="flex items-baseline gap-1.5">
                <span className="font-display text-4xl font-bold tabular-nums text-[var(--ink)]">
                  R$ 19,90
                </span>
                <span className="text-sm font-semibold text-[var(--ink-soft)]">
                  /mês
                </span>
              </div>
              <p className="text-xs font-semibold text-[var(--ink-muted)] tabular-nums">
                Cobrança anual de R$ 238,80 (equivale a R$ 19,90/mês)
              </p>
            </div>

            <p className="text-sm font-semibold text-[var(--success)]">
              Economize R$ 360 por ano — menos de R$ 0,70/dia.
            </p>
            <ul className="space-y-2.5 pt-1 text-xs sm:text-sm text-[var(--ink-soft)]">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#2F5D46] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[var(--ink)]">Encomendas ilimitadas</strong> no mês
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#2F5D46] shrink-0 mt-0.5" />
                <span>Fotos próprias no cardápio e alertas de alergia</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#2F5D46] shrink-0 mt-0.5" />
                <span>Histórico completo de clientes</span>
              </li>
            </ul>
            <div className="rounded-xl bg-[var(--bg-page)] border border-[var(--border-warm)] px-3.5 py-2.5 text-xs font-semibold text-[var(--ink-soft)] flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[#2F5D46] shrink-0 mt-0.5" />
              <span>
                7 dias grátis com Pix Recorrente ou cartão · Cancele em 1
                mensagem no WhatsApp antes dos 7 dias.
              </span>
            </div>
          </div>
          <Link
            href={registerHref}
            className="btn-brand w-full min-h-[48px] rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2"
          >
            <span>Testar anual 7 dias grátis</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </Link>
        </div>
      </div>
    </section>
  );
}
