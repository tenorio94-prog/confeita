"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  MapPin,
  MessageCircle,
  Store,
  Trash2,
  X,
} from "lucide-react";
import {
  buildOrderUpdateMessage,
  cleanPhone,
  formatBRL,
  formatDateBR,
  getOrderBalance,
  getStatusMeta,
  STATUSES,
} from "@/lib/format";
import type { CustomerDTO, OrderDTO, TenantDTO } from "@/lib/types";

interface OrderDetailModalProps {
  order: OrderDTO;
  customer: CustomerDTO;
  tenant: TenantDTO;
  currentHref: string;
  closeHref: string;
  onClose: () => void;
}

export function OrderDetailModal({
  order,
  customer,
  tenant,
  currentHref,
  closeHref,
  onClose,
}: OrderDetailModalProps) {
  const [copied, setCopied] = useState(false);

  const st = getStatusMeta(order.status);
  const balance = getOrderBalance(order);
  const halfAmount = Math.round(order.totalAmount * 0.5);
  const waMsg = buildOrderUpdateMessage(order, customer.name, tenant);
  const waHref = `https://wa.me/${cleanPhone(customer.phone)}?text=${encodeURIComponent(
    waMsg
  )}`;

  const stampLabel =
    balance === 0
      ? "Pago"
      : order.depositPaid > 0
      ? "Com sinal"
      : "Sem sinal";

  function handleCopy() {
    navigator.clipboard?.writeText(waMsg).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#161D2B]/45 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto">
      <div className="surface-card w-full sm:max-w-2xl rounded-t-3xl sm:rounded-3xl max-h-[92vh] overflow-y-auto p-5 sm:p-6 space-y-5 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-[var(--border-warm)]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold tabular-nums text-[var(--ink-muted)]">
                {order.code}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold ${st.badgeClass}`}
              >
                <span className="tag-dot" />
                {st.label}
              </span>
              {order.source === "catalogo" && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[var(--surface-subtle)] text-[var(--ink-soft)]">
                  Via catálogo
                </span>
              )}
            </div>
            <h2 className="font-display text-2xl font-bold mt-1">
              {customer.name}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-0.5 tabular-nums">
              {customer.phone} · {formatDateBR(order.deliveryDate)} às{" "}
              {order.deliveryTime}
            </p>
          </div>
          <Link
            href={closeHref}
            onClick={onClose}
            className="btn-ghost w-10 h-10 rounded-full cursor-pointer inline-flex items-center justify-center shrink-0"
            aria-label="Fechar detalhes"
          >
            <X className="w-4 h-4" />
          </Link>
        </div>

        {/* Status Stepper */}
        <div>
          <p className="text-xs font-bold text-[var(--ink-muted)] mb-2">
            Etapa da encomenda
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
            {STATUSES.map((s) => {
              const isCurrent = order.status === s.id;
              return (
                <form
                  key={s.id}
                  method="POST"
                  action="/api/actions"
                  className="w-full"
                >
                  <input type="hidden" name="intent" value="update_order" />
                  <input type="hidden" name="orderId" value={order.id} />
                  <input type="hidden" name="status" value={s.id} />
                  <input type="hidden" name="returnTo" value={currentHref} />
                  <button
                    type="submit"
                    disabled={isCurrent}
                    className={`w-full px-3 min-h-[40px] rounded-full text-xs font-bold cursor-pointer transition-all ${
                      isCurrent ? "btn-ink" : "btn-ghost"
                    }`}
                  >
                    {s.shortLabel}
                  </button>
                </form>
              );
            })}
          </div>
        </div>

        {/* Items */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-[var(--ink-muted)]">
            Itens e personalização
          </p>
          {order.items.map((it) => (
            <div
              key={it.id}
              className="surface-subtle rounded-2xl p-3.5 space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold">
                  {it.quantity}x {it.itemName}{" "}
                  <span className="font-normal text-[var(--ink-soft)]">
                    ({it.sizeLabel})
                  </span>
                </span>
                <span className="text-sm font-bold tabular-nums">
                  {formatBRL(it.unitPrice * it.quantity)}
                </span>
              </div>
              {it.customization?.massa && (
                <p className="text-xs text-[var(--ink-soft)]">
                  Massa:{" "}
                  <strong className="text-[var(--ink)]">
                    {it.customization.massa}
                  </strong>
                </p>
              )}
              {it.customization?.recheio && (
                <p className="text-xs text-[var(--ink-soft)]">
                  Recheio:{" "}
                  <strong className="text-[var(--ink)]">
                    {it.customization.recheio}
                  </strong>
                </p>
              )}
              {it.customization?.tema && (
                <p className="text-xs text-[var(--ink-soft)]">
                  Tema e detalhes:{" "}
                  <strong className="text-[var(--ink)]">
                    {it.customization.tema}
                  </strong>
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Delivery & Notes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="surface-subtle rounded-2xl p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--ink-muted)] mb-1">
              {order.deliveryType === "entrega" ? (
                <MapPin className="w-3.5 h-3.5" />
              ) : (
                <Store className="w-3.5 h-3.5" />
              )}
              <span>
                {order.deliveryType === "entrega" ? "Entrega" : "Retirada"}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[var(--ink)]">
              {order.address || "Retirada no Ateliê"}
            </p>
          </div>
          <div className="surface-subtle rounded-2xl p-3.5">
            <div className="text-xs font-bold text-[var(--ink-muted)] mb-1">
              Observações e alergias
            </div>
            <p className="text-xs sm:text-sm text-[var(--ink)]">
              {order.notes || "Sem observações adicionais."}
            </p>
          </div>
        </div>

        {/* Canhoto picotado de pagamento */}
        <div className="order-stub rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-[var(--ink-muted)]">
                Dinheiro e sinal
              </p>
              <p className="text-sm mt-1 tabular-nums">
                Total: <strong>{formatBRL(order.totalAmount)}</strong> · Pago:{" "}
                <strong className="text-[var(--success)]">
                  {formatBRL(order.depositPaid)}
                </strong>{" "}
                · Falta:{" "}
                <strong
                  className={
                    balance > 0 ? "text-[var(--warning)]" : "text-[var(--success)]"
                  }
                >
                  {formatBRL(balance)}
                </strong>
              </p>
            </div>
            <span
              className={`stub-stamp ${
                balance === 0 ? "stub-stamp-paid" : "stub-stamp-due"
              }`}
            >
              <span className="tag-dot" />
              {stampLabel}
            </span>
          </div>

          {balance > 0 && (
            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              {order.depositPaid < halfAmount && (
                <form method="POST" action="/api/actions">
                  <input type="hidden" name="intent" value="update_order" />
                  <input type="hidden" name="orderId" value={order.id} />
                  <input type="hidden" name="depositPaid" value={halfAmount} />
                  {order.status === "orcamento" && (
                    <input type="hidden" name="status" value="confirmado" />
                  )}
                  <input type="hidden" name="returnTo" value={currentHref} />
                  <button
                    type="submit"
                    className="btn-ghost px-4 min-h-[40px] rounded-full text-xs font-bold cursor-pointer tabular-nums"
                  >
                    Recebi sinal 50% ({formatBRL(halfAmount)})
                  </button>
                </form>
              )}
              <form method="POST" action="/api/actions">
                <input type="hidden" name="intent" value="update_order" />
                <input type="hidden" name="orderId" value={order.id} />
                <input
                  type="hidden"
                  name="depositPaid"
                  value={order.totalAmount}
                />
                {order.status === "orcamento" && (
                  <input type="hidden" name="status" value="confirmado" />
                )}
                <input type="hidden" name="returnTo" value={currentHref} />
                <button
                  type="submit"
                  className="btn-brand px-4 min-h-[40px] rounded-full text-xs font-bold cursor-pointer"
                >
                  Quitar 100%
                </button>
              </form>
            </div>
          )}
        </div>

        {/* WhatsApp Message Helper */}
        <div className="surface-subtle rounded-2xl p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[var(--ink-muted)]">
              Mensagem pronta para WhatsApp ({st.label})
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="btn-ghost px-3.5 min-h-[38px] rounded-full text-xs font-bold cursor-pointer flex items-center gap-1.5"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" /> Copiado
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copiar
                  </>
                )}
              </button>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-zap px-3.5 min-h-[38px] rounded-full text-xs font-bold flex items-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Abrir no WhatsApp</span>
              </a>
            </div>
          </div>
          <pre className="text-xs whitespace-pre-wrap font-sans p-3.5 rounded-xl bg-[var(--surface)] border border-[var(--border-warm)] text-[var(--ink-soft)] leading-relaxed">
            {waMsg}
          </pre>
        </div>

        {/* Delete */}
        <div className="pt-2 border-t border-[var(--border-warm)] flex items-center justify-between gap-3">
          <form method="POST" action="/api/actions">
            <input type="hidden" name="intent" value="delete_order" />
            <input type="hidden" name="orderId" value={order.id} />
            <input type="hidden" name="returnTo" value={closeHref} />
            <button
              type="submit"
              className="px-4 min-h-[40px] rounded-full text-xs font-bold text-[var(--danger)] border border-[var(--danger)]/35 hover:bg-[var(--danger-soft)] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Excluir encomenda</span>
            </button>
          </form>
          <Link
            href={closeHref}
            onClick={onClose}
            className="btn-ghost px-4 min-h-[40px] rounded-full text-xs font-bold cursor-pointer inline-flex items-center"
          >
            Fechar
          </Link>
        </div>
      </div>
    </div>
  );
}
