"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Copy,
  MapPin,
  MessageCircle,
  Store,
  Trash2,
} from "lucide-react";
import { detectAllergyAlert } from "@/lib/allergy";
import {
  cleanPhone,
  formatBRL,
  formatDateBR,
  formatOrderItemSummary,
  getOrderBalance,
  getStatusMeta,
  STATUSES,
  toCents,
} from "@/lib/format";
import { getDepositAmount } from "@/lib/tenant-config";
import type { CustomerDTO, OrderDTO, TenantDTO } from "@/lib/types";
import { AtelierStamp, TicketNotchDivider } from "./ui/AtelierArt";
import { BottomSheetModal } from "./ui/BottomSheetModal";
import { StatusBadge } from "./ui/StatusBadge";
import {
  composeWhatsAppMessage,
  type MessageTone,
} from "./WhatsAppPreviewSheet";

interface OrderDetailModalProps {
  order: OrderDTO & { isSimulated?: boolean };
  customer: CustomerDTO;
  tenant: TenantDTO;
  currentHref: string;
  closeHref: string;
  onClose: () => void;
  onPatchOrder?: (patch: Partial<Pick<OrderDTO, "status" | "depositPaid">>) => void;
  onDeleteSimulated?: () => void;
  onOpenWhatsAppSheet?: (mode: "charge_deposit" | "notify_ready") => void;
  isDemoMode?: boolean;
}

