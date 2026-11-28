"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Calendar,
  Check,
  Copy,
  CreditCard,
  MapPin,
  MessageCircle,
  Trash2,
  X,
} from "lucide-react";
import {
  formatBRL,
  formatDateBR,
  ORDER_STATUS_LIST,
  ORDER_STATUS_META,
  OrderDTO,
  OrderStatus,
  parseCustomization,
  TenantDTO,
} from "@/lib/format";
import { buildStageWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

interface OrderDetailModalProps {
  order: OrderDTO;
  tenant: TenantDTO;
  onClose: () => void;
  onUpdated: (order: OrderDTO) => void;
  onDeleted: (orderId: string) => void;
}

export function OrderDetailModal({
  order,
  tenant,
  onClose,
  onUpdated,
  onDeleted,
}: OrderDetailModalProps) {
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState(false);
  const [notes, setNotes] = useState(order.notes);

  const stageMessage = useMemo(
    () => buildStageWhatsAppMessage(order, tenant),
    [order, tenant]
  );

  const whatsappHref = useMemo(
    () => buildWhatsAppUrl(order.customer.whatsapp, stageMessage),
    [order.customer.whatsapp, stageMessage]
  );

  const remaining = Math.max(0, order.totalAmount - order.depositPaid);

  async function patchOrder(payload: Record<string, unknown>) {
    setSaving(true);
    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        onUpdated(data.order);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirm(`Excluir a encomenda ${order.code}? Esta ação não pode ser desfeita.`)) {
      return;
    }
    setDeleting(true);
    try {
      const res = await fetch(`/api/orders/${order.id}`, { method: "DELETE" });
      if (res.ok) {
        onDeleted(order.id);
        onClose();
      }
    } finally {
      setDeleting(false);
    }
  }

  async function copyMessage() {
    await navigator.clipboard.writeText(stageMessage);
    setCopiedMsg(true);
    setTimeout(() => setCopiedMsg(false), 1800);
  }

  const meta = ORDER_STATUS_META[order.status];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#24191C]/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-[var(--border-warm)] bg-white shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-[var(--border-warm)] bg-white px-5 py-4 sm:px-6">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-sm font-semibold text-[var(--brand)]">
                {order.code}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.bg} ${meta.text} ${meta.border}`}
              >
                {meta.label}
              </span>
              <span className="rounded-full bg-[var(--surface-warm)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-muted)]">
                {order.source === "catalogo" ? "Via Catálogo" : "Via Painel"}
              </span>
            </div>
            <h2 className="mt-1 font-serif text-xl font-semibold text-[var(--ink)]">
              {order.customer.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-[var(--ink-muted)] hover:bg-[var(--surface-warm)] hover:text-[var(--ink)]"
            aria-label="Fechar ficha"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          {/* Alerta de restrição alimentar */}
          {order.customer.allergies && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-sm text-amber-950">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <p className="font-semibold">
                  Restrição / Alergia: {order.customer.allergies}
                </p>
                {order.customer.notes && (
                  <p className="mt-0.5 text-xs text-amber-800">
                    {order.customer.notes}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Alterar status */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Etapa do Pedido
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {ORDER_STATUS_LIST.map((st: OrderStatus) => {
                const stMeta = ORDER_STATUS_META[st];
                const active = order.status === st;
                return (
                  <button
                    key={st}
                    type="button"
                    disabled={saving}
                    onClick={() => patchOrder({ status: st })}
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
                      active
                        ? "border-[var(--ink)] bg-[var(--ink)] text-white"
                        : `${stMeta.bg} ${stMeta.text} ${stMeta.border} hover:opacity-85`
                    }`}
                  >
                    {stMeta.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Data e modalidade */}
          <div className="grid gap-3 rounded-2xl border border-[var(--border-warm)] bg-[var(--bg-linen)] p-4 sm:grid-cols-2">
            <div className="flex items-center gap-2.5 text-sm">
              <Calendar className="h-4 w-4 text-[var(--brand)]" />
              <div>
                <p className="text-xs text-[var(--ink-muted)]">Data & horário</p>
                <p className="font-semibold text-[var(--ink)]">
                  {formatDateBR(order.deliveryDate)} às {order.deliveryTime}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 text-sm">
              <MapPin className="h-4 w-4 text-[var(--brand)]" />
              <div>
                <p className="text-xs text-[var(--ink-muted)]">
                  {order.deliveryType === "entrega"
                    ? "Entrega no endereço"
                    : "Retirada no ateliê"}
                </p>
                <p className="font-medium text-[var(--ink)] line-clamp-1">
                  {order.deliveryType === "entrega"
                    ? order.customer.address || "Endereço a combinar"
                    : tenant.name}
                </p>
              </div>
            </div>
          </div>

          {/* Itens */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Itens da Encomenda
            </p>
            <div className="mt-2 divide-y divide-[var(--border-warm)] rounded-2xl border border-[var(--border-warm)] bg-white">
              {order.items.map((item) => {
                const custom = parseCustomization(item.customizationJson);
                const details = [
                  custom.tamanho,
                  custom.massa,
                  custom.recheio,
                  custom.tema,
                ].filter(Boolean);

                return (
                  <div key={item.id} className="flex items-center gap-3 p-3.5">
                    <img
                      src={item.product?.imageUrl || "/images/bolo-morangos.png"}
                      alt={item.productName}
                      className="h-12 w-12 rounded-xl border border-[var(--border-warm)] object-cover shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[var(--ink)]">
                        {item.quantity}x {item.productName}
                      </p>
                      {details.length > 0 && (
                        <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                          {details.join(" • ")}
                        </p>
                      )}
                    </div>
                    <span className="font-mono text-sm font-semibold text-[var(--ink)]">
                      {formatBRL(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Financeiro */}
          <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--surface-warm)]/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                  Financeiro do Pedido
                </p>
                <div className="mt-1 flex flex-wrap items-baseline gap-4">
                  <span className="font-mono text-lg font-semibold text-[var(--ink)]">
                    Total {formatBRL(order.totalAmount)}
                  </span>
                  <span className="font-mono text-xs font-medium text-[var(--sage)]">
                    Pago: {formatBRL(order.depositPaid)}
                  </span>
                  <span className="font-mono text-xs font-medium text-[var(--amber)]">
                    Saldo: {formatBRL(remaining)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    patchOrder({
                      depositPaid: Number((order.totalAmount * 0.5).toFixed(2)),
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-warm)] bg-white px-3.5 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--brand)]"
                >
                  <CreditCard className="h-3.5 w-3.5 text-[var(--brand)]" />
                  Sinal 50%
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => patchOrder({ depositPaid: order.totalAmount })}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--sage)] px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                >
                  <Check className="h-3.5 w-3.5" />
                  Quitar 100%
                </button>
              </div>
            </div>
          </div>

          {/* Observações internas */}
          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Observações do Pedido
              </label>
              {notes !== order.notes && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => patchOrder({ notes })}
                  className="text-xs font-semibold text-[var(--brand)] hover:underline"
                >
                  Salvar anotação
                </button>
              )}
            </div>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Detalhes de decoração, recado do cartão, ponto de referência..."
              className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] bg-white px-3.5 py-2 text-sm text-[var(--ink)] focus:border-[var(--brand)] focus:outline-none"
            />
          </div>

          {/* Mensagem WhatsApp por etapa */}
          <div className="rounded-2xl border border-[var(--border-warm)] bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                  Mensagem pronta para WhatsApp ({meta.label})
                </p>
                <p className="text-[11px] text-[var(--ink-muted)]">
                  Inclui resumo e chave Pix ({tenant.pixKey || "não configurada"})
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={copyMessage}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-warm)] bg-[var(--bg-linen)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--brand)]"
                >
                  {copiedMsg ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[var(--sage)]" />
                      Copiada
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copiar
                    </>
                  )}
                </button>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Enviar no WhatsApp
                </a>
              </div>
            </div>

            <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-[var(--bg-linen)] p-3 font-sans text-xs leading-relaxed text-[var(--ink)]">
              {stageMessage}
            </pre>
          </div>

          {/* Rodapé excluir */}
          <div className="flex items-center justify-between border-t border-[var(--border-warm)] pt-4">
            <button
              type="button"
              disabled={deleting}
              onClick={handleDelete}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {deleting ? "Excluindo..." : "Excluir encomenda"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-[var(--ink)] px-5 py-2 text-xs font-semibold text-white hover:opacity-90"
            >
              Fechar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
