import Link from "next/link";
import { ArrowRight, CalendarCheck2, MessageCircle } from "lucide-react";
import { ConfeitaLogo } from "@/components/BrandMark";
import { HeroAtelierMirror } from "@/components/HeroAtelierMirror";
import { SandboxStorefrontLink } from "@/components/SandboxStorefrontLink";
import { EditorialStorySection } from "@/components/ui/EditorialStorySection";
import { OvenSpectrumBand } from "@/components/ui/OvenSpectrumBand";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";
import { ScrollProgressBar } from "@/components/ui/ScrollProgressBar";
import { getSessionFromServerCookies } from "@/lib/auth";
import { getActiveTenant } from "@/lib/tenant";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const [tenant, session] = await Promise.all([
    getActiveTenant(),
    getSessionFromServerCookies(),
  ]);

  return (
    <div className="min-h-screen flex flex-col paper-grain overflow-x-clip">
      <ScrollProgressBar />

      {/* Header translúcido Papel Manteiga */}
      <header className="sticky top-0 z-30 bg-[var(--bg-page)]/92 backdrop-blur-md border-b border-[var(--border-warm)]">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-8 py-3 flex items-center justify-between gap-2 sm:gap-4">
          <Link href="/" className="rounded-xl shrink-0">
            <span className="sm:hidden">
              <ConfeitaLogo size="sm" />
            </span>
            <span className="hidden sm:inline-flex">
              <ConfeitaLogo size="md" />
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm text-[var(--ink-soft)] font-medium">
            <a
              href="#como-funciona"
              className="hover:text-[var(--ink)] transition-colors"
            >
              Como funciona
            </a>
            <a
              href="#por-dentro"
              className="hover:text-[var(--ink)] transition-colors"
            >
              Por dentro
            </a>
            <SandboxStorefrontLink
              defaultSlug={tenant.slug}
              className="hover:text-[var(--ink)] transition-colors"
            >
              Catálogo exemplo
            </SandboxStorefrontLink>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {!session && (
              <Link
                href="/entrar?mode=login"
                className="btn-ghost px-2.5 sm:px-3.5 min-h-[40px] rounded-[10px] text-xs font-bold inline-flex items-center"
              >
                Entrar
              </Link>
            )}
            <SandboxStorefrontLink
              defaultSlug={tenant.slug}
              className="hidden sm:inline-flex btn-ghost px-4 min-h-[40px] rounded-[10px] text-xs font-bold items-center"
            >
              Ver cardápio
            </SandboxStorefrontLink>
            <Link
              href="/painel"
              className="btn-brand px-3 sm:px-4 min-h-[40px] rounded-[10px] text-xs font-bold inline-flex items-center"
            >
              {session ? "Meu painel" : "Abrir painel"}
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* ==================== HERO: ESPELHO DO ATELIÊ ==================== */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-8 pb-14 sm:pt-14 sm:pb-20 overflow-x-clip">
          <HeroAtelierMirror demoSlug={tenant.slug} />
        </section>

        {/* ==================== FAIXA TIPOGRÁFICA EDITORIAL (MARQUEE) ==================== */}
        <div
          aria-hidden="true"
          className="w-full overflow-hidden border-t border-[var(--border-warm)] bg-[var(--tint-butter)] py-3 marquee-wrap select-none"
        >
          <div className="marquee-track items-center gap-8 text-[11px] uppercase tracking-[0.16em] font-semibold text-[var(--tint-butter-ink)]">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center gap-8 pr-8 shrink-0">
                <span>Bolos sob encomenda</span>
                <span className="text-[var(--brand)]">✦</span>
                <span className="font-display italic normal-case tracking-normal text-sm font-semibold text-[var(--ink)]">
                  sinal de 50%
                </span>
                <span className="text-[var(--brand)]">✦</span>
                <span>Limite de forno</span>
                <span className="text-[var(--brand)]">✦</span>
                <span className="font-display italic normal-case tracking-normal text-sm font-semibold text-[var(--ink)]">
                  cardápio com a sua cara
                </span>
                <span className="text-[var(--brand)]">✦</span>
                <span>WhatsApp pronto</span>
                <span className="text-[var(--brand)]">✦</span>
                <span className="font-display italic normal-case tracking-normal text-sm font-semibold text-[var(--ink)]">
                  histórico de sabores
                </span>
                <span className="text-[var(--brand)]">✦</span>
              </div>
            ))}
          </div>
        </div>

        {/* ==================== 01 / RITMO DA COZINHA (STICKY SPLIT) ==================== */}
        <section
          id="como-funciona"
          className="border-y border-[var(--border-warm)] bg-[var(--surface-subtle)]"
        >
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-22">
            <RevealOnScroll className="max-w-2xl mb-12 space-y-3">
              <div className="flex items-center gap-3">
                <span className="editorial-index text-[var(--brand)]">
                  01 / Como funciona na prática
                </span>
                <span className="h-px flex-1 bg-[var(--border-warm)]" />
              </div>
              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.025em] leading-[1.04]">
                <span className="block overflow-hidden pb-[0.12em] -mb-[0.12em]">
                  <span className="masked-line-scroll block">
                    Do link na bio até a entrega{" "}
                    <em className="italic font-normal text-[var(--brand)]">
                      sem perder um detalhe
                    </em>
                    .
                  </span>
                </span>
              </h2>
            </RevealOnScroll>

            <EditorialStorySection
              tenantName={tenant.name}
              tenantSlug={tenant.slug}
            />
          </div>
        </section>

        {/* ==================== 02 / POR DENTRO DO ATELIÊ ==================== */}
        <section
          id="por-dentro"
          className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 space-y-10"
        >
          <RevealOnScroll className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="editorial-index text-[var(--brand)]">
                02 / Por dentro do painel
              </span>
              <span className="h-px flex-1 bg-[var(--border-warm)]" />
            </div>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.025em] leading-[1.04] max-w-2xl">
                <span className="block overflow-hidden pb-[0.12em] -mb-[0.12em]">
                  <span className="masked-line-scroll block">
                    Pensado para a rotina real{" "}
                    <em className="italic font-normal text-[var(--brand)]">
                      entre forno e atendimento
                    </em>
                    .
                  </span>
                </span>
              </h2>
              <Link
                href="/painel"
                className="btn-tonal px-5 min-h-[44px] rounded-[10px] text-xs font-bold inline-flex items-center"
              >
                Abrir painel ao vivo
              </Link>
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Agenda & Produção */}
            <RevealOnScroll className="lg:col-span-7 surface-editorial rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--brand)]">
                  <CalendarCheck2 className="w-4 h-4" />
                  Agenda e produção
                </span>
                <h3 className="font-display text-2xl font-bold">
                  Saiba exatamente o que assar hoje e quanto falta receber.
                </h3>
                <p className="text-sm text-[var(--ink-soft)] leading-relaxed">
                  Visualize os próximos 7 dias com lotação diária, filtre por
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
                    label: "Camila · Patrícia",
                    active: true,
                  },
                  {
                    day: "Amanhã",
                    count: "1/5",
                    pct: 20,
                    label: "Lucas (Kit M)",
                    active: false,
                  },
                  {
                    day: "Segunda",
                    count: "2/5",
                    pct: 40,
                    label: "Fernanda · Juliana",
                    active: false,
                  },
                ].map((d, i) => (
                  <div
                    key={d.day}
                    className={`rounded-2xl p-3.5 border ${
                      d.active
                        ? "border-[var(--ink)] bg-[var(--surface)] shadow-xs"
                        : "border-[var(--border-warm)] bg-[var(--bg-page)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span
                        className={`font-bold ${
                          d.active
                            ? "text-[var(--ink)]"
                            : "text-[var(--ink-soft)]"
                        }`}
                      >
                        {d.day}
                      </span>
                      <span className="tabular-nums whitespace-nowrap font-semibold text-[var(--ink-muted)]">
                        {d.count}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--ink-muted)] mt-1.5 truncate">
                      {d.label}
                    </p>
                    <div className="mt-2.5 h-1.5 w-full rounded-full overflow-hidden bg-[var(--border-warm)]">
                      <div
                        className="bar-reveal h-full rounded-full bg-[var(--brand)]"
                        style={
                          {
                            width: `${d.pct}%`,
                            "--bar-delay": `${120 + i * 70}ms`,
                          } as React.CSSProperties
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            </RevealOnScroll>

            {/* Mensagens prontas — Bloco cromático Terracota profundo */}
            <RevealOnScroll
              delay={60}
              className="lg:col-span-5 rounded-3xl bg-[var(--brand)] text-[var(--brand-foreground)] relative overflow-hidden paper-grain-dark p-6 sm:p-8 flex flex-col justify-between gap-6 shadow-lg"
            >
              <div className="relative z-10 space-y-2.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-white/15 text-white">
                  <MessageCircle className="w-3.5 h-3.5" />
                  Mensagens prontas
                </span>
                <h3 className="font-display text-2xl font-bold text-white leading-snug">
                  Cobrança de sinal e aviso de bolo pronto{" "}
                  <em className="italic font-normal text-[#FBF3E0]">
                    em 1 toque
                  </em>
                  .
                </h3>
                <p className="text-sm text-white/85 leading-relaxed">
                  O Confeita gera a mensagem certa para cada etapa — já com sua
                  chave Pix, valor exato do sinal de 50% e horário combinado.
                </p>
              </div>

              <div className="relative z-10 rounded-2xl bg-white/12 border border-white/20 p-4 text-xs text-white/90 leading-relaxed space-y-1.5">
                <p className="font-bold text-white tabular-nums">
                  Orçamento #CF-1045 · Fernanda Costa
                </p>
                <p>
                  “Olá Fernanda! Para garantir sua vaga na agenda, o sinal de
                  50% é de <strong className="text-white">R$ 148,00</strong>.
                  Assim que enviar o comprovante já deixo confirmadinho!”
                </p>
              </div>
            </RevealOnScroll>

            {/* 03 / Vitrine Personalizável */}
            <RevealOnScroll
              delay={120}
              className="lg:col-span-12 surface-editorial rounded-3xl overflow-hidden grid grid-cols-1 md:grid-cols-12"
            >
              <div className="md:col-span-5 p-6 sm:p-8 flex flex-col justify-center space-y-3">
                <span className="editorial-index text-[var(--brand)]">
                  03 / Seu cardápio online
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-bold">
                  Seu cardápio com as suas cores, suas fotos e seu link.
                </h3>
                <p className="text-sm text-[var(--ink-soft)] leading-relaxed">
                  Quando sua cliente abre{" "}
                  <span className="font-semibold text-[var(--ink)]">
                    /{tenant.slug}
                  </span>
                  , quem brilha é o seu trabalho. Pause itens esgotados ou
                  ajuste preços no painel e o cardápio atualiza na hora.
                </p>
                <div className="pt-2">
                  <Link
                    href={`/${tenant.slug}?teste=1`}
                    className="btn-tonal px-5 min-h-[44px] rounded-[10px] text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <span>Testar pedido guiado</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
              <div className="md:col-span-7 grid grid-cols-3 gap-3 p-4 sm:p-5 bg-[var(--surface-subtle)] items-stretch">
                {[
                  {
                    src: "/images/bolo-artesanal.jpg",
                    alt: "Bolo artesanal decorado",
                    delay: "0ms",
                  },
                  {
                    src: "/images/brigadeiros-gourmet.jpg",
                    alt: "Caixa de brigadeiros gourmet",
                    delay: "90ms",
                  },
                  {
                    src: "/images/bento-cake.jpg",
                    alt: "Bento cake artesanal",
                    delay: "180ms",
                  },
                ].map((img) => (
                  <div
                    key={img.src}
                    className="img-clip-frame overflow-hidden rounded-2xl ring-1 ring-black/5 bg-[var(--surface)]"
                    style={{ "--img-delay": img.delay } as React.CSSProperties}
                  >
                    <img
                      src={img.src}
                      alt={img.alt}
                      className="img-clip-media w-full aspect-[4/3] md:aspect-auto md:h-full md:min-h-[270px] object-cover"
                      style={{ "--img-delay": img.delay } as React.CSSProperties}
                    />
                  </div>
                ))}
              </div>
            </RevealOnScroll>
          </div>
        </section>

        {/* ==================== 04 / PLANOS SIMPLES E TRANSPARENTES ==================== */}
        <section id="planos" className="max-w-6xl mx-auto px-5 sm:px-8 pb-16 sm:pb-20 space-y-8">
          <RevealOnScroll className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="editorial-index text-[var(--brand)]">
                04 / Planos sem pegadinha
              </span>
              <span className="h-px flex-1 bg-[var(--border-warm)]" />
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-[1.06] max-w-2xl">
              Comece grátis — e só pague quando sua cozinha estiver lotada.
            </h2>
            <p className="text-sm text-[var(--ink-soft)] max-w-xl">
              Sem taxa escondida e sem fidelidade. Teste o Profissional por 7 dias grátis com Pix Recorrente ou cartão.
            </p>
          </RevealOnScroll>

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
                Criar meu cardápio grátis
              </Link>
            </div>

            <div className="surface-editorial rounded-3xl p-6 sm:p-8 border-2 border-[var(--brand)] flex flex-col justify-between gap-6 relative">
              <div className="space-y-3">
                <span className="inline-flex px-3 py-1 rounded-full text-xs font-bold bg-[var(--brand)] text-white">
                  7 dias grátis · Mais vantajoso (60% OFF no anual)
                </span>
                <h3 className="font-display text-2xl font-bold text-[var(--ink)]">
                  Plano Profissional
                </h3>
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="font-display text-4xl font-bold tabular-nums text-[var(--ink)]">
                    R$ 19,90
                  </span>
                  <span className="text-xs text-[var(--ink-muted)]">
                    /mês no anual (12x) · ou R$ 49,90/mês
                  </span>
                </div>
                <p className="text-sm font-semibold text-[var(--success)]">
                  Menos de R$ 0,70 por dia — mais barato que 1 brigadeiro.
                </p>
                <p className="text-sm text-[var(--ink-soft)] leading-relaxed">
                  Pedidos ilimitados, fotos próprias no cardápio, alertas de alergia e histórico completo de clientes. Cadastre o Pix Recorrente ou cartão e só pague daqui a 7 dias.
                </p>
              </div>
              <Link
                href="/entrar?mode=register"
                className="btn-brand w-full min-h-[46px] rounded-[10px] text-sm font-bold inline-flex items-center justify-center gap-2"
              >
                <span>Começar grátis agora</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* ==================== 05 / CLÍMAX DE CONTRASTE ESCURO ==================== */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-20">
          <RevealOnScroll className="relative overflow-hidden rounded-3xl bg-[var(--surface-espresso)] text-[var(--ink-on-espresso)] paper-grain-dark px-6 py-14 sm:px-14 sm:py-20 text-center space-y-6 shadow-xl">
            <div className="relative z-10 max-w-2xl mx-auto space-y-5">
              <div className="flex items-center justify-center gap-3">
                <span className="h-px w-8 bg-[#FAF6F0]/25" />
                <span className="text-[11px] uppercase tracking-[0.14em] font-semibold text-[var(--ink-on-espresso-muted)]">
                  05 / Próximo passo
                </span>
                <span className="h-px w-8 bg-[#FAF6F0]/25" />
              </div>

              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.025em] leading-[1.04]">
                <span className="block overflow-hidden pb-[0.12em] -mb-[0.12em]">
                  <span className="masked-line-scroll block">
                    Pronta para tirar as encomendas{" "}
                    <em className="italic font-normal text-[#FBF3E0]">
                      do caderninho
                    </em>
                    ?
                  </span>
                </span>
              </h2>

              <p className="text-sm sm:text-base text-[var(--ink-on-espresso-muted)] max-w-lg mx-auto leading-relaxed">
                Simule um pedido em 30 segundos com a sua confeitaria e veja a
                comanda cair pronta na sua agenda.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link
                  href={`/${tenant.slug}?teste=1`}
                  className="group/cta bg-[var(--ink-on-espresso)] text-[var(--surface-espresso)] hover:bg-white px-7 min-h-[48px] rounded-[10px] text-sm font-bold inline-flex items-center gap-2 transition-colors duration-150 active:scale-[0.985]"
                >
                  <span>Receber um pedido de teste</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-150 ease-out group-hover/cta:translate-x-[3px]" />
                </Link>
                <Link
                  href="/painel"
                  className="border border-[#FAF6F0]/30 text-[var(--ink-on-espresso)] hover:bg-[#FAF6F0]/10 px-6 min-h-[48px] rounded-[10px] text-sm font-bold inline-flex items-center transition-colors duration-150 active:scale-[0.985]"
                >
                  Explorar o painel
                </Link>
              </div>
            </div>
          </RevealOnScroll>
        </section>
      </main>

      <OvenSpectrumBand />

      <footer className="border-t border-[var(--border-warm)] bg-[var(--surface)]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--ink-muted)]">
          <ConfeitaLogo size="sm" />
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/termos" className="hover:text-[var(--ink)] underline underline-offset-2">
              Termos de Uso
            </Link>
            <Link href="/privacidade" className="hover:text-[var(--ink)] underline underline-offset-2">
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
