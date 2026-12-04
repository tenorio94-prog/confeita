import Link from "next/link";
import { ArrowRight, CalendarCheck2, MessageCircle } from "lucide-react";
import { ConfeitaLogo } from "@/components/BrandMark";
import { HeroAtelierMirror } from "@/components/HeroAtelierMirror";
import { HeroLanding } from "@/components/HeroLanding";
import { LandingPricingSection } from "@/components/LandingPricingSection";
import { EditorialStorySection } from "@/components/ui/EditorialStorySection";
import { OvenSpectrumBand } from "@/components/ui/OvenSpectrumBand";
import { ScrollProgressBar } from "@/components/ui/ScrollProgressBar";
import { getSessionFromServerCookies } from "@/lib/auth";

export const dynamic = "force-dynamic";

const DEMO_NAME = "Doceria da Marina";
const DEMO_SLUG = "doceria-marina";

export default async function LandingPage() {
  const session = await getSessionFromServerCookies();

  return (
    <div className="min-h-screen flex flex-col paper-grain overflow-x-clip">
      <ScrollProgressBar />

      {/* Header enxuto */}
      <header className="sticky top-0 z-30 bg-[var(--bg-page)]/92 backdrop-blur-md border-b border-[#7A2E1C]/12">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-8 py-3 flex items-center justify-between gap-2 sm:gap-4">
          <Link href="/" className="rounded-xl shrink-0">
            <span className="sm:hidden">
              <ConfeitaLogo size="sm" />
            </span>
            <span className="hidden sm:inline-flex">
              <ConfeitaLogo size="md" />
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm text-[#4A3B35] font-medium">
            <a
              href="#como-funciona"
              className="hover:text-[var(--ink)] transition-colors"
            >
              Como funciona
            </a>
            <a
              href="#planos"
              className="hover:text-[var(--ink)] transition-colors"
            >
              Planos
            </a>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {session ? (
              <Link
                href="/painel"
                className="btn-brand !shadow-none px-3.5 sm:px-4 min-h-[40px] rounded-[10px] text-xs font-bold inline-flex items-center"
              >
                Meu painel
              </Link>
            ) : (
              <>
                <Link
                  href="/entrar?mode=login"
                  className="btn-secondary-warm px-2.5 sm:px-3.5 min-h-[40px] rounded-[10px] text-xs font-bold inline-flex items-center"
                >
                  Entrar
                </Link>
                <Link
                  href="/entrar?mode=register"
                  className="btn-brand !shadow-none px-3.5 sm:px-4 min-h-[40px] rounded-[10px] text-xs font-bold inline-flex items-center"
                >
                  Criar grátis
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* ==================== DOBRA 1: HERO EDITORIAL ==================== */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-8 pb-16 sm:pt-14 sm:pb-20 lg:py-24 overflow-x-clip">
          <HeroLanding />
        </section>

        {/* ==================== DOBRA 2: SIMULADOR INTERATIVO ==================== */}
        <section
          id="simulador"
          className="scroll-mt-20 border-y border-[#7A2E1C]/10 bg-[#F5EFE7]"
        >
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20 lg:py-24">
            <HeroAtelierMirror demoSlug={DEMO_SLUG} />
          </div>
        </section>

        {/* ==================== 01 / COMO FUNCIONA NA PRÁTICA (ZIGUE-ZAGUE) ==================== */}
        <section
          id="como-funciona"
          className="max-w-6xl mx-auto px-5 sm:px-8 py-20 lg:py-28 space-y-14"
        >
          <div className="max-w-2xl space-y-3">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold tracking-[0.12em] uppercase text-[#6E564C]">
                01 / Como funciona na prática
              </span>
              <span className="h-px flex-1 bg-[#7A2E1C]/12" />
            </div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.06] text-[var(--ink)]">
              Do link na bio até a entrega sem perder um detalhe.
            </h2>
          </div>

          <EditorialStorySection
            tenantName={DEMO_NAME}
            tenantSlug={DEMO_SLUG}
          />
        </section>

        {/* ==================== 02 / POR DENTRO DO PAINEL ==================== */}
        <section
          id="por-dentro"
          className="border-y border-[#7A2E1C]/10 bg-[#F5EFE7]"
        >
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-20 lg:py-28 space-y-10">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold tracking-[0.12em] uppercase text-[#6E564C]">
                  02 / Por dentro do painel
                </span>
                <span className="h-px flex-1 bg-[#7A2E1C]/12" />
              </div>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.06] max-w-2xl text-[var(--ink)]">
                  Pensado para a rotina real entre forno e atendimento.
                </h2>
                <Link
                  href="/painel"
                  className="btn-secondary-warm px-5 min-h-[48px] rounded-[12px] text-xs font-bold inline-flex items-center"
                >
                  Ver painel de exemplo
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Agenda & Produção */}
              <div className="lg:col-span-7 bg-white rounded-3xl border border-[#7A2E1C]/12 shadow-[0_12px_28px_-14px_rgba(110,45,28,0.12)] p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6E564C]">
                    <CalendarCheck2 className="w-4 h-4" />
                    Agenda e produção
                  </span>
                  <h3 className="font-display text-2xl font-bold text-[var(--ink)]">
                    Saiba exatamente o que assar hoje e quanto falta receber.
                  </h3>
                  <p className="text-sm text-[#4A3B35] leading-relaxed">
                    Veja os próximos 7 dias com lotação diária, filtre por
                    entrega ou retirada e avance encomendas de Orçamento até
                    Entregue sem planilhas.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 pt-1">
                  {[
                    {
                      day: "Hoje",
                      count: "2/5",
                      pct: 40,
                      color: "#2F5D46",
                      label: "Camila · Patrícia",
                      active: true,
                    },
                    {
                      day: "Amanhã",
                      count: "4/5",
                      pct: 80,
                      color: "#B45309",
                      label: "Lucas · Ana · Bruna · Rita",
                      active: false,
                    },
                    {
                      day: "Sábado",
                      count: "5/5",
                      pct: 100,
                      color: "#991B1B",
                      label: "Agenda fechada",
                      active: false,
                    },
                  ].map((d) => (
                    <div
                      key={d.day}
                      className={`rounded-2xl p-3.5 border ${
                        d.active
                          ? "border-[#7A2E1C]/30 bg-white"
                          : "border-[#7A2E1C]/12 bg-[#FAF6F0]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span
                          className={`font-bold ${
                            d.active ? "text-[#1A1816]" : "text-[#4A3B35]"
                          }`}
                        >
                          {d.day}
                        </span>
                        <span className="tabular-nums whitespace-nowrap font-semibold text-[#6E564C]">
                          {d.count}
                        </span>
                      </div>
                      <p className="text-xs text-[#6E564C] mt-1.5 truncate">
                        {d.label}
                      </p>
                      <div className="mt-2.5 h-1.5 w-full rounded-full overflow-hidden bg-[#E8E0D5]">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${d.pct}%`,
                            backgroundColor: d.color,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Mensagens prontas — Cacau profundo neutro */}
              <div className="lg:col-span-5 rounded-3xl bg-[#241B18] text-[#FAF6F0] border border-[#7A2E1C]/20 shadow-[0_14px_30px_-14px_rgba(36,27,24,0.3)] p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-2.5">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/12 text-[#FAF6F0]">
                    <MessageCircle className="w-3.5 h-3.5" />
                    Mensagens prontas
                  </span>
                  <h3 className="font-display text-2xl font-bold text-white leading-snug">
                    Cobrança de sinal e aviso de bolo pronto em 1 toque.
                  </h3>
                  <p className="text-sm text-[#E7DDD3] leading-relaxed">
                    O Confeita gera a mensagem certa para cada etapa — já com
                    sua chave Pix, valor exato do sinal de 50% e horário
                    combinado.
                  </p>
                </div>

                <div className="rounded-2xl bg-white/10 border border-white/15 p-4 text-xs text-[#F5EDE4] leading-relaxed space-y-1.5">
                  <p className="font-bold text-white tabular-nums">
                    Orçamento #CF-1045 · Fernanda Costa
                  </p>
                  <p>
                    “Olá Fernanda! Para garantir sua vaga na agenda, o sinal de
                    50% é de <strong className="text-white">R$ 148,00</strong>{" "}
                    na chave{" "}
                    <strong className="text-white">
                      marina@doceriamarina.com.br
                    </strong>
                    .”
                  </p>
                </div>
              </div>

              {/* 03 / Seu cardápio online */}
              <div className="lg:col-span-12 bg-white rounded-3xl border border-[#7A2E1C]/12 shadow-[0_12px_28px_-14px_rgba(110,45,28,0.12)] overflow-hidden grid grid-cols-1 md:grid-cols-12">
                <div className="md:col-span-5 p-6 sm:p-8 flex flex-col justify-center space-y-3">
                  <span className="text-xs font-semibold tracking-[0.12em] uppercase text-[#6E564C]">
                    03 / Seu cardápio online
                  </span>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink)]">
                    Seu cardápio com as suas cores, suas fotos e seu link.
                  </h3>
                  <p className="text-sm text-[#4A3B35] leading-relaxed">
                    Quando sua cliente abre{" "}
                    <span className="font-semibold text-[var(--ink)]">
                      /{DEMO_SLUG}
                    </span>
                    , quem brilha é o seu trabalho. Pause itens esgotados ou
                    ajuste preços no painel e o cardápio atualiza na hora.
                  </p>
                  <div className="pt-2">
                    <a
                      href="#simulador"
                      className="btn-secondary-warm px-5 min-h-[48px] rounded-[12px] text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <span>Testar com o nome da minha confeitaria</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
                <div className="md:col-span-7 grid grid-cols-3 gap-3 p-4 sm:p-5 bg-[#FAF6F0] items-stretch">
                  {[
                    {
                      src: "/images/bolo-artesanal.jpg",
                      alt: "Bolo artesanal decorado",
                    },
                    {
                      src: "/images/brigadeiros-gourmet.jpg",
                      alt: "Caixa de brigadeiros gourmet",
                    },
                    {
                      src: "/images/bento-cake.jpg",
                      alt: "Bento cake artesanal",
                    },
                  ].map((img) => (
                    <div
                      key={img.src}
                      className="overflow-hidden rounded-2xl border border-[#7A2E1C]/12 bg-white"
                    >
                      <img
                        src={img.src}
                        alt={img.alt}
                        className="w-full aspect-[4/3] md:aspect-auto md:h-full md:min-h-[260px] object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== 04 / PLANOS ==================== */}
        <LandingPricingSection />

        {/* ==================== 05 / BANNER FINAL HUMANO ==================== */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-20 lg:pb-28">
          <div className="rounded-3xl bg-[#2B1F1B] text-[#FAF6F0] border border-[#7A2E1C]/25 shadow-[0_18px_40px_-16px_rgba(43,31,27,0.35)] overflow-hidden p-6 sm:p-10 lg:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-7 space-y-5 text-left">
                <span className="inline-block text-xs font-semibold uppercase tracking-[0.14em] text-[#D7C9BE]">
                  05 / Próximo passo
                </span>

                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.06] text-white">
                  Pronta para tirar as encomendas do caderninho?
                </h2>

                <p className="text-sm sm:text-base text-[#E5D9CF] max-w-lg leading-relaxed">
                  Teste agora com o nome da sua confeitaria em 30 segundos e
                  veja a comanda chegar pronta para o seu WhatsApp.
                </p>

                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-2">
                  <a
                    href="#simulador"
                    className="group/cta btn-brand px-6 min-h-[48px] rounded-[12px] text-sm font-bold inline-flex items-center justify-center gap-2"
                  >
                    <span>Testar com o nome da minha confeitaria</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-150 ease-out group-hover/cta:translate-x-[3px]" />
                  </a>
                  <Link
                    href="/painel"
                    className="border border-[#FAF6F0]/30 text-[#FAF6F0] hover:bg-[#FAF6F0]/10 px-6 min-h-[48px] rounded-[12px] text-sm font-bold inline-flex items-center justify-center transition-colors duration-150"
                  >
                    Ver painel de exemplo
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 relative">
                <div className="relative rounded-2xl overflow-hidden border border-white/12 bg-[#3A2B26]">
                  <img
                    src="/images/cta-confeiteira.jpg"
                    alt="Confeiteira artesanal sorrindo segurando bolo decorado"
                    className="w-full aspect-[4/3] object-cover object-center"
                  />
                  <div className="absolute bottom-3 left-3 max-w-[calc(100%-24px)] bg-white/95 backdrop-blur-sm text-[#1A1816] rounded-xl px-3.5 py-2 shadow-[0_12px_28px_-14px_rgba(20,12,10,0.45)] flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="w-2.5 h-2.5 rounded-full bg-[#2F5D46] shrink-0"
                    />
                    <span className="text-xs font-bold tabular-nums truncate">
                      Comanda #CF-1045 · Pronto para entrega
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <OvenSpectrumBand />

      <footer className="border-t border-[#7A2E1C]/12 bg-[var(--surface)]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 flex flex-wrap items-center justify-between gap-4 text-xs text-[#6E564C]">
          <ConfeitaLogo size="sm" />
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/termos"
              className="hover:text-[var(--ink)] underline underline-offset-2"
            >
              Termos de Uso
            </Link>
            <Link
              href="/privacidade"
              className="hover:text-[var(--ink)] underline underline-offset-2"
            >
              Privacidade (LGPD)
            </Link>
          </div>
          <p>
            Confeita · gestão de encomendas e catálogo para confeiteiras
            artesanais.
          </p>
        </div>
      </footer>
    </div>
  );
}
