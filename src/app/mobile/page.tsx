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
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 bg-[var(--surface)]/95 backdrop-blur border-b border-[var(--border-warm)] px-4 py-3">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/painel"
              className="btn-ghost px-4 min-h-[40px] rounded-full text-xs font-bold inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar ao painel</span>
            </Link>
            <div className="hidden sm:block">
              <ConfeitaLogo size="sm" />
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {screens.map((s) => (
              <Link
                key={s.id}
                href={`/mobile?screen=${s.id}`}
                className={`px-3.5 min-h-[38px] rounded-full text-xs font-bold whitespace-nowrap inline-flex items-center ${
                  active.id === s.id ? "btn-ink" : "btn-ghost"
                }`}
              >
                {s.label}
              </Link>
            ))}
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8 gap-4">
        <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
          <Smartphone className="w-4 h-4 text-[var(--brand)]" />
          <span>
            Simulador mobile interativo (390 × 780 px) — navegue normalmente
            dentro do aparelho
          </span>
        </div>

        <div className="rounded-[44px] p-3 bg-[#161D2B] shadow-2xl border border-[#354052]">
          <div className="w-[390px] max-w-[calc(100vw-2.5rem)] h-[780px] max-h-[82vh] rounded-[34px] overflow-hidden bg-[var(--bg-page)] relative">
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
