import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  MessageCircle,
  SlidersHorizontal,
  Users,
  Wallet,
} from "lucide-react";
import { ConfeitaLogo } from "@/components/BrandMark";
import { HeroAtelierMirror } from "@/components/HeroAtelierMirror";
import { HeroLanding } from "@/components/HeroLanding";
import { LandingPricingSection } from "@/components/LandingPricingSection";
import { EditorialStorySection } from "@/components/ui/EditorialStorySection";
import { OvenSpectrumBand } from "@/components/ui/OvenSpectrumBand";
import { ScrollProgressBar } from "@/components/ui/ScrollProgressBar";
import { getSessionFromServerCookies } from "@/lib/auth";
import { validatePromoCoupon } from "@/lib/promo-coupons";
import { APP_URL, buildSupportWhatsAppUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

const DEMO_NAME = "Doceria da Marina";
const DEMO_SLUG = "doceria-marina";

const LANDING_FAQS = [
  {
    q: "Preciso de CNPJ para usar o Confeita?",
    a: "Não. Você pode começar com seu CPF, e-mail e WhatsApp pessoal em menos de 1 minuto.",
  },
  {
    q: "Como recebo o sinal de 50% no Pix?",
    a: "O Confeita não retém seu dinheiro. Ao confirmar o pedido, você envia a mensagem pronta com a sua própria chave Pix direto no WhatsApp da cliente.",
  },
  {
    q: "Minha cliente precisa baixar algum aplicativo?",
    a: "Nada. Ela abre o link da sua confeitaria direto no navegador do celular, escolhe sabor, massa, recheio e data e envia o pedido pronto.",
  },
  {
    q: "Posso ficar no plano grátis ou cancelar quando quiser?",
    a: "Sim. O plano grátis inclui até 10 encomendas por mês para sempre. Se testar um plano pago por 7 dias e não quiser continuar, é só cancelar antes da cobrança.",
  },
];

export default async function LandingPage({
  searchParams,
}: {
  searchParams: Promise<{ cupom?: string; coupon?: string }>;
}) {
  const [session, params] = await Promise.all([
    getSessionFromServerCookies(),
    searchParams,
  ]);

  const rawCupom = (params.cupom || params.coupon || "").trim().slice(0, 40);
  const promoCheck = rawCupom ? validatePromoCoupon(rawCupom) : null;
  const activeCoupon = promoCheck && promoCheck.valid ? promoCheck.coupon : null;
  const couponQuery = activeCoupon
    ? `&cupom=${encodeURIComponent(activeCoupon.code)}`
    : "";

  return (
    <div className="min-h-screen flex flex-col paper-grain overflow-x-clip">
      <ScrollProgressBar />

      {activeCoupon && (
        <div className="bg-[#1F5B40] text-white text-xs py-2 px-4">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center">
            <span>
              <strong>Cupom {activeCoupon.code} ativo:</strong> ganhe 1 mês do
              Plano Profissional por R$ 0 (sem Pix nem cartão).
            </span>
            <Link
              href={
                session
                  ? `/painel?modal=upgrade&cupom=${encodeURIComponent(activeCoupon.code)}`
                  : `/entrar?mode=register${couponQuery}`
              }
              className="underline font-bold inline-flex items-center gap-1 hover:opacity-90"
            >
              <span>Resgatar agora</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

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

          <nav className="hidden md:flex items-center gap-8 text-sm text-[var(--ink-soft)] font-medium">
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
                href={
                  activeCoupon
                    ? `/painel?modal=upgrade&cupom=${encodeURIComponent(
                        activeCoupon.code
                      )}`
                    : "/painel"
                }
                className="btn-brand !shadow-none px-3.5 sm:px-4 min-h-[40px] rounded-xl text-xs font-bold inline-flex items-center"
              >
                Meu painel
              </Link>
            ) : (
              <>
                <Link
                  href={`/entrar?mode=login${couponQuery}`}
                  className="btn-secondary-warm px-2.5 sm:px-3.5 min-h-[40px] rounded-xl text-xs font-bold inline-flex items-center"
                >
                  Entrar
                </Link>
                <Link
                  href={`/entrar?mode=register${couponQuery}`}
                  className="btn-brand !shadow-none px-3.5 sm:px-4 min-h-[40px] rounded-xl text-xs font-bold inline-flex items-center"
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
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-6 pb-12 sm:pt-10 sm:pb-14 lg:py-16 overflow-x-clip">
          <HeroLanding />
        </section>

        {/* ==================== DOBRA 2: SIMULADOR INTERATIVO ==================== */}
        <section
          id="simulador"
          className="scroll-mt-20 border-y border-[#7A2E1C]/10 bg-[#F5EFE7]"
        >
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-14 lg:py-16">
            <HeroAtelierMirror
              demoSlug={DEMO_SLUG}
              couponCode={activeCoupon?.code || null}
            />
          </div>
        </section>

        {/* ==================== COMO FUNCIONA NA PRÁTICA ==================== */}
        <section
          id="como-funciona"
          className="max-w-6xl mx-auto px-5 sm:px-8 py-10 lg:py-16 space-y-8"
        >
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.06] text-[var(--ink)]">
              Do link na bio até a entrega sem perder um detalhe.
            </h2>
          </div>

          <EditorialStorySection
            tenantName={DEMO_NAME}
            tenantSlug={DEMO_SLUG}
          />
        </section>

        {/* ==================== POR DENTRO DO PAINEL ==================== */}
        <section
          id="por-dentro"
          className="border-y border-[#7A2E1C]/10 bg-[#F5EFE7]"
        >
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 lg:py-16 space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.06] max-w-2xl text-[var(--ink)]">
                Pensado para a rotina real entre forno e atendimento.
              </h2>
              <Link
                href={
                  activeCoupon
                    ? `/painel?cupom=${encodeURIComponent(activeCoupon.code)}`
                    : "/painel"
                }
                className="btn-secondary-warm px-5 min-h-[48px] rounded-xl text-xs font-bold inline-flex items-center"
              >
                Ver painel de exemplo
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Caixa da semana (financeiro sem planilha) */}
              <div className="lg:col-span-7 bg-white rounded-3xl border border-[#7A2E1C]/12 shadow-[0_12px_28px_-14px_rgba(110,45,28,0.12)] p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--ink-muted)]">
                    <Wallet className="w-4 h-4 text-[var(--brand)]" />
                    Caixa da semana
                  </span>
                  <h3 className="font-display text-2xl font-bold text-[var(--ink)]">
                    Saiba quanto já caiu no Pix e quanto falta receber na
                    entrega.
                  </h3>
                  <p className="text-sm text-[var(--ink-soft)] leading-relaxed">
                    Sem planilhas nem conta de cabeça: o painel separa sinais
                    recebidos, saldo a cobrar na entrega e orçamentos em aberto
                    automaticamente.
                  </p>
                </div>
                <div className="rounded-2xl bg-[var(--bg-page)] border border-[var(--border-warm)] p-4 sm:p-5 space-y-3">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[var(--ink)]">
                        Próximos 7 dias
                      </span>
                      <span className="font-bold text-[var(--success)] tabular-nums">
                        62% recebido
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[var(--border-warm)] overflow-hidden">
                      <div className="h-full w-[62%] rounded-full bg-[#2F5D46]" />
                    </div>
                  </div>
                  <div className="divide-y divide-[var(--border-warm)] text-xs sm:text-sm tabular-nums">
                    <div className="py-2 flex items-center justify-between gap-2">
                      <span className="text-[var(--ink-soft)]">
                        Confirmado (7 dias)
                      </span>
                      <span className="font-display text-base font-bold text-[var(--ink)] whitespace-nowrap">
                        R$ 1.240,00
                      </span>
                    </div>
                    <div className="py-2 flex items-center justify-between gap-2">
                      <span className="text-[var(--ink-soft)]">
                        Sinais recebidos no Pix
                      </span>
                      <span className="font-bold text-[var(--success)] whitespace-nowrap">
                        R$ 770,00
                      </span>
                    </div>
                    <div className="pt-2 flex items-center justify-between gap-2">
                      <span className="text-[var(--ink-soft)]">
                        Saldo na entrega/retirada
                      </span>
                      <span className="font-bold text-[var(--warning)] whitespace-nowrap">
                        R$ 470,00
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Aviso de bolo pronto + Tom Carinhoso/Direto */}
              <div className="lg:col-span-5 rounded-3xl bg-[var(--surface-espresso)] text-[#FAF6F0] border border-[#7A2E1C]/20 shadow-[0_14px_30px_-14px_rgba(26,24,22,0.3)] p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-2.5">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/12 text-[#FAF6F0]">
                    <MessageCircle className="w-3.5 h-3.5" />
                    Aviso de bolo pronto
                  </span>
                  <h3 className="font-display text-2xl font-bold text-white leading-snug">
                    Escolha o tom da mensagem — Carinhoso ou Direto — em 1
                    toque.
                  </h3>
                  <p className="text-sm text-[#E7DDD3] leading-relaxed">
                    Quando o pedido fica pronto, o Confeita monta o aviso já com
                    o saldo restante calculado para você só revisar e enviar no
                    WhatsApp.
                  </p>
                </div>

                <div className="rounded-2xl bg-white/10 border border-white/15 p-4 text-xs text-[#F5EDE4] leading-relaxed space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center rounded-full bg-white/10 p-0.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-white text-[var(--ink)] text-[11px] font-bold">
                        Carinhoso
                      </span>
                      <span className="px-2.5 py-0.5 text-[11px] font-medium text-[#D7C9BE]">
                        Direto
                      </span>
                    </div>
                    <span className="text-[11px] font-bold text-[#A7D7BE] tabular-nums whitespace-nowrap">
                      #CF-1048 · Pronto
                    </span>
                  </div>
                  <p>
                    “Oi Camila! Boas notícias: seu pedido #CF-1048 acabou de
                    ficar pronto. Saldo restante na retirada:{" "}
                    <strong className="text-white">R$ 145,00</strong> na chave{" "}
                    <strong className="text-white">
                      pix@doceriamarina.com.br
                    </strong>
                    .”
                  </p>
                </div>
              </div>

              {/* Faixa editorial simples: detalhes da cozinha real (sem quadradinhos coloridos nem cards repetidos) */}
              <div className="lg:col-span-12 border-t border-[#7A2E1C]/12 pt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-1.5">
                  <h4 className="font-display text-base font-bold text-[var(--ink)] inline-flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-[#991B1B] shrink-0" />
                    <span>Alerta automático de alergia</span>
                  </h4>
                  <p className="text-xs sm:text-sm text-[var(--ink-soft)] leading-relaxed">
                    Palavras como “sem lactose” ou “amendoim” acendem uma fita
                    vermelha no topo da comanda.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <h4 className="font-display text-base font-bold text-[var(--ink)] inline-flex items-center gap-2">
                    <Users className="w-4 h-4 text-[var(--brand)] shrink-0" />
                    <span>Histórico de clientes</span>
                  </h4>
                  <p className="text-xs sm:text-sm text-[var(--ink-soft)] leading-relaxed">
                    Cada pedido salva telefone, encomendas anteriores e o
                    recheio favorito sem cadastro manual.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <h4 className="font-display text-base font-bold text-[var(--ink)] inline-flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-[#1F5B40] shrink-0" />
                    <span>Regras flexíveis e pedido manual</span>
                  </h4>
                  <p className="text-xs sm:text-sm text-[var(--ink-soft)] leading-relaxed">
                    Cobre 30%, 50% ou 100%, pause itens em 1 toque e lance
                    encomendas recebidas por áudio.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== 04 / PLANOS ==================== */}
        <LandingPricingSection couponCode={activeCoupon?.code || null} />

        {/* ==================== DÚVIDAS FREQUENTES ==================== */}
        <section className="max-w-4xl mx-auto px-5 sm:px-8 pb-12 lg:pb-16 space-y-6">
          <div className="text-center">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink)]">
              Antes de começar, sem letra miúda
            </h2>
          </div>

          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border-warm)] divide-y divide-[var(--border-warm)]">
            {LANDING_FAQS.map((item) => (
              <details key={item.q} className="group px-5 py-4">
                <summary className="flex items-center justify-between gap-3 cursor-pointer list-none text-sm font-bold text-[var(--ink)]">
                  <span>{item.q}</span>
                  <ChevronDown className="w-4 h-4 text-[var(--ink-muted)] shrink-0 transition-transform duration-150 group-open:rotate-180" />
                </summary>
                <p className="text-xs sm:text-sm text-[var(--ink-soft)] leading-relaxed pt-2.5">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* ==================== BANNER FINAL HUMANO ==================== */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-12 lg:pb-16">
          <div className="rounded-3xl bg-[var(--surface-espresso)] text-[#FAF6F0] border border-[#7A2E1C]/25 shadow-[0_18px_40px_-16px_rgba(26,24,22,0.35)] overflow-hidden p-6 sm:p-10 lg:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-7 space-y-5 text-left">
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.06] text-white">
                  Pronta para tirar as encomendas do caderninho?
                </h2>

                <p className="text-sm sm:text-base text-[#E5D9CF] max-w-lg leading-relaxed">
                  Teste agora com o nome da sua confeitaria em 30 segundos e
                  veja a comanda chegar pronta para o seu WhatsApp.
                </p>

                <div className="flex flex-col sm:flex-row sm:flex-nowrap items-stretch sm:items-center gap-3 pt-2">
                  <Link
                    href={
                      activeCoupon
                        ? `/painel?criar=1&cupom=${encodeURIComponent(activeCoupon.code)}`
                        : "/painel?criar=1"
                    }
                    className="group/cta btn-brand px-6 min-h-[48px] rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    <span>Criar minha conta grátis</span>
                    <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-150 ease-out group-hover/cta:translate-x-[3px]" />
                  </Link>
                  <Link
                    href={
                      activeCoupon
                        ? `/painel?cupom=${encodeURIComponent(activeCoupon.code)}`
                        : "/painel"
                    }
                    className="border border-[#FAF6F0]/30 text-[#FAF6F0] hover:bg-[#FAF6F0]/10 px-5 min-h-[48px] rounded-xl text-sm font-bold inline-flex items-center justify-center whitespace-nowrap transition-colors duration-150"
                  >
                    Ver painel de exemplo
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="relative rounded-2xl overflow-hidden border border-white/12 bg-[#3A2B26]">
                  <img
                    src="/images/cta-confeiteira.jpg"
                    alt="Confeiteira artesanal sorrindo segurando bolo decorado"
                    width={1200}
                    height={896}
                    decoding="async"
                    className="w-full aspect-[4/3] object-cover object-center"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <OvenSpectrumBand />

      <footer className="border-t border-[#7A2E1C]/12 bg-[var(--surface)]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--ink-muted)]">
          <ConfeitaLogo size="sm" />
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={buildSupportWhatsAppUrl("Confeita")}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--ink)] inline-flex items-center gap-1.5 font-medium"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#1F5B40]" />
              <span>Suporte no WhatsApp</span>
            </a>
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
          <p>© 2026 Confeita · Gestão de encomendas para confeiteiras.</p>
        </div>
      </footer>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "SoftwareApplication",
                name: "Confeita",
                applicationCategory: "BusinessApplication",
                operatingSystem: "Web",
                url: APP_URL,
                description:
                  "Cardápio online e gestão de encomendas, agenda com limite diário, histórico de clientes e cobrança de sinal no Pix para confeiteiras artesanais.",
                offers: {
                  "@type": "Offer",
                  price: "0",
                  priceCurrency: "BRL",
                },
              },
              {
                "@type": "FAQPage",
                mainEntity: LANDING_FAQS.map((f) => ({
                  "@type": "Question",
                  name: f.q,
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: f.a,
                  },
                })),
              },
            ],
          }).replace(/</g, "\\u003c"),
        }}
      />
    </div>
  );
}
