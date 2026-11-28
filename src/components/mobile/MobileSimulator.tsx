"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Smartphone } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

const SCREENS = [
  { id: "painel", label: "Painel", src: "/painel" },
  { id: "pedidos", label: "Pedidos", src: "/painel?tab=pedidos" },
  { id: "catalogo", label: "Catálogo", src: "/doceria-marina" },
  { id: "landing", label: "Landing", src: "/" },
] as const;

export function MobileSimulator() {
  const [active, setActive] = useState<(typeof SCREENS)[number]["id"]>("painel");
  const current = SCREENS.find((s) => s.id === active) ?? SCREENS[0];

  return (
    <div className="min-h-screen bg-[var(--bg-linen)] px-4 py-6 sm:px-6">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-6">
        {/* Top bar */}
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/painel"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-warm)] bg-white px-3.5 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--brand)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Voltar ao painel
            </Link>
            <BrandMark size="sm" />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 rounded-full border border-[var(--border-warm)] bg-white p-1">
            {SCREENS.map((screen) => (
              <button
                key={screen.id}
                type="button"
                onClick={() => setActive(screen.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active === screen.id
                    ? "bg-[var(--brand)] text-white"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {screen.label}
              </button>
            ))}
          </div>

          <a
            href={current.src}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand)] hover:underline"
          >
            Abrir {current.src}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Moldura 390x780 */}
        <div className="flex flex-col items-center">
          <div className="rounded-[44px] border-[10px] border-[#24191C] bg-[#24191C] p-1.5 shadow-2xl">
            <div className="mx-auto mb-2 h-4 w-24 rounded-full bg-black/60" />
            <div className="h-[780px] w-[390px] overflow-hidden rounded-[32px] bg-[var(--bg-linen)]">
              <iframe
                key={current.src}
                src={current.src}
                title={`Simulador Mobile - ${current.label}`}
                className="h-full w-full border-0"
              />
            </div>
          </div>
          <p className="mt-3 inline-flex items-center gap-1.5 font-mono text-xs text-[var(--ink-muted)]">
            <Smartphone className="h-3.5 w-3.5" />
            Viewport 390 × 780 px • Interativo com banco real
          </p>
        </div>
      </div>
    </div>
  );
}
