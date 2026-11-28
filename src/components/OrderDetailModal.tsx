"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  ExternalLink,
  MapPin,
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

  function handleCopy() {
    navigator.clipboard?.writeText(waMsg).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto">
      <div className="surface-card w-full sm:max-w-2xl rounded-t-2xl sm:rounded-2xl max-h-[92vh] overflow-y-auto p-5 sm:p-6 space-y-5 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-[var(--border-warm)]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold text-[var(--ink-muted)]">
                {order.code}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${st.badgeClass}`}
              >
                {st.label}
              </span>
              {order.source === "catalogo" && (
                <span className="px-2 py-0.5 rounded-full text-xs surface-subtle text-[var(--ink-muted)]">
                  Via Catálogo
                </span>
              )}
            </div>
            <h2 className="font-display text-xl font-semibold mt-1">
              {customer.name}
            </h2>
            <p className="text-xs text-[var(--ink-muted)] mt-0.5">
              {customer.phone} · {formatDateBR(order.deliveryDate)} às{" "}
              {order.deliveryTime}
            </p>
          </div>
          <Link
            href={closeHref}
            onClick={onClose}
            className="btn-ghost p-2 rounded-xl cursor-pointer inline-flex items-center justify-center"
            aria-label="Fechar detalhes"
          >
            <X className="w-4 h-4" />
          </Link>
        </div>

        {/* Status Stepper — Native POST forms for 100% reliability */}
        <div>
          <p className="text-xs font-semibold text-[var(--ink-muted)] mb-2">
            Etapa da Encomenda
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
                    className={`w-full px-2.5 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                      isCurrent ? "btn-brand" : "btn-ghost"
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
          <p className="text-xs font-semibold text-[var(--ink-muted)]">
            Itens e Personalização
          </p>
          {order.items.map((it) => (
            <div
              key={it.id}
              className="surface-subtle rounded-xl p-3.5 space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold">
                  {it.quantity}x {it.itemName}{" "}
                  <span className="font-normal text-[var(--ink-muted)]">
                    ({it.sizeLabel})
                  </span>
                </span>
                <span className="text-sm font-bold tabular-nums">
                  {formatBRL(it.unitPrice * it.quantity)}
                </span>
              </div>
              {it.customization?.massa && (
                <p className="text-xs text-[var(--ink-muted)]">
                  Massa:{" "}
                  <strong className="text-[var(--ink)]">
                    {it.customization.massa}
                  </strong>
                </p>
              )}
              {it.customization?.recheio && (
                <p className="text-xs text-[var(--ink-muted)]">
                  Recheio:{" "}
                  <strong className="text-[var(--ink)]">
                    {it.customization.recheio}
                  </strong>
                </p>
              )}
              {it.customization?.tema && (
                <p className="text-xs text-[var(--ink-muted)]">
                  Tema / Detalhes:{" "}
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
          <div className="surface-subtle rounded-xl p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-muted)] mb-1">
              {order.deliveryType === "entrega" ? (
                <MapPin className="w-3.5 h-3.5" />
              ) : (
                <Store className="w-3.5 h-3.5" />
              )}
              <span>
                {order.deliveryType === "entrega" ? "Entrega" : "Retirada"}
              </span>
            </div>
            <p className="text-xs sm:text-sm">
              {order.address || "Retirada no Ateliê"}
            </p>
          </div>
          <div className="surface-subtle rounded-xl p-3.5">
            <div className="text-xs font-semibold text-[var(--ink-muted)] mb-1">
              Observações / Alergias
            </div>
            <p className="text-xs sm:text-sm">
              {order.notes || "Sem observações adicionais."}
            </p>
          </div>
        </div>

        {/* Payment Control — Native POST forms */}
        <div className="surface-subtle rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[var(--ink-muted)]">
              Controle de Sinal & Pagamento
            </p>
            <p className="text-sm mt-1 tabular-nums">
              Total: <strong>{formatBRL(order.totalAmount)}</strong> · Pago:{" "}
              <strong style={{ color: "var(--success)" }}>
                {formatBRL(order.depositPaid)}
              </strong>{" "}
              · Saldo:{" "}
              <strong
                style={{
                  color: balance > 0 ? "var(--warning)" : "var(--success)",
                }}
              >
                {formatBRL(balance)}
              </strong>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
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
                  className="btn-ghost px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Registrar Sinal 50% ({formatBRL(halfAmount)})
                </button>
              </form>
            )}
            {balance > 0 ? (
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
                  className="btn-brand px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Quitar 100%
                </button>
              </form>
            ) : (
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold badge-pronto">
                100% Pago
              </span>
            )}
          </div>
        </div>

        {/* WhatsApp Message Helper */}
        <div className="surface-subtle rounded-xl p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--ink-muted)]">
              Mensagem pronta para WhatsApp ({st.label})
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="btn-ghost px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer flex items-center gap-1.5"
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
                className="btn-brand px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5"
              >
                <span>Abrir WhatsApp</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
          <pre className="text-xs whitespace-pre-wrap font-sans p-3 rounded-xl bg-[var(--surface)] border border-[var(--border-warm)] leading-relaxed">
            {waMsg}
          </pre>
        </div>

        {/* Footer Danger Action */}
        <div className="flex items-center justify-between pt-2 border-t border-[var(--border-warm)]">
          <form method="POST" action="/api/actions">
            <input type="hidden" name="intent" value="delete_order" />
            <input type="hidden" name="orderId" value={order.id} />
            <input type="hidden" name="returnTo" value={closeHref} />
            <button
              type="submit"
              className="text-xs font-medium cursor-pointer flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-[var(--danger-soft)]"
              style={{ color: "var(--danger)" }}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Excluir encomenda</span>
            </button>
          </form>
          <Link
            href={closeHref}
            onClick={onClose}
            className="btn-ghost px-4 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
          >
            Fechar
          </Link>
        </div>
      </div>
    </div>
  );
}
