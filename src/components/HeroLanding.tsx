import { ArrowRight, Calendar, Check } from "lucide-react";

export function HeroLanding() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
      {/* Esquerda: mensagem direta + CTA único que rola até o simulador */}
      <div className="lg:col-span-7 space-y-5">
        <p className="text-xs font-semibold tracking-[0.08em] uppercase text-[var(--ink-muted)]">
          Para quem vende bolos e doces pelo WhatsApp
        </p>

        <h1 className="font-display text-[30px] sm:text-5xl lg:text-[48px] font-bold tracking-tight leading-[1.06] text-[var(--ink)] text-balance">
          Chega de anotar encomenda no caderninho e no WhatsApp.
        </h1>

        <p className="text-base sm:text-lg text-[var(--ink-soft)] leading-relaxed max-w-xl">
          Crie seu cardápio online grátis, receba pedidos completos com sabor e
          data e cobre os 50% do Pix em 1 toque.
        </p>

        <div className="space-y-3 pt-1">
          <a
            href="#simulador"
            className="group/cta btn-brand w-full sm:w-auto px-5 sm:px-7 min-h-[48px] rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2"
          >
            <span>Testar com minha confeitaria</span>
            <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-150 ease-out group-hover/cta:translate-x-[3px]" />
          </a>

          <p className="text-xs font-medium text-[var(--ink-soft)]">
            Sem cadastro agora · Pronto em 30 segundos · Sua cliente não baixa
            nada
          </p>
        </div>
      </div>

      {/* Direita: fotografia editorial real + apenas 2 micro-cards do Confeita */}
      <div className="lg:col-span-5 relative overflow-visible my-6 lg:my-0">
        <div className="relative rounded-3xl overflow-hidden border border-[#7A2E1C]/12 shadow-[0_12px_28px_-14px_rgba(110,45,28,0.16)] bg-[#EFE7DC]">
          <img
            src="/images/hero-confeiteira.jpg"
            alt="Confeiteira artesanal finalizando bolo com frutas frescas em cozinha iluminada"
            className="w-full aspect-[4/3] lg:aspect-[4/4.1] object-cover object-center"
          />
        </div>

        {/* Micro-card 1 (topo esquerdo, saindo parcialmente pela borda superior) */}
        <div className="absolute -top-4 left-2.5 sm:-top-6 sm:left-6 z-10 max-w-[calc(100%-20px)] bg-white border border-[#7A2E1C]/12 shadow-[0_14px_30px_-14px_rgba(110,45,28,0.22)] rounded-2xl px-3 py-2 sm:px-5 sm:py-3.5 flex items-center gap-2.5 sm:gap-3.5">
          <span className="w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-[#E6F3EC] text-[#2F5D46] inline-flex items-center justify-center shrink-0">
            <Check className="w-4 h-4 sm:w-6 sm:h-6 stroke-[2.5]" />
          </span>
          <div className="space-y-0.5 leading-tight">
            <p className="text-xs sm:text-sm font-bold text-[#1A1816]">
              Sinal de 50% pago
            </p>
            <p className="text-[11px] sm:text-[13px] font-semibold text-[#2F5D46] tabular-nums">
              R$ 148,00 no Pix
            </p>
          </div>
        </div>

        {/* Micro-card 2 (base direita, saindo parcialmente pela borda inferior) */}
        <div className="absolute -bottom-4 right-2.5 sm:-bottom-6 sm:right-6 z-10 max-w-[calc(100%-20px)] bg-white border border-[#7A2E1C]/12 shadow-[0_14px_30px_-14px_rgba(110,45,28,0.22)] rounded-2xl px-3 py-2 sm:px-5 sm:py-3.5 flex items-center gap-2.5 sm:gap-3.5">
          <span className="w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-[#FBEAE8] text-[#991B1B] inline-flex items-center justify-center shrink-0">
            <Calendar className="w-4 h-4 sm:w-6 sm:h-6 stroke-[2.2]" />
          </span>
          <div className="space-y-0.5 leading-tight">
            <p className="text-xs sm:text-sm font-bold text-[#1A1816]">
              Agenda fechada
            </p>
            <p className="text-[11px] sm:text-[13px] font-medium text-[var(--ink-muted)] tabular-nums">
              Sábado · 5/5 vagas
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
