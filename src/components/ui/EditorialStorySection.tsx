import { AlertTriangle, Check, MessageCircle, Sparkles } from "lucide-react";

interface EditorialStorySectionProps {
  tenantName: string;
  tenantSlug: string;
}

export function EditorialStorySection({
  tenantName,
  tenantSlug,
}: EditorialStorySectionProps) {
  return (
    <div className="space-y-12 lg:space-y-20">
      {/* Bloco 1: Texto à esquerda + Card visual do bolo à direita */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-full font-display text-sm font-bold tabular-nums bg-[#EFE6DC] text-[var(--ink-soft)] border border-[#7A2E1C]/12 shrink-0">
              01
            </span>
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]">
              Seu cardápio online
            </span>
          </div>
          <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1816] leading-tight">
            Seu cardápio com a sua cara
          </h3>
          <p className="text-sm sm:text-base text-[var(--ink-soft)] leading-relaxed">
            Coloque o link da sua confeitaria na bio do Instagram. A cliente
            escolhe tamanho, massa, recheio, tema e a data desejada sem você
            precisar responder a tabela de preços 20 vezes por dia.
          </p>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-3xl bg-white border border-[#7A2E1C]/12 shadow-[0_12px_28px_-14px_rgba(110,45,28,0.12)] p-5 sm:p-7 space-y-4">
            <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.14em] font-semibold text-[var(--ink-muted)]">
              <span className="min-w-0 truncate">
                SEU CARDÁPIO · /{tenantSlug}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#F6EFEA] border border-[#7A2E1C]/12 text-[var(--ink-soft)] tabular-nums shrink-0">
                48h antes
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              <div className="sm:col-span-5 rounded-2xl overflow-hidden bg-[#F6EFEA] aspect-[4/3]">
                <img
                  src="/images/bolo-artesanal.jpg"
                  alt="Bolo artesanal decorado"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="sm:col-span-7 space-y-2.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] font-semibold text-[var(--ink-muted)]">
                  <Sparkles className="w-3.5 h-3.5 text-[#2F5D46]" />
                  {tenantName}
                </span>
                <h4 className="font-display text-2xl font-bold leading-tight text-[#1A1816]">
                  Bolo Artesanal de Festa
                </h4>
                <p className="text-xs text-[var(--ink-soft)] leading-relaxed">
                  Massa Baunilha Amanteigada · Recheio Ninho com Morango Fresco ·
                  2 kg (20 fatias)
                </p>
                <div className="pt-2 border-t border-[#7A2E1C]/12 flex items-center justify-between">
                  <span className="text-xs text-[var(--ink-muted)]">Valor estimado</span>
                  <span className="font-display text-xl font-bold tabular-nums whitespace-nowrap text-[#1A1816]">
                    R$ 195,00
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bloco 2: Card visual do pedido/Pix 50% à esquerda + Texto à direita (mobile: texto em cima, visual embaixo) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="order-2 lg:order-1 lg:col-span-7">
          <div className="rounded-3xl bg-white border border-[#7A2E1C]/12 shadow-[0_12px_28px_-14px_rgba(110,45,28,0.12)] p-5 sm:p-7 space-y-4">
            <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.14em] font-semibold text-[var(--ink-muted)]">
              <span className="tabular-nums">COMANDA Nº #CF-1045</span>
              <span className="stub-stamp stub-stamp-due">
                <span className="tag-dot" />
                Aguardando sinal
              </span>
            </div>

            <div>
              <h4 className="font-display text-2xl font-bold text-[#1A1816]">
                Fernanda Costa
              </h4>
              <p className="text-xs text-[var(--ink-muted)] mt-0.5 tabular-nums">
                (11) 98842-3190 · Sábado às 14:30 · Entrega
              </p>
            </div>

            <div className="comanda-divider pt-3 space-y-2">
              <div className="flex items-center justify-between text-xs tabular-nums">
                <span className="text-[var(--ink-soft)]">Total da encomenda</span>
                <span className="font-bold text-[#1A1816]">R$ 296,00</span>
              </div>
              <div className="flex items-center justify-between text-xs tabular-nums">
                <span className="text-[var(--ink-soft)]">Sinal Pix 50%</span>
                <span className="font-bold text-[#92400E]">R$ 148,00</span>
              </div>
            </div>

            <div className="rounded-2xl bg-[#FAF6F0] border border-[#7A2E1C]/12 p-3.5 text-xs text-[var(--ink-soft)] leading-relaxed">
              <div className="flex items-center gap-1.5 font-bold text-[#2F5D46] mb-1">
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Mensagem pronta para WhatsApp</span>
              </div>
              “Olá Fernanda! Para garantir sua vaga na agenda, o sinal de 50% é
              de <strong className="text-[#1A1816]">R$ 148,00</strong> na chave
              Pix{" "}
              <strong className="text-[#1A1816]">
                marina@doceriamarina.com.br
              </strong>
              .”
            </div>
          </div>
        </div>

        <div className="order-1 lg:order-2 lg:col-span-5 space-y-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-full font-display text-sm font-bold tabular-nums bg-[#EFE6DC] text-[var(--ink-soft)] border border-[#7A2E1C]/12 shrink-0">
              02
            </span>
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]">
              Pedido organizado
            </span>
          </div>
          <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1816] leading-tight">
            Pedido pronto no WhatsApp
          </h3>
          <p className="text-sm sm:text-base text-[var(--ink-soft)] leading-relaxed">
            Ao finalizar, o pedido chega organizado no seu WhatsApp e entra
            automaticamente em Orçamento no painel — pronto para você enviar o
            Pix do sinal de 50% em 1 toque.
          </p>
        </div>
      </div>

      {/* Bloco 3: Texto à esquerda + Card visual de lotação 5/5 + alergia à direita */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-full font-display text-sm font-bold tabular-nums bg-[#EFE6DC] text-[var(--ink-soft)] border border-[#7A2E1C]/12 shrink-0">
              03
            </span>
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]">
              Agenda protegida
            </span>
          </div>
          <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1816] leading-tight">
            Agenda com limite de forno
          </h3>
          <p className="text-sm sm:text-base text-[var(--ink-soft)] leading-relaxed">
            Defina quantas encomendas cabem no seu dia. O Confeita mostra os
            dias cheios, destaca alertas de alergias e guarda os sabores
            favoritos de cada cliente.
          </p>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-3xl bg-white border border-[#7A2E1C]/12 shadow-[0_12px_28px_-14px_rgba(110,45,28,0.12)] p-5 sm:p-7 space-y-4">
            <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.14em] font-semibold text-[var(--ink-muted)]">
              <span>RITMO DA SEMANA</span>
              <span className="tabular-nums">LIMITE 5 / DIA</span>
            </div>

            <div className="space-y-2.5">
              {[
                {
                  day: "Hoje",
                  count: "2/5",
                  pct: 40,
                  color: "#2F5D46",
                  note: "Camila · Patrícia",
                },
                {
                  day: "Amanhã",
                  count: "4/5",
                  pct: 80,
                  color: "#B45309",
                  note: "Última vaga disponível",
                },
                {
                  day: "Sábado",
                  count: "5/5",
                  pct: 100,
                  color: "#991B1B",
                  note: "Agenda cheia",
                },
              ].map((row) => (
                <div
                  key={row.day}
                  className="rounded-2xl bg-[#FAF6F0] border border-[#7A2E1C]/12 p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#1A1816]">{row.day}</span>
                    <span className="text-[var(--ink-muted)] truncate mx-2">
                      {row.note}
                    </span>
                    <span className="font-bold tabular-nums whitespace-nowrap text-[#1A1816]">
                      {row.count}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full overflow-hidden bg-[#E8E0D5]">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${row.pct}%`,
                        backgroundColor: row.color,
                      }}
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
        </div>
      </div>
    </div>
  );
}
