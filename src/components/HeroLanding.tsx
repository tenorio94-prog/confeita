import { ArrowRight, Check } from "lucide-react";

export function HeroLanding() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
      {/* Esquerda: mensagem direta + CTA único que rola até o simulador */}
      <div className="lg:col-span-6 space-y-5">
        <p className="text-xs font-semibold tracking-[0.08em] uppercase text-[#6E564C]">
          Para quem vende bolos e doces pelo WhatsApp
        </p>

        <h1 className="font-display text-[30px] sm:text-5xl lg:text-[54px] font-bold tracking-tight leading-[1.06] text-[var(--ink)]">
          Chega de anotar encomenda no caderninho e se perder no WhatsApp.
        </h1>

        <p className="text-base sm:text-lg text-[#4A3B35] leading-relaxed max-w-lg">
          Crie seu cardápio online grátis, receba pedidos completos com sabor e
          data e cobre os 50% do Pix em 1 toque.
        </p>

        <div className="space-y-3 pt-1">
          <a
            href="#simulador"
            className="group/cta btn-brand w-full sm:w-auto px-7 min-h-[48px] rounded-[12px] text-sm font-bold inline-flex items-center justify-center gap-2"
          >
            <span>Testar com o nome da minha confeitaria</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-150 ease-out group-hover/cta:translate-x-[3px]" />
          </a>

          <p className="text-xs font-medium text-[#4A3B35]">
            Sem cadastro agora · Pronto em 30 segundos · Sua cliente não baixa
            nada
          </p>
        </div>
      </div>

      {/* Direita: fotografia editorial real + apenas 2 micro-cards do Confeita */}
      <div className="lg:col-span-6 relative">
        <div className="relative rounded-3xl overflow-hidden border border-[#7A2E1C]/12 shadow-[0_12px_28px_-14px_rgba(110,45,28,0.16)] bg-[#EFE7DC]">
          <img
            src="/images/hero-confeiteira.jpg"
            alt="Confeiteira artesanal finalizando bolo com frutas frescas em cozinha iluminada"
            className="w-full aspect-[4/3] lg:aspect-[4/3.8] object-cover object-center"
          />

          {/* Micro-card 1 (topo) */}
          <div className="absolute top-3 left-3 sm:top-4 sm:left-4 max-w-[calc(100%-24px)] bg-white/95 backdrop-blur-sm border border-[#7A2E1C]/12 shadow-[0_12px_28px_-14px_rgba(110,45,28,0.18)] rounded-2xl px-3.5 py-2.5 flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-[#E6F3EC] text-[#2F5D46] inline-flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
            </span>
            <span className="text-xs font-bold text-[#1A1816] tabular-nums truncate">
              Sinal de 50% pago · R$ 148,00
            </span>
          </div>

          {/* Micro-card 2 (base) */}
          <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 max-w-[calc(100%-24px)] bg-white/95 backdrop-blur-sm border border-[#7A2E1C]/12 shadow-[0_12px_28px_-14px_rgba(110,45,28,0.18)] rounded-2xl px-3.5 py-2.5 flex items-center gap-2">
            <span
              aria-hidden="true"
              className="w-2.5 h-2.5 rounded-full bg-[#991B1B] shrink-0"
            />
            <span className="text-xs font-bold text-[#1A1816] tabular-nums truncate">
              Sábado: 5/5 vagas · Agenda fechada
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
