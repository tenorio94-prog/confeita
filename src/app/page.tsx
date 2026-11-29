import Link from "next/link";
import { ArrowRight, CalendarCheck2, Check, MessageCircle, Store } from "lucide-react";
import { ConfeitaLogo } from "@/components/BrandMark";
import { AtelierStamp, TicketNotchDivider } from "@/components/ui/AtelierArt";
import { EditorialStorySection } from "@/components/ui/EditorialStorySection";
import { HeroParallaxCard } from "@/components/ui/HeroParallaxCard";
import { OvenSpectrumBand } from "@/components/ui/OvenSpectrumBand";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";
import { ScrollProgressBar } from "@/components/ui/ScrollProgressBar";
import { formatBRL } from "@/lib/format";
import { getActiveTenant } from "@/lib/tenant";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const tenant = await getActiveTenant();

  return (
    <div className="min-h-screen flex flex-col paper-grain">
      <ScrollProgressBar />

      {/* Header translúcido Papel Manteiga */}
      <header className="sticky top-0 z-30 bg-[var(--bg-page)]/92 backdrop-blur-md border-b border-[var(--border-warm)]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <Link href="/" className="rounded-xl">
            <ConfeitaLogo size="md" />
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm text-[var(--ink-muted)] font-medium">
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
            <Link
              href={`/${tenant.slug}`}
              className="hover:text-[var(--ink)] transition-colors"
            >
              Catálogo exemplo
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href={`/${tenant.slug}`}
              className="hidden sm:inline-flex btn-ghost px-4 min-h-[40px] rounded-[10px] text-xs font-bold items-center"
            >
              Ver vitrine
            </Link>
            <Link
              href="/painel"
              className="btn-brand px-4 min-h-[40px] rounded-[10px] text-xs font-bold inline-flex items-center"
            >
              Abrir painel
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* ==================== HERO ==================== */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-10 pb-16 sm:pt-16 sm:pb-24 overflow-x-clip">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div
                className="hero-reveal flex items-center gap-3"
                style={{ "--delay": "0ms" } as React.CSSProperties}
              >
                <span className="editorial-index text-[var(--brand)]">
                  Ateliê digital · Encomendas artesanais
                </span>
                <span className="h-px flex-1 bg-[var(--border-warm)] hidden sm:block" />
              </div>

              <h1 className="font-display text-[clamp(2.65rem,5vw,4.65rem)] font-bold tracking-[-0.03em] leading-[0.98] text-[var(--ink)]">
                <span className="block overflow-hidden pb-[0.1em] -mb-[0.1em]">
                  <span
                    className="masked-line-hero block"
                    style={{ "--line-delay": "40ms" } as React.CSSProperties}
                  >
                    Sua confeitaria
                  </span>
                </span>
                <span className="block overflow-hidden pb-[0.1em] -mb-[0.1em]">
                  <span
                    className="masked-line-hero block"
                    style={{ "--line-delay": "110ms" } as React.CSSProperties}
                  >
                    organizada do
                  </span>
                </span>
                <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em]">
                  <span
                    className="masked-line-hero block"
                    style={{ "--line-delay": "180ms" } as React.CSSProperties}
                  >
                    <em className="italic font-normal text-[var(--brand)]">
                      orçamento à entrega
                    </em>
                    .
                  </span>
                </span>
              </h1>

              <p
                style={{ "--delay": "220ms" } as React.CSSProperties}
                className="hero-reveal text-base sm:text-lg text-[var(--ink-soft)] leading-relaxed max-w-xl"
              >
                Chega de caçar recheio, data e comprovante de sinal perdidos no
                WhatsApp. No{" "}
                <strong className="font-semibold text-[var(--ink)]">
                  Confeita
                </strong>
                , sua cliente escolhe no seu link e a encomenda já cai
                organizada na sua agenda de produção.
              </p>

              <div
                style={{ "--delay": "280ms" } as React.CSSProperties}
                className="hero-reveal flex flex-wrap items-center gap-3 pt-1"
              >
                <Link
                  href="/painel"
                  className="group/cta btn-brand px-6 min-h-[48px] rounded-[10px] text-sm font-bold inline-flex items-center gap-2"
                >
                  <span>Explorar o painel</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-150 ease-out group-hover/cta:translate-x-[3px]" />
                </Link>
                <Link
                  href={`/${tenant.slug}`}
                  className="btn-ghost px-5 min-h-[48px] rounded-[10px] text-sm font-bold inline-flex items-center gap-2"
                >
                  <Store className="w-4 h-4 text-[var(--brand)]" />
                  <span>Ver catálogo exemplo</span>
                </Link>
              </div>

              <div
                style={{ "--delay": "340ms" } as React.CSSProperties}
                className="hero-reveal pt-4 border-t border-[var(--border-warm)] flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-[var(--ink-soft)]"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-[var(--success)]" />
                  Limite diário de produção
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-[var(--success)]" />
                  Controle de sinal Pix (50%)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-[var(--success)]" />
                  Histórico de alergias e sabores
                </span>
              </div>
            </div>

            {/* Foto do ateliê + Comanda picotada sobre grade hairline de receitas */}
            <div className="lg:col-span-6 relative">
              <div
                aria-hidden="true"
                className="hero-recipe-grid pointer-events-none absolute inset-0 sm:-inset-5 rounded-3xl"
              />
              <AtelierStamp
                variant="circular"
                spin
                color="var(--brand)"
                className="hidden sm:block absolute -top-5 -right-4 z-20 pointer-events-none bg-[var(--bg-page)]/90 rounded-full"
              />
              <div className="relative z-10 rounded-3xl overflow-hidden surface-editorial bg-[var(--surface)]">
                <div className="relative overflow-hidden hero-img-clip">
                  <img
                    src="/images/hero-atelie.jpg"
                    alt="Confeiteira finalizando bolo artesanal com framboesas frescas e suspiros"
                    className="hero-img-scale w-full aspect-[4/3] object-cover object-top ring-1 ring-black/5"
                  />
                  <div className="hidden sm:block absolute inset-0 bg-gradient-to-t from-[oklch(0.22_0.02_255_/_40%)] via-transparent to-transparent" />
                  <div className="hidden sm:flex absolute bottom-4 left-4 right-4 items-end justify-between gap-3">
                    <HeroParallaxCard className="max-w-sm w-full">
                      <div className="comanda-ticket bg-[var(--surface)]/98 rounded-2xl p-4 max-w-sm w-full overflow-hidden">
                        <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.1em]">
                          <span className="font-semibold tabular-nums whitespace-nowrap text-[var(--ink-muted)]">
                            Comanda Nº #CF-1042 · Hoje 15:00
                          </span>
                          <span className="stub-stamp stub-stamp-paid">
                            <span className="tag-dot" />
                            Sinal 50%
                          </span>
                        </div>
                        <p className="font-display text-base font-bold mt-2 text-[var(--ink)]">
                          Camila Ferreira — Bolo 2 kg
                        </p>
                        <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                          Baunilha Amanteigada · Ninho com Morango Fresco
                        </p>
                        <TicketNotchDivider notchBg="var(--bg-page)" className="-mx-4 my-2.5" />
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[var(--ink-muted)]">
                            Entrega · Vila Madalena
                          </span>
                          <span className="font-bold tabular-nums whitespace-nowrap text-[var(--ink)]">
                            {formatBRL(218)}
                          </span>
                        </div>
                      </div>
                    </HeroParallaxCard>
                  </div>
                </div>

                {/* Comanda empilhada abaixo da imagem no mobile (< sm) */}
                <div className="sm:hidden p-4 border-t border-[var(--border-warm)] bg-[var(--surface)] overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 text-[10.5px] uppercase tracking-[0.05em]">
                    <span className="font-semibold tabular-nums whitespace-nowrap text-[var(--ink-muted)]">
                      Comanda Nº #CF-1042 · Hoje 15:00
                    </span>
                    <span className="stub-stamp stub-stamp-paid !px-2.5 !py-0.5 !text-[11px]">
                      <span className="tag-dot" />
                      Sinal 50%
                    </span>
                  </div>
                  <p className="font-display text-base font-bold mt-2 text-[var(--ink)]">
                    Camila Ferreira — Bolo 2 kg
                  </p>
                  <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                    Baunilha Amanteigada · Ninho com Morango Fresco
                  </p>
                  <TicketNotchDivider notchBg="var(--bg-page)" className="-mx-4 my-2.5" />
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--ink-muted)]">
                      Entrega · Vila Madalena
                    </span>
                    <span className="font-bold tabular-nums whitespace-nowrap text-[var(--ink)]">
                      {formatBRL(218)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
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
                  vitrine autoral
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
                  01 / Ritmo da cozinha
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
                02 / Por dentro do ateliê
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
                Testar ao vivo no painel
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

            {/* Mensagens prontas — Bloco cromático Azul Louça profundo */}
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
                  <em className="italic font-normal text-[oklch(0.95_0.03_85)]">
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
                  03 / Vitrine da cliente
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-bold">
                  Sua vitrine com a sua paleta, suas fotos e seu link.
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
                    href={`/${tenant.slug}`}
                    className="btn-tonal px-5 min-h-[44px] rounded-[10px] text-xs font-bold inline-flex items-center"
                  >
                    Abrir vitrine da {tenant.name}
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

        {/* ==================== 04 / CLÍMAX DE CONTRASTE ESCURO ==================== */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-20">
          <RevealOnScroll className="relative overflow-hidden rounded-3xl bg-[var(--surface-espresso)] text-[var(--ink-on-espresso)] paper-grain-dark px-6 py-14 sm:px-14 sm:py-20 text-center space-y-6 shadow-xl">
            <div className="relative z-10 max-w-2xl mx-auto space-y-5">
              <div className="flex items-center justify-center gap-3">
                <span className="h-px w-8 bg-[oklch(0.975_0.006_85_/_25%)]" />
                <span className="text-[11px] uppercase tracking-[0.14em] font-semibold text-[var(--ink-on-espresso-muted)]">
                  04 / Próximo passo
                </span>
                <span className="h-px w-8 bg-[oklch(0.975_0.006_85_/_25%)]" />
              </div>

              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.025em] leading-[1.04]">
                <span className="block overflow-hidden pb-[0.12em] -mb-[0.12em]">
                  <span className="masked-line-scroll block">
                    Pronta para tirar as encomendas{" "}
                    <em className="italic font-normal text-[oklch(0.92_0.025_82)]">
                      do caderninho
                    </em>
                    ?
                  </span>
                </span>
              </h2>

              <p className="text-sm sm:text-base text-[var(--ink-on-espresso-muted)] max-w-lg mx-auto leading-relaxed">
                Experimente agora com a confeitaria de demonstração já carregada
                — crie um pedido no catálogo e acompanhe ele cair na agenda na
                hora.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link
                  href="/painel"
                  className="group/cta bg-[var(--ink-on-espresso)] text-[var(--surface-espresso)] hover:bg-white px-7 min-h-[48px] rounded-[10px] text-sm font-bold inline-flex items-center gap-2 transition-colors duration-150 active:scale-[0.985]"
                >
                  <span>Abrir painel</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-150 ease-out group-hover/cta:translate-x-[3px]" />
                </Link>
                <Link
                  href={`/${tenant.slug}`}
                  className="border border-[oklch(0.975_0.006_85_/_30%)] text-[var(--ink-on-espresso)] hover:bg-[oklch(0.975_0.006_85_/_10%)] px-6 min-h-[48px] rounded-[10px] text-sm font-bold inline-flex items-center transition-colors duration-150 active:scale-[0.985]"
                >
                  Montar pedido no catálogo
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
          <p>
            Confeita · gestão de encomendas e catálogo para confeiteiras
            artesanais.
          </p>
        </div>
      </footer>
    </div>
  );
}
