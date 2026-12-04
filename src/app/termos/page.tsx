import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ConfeitaLogo } from "@/components/BrandMark";
import { APP_DOMAIN } from "@/lib/site";

export const metadata: Metadata = {
  title: "Termos de Uso — Confeita",
  description:
    "Termos de uso da plataforma Confeita para gestão de encomendas e catálogo online de confeitarias artesanais.",
};

export default function TermosPage() {
  return (
    <div className="min-h-screen flex flex-col paper-grain">
      <header className="sticky top-0 z-30 bg-[var(--bg-page)]/92 backdrop-blur-md border-b border-[var(--border-warm)]">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <Link href="/" className="rounded-xl">
            <ConfeitaLogo size="md" />
          </Link>
          <Link
            href="/"
            className="btn-ghost px-4 min-h-[40px] rounded-[10px] text-xs font-bold inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-5 sm:px-8 py-10 sm:py-14">
        <article className="surface-card rounded-3xl p-6 sm:p-10 space-y-6">
          <div className="space-y-2 pb-5 border-b border-[var(--border-warm)]">
            <p className="editorial-index text-[var(--brand)]">
              Documentos legais · {APP_DOMAIN}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-[var(--ink)]">
              Termos de Uso
            </h1>
            <p className="text-xs text-[var(--ink-muted)]">
              Última atualização: dezembro de 2026
            </p>
          </div>

          <section className="space-y-2.5 text-sm text-[var(--ink-soft)] leading-relaxed">
            <h2 className="font-display text-lg font-bold text-[var(--ink)]">
              1. Objeto da plataforma
            </h2>
            <p>
              O <strong>Confeita</strong> é uma ferramenta digital de gestão de
              encomendas, agenda diária de produção e cardápio online voltado para
              confeitarias artesanais. A plataforma organiza informações de
              pedidos entre a confeitaria e seus clientes finais, utilizando links de
              atendimento via WhatsApp e chaves Pix cadastradas pela própria
              confeitaria.
            </p>
          </section>

          <section className="space-y-2.5 text-sm text-[var(--ink-soft)] leading-relaxed">
            <h2 className="font-display text-lg font-bold text-[var(--ink)]">
              2. Responsabilidades da confeitaria
            </h2>
            <p>
              Cada confeitaria cadastrada é integralmente responsável pela
              veracidade dos preços, prazos de antecedência, ingredientes,
              avisos de alergênicos, recebimento de valores via Pix e execução e
              entrega das encomendas combinadas com seus clientes.
            </p>
          </section>

          <section className="space-y-2.5 text-sm text-[var(--ink-soft)] leading-relaxed">
            <h2 className="font-display text-lg font-bold text-[var(--ink)]">
              3. Uso aceitável e disponibilidade
            </h2>
            <p>
              Não é permitido utilizar o Confeita para publicar conteúdos
              ilícitos, spam, engenharia reversa ou tentar acessar dados de
              outras confeitarias. O ambiente de demonstração na página inicial e no
              painel sandbox destina-se exclusivamente a testes rápidos antes da
              criação de conta.
            </p>
          </section>

          <section className="space-y-2.5 text-sm text-[var(--ink-soft)] leading-relaxed">
            <h2 className="font-display text-lg font-bold text-[var(--ink)]">
              4. Planos e cancelamento
            </h2>
            <p>
              O plano gratuito permite testar e operar com limites mensais
              informados no painel. Planos pagos podem ser cancelados a qualquer
              momento, mantendo o acesso até o fim do período já contratado.
            </p>
          </section>

          <div className="pt-4 border-t border-[var(--border-warm)] flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--ink-muted)]">
            <Link
              href="/privacidade"
              className="font-bold text-[var(--brand)] hover:underline"
            >
              Ler Política de Privacidade (LGPD) →
            </Link>
            <Link href="/" className="hover:text-[var(--ink)]">
              Voltar para o início
            </Link>
          </div>
        </article>
      </main>
    </div>
  );
}
