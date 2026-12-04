"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Clock, ExternalLink, MessageCircle } from "lucide-react";
import { useAtelierSandbox } from "@/hooks/useAtelierSandbox";
import { trackFunnelEvent } from "@/lib/analytics";
import {
  buildSharePreviewWhatsAppUrl,
  buildStorefrontHref,
  DEFAULT_ATELIER_NAME,
  PALETTE_LIST,
} from "@/lib/atelier-sandbox";
import { formatBRL } from "@/lib/format";
import { APP_DOMAIN } from "@/lib/site";
import { AtelierStamp } from "./ui/AtelierArt";

const PREVIEW_ITEMS = [
  {
    name: "Bolo Artesanal Decorado",
    desc: "Massa amanteigada · Ninho com morango",
    price: 155,
    image: "/images/bolo-artesanal.jpg",
  },
  {
    name: "Cento de Docinhos Gourmet",
    desc: "Brigadeiro belga · Pistache · Ninho",
    price: 140,
    image: "/images/brigadeiros-gourmet.jpg",
  },
  {
    name: "Bento Cake Personalizado",
    desc: "Frase personalizada · Caixa presente",
    price: 68,
    image: "/images/bento-cake.jpg",
  },
] as const;

export function HeroAtelierMirror({ demoSlug }: { demoSlug: string }) {
  const {
    atelierName,
    slug,
    palette,
    activePalette,
    setAtelierName,
    setPalette,
  } = useAtelierSandbox();

  const displayName = atelierName.trim() || DEFAULT_ATELIER_NAME;
  const targetSlug = slug || demoSlug;

  useEffect(() => {
    trackFunnelEvent("visitou_hero", {
      slug: targetSlug,
      oncePerSession: true,
    });
  }, [targetSlug]);
  const testHref = buildStorefrontHref(targetSlug, displayName, palette, {
    teste: "1",
  });
  const liveHref = buildStorefrontHref(targetSlug, displayName, palette);

  function handleSharePreview() {
    if (typeof window === "undefined") return;
    const url = buildSharePreviewWhatsAppUrl(
      window.location.origin,
      targetSlug,
      displayName,
      palette
    );
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
      {/* Coluna esquerda: Copy de conversão + Personalização em 1 linha */}
      <div className="lg:col-span-6 space-y-5">
        <div
          className="hero-reveal flex items-center gap-3"
          style={{ "--delay": "0ms" } as React.CSSProperties}
        >
          <span className="editorial-index text-[var(--brand)]">
            Para quem vende bolos, doces e kits sob encomenda
          </span>
          <span className="h-px flex-1 bg-[var(--border-warm)] hidden sm:block" />
        </div>

        <h1 className="font-display text-[clamp(2.25rem,4.4vw,3.9rem)] font-bold tracking-[-0.03em] leading-[1.02] text-[var(--ink)]">
          Chega de anotar encomenda no caderninho e{" "}
          <em className="italic font-normal text-[var(--brand)]">
            se perder no WhatsApp
          </em>
          .
        </h1>

        <p
          style={{ "--delay": "120ms" } as React.CSSProperties}
          className="hero-reveal text-base sm:text-lg text-[var(--ink-soft)] leading-relaxed max-w-xl"
        >
          Crie seu cardápio online grátis, receba os pedidos já com massa,
          recheio e data escolhidos e cobre os 50% do Pix em 1 toque — sem sua
          cliente precisar baixar nada.
        </p>

        {/* Módulo interativo acima da dobra */}
        <div
          style={{ "--delay": "180ms" } as React.CSSProperties}
          className="hero-reveal rounded-2xl bg-white border border-[#E8E0D5] p-4 sm:p-5 space-y-4 shadow-[0_2px_10px_rgba(26,24,22,0.04)]"
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="hero-atelier-name"
                className="text-xs font-bold text-[var(--ink)]"
              >
                Qual o nome da sua confeitaria?
              </label>
              <button
                type="button"
                onClick={() => setAtelierName(DEFAULT_ATELIER_NAME)}
                className="px-2.5 min-h-[44px] sm:min-h-[30px] rounded-full text-[11px] font-bold bg-[#F3ECE2] text-[#5C554E] hover:text-[#1A1816] cursor-pointer transition-colors"
              >
                Usar Doceria da Marina
              </button>
            </div>
            <input
              id="hero-atelier-name"
              type="text"
              value={atelierName}
              onChange={(e) => {
                setAtelierName(e.target.value);
                trackFunnelEvent("personalizou_atelier", {
                  slug: targetSlug,
                  meta: { field: "name" },
                  oncePerSession: true,
                });
              }}
              placeholder="Ex: Doces da Clara"
              className="input-field w-full px-3.5 min-h-[44px] rounded-xl text-sm font-medium"
            />
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-[0.12em] font-semibold text-[#5C554E] mb-2">
              Escolha a cor do seu cardápio
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {PALETTE_LIST.map((pal) => {
                const active = palette === pal.id;
                return (
                  <button
                    key={pal.id}
                    type="button"
                    onClick={() => {
                      setPalette(pal.id);
                      trackFunnelEvent("personalizou_atelier", {
                        slug: targetSlug,
                        meta: { field: "palette", palette: pal.id },
                        oncePerSession: true,
                      });
                    }}
                    aria-pressed={active}
                    className={`shrink-0 min-h-[44px] sm:min-h-[38px] px-3 rounded-full text-xs font-bold inline-flex items-center gap-2 cursor-pointer border transition-all duration-150 ${
                      active
                        ? "bg-white text-[#1A1816] shadow-xs"
                        : "bg-[#FAF6F0] border-[#E8E0D5] text-[#5C554E] hover:text-[#1A1816]"
                    }`}
                    style={
                      active
                        ? {
                            borderColor: pal.accent,
                            backgroundColor: pal.soft,
                          }
                        : undefined
                    }
                  >
                    <span
                      aria-hidden="true"
                      className="w-3.5 h-3.5 rounded-full shrink-0 ring-1 ring-black/10"
                      style={{ backgroundColor: pal.accent }}
                    />
                    <span className="whitespace-nowrap">{pal.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Único CTA primário de destaque + Microcopy anti-ansiedade */}
        <div
          style={{ "--delay": "240ms" } as React.CSSProperties}
          className="hero-reveal space-y-2.5"
        >
          <Link
            href={testHref}
            className="group/cta btn-brand w-full sm:w-auto px-6 min-h-[48px] rounded-[10px] text-sm font-bold inline-flex items-center justify-center gap-2"
          >
            <span>Testar com o nome da minha confeitaria</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-150 ease-out group-hover/cta:translate-x-[3px]" />
          </Link>
          <p className="text-xs font-medium text-[var(--ink-soft)]">
            Sem cadastro agora · Já vem com cardápio de exemplo · Sua cliente não
            precisa baixar nada
          </p>
        </div>
      </div>

      {/* Coluna direita: Preview vivo em formato de celular */}
      <div className="lg:col-span-6 relative">
        <div
          aria-hidden="true"
          className="hero-recipe-grid pointer-events-none absolute inset-0 sm:-inset-5 rounded-3xl"
        />
        <AtelierStamp
          variant="circular"
          spin
          color={activePalette.accent}
          className="hidden sm:block absolute -top-4 -right-2 z-20 pointer-events-none bg-[#FAF6F0]/90 rounded-full"
        />

        <div className="relative z-10 max-w-[372px] mx-auto w-full rounded-[34px] border border-[#E8E0D5] bg-white p-2.5 shadow-[0_20px_50px_-14px_rgba(26,24,22,0.16)]">
          {/* Notch / Barra de URL viva + link discreto Abrir ↗ */}
          <div className="rounded-t-[26px] bg-[#FAF6F0] border-b border-[#E8E0D5] px-3.5 py-2 flex items-center justify-between gap-2">
            <div className="px-2.5 py-1 rounded-full bg-white border border-[#E8E0D5] text-[11px] font-semibold text-[#5C554E] tabular-nums truncate min-w-0 flex-1">
              {APP_DOMAIN}/{targetSlug}
            </div>
            <Link
              href={liveHref}
              title="Abrir meu cardápio ao vivo"
              aria-label="Abrir meu cardápio ao vivo"
              style={{ color: activePalette.accent }}
              className="px-2 min-h-[36px] rounded-lg text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 hover:bg-white transition-colors"
            >
              <span>Abrir</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>

          {/* Cabeçalho da vitrine no celular */}
          <div
            className="px-4 py-4 border-b border-[#E8E0D5] transition-colors duration-200"
            style={{ backgroundColor: activePalette.soft }}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className="text-[10px] uppercase tracking-[0.14em] font-bold"
                style={{ color: activePalette.accent }}
              >
                Catálogo sob encomenda
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-[#E8E0D5] text-[10px] font-bold text-[#1A1816] tabular-nums whitespace-nowrap">
                <Clock className="w-3 h-3" style={{ color: activePalette.accent }} />
                48h antes
              </span>
            </div>
            <h2 className="font-display text-xl font-bold text-[#1A1816] mt-1 truncate">
              {displayName}
            </h2>
            <p className="text-[11px] text-[#5C554E] mt-0.5">
              Escolha massa, recheio e data · Sinal 50% no Pix
            </p>
          </div>

          {/* 3 itens clássicos + botão discreto de compartilhar prévia */}
          <div className="p-3 space-y-2.5 bg-white rounded-b-[26px]">
            {PREVIEW_ITEMS.map((item) => (
              <div
                key={item.name}
                className="flex items-center gap-3 p-2 rounded-2xl border border-[#E8E0D5] bg-[#FAF6F0]/55"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-12 h-12 rounded-xl object-cover shrink-0 ring-1 ring-black/5"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#1A1816] truncate">
                    {item.name}
                  </p>
                  <p className="text-[11px] text-[#5C554E] truncate">
                    {item.desc}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-xs font-bold tabular-nums whitespace-nowrap text-[#1A1816]">
                    {formatBRL(item.price)}
                  </span>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={handleSharePreview}
              className="btn-ghost mt-1 w-full min-h-[44px] rounded-[10px] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#1F5B40]" />
              <span>Mandar minha prévia no WhatsApp</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
