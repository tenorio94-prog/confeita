"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Check, MessageCircle, Sparkles } from "lucide-react";

interface EditorialStorySectionProps {
  tenantName: string;
  tenantSlug: string;
}

const STEPS = [
  {
    num: "01",
    kicker: "Seu cardápio online",
    title: "Seu cardápio com a sua cara",
    body: "Coloque o link da sua confeitaria na bio do Instagram. A cliente escolhe tamanho, massa, recheio, tema e a data desejada sem você digitar a tabela 20 vezes por dia.",
  },
  {
    num: "02",
    kicker: "Pedido organizado",
    title: "Pedido organizado no WhatsApp",
    body: "Ao finalizar, o pedido chega estruturado no seu WhatsApp e entra automaticamente em Orçamento no painel — pronto para você enviar o Pix do sinal em 1 toque.",
  },
  {
    num: "03",
    kicker: "Agenda protegida",
    title: "Agenda com limite de cozinha",
    body: "Defina quantas encomendas cabem no seu dia. O Confeita mostra os dias cheios, alertas de alergias e o histórico completo de sabores de cada cliente.",
  },
] as const;

function StepPreviewCard({
  step,
  tenantName,
  tenantSlug,
}: {
  step: number;
  tenantName: string;
  tenantSlug: string;
}) {
  if (step === 0) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.14em] font-semibold text-[var(--ink-muted)]">
          <span className="min-w-0 truncate">SEU CARDÁPIO · /{tenantSlug}</span>
          <span className="tabular-nums text-[var(--brand)] shrink-0">48h antes</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
          <div className="sm:col-span-5 rounded-2xl overflow-hidden bg-[var(--surface-subtle)] aspect-[4/3]">
            <img
              src="/images/bolo-artesanal.jpg"
              alt="Bolo artesanal decorado"
              className="w-full h-full object-cover ring-1 ring-black/5"
            />
          </div>
          <div className="sm:col-span-7 space-y-2.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] font-semibold text-[var(--brand)]">
              <Sparkles className="w-3.5 h-3.5" />
              {tenantName}
            </span>
            <h4 className="font-display text-2xl font-bold leading-tight text-[var(--ink)]">
              Bolo Artesanal de Festa
            </h4>
            <p className="text-xs text-[var(--ink-soft)] leading-relaxed">
              Massa Baunilha Amanteigada · Recheio Ninho com Morango Fresco · 2 kg (20 fatias)
            </p>
            <div className="pt-2 border-t border-[var(--border-warm)] flex items-center justify-between">
              <span className="text-xs text-[var(--ink-muted)]">Valor estimado</span>
              <span className="font-display text-xl font-bold tabular-nums whitespace-nowrap text-[var(--ink)]">
                R$ 195,00
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === 1) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.14em] font-semibold text-[var(--ink-muted)]">
          <span className="tabular-nums">COMANDA Nº #CF-1045</span>
          <span className="stub-stamp stub-stamp-due">
            <span className="tag-dot" />
            Aguardando sinal
          </span>
        </div>

        <div>
          <h4 className="font-display text-2xl font-bold text-[var(--ink)]">
            Fernanda Costa
          </h4>
          <p className="text-xs text-[var(--ink-muted)] mt-0.5 tabular-nums">
            (11) 98842-3190 · Sábado às 14:30 · Entrega
          </p>
        </div>

        <div className="comanda-divider pt-3 space-y-2">
          <div className="flex items-center justify-between text-xs tabular-nums">
            <span className="text-[var(--ink-soft)]">Total da encomenda</span>
            <span className="font-bold text-[var(--ink)]">R$ 296,00</span>
          </div>
          <div className="flex items-center justify-between text-xs tabular-nums">
            <span className="text-[var(--ink-soft)]">Sinal Pix 50%</span>
            <span className="font-bold text-[var(--warning)]">R$ 148,00</span>
          </div>
        </div>

        <div className="rounded-2xl bg-[var(--bg-page)] border border-[var(--border-warm)] p-3.5 text-xs text-[var(--ink-soft)] leading-relaxed">
          <div className="flex items-center gap-1.5 font-bold text-[var(--zap)] mb-1">
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Mensagem pronta para WhatsApp</span>
          </div>
          “Olá Fernanda! Para garantir sua vaga na agenda, o sinal de 50% é de{" "}
          <strong className="text-[var(--ink)]">R$ 148,00</strong> na chave Pix{" "}
          <strong className="text-[var(--ink)]">marina@doceriamarina.com.br</strong>.”
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.14em] font-semibold text-[var(--ink-muted)]">
        <span>RITMO SEMANAL</span>
        <span className="tabular-nums">LIMITE 5 / DIA</span>
      </div>

      <div className="space-y-2.5">
        {[
          { day: "Hoje", count: "2/5", pct: 40, color: "var(--brand)", note: "Camila · Patrícia" },
          { day: "Amanhã", count: "1/5", pct: 20, color: "var(--brand)", note: "Lucas (Kit M)" },
          { day: "Sábado", count: "5/5", pct: 100, color: "var(--danger)", note: "Agenda cheia" },
        ].map((row) => (
          <div
            key={row.day}
            className="rounded-2xl bg-[var(--bg-page)] border border-[var(--border-warm)] p-3 space-y-1.5"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[var(--ink)]">{row.day}</span>
              <span className="text-[var(--ink-muted)] truncate mx-2">{row.note}</span>
              <span className="font-bold tabular-nums whitespace-nowrap text-[var(--ink)]">
                {row.count}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full overflow-hidden bg-[var(--border-warm)]">
              <div
                className="h-full rounded-full transition-[width] duration-300 ease-out"
                style={{ width: `${row.pct}%`, backgroundColor: row.color }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <span className="whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold badge-danger">
          <AlertTriangle className="w-3.5 h-3.5" />
          Restrição: Sem lactose
        </span>
        <span className="whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold badge-pronto">
          <Check className="w-3.5 h-3.5" />
          Recheio favorito salvo
        </span>
      </div>
    </div>
  );
}

export function EditorialStorySection({
  tenantName,
  tenantSlug,
}: EditorialStorySectionProps) {
  const [activeStep, setActiveStep] = useState(0);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const els = stepRefs.current.filter(Boolean) as HTMLDivElement[];
    if (els.length === 0) return;

    const updateByCenter = () => {
      const targetY = window.innerHeight * 0.42;
      let bestIdx = 0;
      let bestDist = Infinity;
      els.forEach((el, idx) => {
        const rect = el.getBoundingClientRect();
        const center = rect.top + rect.height / 2;
        const dist = Math.abs(center - targetY);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });
      setActiveStep(bestIdx);
    };

    let observer: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((e) => e.isIntersecting)
            .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          if (visible.length > 0) {
            const idx = Number((visible[0].target as HTMLElement).dataset.stepIndex);
            if (!Number.isNaN(idx)) setActiveStep(idx);
          }
        },
        { rootMargin: "-28% 0px -38% 0px", threshold: 0.2 }
      );
      els.forEach((el) => observer?.observe(el));
    }

    window.addEventListener("scroll", updateByCenter, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", updateByCenter);
    };
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
      {/* Coluna esquerda: 3 passos */}
      <div className="lg:col-span-5 divide-y divide-[var(--border-warm)] border-t border-[var(--border-warm)]">
        {STEPS.map((step, idx) => {
          const isActive = activeStep === idx;
          return (
            <div
              key={step.num}
              ref={(el) => {
                stepRefs.current[idx] = el;
              }}
              data-step-index={idx}
              onClick={() => setActiveStep(idx)}
              className={`py-7 lg:py-12 cursor-pointer transition-opacity duration-200 ${
                isActive ? "opacity-100" : "lg:opacity-55 hover:lg:opacity-85"
              }`}
            >
              <div className="flex items-center gap-3 mb-3">
                <span
                  className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-display text-sm font-bold tabular-nums transition-colors duration-150 ${
                    isActive
                      ? "bg-[var(--brand)] text-[var(--brand-foreground)]"
                      : "bg-[var(--brand-soft)] text-[var(--brand)]"
                  }`}
                >
                  {step.num}
                </span>
                <span className="editorial-index">{step.kicker}</span>
              </div>
              <h3 className="font-display text-2xl font-bold text-[var(--ink)]">
                {step.title}
              </h3>
              <p className="text-sm text-[var(--ink-soft)] leading-relaxed mt-2">
                {step.body}
              </p>

              {/* Mobile: preview compacto empilhado */}
              <div className="lg:hidden mt-5 surface-card rounded-2xl p-4">
                <StepPreviewCard
                  step={idx}
                  tenantName={tenantName}
                  tenantSlug={tenantSlug}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Coluna direita (Desktop >= 1024px): Sticky Preview Editorial */}
      <div className="hidden lg:block lg:col-span-7 lg:sticky lg:top-28">
        <div className="surface-editorial comanda-ticket rounded-3xl p-7 sm:p-8">
          <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-[var(--border-warm)]">
            <span className="editorial-index">
              PASSO {STEPS[activeStep].num} DE 03 · {STEPS[activeStep].kicker}
            </span>
            <div className="flex items-center gap-1.5">
              {STEPS.map((s, idx) => (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  aria-label={`Ver passo ${s.num}`}
                  className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                    activeStep === idx
                      ? "w-6 bg-[var(--brand)]"
                      : "w-1.5 bg-[var(--border-input)]/45 hover:bg-[var(--border-input)]"
                  }`}
                />
              ))}
            </div>
          </div>

          <div key={activeStep} className="filter-fade">
            <StepPreviewCard
              step={activeStep}
              tenantName={tenantName}
              tenantSlug={tenantSlug}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
