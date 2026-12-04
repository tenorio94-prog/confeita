import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ConfeitaLogo } from "@/components/BrandMark";
import { APP_DOMAIN } from "@/lib/site";

export const metadata: Metadata = {
  title: "Política de Privacidade (LGPD) — Confeita",
  description:
    "Como o Confeita trata dados pessoais em conformidade com a Lei Geral de Proteção de Dados (LGPD — Lei nº 13.709/2018).",
};

export default function PrivacidadePage() {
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
              LGPD · Lei nº 13.709/2018 · {APP_DOMAIN}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-[var(--ink)]">
              Política de Privacidade
            </h1>
            <p className="text-xs text-[var(--ink-muted)]">
              Última atualização: dezembro de 2026
            </p>
          </div>

          <section className="space-y-2.5 text-sm text-[var(--ink-soft)] leading-relaxed">
            <h2 className="font-display text-lg font-bold text-[var(--ink)]">
              1. Quais dados coletamos
            </h2>
            <p>
              Coletamos apenas os dados estritamente necessários para operar as
              encomendas: nome, telefone/WhatsApp, endereço (quando o cliente
              escolhe entrega), itens pedidos, observações de preparo (como
              restrições alimentares) e configurações comerciais da confeitaria.
            </p>
          </section>

          <section className="space-y-2.5 text-sm text-[var(--ink-soft)] leading-relaxed">
            <h2 className="font-display text-lg font-bold text-[var(--ink)]">
              2. Finalidade e base legal
            </h2>
            <p>
              Os dados são tratados para execução do pedido solicitado pelo
              cliente junto à confeitaria (art. 7º, V da LGPD) e para melhoria de
              experiência do produto por meio de eventos agregados de uso sem
              venda ou compartilhamento comercial com terceiros.
            </p>
          </section>

          <section className="space-y-2.5 text-sm text-[var(--ink-soft)] leading-relaxed">
            <h2 className="font-display text-lg font-bold text-[var(--ink)]">
              3. Armazenamento e dados locais (sandbox)
            </h2>
            <p>
              Durante a simulação gratuita na página inicial, as personalizações
              e pedidos de teste ficam salvos localmente no navegador
              (<code>localStorage</code>) do próprio usuário até que ele decida
              criar sua conta.
            </p>
          </section>

          <section className="space-y-2.5 text-sm text-[var(--ink-soft)] leading-relaxed">
            <h2 className="font-display text-lg font-bold text-[var(--ink)]">
              4. Direitos do titular (LGPD)
            </h2>
            <p>
              Titulares podem solicitar confirmação, correção ou exclusão de
              seus dados pessoais a qualquer momento diretamente pelo canal de
              suporte no WhatsApp disponível dentro do painel ou pelo e-mail de
              contato da confeitaria responsável pelo pedido.
            </p>
          </section>

          <div className="pt-4 border-t border-[var(--border-warm)] flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--ink-muted)]">
            <Link
              href="/termos"
              className="font-bold text-[var(--brand)] hover:underline"
            >
              Ler Termos de Uso →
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
