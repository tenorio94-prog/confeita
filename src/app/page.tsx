import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  MessageCircle,
  Smartphone,
  Store,
  Users,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-linen)] text-[var(--ink)]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-warm)] bg-[var(--bg-linen)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/" className="focus:outline-none">
            <BrandMark size="md" />
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-[var(--ink-muted)] md:flex">
            <a href="#como-funciona" className="hover:text-[var(--ink)] transition-colors">
              Como funciona
            </a>
            <a href="#modulos" className="hover:text-[var(--ink)] transition-colors">
              Módulos
            </a>
            <Link href="/mobile" className="hover:text-[var(--ink)] transition-colors">
              Simulador mobile
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/doceria-marina"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[var(--border-warm)] bg-white px-4 py-2 text-sm font-medium text-[var(--ink)] hover:border-[var(--brand)] transition-colors"
            >
              Ver catálogo
            </Link>
            <Link
              href="/painel"
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[var(--brand-dark)] transition-colors"
            >
              Abrir painel
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Assimétrico */}
      <section className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 md:pt-16 md:pb-24">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6 space-y-6">
            <h1 className="font-serif text-4xl font-semibold tracking-tight text-[var(--ink)] sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
              Sua confeitaria organizada do{" "}
              <span className="italic font-normal text-[var(--brand)]">
                orçamento
              </span>{" "}
              à entrega.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[var(--ink-muted)] sm:text-lg">
              Substitua blocos de notas, planilhas soltas e mensagens perdidas no
              WhatsApp por uma agenda com limite diário, controle de sinais via
              Pix, ficha de restrições alimentares e catálogo online com a sua cara.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/painel"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--brand)] px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[var(--brand-dark)] transition-colors"
              >
                Abrir painel da confeiteira
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/doceria-marina"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-warm)] bg-white px-5 py-3.5 text-sm font-semibold text-[var(--ink)] hover:border-[var(--brand)] transition-colors"
              >
                <Store className="h-4 w-4 text-[var(--brand)]" />
                Catálogo Doceria da Marina
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-[var(--ink-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[var(--sage)]" />
                Limite diário automático
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[var(--sage)]" />
                Mensagens prontas com Pix
              </span>
              <Link
                href="/mobile"
                className="inline-flex items-center gap-1.5 text-[var(--brand)] hover:underline"
              >
                <Smartphone className="h-4 w-4" />
                Testar no simulador 390×780
              </Link>
            </div>
          </div>

          {/* Foto do ateliê + Card vivo de encomenda */}
          <div className="relative lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-[var(--border-warm)] bg-white shadow-[0_20px_50px_-15px_rgba(36,25,28,0.12)]">
              <img
                src="/images/atelier-cover.png"
                alt="Bancada do ateliê de confeitaria artesanal com bolos e morangos frescos"
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#24191C]/45 via-transparent to-transparent" />
              <div className="absolute top-4 left-4 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-medium text-[var(--ink)] backdrop-blur-sm border border-[var(--border-warm)]">
                Ateliê Doceria da Marina • Vila Madalena
              </div>
            </div>

            {/* Card vivo sobreposto */}
            <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-6 sm:-left-6 sm:w-80 rounded-2xl border border-[var(--border-warm)] bg-white p-4 shadow-xl">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-xs font-semibold text-[var(--brand)]">
                    #CF-1004
                  </span>
                  <h3 className="font-serif text-base font-semibold text-[var(--ink)]">
                    Camila Nogueira
                  </h3>
                </div>
                <span className="rounded-full border border-[#DCCBC0] bg-[#F3ECE6] px-2.5 py-0.5 text-[11px] font-semibold text-[#5C3D2E]">
                  Em Produção
                </span>
              </div>

              <p className="mt-1.5 text-xs text-[var(--ink-muted)]">
                Bolo Artesanal de Morangos • Aro 20cm (22 fatias)
              </p>

              <div className="mt-2.5 flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] font-medium text-amber-900">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-700" />
                Restrição: Sem lactose
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-[var(--border-warm)] pt-2.5 text-xs">
                <span className="text-[var(--ink-muted)]">Entrega hoje • 14:30</span>
                <span className="font-mono font-semibold text-[var(--sage)]">
                  Sinal R$ 131,50 pago
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Seção 3 Passos */}
      <section
        id="como-funciona"
        className="border-y border-[var(--border-warm)] bg-white py-16 md:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--brand)]">
              Fluxo sem atrito
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
              Do link na bio até a entrega
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
              Cada etapa conversa com a próxima para você passar menos tempo no
              celular e mais tempo na cozinha.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Cliente escolhe no catálogo boutique",
                desc: "Ela abre seu link exclusivo, escolhe tamanho, massa, recheio, informa alergias e vê se a data ainda tem vaga na sua agenda.",
                icon: Store,
              },
              {
                step: "02",
                title: "Pedido entra direto em Orçamento",
                desc: "O pedido chega numerado (#CF-XXXX) no seu painel e já gera a mensagem pronta para confirmar o sinal de 50% no WhatsApp.",
                icon: MessageCircle,
              },
              {
                step: "03",
                title: "Produção guiada e entrega pontual",
                desc: "Na aba Hoje na Cozinha você vê a fila do dia, alertas de restrição alimentar e o saldo restante na retirada ou entrega.",
                icon: CalendarClock,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-2xl border border-[var(--border-warm)] bg-[var(--bg-linen)] p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-[var(--brand)]">
                      PASSO {item.step}
                    </span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-warm)] bg-white text-[var(--brand)]">
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <h3 className="mt-4 font-serif text-xl font-semibold text-[var(--ink)]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Showcase dos Módulos */}
      <section id="modulos" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--brand)]">
              Feito para ateliês artesanais
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
              Quatro módulos pensados para a rotina real
            </h2>
          </div>
          <Link
            href="/painel"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand)] hover:underline"
          >
            Explorar o painel completo
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-[var(--border-warm)] bg-white p-7">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand)]">
                <CalendarClock className="h-5 w-5" />
              </div>
              <h3 className="font-serif text-xl font-semibold">
                Hoje na Cozinha (Agenda)
              </h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
              Ritmo visual dos próximos 7 dias contra o seu limite diário, card
              spotlight da Próxima Saída, timeline com fotos dos produtos, alerta
              para restrições alimentares e extrato Caixa da Semana.
            </p>
          </div>

          <div className="rounded-3xl border border-[var(--border-warm)] bg-white p-7">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand)]">
                <ClipboardList className="h-5 w-5" />
              </div>
              <h3 className="font-serif text-xl font-semibold">
                Encomendas em Kanban & Lista
              </h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
              Avance pedidos com um toque entre Orçamento, Confirmado, Produção,
              Pronto e Entregue. Registre Sinal 50% ou Quitar 100% e envie
              mensagens prontas com sua chave Pix.
            </p>
          </div>

          <div className="rounded-3xl border border-[var(--border-warm)] bg-white p-7">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand)]">
                <Users className="h-5 w-5" />
              </div>
              <h3 className="font-serif text-xl font-semibold">
                Clientes, Alergias & LTV
              </h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
              Histórico completo de cada cliente, ticket médio, total já gasto,
              aniversário, endereço e observações críticas como sem lactose, sem
              glúten ou alergia a amendoim.
            </p>
          </div>

          <div className="rounded-3xl border border-[var(--border-warm)] bg-white p-7">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand)]">
                <Store className="h-5 w-5" />
              </div>
              <h3 className="font-serif text-xl font-semibold">
                Catálogo Boutique Personalizável
              </h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
              Altere a cor da vitrine, pause sabores sazonais, defina taxa de
              entrega e antecedência mínima. Seus clientes montam o bolo e enviam
              tudo estruturado para o seu WhatsApp.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--border-warm)] bg-white py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6">
          <div>
            <BrandMark size="sm" />
            <p className="mt-2 text-xs text-[var(--ink-muted)]">
              Gestão artesanal de encomendas, agenda e catálogo boutique.
            </p>
          </div>
          <div className="flex flex-wrap gap-5 text-sm font-medium text-[var(--ink-muted)]">
            <Link href="/painel" className="hover:text-[var(--brand)]">
              Painel
            </Link>
            <Link href="/doceria-marina" className="hover:text-[var(--brand)]">
              Doceria da Marina
            </Link>
            <Link href="/mobile" className="hover:text-[var(--brand)]">
              Simulador Mobile
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
