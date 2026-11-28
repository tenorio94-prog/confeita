import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  Check,
  MessageCircle,
  Store,
} from "lucide-react";
import { ConfeitaLogo } from "@/components/BrandMark";
import { formatBRL } from "@/lib/format";
import { getActiveTenant } from "@/lib/tenant";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const tenant = await getActiveTenant();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Editorial Top Header */}
      <header className="sticky top-0 z-30 bg-[var(--bg-page)]/90 backdrop-blur-md border-b border-[var(--border-soft)]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-4 flex items-center justify-between gap-4">
          <Link href="/" className="focus:outline-none">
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
              className="hidden sm:inline-flex btn-ghost px-3.5 py-2 rounded-xl text-xs font-semibold"
            >
              Ver Vitrine
            </Link>
            <Link
              href="/painel"
              className="btn-brand px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <span>Abrir Painel</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* ==================== EDITORIAL HERO ==================== */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-12 pb-16 sm:pt-18 sm:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand)]">
                Feito para confeiteiras artesanais
              </p>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.35rem] font-semibold tracking-[-0.025em] leading-[1.08] text-[var(--ink)]">
                Sua confeitaria organizada do orçamento à entrega.
              </h1>

              <p className="text-base sm:text-lg text-[var(--ink-muted)] leading-relaxed max-w-xl">
                Chega de caçar recheio, data e comprovante de sinal perdidos no
                WhatsApp. No <strong className="text-[var(--ink)]">Confeita</strong>,
                sua cliente escolhe no seu link da bio e a encomenda já cai
                pronta na sua agenda de produção.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/painel"
                  className="btn-brand px-6 py-3.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 shadow-sm"
                >
                  <span>Explorar o Painel da Confeiteira</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href={`/${tenant.slug}`}
                  className="btn-ghost px-5 py-3.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
                >
                  <Store className="w-4 h-4" style={{ color: "var(--brand)" }} />
                  <span>Ver Catálogo Exemplo</span>
                </Link>
              </div>

              <div className="pt-4 border-t border-[var(--border-warm)] flex flex-wrap gap-x-6 gap-y-2 text-xs text-[var(--ink-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[var(--brand)]" />
                  Limite diário de produção
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[var(--brand)]" />
                  Controle de sinal Pix (50%)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[var(--brand)]" />
                  Histórico de alergias e sabores
                </span>
              </div>
            </div>

            {/* Right Editorial Visual Composition */}
            <div className="lg:col-span-6 relative">
              <div className="relative rounded-[28px] overflow-hidden surface-editorial">
                <img
                  src="/images/hero-atelie.jpg"
                  alt="Confeiteira finalizando bolo artesanal com framboesas frescas e suspiros"
                  className="w-full aspect-[4/3] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#24191C]/45 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                  <div className="bg-[var(--surface)]/95 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-[var(--border-warm)] max-w-sm w-full">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold text-[var(--ink-muted)]">
                        #CF-1042 · Hoje, 15:00
                      </span>
                      <span className="px-2 py-0.5 rounded-full font-semibold badge-pronto">
                        Sinal 50% pago
                      </span>
                    </div>
                    <p className="font-display text-base font-semibold mt-1 text-[var(--ink)]">
                      Camila Ferreira — Bolo 2 kg
                    </p>
                    <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                      Baunilha Amanteigada · Ninho com Morango Fresco
                    </p>
                    <div className="mt-2.5 pt-2 border-t border-[var(--border-soft)] flex items-center justify-between text-xs">
                      <span className="text-[var(--ink-muted)]">
                        Entrega · Vila Madalena
                      </span>
                      <span className="font-bold tabular-nums text-[var(--ink)]">
                        {formatBRL(218)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== 3-STEP EDITORIAL SPREAD ==================== */}
        <section
          id="como-funciona"
          className="border-y border-[var(--border-warm)] bg-[var(--surface)]/75"
        >
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
            <div className="max-w-xl mb-12">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand)]">
                Fluxo sem atrito
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.02em] mt-2">
                Do link na bio até a entrega sem perder um detalhe.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
              {[
                {
                  num: "01",
                  title: "Sua vitrine com a sua cara",
                  body: "Coloque confeita.app/sua-doceria na bio do Instagram. A cliente escolhe peso, massa, recheio, tema e a data desejada sem você digitar a tabela 20 vezes por dia.",
                },
                {
                  num: "02",
                  title: "Pedido organizado no WhatsApp",
                  body: "Ao finalizar, o pedido chega estruturado no seu WhatsApp e entra automaticamente na coluna Orçamento do painel — pronto para você enviar o Pix do sinal em 1 clique.",
                },
                {
                  num: "03",
                  title: "Agenda com limite de cozinha",
                  body: "Defina quantas encomendas cabem no seu dia. O Confeita mostra os dias cheios, alertas de alergias e o histórico completo de sabores de cada cliente.",
                },
              ].map((step) => (
                <div
                  key={step.num}
                  className="pt-5 border-t border-[var(--border-warm)] space-y-2.5"
                >
                  <span className="font-mono text-xs font-semibold text-[var(--brand)]">
                    {step.num}
                  </span>
                  <h3 className="font-display text-xl font-semibold">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                    {step.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ==================== POR DENTRO DO PRODUTO ==================== */}
        <section
          id="por-dentro"
          className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 space-y-12"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand)]">
                Por dentro do Confeita
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.02em] mt-2">
                Pensado para a rotina real de quem vive entre forno e atendimento.
              </h2>
            </div>
            <Link
              href="/painel"
              className="text-sm font-semibold text-[var(--brand)] hover:underline inline-flex items-center gap-1"
            >
              <span>Testar tudo ao vivo agora</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Feature 1: Wide Spotlight */}
            <div className="lg:col-span-7 surface-editorial rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand)]">
                  <CalendarCheck2 className="w-4 h-4" />
                  Agenda & Produção
                </span>
                <h3 className="font-display text-2xl font-semibold">
                  Saiba exatamente o que assar hoje e o quanto falta receber.
                </h3>
                <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                  Visualize os próximos 7 dias com barra de lotação, filtre por
                  entrega ou retirada e avance encomendas de Orçamento até
                  Entregue sem planilhas.
                </p>
              </div>
              <div className="grid grid-cols-3 gap-3 pt-2">
                {[
                  { day: "Hoje", count: "2/5", label: "Camila · Patrícia", active: true },
                  { day: "Amanhã", count: "1/5", label: "Lucas (Kit M)", active: false },
                  { day: "Segunda", count: "2/5", label: "Fernanda · Juliana", active: false },
                ].map((d) => (
                  <div
                    key={d.day}
                    className={`rounded-2xl p-3.5 border ${
                      d.active
                        ? "border-[var(--brand)] bg-[var(--brand-soft)]/50"
                        : "border-[var(--border-warm)] bg-[var(--bg-page)]"
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold">{d.day}</span>
                      <span className="font-mono text-[var(--ink-muted)]">
                        {d.count}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--ink-muted)] mt-2 truncate">
                      {d.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Feature 2: WhatsApp & Signals */}
            <div className="lg:col-span-5 surface-spotlight rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F3D6DE]">
                  <MessageCircle className="w-4 h-4" />
                  Mensagens prontas
                </span>
                <h3 className="font-display text-2xl font-semibold text-[#FAF6F1]">
                  Cobrança de sinal e aviso de bolo pronto em 1 clique.
                </h3>
                <p className="text-sm text-[#E7D8DD] leading-relaxed">
                  O Confeita gera a mensagem certa para cada etapa — já com sua
                  chave Pix, valor exato do sinal de 50% e horário combinado.
                </p>
              </div>

              <div className="rounded-2xl bg-white/10 border border-white/15 p-4 text-xs text-[#FAF6F1]/90 leading-relaxed space-y-1.5">
                <p className="font-semibold text-[#F3D6DE]">
                  Mensagem pronta · Orçamento #CF-1045
                </p>
                <p>
                  “Olá Fernanda! Para garantir sua vaga na agenda, o sinal de
                  50% é de <strong>R$ 148,00</strong>. Assim que enviar o
                  comprovante já deixo confirmadinho!”
                </p>
              </div>
            </div>

            {/* Feature 3: Storefront Showcase */}
            <div className="lg:col-span-12 surface-editorial rounded-3xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
              <div className="md:col-span-5 p-6 sm:p-8 flex flex-col justify-center space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--brand)]">
                  Catálogo Personalizável
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold">
                  Sua vitrine com a sua paleta, suas fotos e seu link.
                </h3>
                <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                  Quando sua cliente entra em{" "}
                  <span className="font-mono text-xs text-[var(--ink)]">
                    /{tenant.slug}
                  </span>
                  , quem brilha é o seu trabalho. Pause itens esgotados ou ajuste
                  preços no painel e o cardápio atualiza na hora.
                </p>
                <div className="pt-2">
                  <Link
                    href={`/${tenant.slug}`}
                    className="btn-brand px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <span>Abrir vitrine da {tenant.name}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
              <div className="md:col-span-7 grid grid-cols-3 gap-2 p-3 bg-[var(--surface-subtle)]/70">
                <img
                  src="/images/bolo-artesanal.jpg"
                  alt="Bolo artesanal decorado"
                  className="w-full h-44 sm:h-56 object-cover rounded-2xl"
                />
                <img
                  src="/images/brigadeiros-gourmet.jpg"
                  alt="Caixa de brigadeiros gourmet"
                  className="w-full h-44 sm:h-56 object-cover rounded-2xl"
                />
                <img
                  src="/images/bento-cake.jpg"
                  alt="Bento cake artesanal"
                  className="w-full h-44 sm:h-56 object-cover rounded-2xl"
                />
              </div>
            </div>
          </div>
        </section>

        {/* ==================== CLOSING CTA ==================== */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-20">
          <div className="surface-card rounded-3xl px-6 py-12 sm:px-12 sm:py-14 text-center space-y-5">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.02em] max-w-xl mx-auto">
              Pronta para tirar as encomendas do caderninho?
            </h2>
            <p className="text-sm sm:text-base text-[var(--ink-muted)] max-w-lg mx-auto">
              Experimente agora mesmo com a confeitaria de demonstração já
              carregada — crie um pedido no catálogo e acompanhe ele cair na
              agenda em tempo real.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/painel"
                className="btn-brand px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
              >
                <span>Entrar no Painel</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href={`/${tenant.slug}`}
                className="btn-ghost px-5 py-3 rounded-xl text-sm font-semibold"
              >
                Montar Pedido no Catálogo
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--border-warm)] bg-[var(--surface)]/70">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--ink-muted)]">
          <ConfeitaLogo size="sm" />
          <p>
            Gestão de encomendas e catálogo online para confeiteiras artesanais.
          </p>
        </div>
      </footer>
    </div>
  );
}
