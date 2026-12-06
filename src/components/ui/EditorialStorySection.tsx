import { Check, MessageCircle, ShieldCheck, Sparkles } from "lucide-react";

interface EditorialStorySectionProps {
  tenantName: string;
  tenantSlug: string;
}

export function EditorialStorySection({
  tenantName,
  tenantSlug,
}: EditorialStorySectionProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {/* 01 Link na bio */}
      <div className="rounded-3xl bg-white border border-[#7A2E1C]/12 shadow-[0_10px_24px_-14px_rgba(110,45,28,0.12)] p-5 sm:p-6 flex flex-col justify-between gap-5">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full font-display text-xs font-bold tabular-nums bg-[#EFE6DC] text-[var(--ink-soft)] border border-[#7A2E1C]/12 shrink-0">
              01
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]">
              Link na bio
            </span>
          </div>
          <h3 className="font-display text-xl font-bold text-[#1A1816] leading-snug">
            Seu cardápio com a sua cara
          </h3>
          <p className="text-sm text-[var(--ink-soft)] leading-relaxed">
            A cliente escolhe tamanho, massa, recheio e data desejada sem você
            precisar mandar tabela de preços no chat.
          </p>
        </div>

        <div className="rounded-2xl bg-[#FAF6F0] border border-[#7A2E1C]/10 p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[var(--ink-muted)]">
            <span className="truncate">/{tenantSlug}</span>
            <span className="inline-flex items-center gap-1 text-[#2F5D46] shrink-0">
              <Sparkles className="w-3 h-3" />
              {tenantName}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#7A2E1C]/10">
            <span className="text-xs font-semibold text-[#1A1816] truncate">
              Bolo Ninho + Morango · 2 kg
            </span>
            <span className="text-xs font-bold tabular-nums text-[#1A1816] shrink-0">
              R$ 195,00
            </span>
          </div>
        </div>
      </div>

      {/* 02 Sinal no Pix */}
      <div className="rounded-3xl bg-white border border-[#7A2E1C]/12 shadow-[0_10px_24px_-14px_rgba(110,45,28,0.12)] p-5 sm:p-6 flex flex-col justify-between gap-5">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full font-display text-xs font-bold tabular-nums bg-[#EFE6DC] text-[var(--ink-soft)] border border-[#7A2E1C]/12 shrink-0">
              02
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]">
              Sinal no Pix
            </span>
          </div>
          <h3 className="font-display text-xl font-bold text-[#1A1816] leading-snug">
            Pedido pronto no WhatsApp
          </h3>
          <p className="text-sm text-[var(--ink-soft)] leading-relaxed">
            A comanda chega mastigada com código, observações e botão para
            cobrar 50% do sinal no Pix em 1 toque.
          </p>
        </div>

        <div className="rounded-2xl bg-[#FAF6F0] border border-[#7A2E1C]/10 p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
            <span className="text-[var(--ink-muted)] tabular-nums">#CF-1045</span>
            <span className="inline-flex items-center gap-1 text-[#2F5D46]">
              <MessageCircle className="w-3 h-3" />
              Comanda pronta
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#7A2E1C]/10">
            <span className="text-xs font-semibold text-[#1A1816] truncate">
              Fernanda · Sábado 14:30
            </span>
            <span className="text-xs font-bold tabular-nums text-[#2F5D46] shrink-0">
              Sinal R$ 97,50
            </span>
          </div>
        </div>
      </div>

      {/* 03 Forno protegido */}
      <div className="rounded-3xl bg-white border border-[#7A2E1C]/12 shadow-[0_10px_24px_-14px_rgba(110,45,28,0.12)] p-5 sm:p-6 flex flex-col justify-between gap-5">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full font-display text-xs font-bold tabular-nums bg-[#EFE6DC] text-[var(--ink-soft)] border border-[#7A2E1C]/12 shrink-0">
              03
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]">
              Forno protegido
            </span>
          </div>
          <h3 className="font-display text-xl font-bold text-[#1A1816] leading-snug">
            Agenda com limite diário
          </h3>
          <p className="text-sm text-[var(--ink-soft)] leading-relaxed">
            Defina quantas encomendas aceita por dia e antecedência mínima.
            Lotou o sábado, o cardápio trava sozinho.
          </p>
        </div>

        <div className="rounded-2xl bg-[#FAF6F0] border border-[#7A2E1C]/10 p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1 text-[var(--ink-muted)]">
              <ShieldCheck className="w-3 h-3 text-[#2F5D46]" />
              Limite do sábado
            </span>
            <span className="text-[#9A4227] tabular-nums">4 / 4 vagas</span>
          </div>
          <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#7A2E1C]/10">
            <span className="text-xs font-semibold text-[#1A1816]">
              Domingo liberado
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#2F5D46]">
              <Check className="w-3 h-3" />
              Automático
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
