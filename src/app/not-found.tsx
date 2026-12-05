import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { ConfeitaLogo } from "@/components/BrandMark";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col paper-grain bg-[var(--bg-page)]">
      <header className="border-b border-[var(--border-warm)] bg-[var(--surface)]/90 backdrop-blur px-4 sm:px-8 py-3.5">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <Link href="/" className="rounded-xl">
            <ConfeitaLogo size="md" />
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md surface-card rounded-3xl p-7 sm:p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-[var(--tint-porcelain)] text-[var(--brand)] mx-auto flex items-center justify-center">
            <Compass className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <p className="editorial-index">404 · Página não encontrada</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink)]">
              Esse endereço não existe por aqui
            </h1>
            <p className="text-xs sm:text-sm text-[var(--ink-soft)] leading-relaxed">
              Confira se o link da confeitaria foi digitado certinho ou volte
              para a página inicial do Confeita.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <Link
              href="/"
              className="btn-brand flex-1 min-h-[44px] px-4 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Ir para o início</span>
            </Link>
            <Link
              href="/painel"
              className="btn-ghost flex-1 min-h-[44px] px-4 rounded-xl text-xs font-bold inline-flex items-center justify-center"
            >
              Testar painel
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
