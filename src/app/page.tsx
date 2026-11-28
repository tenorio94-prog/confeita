import Link from "next/link";
import { CalendarCheck2, Check, MessageCircle, Store } from "lucide-react";
import { ConfeitaLogo } from "@/components/BrandMark";
import { HeroParallaxCard } from "@/components/ui/HeroParallaxCard";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";
import { formatBRL } from "@/lib/format";
import { getActiveTenant } from "@/lib/tenant";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const tenant = await getActiveTenant();

  return (
    <div className="min-h-screen flex flex-col">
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
              className="hidden sm:inline-flex btn-ghost px-4 min-h-[40px] rounded-full text-xs font-bold items-center"
            >
              Ver vitrine
            </Link>
            <Link
              href="/painel"
              className="btn-brand px-4 min-h-[40px] rounded-full text-xs font-bold inline-flex items-center"
            >
              Abrir painel
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* ==================== HERO ==================== */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-10 pb-16 sm:pt-16 sm:pb-22">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p
                className="hero-reveal text-sm font-semibold text-[var(--brand)]"
                style={{ "--delay": "0ms" } as React.CSSProperties}
              >
                Feito para quem vende doces por encomenda
              </p>

              <h1
                style={{ "--delay": "70ms" } as React.CSSProperties}
                className="hero-reveal font-display text-4xl sm:text-5xl lg:text-[3.35rem] font-bold tracking-[-0.025em] leading-[1.08] text-[var(--ink)]">
                Sua confeitaria organizada do orçamento à entrega.
              </h1>

              <p
                style={{ "--delay": "140ms" } as React.CSSProperties}
                className="hero-reveal text-base sm:text-lg text-[var(--ink-soft)] leading-relaxed max-w-xl"
              >
                Chega de caçar recheio, data e comprovante de sinal perdidos no
                WhatsApp. No <strong className="font-semibold text-[var(--ink)]">Confeita</strong>,
                sua cliente escolhe no seu link e a encomenda já cai organizada na
                sua agenda de produção.
              </p>

              <div
                style={{ "--delay": "210ms" } as React.CSSProperties}
                className="hero-reveal flex flex-wrap items-center gap-3 pt-1"
              >
                <Link
                  href="/painel"
                  className="btn-brand px-6 min-h-[48px] rounded-full text-sm font-bold inline-flex items-center"
                >
                  Explorar o painel
                </Link>
                <Link
                  href={`/${tenant.slug}`}
                  className="btn-ghost px-5 min-h-[48px] rounded-full text-sm font-bold inline-flex items-center gap-2"
                >
                  <Store className="w-4 h-4 text-[var(--brand)]" />
                  <span>Ver catálogo exemplo</span>
                </Link>
              </div>

              <div
                style={{ "--delay": "280ms" } as React.CSSProperties}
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

            {/* Foto do ateliê + cartão limpo (empilhado no mobile para não cortar o rosto; sobreposto suavemente no sm+) */}
            <div
              className="hero-reveal lg:col-span-6"
              style={{ "--delay": "140ms" } as React.CSSProperties}
            >
              <div className="rounded-3xl overflow-hidden surface-editorial bg-[var(--surface)]">
                <div className="relative">
                  <img
                    src="/images/hero-atelie.jpg"
                    alt="Confeiteira finalizando bolo artesanal com framboesas frescas e suspiros"
                    className="w-full aspect-[4/3] object-cover object-top ring-1 ring-black/5"
                  />
                  <div className="hidden sm:block absolute inset-0 bg-gradient-to-t from-[oklch(0.22_0.02_255_/_38%)] via-transparent to-transparent" />
                  <div className="hidden sm:flex absolute bottom-4 left-4 right-4 items-end justify-between gap-3">
                    <HeroParallaxCard className="max-w-sm w-full">
                    <div className="bg-[var(--surface)]/96 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-[var(--border-warm)] max-w-sm w-full">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold tabular-nums whitespace-nowrap text-[var(--ink-muted)]">
                          Hoje, 15:00 · #CF-1042
                        </span>
                        <span className="whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-bold badge-pronto">
                          <span className="tag-dot" />
                          Sinal 50% pago
                        </span>
                      </div>
                      <p className="font-display text-base font-bold mt-1.5 text-[var(--ink)]">
                        Camila Ferreira — Bolo 2 kg
                      </p>
                      <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                        Baunilha Amanteigada · Ninho com Morango Fresco
                      </p>
                      <div className="mt-2.5 pt-2 border-t border-[var(--border-warm)] flex items-center justify-between text-xs">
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

                {/* Card empilhado abaixo da imagem no mobile (< sm) */}
                <div className="sm:hidden p-4 border-t border-[var(--border-warm)] bg-[var(--surface)]">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold tabular-nums whitespace-nowrap text-[var(--ink-muted)]">
                      Hoje, 15:00 · #CF-1042
                    </span>
                    <span className="whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-bold badge-pronto">
                      <span className="tag-dot" />
                      Sinal 50% pago
                    </span>
                  </div>
                  <p className="font-display text-base font-bold mt-1.5 text-[var(--ink)]">
                    Camila Ferreira — Bolo 2 kg
                  </p>
                  <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                    Baunilha Amanteigada · Ninho com Morango Fresco
                  </p>
                  <div className="mt-2.5 pt-2 border-t border-[var(--border-warm)] flex items-center justify-between text-xs">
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

        {/* ==================== FLUXO EM 3 ETAPAS ==================== */}
        <section
          id="como-funciona"
          className="border-y border-[var(--border-warm)] bg-[var(--surface)]"
        >
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
            <RevealOnScroll className="max-w-xl mb-12">
              <p className="text-sm font-semibold text-[var(--brand)]">
                Da encomenda à entrega
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.02em] mt-1.5">
                Do link na bio até a entrega sem perder um detalhe.
              </h2>
            </RevealOnScroll>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
              {[
                {
                  num: "1",
                  title: "Sua vitrine com a sua cara",
                  body: "Coloque o link da sua confeitaria na bio do Instagram. A cliente escolhe tamanho, massa, recheio, tema e a data desejada sem você digitar a tabela 20 vezes por dia.",
                },
                {
                  num: "2",
                  title: "Pedido organizado no WhatsApp",
                  body: "Ao finalizar, o pedido chega estruturado no seu WhatsApp e entra automaticamente em Orçamento no painel — pronto para você enviar o Pix do sinal em 1 toque.",
                },
                {
                  num: "3",
                  title: "Agenda com limite de cozinha",
                  body: "Defina quantas encomendas cabem no seu dia. O Confeita mostra os dias cheios, alertas de alergias e o histórico completo de sabores de cada cliente.",
                },
              ].map((step, idx) => (
                <RevealOnScroll
                  key={step.num}
                  delay={idx * 60}
                  className="pt-5 border-t border-[var(--border-warm)] space-y-2.5"
                >
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[var(--brand-soft)] text-[var(--brand)] font-display text-sm font-bold tabular-nums">
                    {step.num}
                  </span>
                  <h3 className="font-display text-xl font-bold">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[var(--ink-soft)] leading-relaxed">
                    {step.body}
                  </p>
                </RevealOnScroll>
              ))}
            </div>
          </div>
        </section>

        {/* ==================== POR DENTRO DO PRODUTO ==================== */}
        <section
          id="por-dentro"
          className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-22 space-y-10"
        >
          <RevealOnScroll className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <p className="text-sm font-semibold text-[var(--brand)]">
                Por dentro do Confeita
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.02em] mt-1.5">
                Pensado para a rotina real entre forno e atendimento.
              </h2>
            </div>
            <Link
              href="/painel"
              className="btn-tonal px-4 min-h-[44px] rounded-full text-xs font-bold inline-flex items-center"
            >
              Testar ao vivo no painel
            </Link>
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
                  { day: "Hoje", count: "2/5", pct: 40, label: "Camila · Patrícia", active: true },
                  { day: "Amanhã", count: "1/5", pct: 20, label: "Lucas (Kit M)", active: false },
                  { day: "Segunda", count: "2/5", pct: 40, label: "Fernanda · Juliana", active: false },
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
                          d.active ? "text-[var(--ink)]" : "text-[var(--ink-soft)]"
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
                        style={{
                          width: `${d.pct}%`,
                          "--bar-delay": `${120 + i * 70}ms`,
                        } as React.CSSProperties}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </RevealOnScroll>

            {/* Mensagens prontas (Porcelana limpa sem borda decorativa espessa) */}
            <RevealOnScroll delay={60} className="lg:col-span-5 surface-workbench rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-[var(--success-soft)] text-[var(--zap)]">
                  <MessageCircle className="w-3.5 h-3.5" />
                  Mensagens prontas
                </span>
                <h3 className="font-display text-2xl font-bold text-[var(--ink)]">
                  Cobrança de sinal e aviso de bolo pronto em 1 toque.
                </h3>
                <p className="text-sm text-[var(--ink-soft)] leading-relaxed">
                  O Confeita gera a mensagem certa para cada etapa — já com sua
                  chave Pix, valor exato do sinal de 50% e horário combinado.
                </p>
              </div>

              <div className="rounded-2xl bg-[var(--bg-page)] border border-[var(--border-warm)] p-4 text-xs text-[var(--ink-soft)] leading-relaxed space-y-1.5">
                <p className="font-bold text-[var(--ink)]">
                  Orçamento #CF-1045 · Fernanda Costa
                </p>
                <p>
                  “Olá Fernanda! Para garantir sua vaga na agenda, o sinal de
                  50% é de <strong className="text-[var(--ink)]">R$ 148,00</strong>.
                  Assim que enviar o comprovante já deixo confirmadinho!”
                </p>
              </div>
            </RevealOnScroll>

            {/* Vitrine Personalizável */}
            <RevealOnScroll delay={120} className="lg:col-span-12 surface-editorial rounded-3xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
              <div className="md:col-span-5 p-6 sm:p-8 flex flex-col justify-center space-y-3">
                <p className="text-xs font-bold text-[var(--brand)]">
                  Catálogo personalizável
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold">
                  Sua vitrine com a sua paleta, suas fotos e seu link.
                </h3>
                <p className="text-sm text-[var(--ink-soft)] leading-relaxed">
                  Quando sua cliente abre{" "}
                  <span className="font-semibold text-[var(--ink)]">
                    /{tenant.slug}
                  </span>
                  , quem brilha é o seu trabalho. Pause itens esgotados ou ajuste
                  preços no painel e o cardápio atualiza na hora.
                </p>
                <div className="pt-2">
                  <Link
                    href={`/${tenant.slug}`}
                    className="btn-tonal px-5 min-h-[44px] rounded-full text-xs font-bold inline-flex items-center"
                  >
                    Abrir vitrine da {tenant.name}
                  </Link>
                </div>
              </div>
              <div className="md:col-span-7 grid grid-cols-3 gap-3 p-4 sm:p-5 bg-[var(--surface-subtle)] items-stretch">
                <img
                  src="/images/bolo-artesanal.jpg"
                  alt="Bolo artesanal decorado"
                  className="w-full aspect-[4/3] md:aspect-auto md:h-full md:min-h-[270px] object-cover rounded-2xl ring-1 ring-black/5"
                />
                <img
                  src="/images/brigadeiros-gourmet.jpg"
                  alt="Caixa de brigadeiros gourmet"
                  className="w-full aspect-[4/3] md:aspect-auto md:h-full md:min-h-[270px] object-cover rounded-2xl ring-1 ring-black/5"
                />
                <img
                  src="/images/bento-cake.jpg"
                  alt="Bento cake artesanal"
                  className="w-full aspect-[4/3] md:aspect-auto md:h-full md:min-h-[270px] object-cover rounded-2xl ring-1 ring-black/5"
                />
              </div>
            </RevealOnScroll>
          </div>
        </section>

        {/* ==================== CLOSING CTA ==================== */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-20">
          <RevealOnScroll className="surface-card rounded-3xl px-6 py-12 sm:px-12 sm:py-14 text-center space-y-5">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.02em] max-w-xl mx-auto">
              Pronta para tirar as encomendas do caderninho?
            </h2>
            <p className="text-sm sm:text-base text-[var(--ink-soft)] max-w-lg mx-auto">
              Experimente agora com a confeitaria de demonstração já carregada —
              crie um pedido no catálogo e acompanhe ele cair na agenda na hora.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/painel"
                className="btn-brand px-6 min-h-[48px] rounded-full text-sm font-bold inline-flex items-center"
              >
                Abrir painel
              </Link>
              <Link
                href={`/${tenant.slug}`}
                className="btn-ghost px-5 min-h-[48px] rounded-full text-sm font-bold inline-flex items-center"
              >
                Montar pedido no catálogo
              </Link>
            </div>
          </RevealOnScroll>
        </section>
      </main>

      <footer className="border-t border-[var(--border-warm)] bg-[var(--surface)]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--ink-muted)]">
          <ConfeitaLogo size="sm" />
          <p>
            Confeita · gestão de encomendas e catálogo para confeiteiras artesanais.
          </p>
        </div>
      </footer>
    </div>
  );
}
