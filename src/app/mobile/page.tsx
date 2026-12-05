import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Smartphone } from "lucide-react";
import { ConfeitaLogo } from "@/components/BrandMark";
import { getActiveTenant } from "@/lib/tenant";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Visualização Mobile — Confeita",
  description:
    "Preview interativo do Confeita em tamanho de celular (390px) para testar a experiência mobile-first.",
  robots: { index: false, follow: false },
};

export default async function MobilePreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ screen?: string }>;
}) {
  const [tenant, params] = await Promise.all([getActiveTenant(), searchParams]);
  const screen = params.screen || "painel";

  const screens = [
    { id: "painel", label: "Painel · Agenda", src: "/painel" },
    { id: "pedidos", label: "Painel · Pedidos", src: "/painel?tab=orders" },
    {
      id: "catalogo",
      label: "Catálogo da cliente",
      src: `/${tenant.slug}`,
    },
    { id: "landing", label: "Landing page", src: "/" },
  ];

  const active = screens.find((s) => s.id === screen) || screens[0];

  return (
    <div className="min-h-screen flex flex-col paper-grain bg-[var(--bg-page)]">
      <header className="sticky top-0 z-30 bg-[var(--surface)]/95 backdrop-blur border-b border-[var(--border-warm)] px-4 py-3">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/painel"
              className="btn-ghost px-4 min-h-[44px] sm:min-h-[40px] rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar ao painel</span>
            </Link>
            <div className="hidden sm:block">
              <ConfeitaLogo size="sm" />
            </div>
          </div>

          <div className="scroll-fade-x scroll-fade-surface max-w-full overflow-hidden">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pr-8">
              {screens.map((s) => (
                <Link
                  key={s.id}
                  href={`/mobile?screen=${s.id}`}
                  className={`px-3.5 min-h-[44px] sm:min-h-[38px] rounded-xl text-xs font-bold whitespace-nowrap inline-flex items-center transition-[background-color,border-color,color,transform] duration-150 ease-out ${
                    active.id === s.id ? "btn-ink" : "btn-ghost"
                  }`}
                >
                  {s.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="relative overflow-x-clip flex-1 flex flex-col items-center justify-center px-4 py-8 gap-5">
        <div
          aria-hidden="true"
          className="hero-recipe-grid pointer-events-none absolute inset-6 max-w-2xl mx-auto rounded-3xl"
        />

        <div className="relative z-10 text-center space-y-1">
          <p className="editorial-index">Estúdio mobile · 390 × 780 px</p>
          <div className="flex items-center justify-center gap-2 text-xs text-[var(--ink-muted)]">
            <Smartphone className="w-4 h-4 text-[var(--brand)]" />
            <span>
              Simulador interativo — navegue normalmente dentro do aparelho
            </span>
          </div>
        </div>

        <div className="relative z-10 w-full max-w-[414px] sm:w-auto rounded-[28px] sm:rounded-[44px] p-1.5 sm:p-3 bg-[var(--surface-espresso)] shadow-2xl border border-white/15">
          <div className="w-full sm:w-[390px] h-[72dvh] sm:h-[780px] sm:max-h-[82vh] rounded-[22px] sm:rounded-[34px] overflow-hidden bg-[var(--bg-page)] relative">
            <iframe
              key={active.src}
              src={active.src}
              title={`Preview Mobile — ${active.label}`}
              className="w-full h-full border-0"
            />
          </div>
        </div>
      </main>
    </div>
  );
}