export function OrderDetailModal({
  order,
  customer,
  tenant,
  currentHref,
  closeHref,
  onClose,
  onPatchOrder,
  onDeleteSimulated,
  onOpenWhatsAppSheet,
  isDemoMode = false,
}: OrderDetailModalProps) {
  const [copied, setCopied] = useState(false);
  const [advancingStatus, setAdvancingStatus] = useState<string | null>(null);
  const [justStamped, setJustStamped] = useState(false);
  const [waTone, setWaTone] = useState<MessageTone>("carinhoso");
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const st = getStatusMeta(order.status);
  const balance = getOrderBalance(order);
  const depositPct =
    typeof tenant.depositPercent === "number" &&
    Number.isFinite(tenant.depositPercent)
      ? tenant.depositPercent
      : 50;
  const depositAmount = getDepositAmount(order.totalAmount, depositPct);
  const isFullyPaid = balance <= 0;
  const isDepositPaid =
    depositPct > 0 && toCents(order.depositPaid) >= toCents(depositAmount);
  const itemNotes = order.items
    .map((it) => it.customization?.tema || "")
    .join(" ");
  const allergy = detectAllergyAlert(
    `${order.notes} ${customer.notes} ${itemNotes}`
  );
  const waSheetMode:
    | "charge_deposit"
    | "confirm_order"
    | "in_production"
    | "notify_ready"
    | "thank_delivered" =
    order.status === "orcamento"
      ? "charge_deposit"
      : order.status === "confirmado"
      ? "confirm_order"
      : order.status === "producao"
      ? "in_production"
      : order.status === "entregue"
      ? "thank_delivered"
      : "notify_ready";
  const waMsg = composeWhatsAppMessage(
    waSheetMode,
    waTone,
    order,
    customer.name,
    tenant
  );
  const waHref = `https://wa.me/${cleanPhone(customer.phone)}?text=${encodeURIComponent(
    waMsg
  )}`;

  async function applyInteractivePatch(
    patch: Partial<Pick<OrderDTO, "status" | "depositPaid">>,
    triggerStamp = false
  ) {
    if (triggerStamp) {
      if (typeof navigator !== "undefined" && navigator.vibrate) {
        navigator.vibrate(15);
      }
      setJustStamped(true);
    }
    onPatchOrder?.(patch);
  }

  const stampLabel =
    balance === 0
      ? "Pago"
      : order.depositPaid > 0
      ? "Com sinal"
      : "Sem sinal";

  function handleCopy() {
    const done = () => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    };
    const fallback = () => {
      const ta = document.createElement("textarea");
      ta.value = waMsg;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        done();
      } catch {
        /* noop */
      }
      document.body.removeChild(ta);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(waMsg).then(done, fallback);
    } else {
      fallback();
    }
  }

  return (
    <BottomSheetModal
      title={customer.name}
      subtitle={`${customer.phone} · ${formatDateBR(order.deliveryDate)} às ${order.deliveryTime}`}
      closeHref={closeHref}
      onClose={onClose}
      maxWidth="2xl"
      headerExtra={
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold tabular-nums whitespace-nowrap text-[var(--ink-muted)]">
            {order.code}
          </span>
          <StatusBadge status={order.status} />
          {order.source === "catalogo" && (
            <span className="whitespace-nowrap px-2.5 py-0.5 rounded-full text-xs font-medium bg-[var(--surface-subtle)] text-[var(--ink-soft)]">
              Via catálogo
            </span>
          )}
        </div>
      }
      footer={
        <div className="flex items-center justify-between gap-3">
          {order.isSimulated ? (
            <button
              type="button"
              onClick={() => {
                onDeleteSimulated?.();
                onClose();
              }}
              className="px-4 min-h-[44px] rounded-xl text-xs font-bold text-[var(--danger)] border border-[var(--danger)]/35 hover:bg-[var(--danger-soft)] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Excluir teste</span>
            </button>
          ) : isDemoMode ? (
            <span className="text-[11px] font-medium text-[var(--ink-muted)]">
              Pedido exemplo (somente leitura)
            </span>
          ) : confirmingDelete ? (
            <div className="flex items-center gap-2">
              <form method="POST" action="/api/actions">
                <input type="hidden" name="intent" value="delete_order" />
                <input type="hidden" name="orderId" value={order.id} />
                <input type="hidden" name="returnTo" value={closeHref} />
                <button
                  type="submit"
                  className="px-3.5 min-h-[44px] rounded-xl text-xs font-bold bg-[var(--danger)] text-white hover:opacity-90 transition-opacity flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Confirmar exclusão</span>
                </button>
              </form>
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                className="btn-ghost px-3 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              className="px-4 min-h-[44px] rounded-xl text-xs font-bold text-[var(--danger)] border border-[var(--danger)]/35 hover:bg-[var(--danger-soft)] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Excluir</span>
            </button>
          )}
          <Link
            href={closeHref}
            onClick={onClose}
            className="btn-ghost px-5 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center"
          >
            Fechar
          </Link>
        </div>
      }
    >
      {/* Fita vermelha fixa de alergia */}
      {allergy && (
        <div className="rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] text-[#991B1B] px-4 py-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.08em]">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{allergy.label}</span>
        </div>
      )}

      {/* Próxima ação contextual exata por status */}
      {order.status !== "entregue" && (
        <div className="rounded-2xl bg-[var(--bg-page)] border border-[var(--border-warm)] p-3.5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="text-xs text-[var(--ink-soft)]">
            <span className="font-bold text-[var(--ink)] block">
              Próxima etapa recomendada
            </span>
            <span>
              {order.status === "orcamento" &&
                (depositPct > 0
                  ? `Cobre ${
                      depositPct >= 100 ? "o pagamento" : `o sinal de ${depositPct}%`
                    } (${formatBRL(depositAmount)}) para confirmar a vaga.`
                  : "Confirme os detalhes com a cliente para reservar a vaga.")}
              {order.status === "confirmado" &&
                "Avance para Em Produção quando começar o preparo na cozinha."}
              {order.status === "producao" &&
                "Quando finalizar, marque como pronto e avise a cliente no WhatsApp."}
              {order.status === "pronto" &&
                (balance > 0
                  ? `Saldo de ${formatBRL(balance)} restante na entrega/retirada.`
                  : "Pedido já quitado e pronto para entrega.")}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {order.status === "orcamento" && onOpenWhatsAppSheet && (
              <button
                type="button"
                onClick={() => onOpenWhatsAppSheet("charge_deposit")}
                className="btn-brand flex-1 sm:flex-initial px-4 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>
                  {depositPct > 0
                    ? `Cobrar ${depositPct >= 100 ? "Pix" : `sinal ${depositPct}%`} no WhatsApp`
                    : "Confirmar pedido no WhatsApp"}
                </span>
              </button>
            )}
            {order.status === "confirmado" && (
              <button
                type="button"
                onClick={() => {
                  setAdvancingStatus("producao");
                  applyInteractivePatch({ status: "producao" });
                }}
                className="btn-brand flex-1 sm:flex-initial px-4 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <ArrowRight className="w-3.5 h-3.5" />
                <span>Iniciar produção</span>
              </button>
            )}
            {order.status === "producao" && (
              <button
                type="button"
                onClick={() => {
                  setAdvancingStatus("pronto");
                  applyInteractivePatch({ status: "pronto" });
                  onOpenWhatsAppSheet?.("notify_ready");
                }}
                className="btn-tonal flex-1 sm:flex-initial px-4 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Marcar pronto e avisar</span>
              </button>
            )}
            {order.status === "pronto" && (
              <>
                {balance > 0 ? (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        applyInteractivePatch(
                          {
                            status: "entregue",
                            depositPaid: order.totalAmount,
                          },
                          true
                        )
                      }
                      className="btn-zap flex-1 sm:flex-initial px-4 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Finalizar e quitar ({formatBRL(balance)})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        applyInteractivePatch({ status: "entregue" })
                      }
                      className="btn-ghost px-3.5 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer"
                    >
                      Só entregar
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      applyInteractivePatch({ status: "entregue" })
                    }
                    className="btn-zap flex-1 sm:flex-initial px-4 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Finalizar entrega</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}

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
                onSubmit={(e) => {
                  setAdvancingStatus(s.id);
                  if (order.isSimulated) {
                    e.preventDefault();
                    applyInteractivePatch({ status: s.id });
                  }
                }}
                className="w-full"
              >
                <input type="hidden" name="intent" value="update_order" />
                <input type="hidden" name="orderId" value={order.id} />
                <input type="hidden" name="status" value={s.id} />
                <input type="hidden" name="returnTo" value={currentHref} />
                <button
                  type="submit"
                  disabled={isCurrent}
                  className={`w-full px-3 min-h-[42px] rounded-xl text-xs font-bold cursor-pointer transition-all inline-flex items-center justify-center gap-1.5 ${
                    isCurrent ? "btn-ink" : "btn-ghost"
                  } ${advancingStatus === s.id ? "badge-pulse" : ""}`}
                >
                  {advancingStatus === s.id && <Check className="w-3.5 h-3.5" />}
                  <span>{s.shortLabel}</span>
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
            className="rounded-2xl bg-[var(--bg-page)] border border-[var(--border-warm)] p-3.5 space-y-1"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-sm font-bold leading-snug">
                {formatOrderItemSummary(it)}
              </span>
              <span className="text-sm font-bold tabular-nums whitespace-nowrap shrink-0">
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
        <div className="rounded-2xl bg-[var(--bg-page)] border border-[var(--border-warm)] p-3.5">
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
            {order.address || "Retirada no local"}
          </p>
        </div>
        <div className="rounded-2xl bg-[var(--bg-page)] border border-[var(--border-warm)] p-3.5">
          <div className="text-xs font-bold text-[var(--ink-muted)] mb-1">
            Observações e alergias
          </div>
          <p className="text-xs sm:text-sm text-[var(--ink)]">
            {order.notes || "Sem observações adicionais."}
          </p>
        </div>
      </div>

      {/* Canhoto picotado de pagamento */}
      <div className="order-stub rounded-2xl p-4 space-y-3 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] uppercase tracking-[0.12em] font-semibold text-[var(--ink-muted)] tabular-nums">
              Resumo do pagamento · {order.code}
            </p>
            <p className="text-sm mt-1.5 tabular-nums">
              Total:{" "}
              <strong className="whitespace-nowrap">
                {formatBRL(order.totalAmount)}
              </strong>{" "}
              · Pago:{" "}
              <strong className="whitespace-nowrap text-[var(--success)]">
                {formatBRL(order.depositPaid)}
              </strong>{" "}
              · Falta:{" "}
              <strong
                className={`whitespace-nowrap ${
                  balance > 0 ? "text-[var(--warning)]" : "text-[var(--success)]"
                }`}
              >
                {formatBRL(balance)}
              </strong>
            </p>
          </div>
          {isFullyPaid ? (
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md border-[1.5px] border-[#B6DEC9] bg-[#E6F3EC] text-[#1F5B40] text-[11px] font-bold uppercase tracking-[0.12em] whitespace-nowrap ${
                justStamped ? "paid-stamp-animate" : "-rotate-3"
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              QUITADO · 100%
            </span>
          ) : isDepositPaid ? (
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md border-[1.5px] border-[#B6DEC9] bg-[#E6F3EC] text-[#1F5B40] text-[11px] font-bold uppercase tracking-[0.12em] whitespace-nowrap ${
                justStamped ? "paid-stamp-animate" : "-rotate-3"
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              SINAL PAGO · PIX
            </span>
          ) : order.status === "pronto" ? (
            <AtelierStamp
              variant="rect"
              label="PRONTO"
              color="var(--success)"
            />
          ) : (
            <span className="stub-stamp stub-stamp-due">
              <span className="tag-dot" />
              {stampLabel}
            </span>
          )}
        </div>

        {balance > 0 && (
          <>
            <TicketNotchDivider notchBg="#FFFFFF" className="-mx-4" />
            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            {depositPct > 0 && depositPct < 100 && order.depositPaid < depositAmount && (
              <button
                type="button"
                onClick={() =>
                  applyInteractivePatch(
                    {
                      depositPaid: depositAmount,
                      ...(order.status === "orcamento"
                        ? { status: "confirmado" }
                        : {}),
                    },
                    true
                  )
                }
                className="btn-ghost px-4 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer tabular-nums whitespace-nowrap"
              >
                Recebi sinal {depositPct}% ({formatBRL(depositAmount)})
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                applyInteractivePatch(
                  {
                    depositPaid: order.totalAmount,
                    ...(order.status === "orcamento"
                      ? { status: "confirmado" }
                      : {}),
                  },
                  true
                )
              }
              className="btn-brand px-4 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              Quitar 100%
            </button>
            </div>
          </>
        )}
      </div>

      {/* WhatsApp Message Helper */}
      <div className="rounded-2xl bg-[var(--bg-page)] border border-[var(--border-warm)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-[var(--ink-muted)]">
            Mensagem pronta para WhatsApp ({st.label})
          </span>
          <div className="inline-grid grid-cols-2 p-1 rounded-xl bg-[#F3ECE2] border border-[#E8E0D5]">
            {(
              [
                { id: "carinhoso", label: "Carinhoso" },
                { id: "direto", label: "Direto" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setWaTone(item.id)}
                className={`px-3 min-h-[36px] rounded-lg text-xs font-bold cursor-pointer transition-all duration-150 ${
                  waTone === item.id
                    ? "bg-white text-[#1A1816] shadow-xs"
                    : "text-[#5C554E] hover:text-[#1A1816]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <pre className="text-xs whitespace-pre-wrap font-sans p-3.5 rounded-xl bg-[var(--surface)] border border-[var(--border-warm)] text-[var(--ink-soft)] leading-relaxed">
          {waMsg}
        </pre>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div className="flex flex-wrap items-center gap-2">
            {onOpenWhatsAppSheet && (
              <button
                type="button"
                onClick={() => onOpenWhatsAppSheet(waSheetMode)}
                className="btn-tonal px-3.5 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer"
              >
                Editar mensagem
              </button>
            )}
            <button
              type="button"
              onClick={handleCopy}
              className={`px-3.5 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5 transition-colors duration-150 ease-out ${
                copied
                  ? "bg-[var(--success-soft)] text-[var(--success)] border-[1.5px] border-[var(--success)]/35"
                  : "btn-ghost"
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 icon-pop" /> Copiado
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" /> Copiar
                </>
              )}
            </button>
          </div>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-zap px-4 min-h-[44px] rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Abrir no WhatsApp</span>
          </a>
        </div>
      </div>
    </BottomSheetModal>
  );
}
