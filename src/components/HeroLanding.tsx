import { ArrowRight } from "lucide-react";

export function HeroLanding() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
      {/* Esquerda: mensagem direta + CTA único que rola até o simulador */}
      <div className="lg:col-span-7 space-y-5">
        <h1 className="font-display text-[30px] sm:text-5xl lg:text-[48px] font-bold tracking-tight leading-[1.06] text-[var(--ink)] text-balance">
          Cardápio online e agenda de encomendas para confeiteiras.
        </h1>

        <p className="text-base sm:text-lg text-[var(--ink-soft)] leading-relaxed max-w-xl">
          Receba pedidos completos com massa, recheio e data pelo seu link da
          bio e cobre os 50% do Pix em 1 toque.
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
            Teste grátis agora com o nome da sua confeitaria.
          </p>
        </div>
      </div>

      {/* Direita: fotografia editorial real limpa (sem micro-cards flutuantes) */}
      <div className="lg:col-span-5">
        <div className="relative rounded-3xl overflow-hidden border border-[#7A2E1C]/12 shadow-[0_12px_28px_-14px_rgba(110,45,28,0.16)] bg-[#EFE7DC]">
          <img
            src="/images/hero-confeiteira.jpg"
            alt="Confeiteira artesanal finalizando bolo com frutas frescas em cozinha iluminada"
            width={1200}
            height={896}
            className="w-full aspect-[4/3] lg:aspect-[4/4.1] object-cover object-center"
          />
        </div>
      </div>
    </div>
  );
}
