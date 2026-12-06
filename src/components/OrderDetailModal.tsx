"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Ban,
  Check,
  Copy,
  MapPin,
  MessageCircle,
  Pencil,
  Printer,
  RotateCcw,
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
import { CustomSelect } from "./ui/CustomSelect";
import { PtBrDateField, PtBrTimeField } from "./ui/PtBrDateTimeFields";
import { StatusBadge } from "./ui/StatusBadge";
import {
  composeWhatsAppMessage,
  type MessageTone,
} from "./WhatsAppPreviewSheet";

export type OrderEditablePatch = Partial<
  Pick<
    OrderDTO,
    | "status"
    | "depositPaid"
    | "deliveryDate"
    | "deliveryTime"
    | "deliveryType"
    | "address"
    | "totalAmount"
    | "notes"
  >
>;

function escapeHtmlText(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

interface OrderDetailModalProps {
  order: OrderDTO & { isSimulated?: boolean };
  customer: CustomerDTO;
  tenant: TenantDTO;
  currentHref: string;
  closeHref: string;
  onClose: () => void;
  onPatchOrder?: (patch: OrderEditablePatch) => void;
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
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editDate, setEditDate] = useState(order.deliveryDate);
  const [editTime, setEditTime] = useState(order.deliveryTime);
  const [editDeliveryType, setEditDeliveryType] = useState<"retirada" | "entrega">(
    order.deliveryType
  );
  const [editAddress, setEditAddress] = useState(order.address || "");
  const [editTotal, setEditTotal] = useState(String(order.totalAmount));
  const [editDeposit, setEditDeposit] = useState(String(order.depositPaid || 0));
  const [editNotes, setEditNotes] = useState(order.notes || "");
  const [editError, setEditError] = useState<string | null>(null);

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
    patch: OrderEditablePatch,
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

  function startEditing() {
    setEditDate(order.deliveryDate);
    setEditTime(order.deliveryTime);
    setEditDeliveryType(order.deliveryType);
    setEditAddress(order.address || "");
    setEditTotal(String(order.totalAmount));
    setEditDeposit(String(order.depositPaid || 0));
    setEditNotes(order.notes || "");
    setEditError(null);
    setEditing(true);
  }

  function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    const parsedTotal = Number(String(editTotal).replace(",", "."));
    const parsedDeposit = Number(String(editDeposit || "0").replace(",", "."));
    if (!Number.isFinite(parsedTotal) || parsedTotal <= 0) {
      setEditError("Informe um valor total maior que zero.");
      return;
    }
    if (!Number.isFinite(parsedDeposit) || parsedDeposit < 0 || parsedDeposit > parsedTotal) {
      setEditError("O valor pago deve estar entre R$ 0 e o valor total.");
      return;
    }
    if (!editDate || !/^\d{4}-\d{2}-\d{2}$/.test(editDate)) {
      setEditError("Informe uma data válida.");
      return;
    }
    if (!editTime || !/^\d{2}:\d{2}$/.test(editTime)) {
      setEditError("Informe um horário válido.");
      return;
    }

    const effectiveType = tenant.offersDelivery ? editDeliveryType : "retirada";
    const resolvedAddress =
      effectiveType === "entrega"
        ? editAddress.trim() || customer.address || "Endereço a confirmar"
        : "Retirada no local";

    setEditError(null);
    applyInteractivePatch({
      deliveryDate: editDate,
      deliveryTime: editTime,
      deliveryType: effectiveType,
      address: resolvedAddress,
      totalAmount: Number(parsedTotal.toFixed(2)),
      depositPaid: Number(parsedDeposit.toFixed(2)),
      notes: editNotes.trim(),
    });
    setEditing(false);
  }

  function handlePrintComanda() {
    if (typeof window === "undefined") return;
    const win = window.open("", "_blank", "width=420,height=680");
    if (!win) return;
    const allergyHtml = allergy
      ? `<div style="background:#FEE2E2;border:1px solid #FCA5A5;color:#991B1B;padding:8px 10px;border-radius:8px;font-weight:700;font-size:12px;margin:10px 0;">ALERTA: ${escapeHtmlText(allergy.label)}</div>`
      : "";
    const itemsHtml = order.items
      .map((it) => {
        const customParts = [
          it.customization?.massa ? `Massa: ${escapeHtmlText(it.customization.massa)}` : "",
          it.customization?.recheio ? `Recheio: ${escapeHtmlText(it.customization.recheio)}` : "",
          it.customization?.tema ? `Tema/Obs: ${escapeHtmlText(it.customization.tema)}` : "",
        ].filter(Boolean);
        return `<div style="padding:8px 0;border-bottom:1px dashed #D6CFC7;">
          <div style="display:flex;justify-content:space-between;font-weight:700;font-size:13px;">
            <span>${it.quantity}x ${escapeHtmlText(it.itemName)} (${escapeHtmlText(it.sizeLabel)})</span>
            <span>${escapeHtmlText(formatBRL(it.unitPrice * it.quantity))}</span>
          </div>
          ${customParts.map((p) => `<div style="font-size:12px;color:#5C554E;margin-top:2px;">${p}</div>`).join("")}
        </div>`;
      })
      .join("");
    win.document.write(`<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<title>Comanda ${escapeHtmlText(order.code)}</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #1A1816; padding: 20px; max-width: 360px; margin: 0 auto; }
  .muted { color: #706860; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; }
  h1 { font-size: 20px; margin: 4px 0; }
  .box { background: #FAF6F0; border: 1px solid #E8E0D5; border-radius: 10px; padding: 10px 12px; margin: 10px 0; font-size: 12px; }
  @media print { body { padding: 0; } }
</style>
</head>
<body>
  <div class="muted">${escapeHtmlText(tenant.name)} · COMANDA DE PRODUÇÃO</div>
  <h1>${escapeHtmlText(order.code)} · ${escapeHtmlText(st.label)}</h1>
  <div style="font-size:13px;font-weight:700;">${escapeHtmlText(customer.name)}</div>
  <div style="font-size:12px;color:#5C554E;">${escapeHtmlText(customer.phone)}</div>
  ${allergyHtml}
  <div class="box">
    <div><strong>Data:</strong> ${escapeHtmlText(formatDateBR(order.deliveryDate))} às ${escapeHtmlText(order.deliveryTime)}</div>
    <div style="margin-top:4px;"><strong>${order.deliveryType === "entrega" ? "Entrega" : "Retirada"}:</strong> ${escapeHtmlText(order.address || "Retirada no local")}</div>
    ${order.notes ? `<div style="margin-top:4px;"><strong>Obs:</strong> ${escapeHtmlText(order.notes)}</div>` : ""}
  </div>
  <div style="margin-top:12px;">
    <div class="muted" style="margin-bottom:4px;">Itens</div>
    ${itemsHtml}
  </div>
  <div class="box" style="margin-top:12px;">
    <div style="display:flex;justify-content:space-between;"><span>Total:</span><strong>${escapeHtmlText(formatBRL(order.totalAmount))}</strong></div>
    <div style="display:flex;justify-content:space-between;"><span>Pago:</span><strong>${escapeHtmlText(formatBRL(order.depositPaid))}</strong></div>
    <div style="display:flex;justify-content:space-between;margin-top:4px;padding-top:4px;border-top:1px solid #E8E0D5;"><span>Falta:</span><strong>${escapeHtmlText(formatBRL(balance))}</strong></div>
  </div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`);
    win.document.close();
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
        <div className="flex flex-wrap items-center justify-between gap-2">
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
          <div className="flex items-center gap-1.5">
            {(!isDemoMode || order.isSimulated) && !editing && (
              <button
                type="button"
                onClick={startEditing}
                className="btn-ghost px-2.5 min-h-[34px] rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Pencil className="w-3 h-3" />
                <span>Editar</span>
              </button>
            )}
            <button
              type="button"
              onClick={handlePrintComanda}
              className="btn-ghost px-2.5 min-h-[34px] rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Printer className="w-3 h-3" />
              <span>Comanda</span>
            </button>
          </div>
        </div>
      }
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2.5">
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
                Voltar
              </button>
            </div>
          ) : confirmingCancel ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  applyInteractivePatch({ status: "cancelado" });
                  setConfirmingCancel(false);
                }}
                className="px-3.5 min-h-[44px] rounded-xl text-xs font-bold bg-[#92400E] text-white hover:opacity-90 transition-opacity flex items-center gap-1.5 cursor-pointer"
              >
                <Ban className="w-3.5 h-3.5" />
                <span>Confirmar cancelamento</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmingCancel(false)}
                className="btn-ghost px-3 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer"
              >
                Voltar
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              {order.status !== "entregue" && order.status !== "cancelado" && (
                <button
                  type="button"
                  onClick={() => setConfirmingCancel(true)}
                  className="px-3.5 min-h-[44px] rounded-xl text-xs font-bold text-[#92400E] border border-[#FCD34D] bg-[#FEF3C7]/60 hover:bg-[#FEF3C7] transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Ban className="w-3.5 h-3.5" />
                  <span>Cancelar pedido</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                className="px-3.5 min-h-[44px] rounded-xl text-xs font-bold text-[var(--danger)] border border-[var(--danger)]/35 hover:bg-[var(--danger-soft)] transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Excluir</span>
              </button>
            </div>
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

      {/* Formulário inline de edição da encomenda */}
      {editing && (
        <form
          onSubmit={handleSaveEdit}
          className="rounded-2xl bg-[var(--bg-page)] border border-[var(--brand)]/35 p-4 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[var(--ink)]">
              Editar dados da encomenda
            </span>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
            >
              Cancelar edição
            </button>
          </div>
          {editError && (
            <div className="rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] text-[#991B1B] px-3 py-2 text-xs font-semibold">
              {editError}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold text-[var(--ink-soft)] mb-1">
                Data
              </label>
              <PtBrDateField
                name="editDeliveryDate"
                value={editDate}
                onChangeISO={(iso) => iso && setEditDate(iso)}
                required
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[var(--ink-soft)] mb-1">
                Horário
              </label>
              <PtBrTimeField
                name="editDeliveryTime"
                value={editTime}
                onChange={setEditTime}
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[var(--ink-soft)] mb-1">
                Modalidade
              </label>
              {tenant.offersDelivery ? (
                <CustomSelect
                  value={editDeliveryType}
                  onChange={(v) =>
                    setEditDeliveryType(v === "entrega" ? "entrega" : "retirada")
                  }
                  ariaLabel="Modalidade"
                  options={[
                    { value: "retirada", label: "Retirada" },
                    { value: "entrega", label: "Entrega" },
                  ]}
                />
              ) : (
                <div className="input-field px-3 min-h-[42px] rounded-xl text-xs font-semibold flex items-center bg-[var(--surface-subtle)]">
                  Retirada
                </div>
              )}
            </div>
          </div>

          {tenant.offersDelivery && editDeliveryType === "entrega" && (
            <div>
              <label className="block text-[11px] font-bold text-[var(--ink-soft)] mb-1">
                Endereço de entrega
              </label>
              <input
                type="text"
                value={editAddress}
                onChange={(e) => setEditAddress(e.target.value)}
                placeholder="Rua, número, complemento e bairro"
                className="input-field w-full px-3 min-h-[42px] rounded-xl text-xs sm:text-sm"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold text-[var(--ink-soft)] mb-1">
                Total (R$)
              </label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={editTotal}
                onChange={(e) => setEditTotal(e.target.value)}
                required
                className="input-field w-full px-3 min-h-[42px] rounded-xl text-xs sm:text-sm font-bold tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[var(--ink-soft)] mb-1">
                Valor já pago (R$)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={editDeposit}
                onChange={(e) => setEditDeposit(e.target.value)}
                className="input-field w-full px-3 min-h-[42px] rounded-xl text-xs sm:text-sm tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[var(--ink-soft)] mb-1">
              Observações e alergias
            </label>
            <textarea
              rows={2}
              value={editNotes}
              onChange={(e) => setEditNotes(e.target.value)}
              className="input-field w-full px-3 py-2 rounded-xl text-xs sm:text-sm"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="btn-ghost px-4 min-h-[40px] rounded-xl text-xs font-bold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn-brand px-4 min-h-[40px] rounded-xl text-xs font-bold cursor-pointer"
            >
              Salvar alterações
            </button>
          </div>
        </form>
      )}

      {/* Banner de pedido cancelado */}
      {order.status === "cancelado" && (
        <div className="rounded-2xl bg-[#FEE2E2]/70 border border-[#FCA5A5] p-3.5 flex flex-wrap items-center justify-between gap-2.5 text-xs text-[#991B1B]">
          <div>
            <strong className="block">Pedido cancelado</strong>
            <span>A vaga desta data foi liberada na sua agenda.</span>
          </div>
          {(!isDemoMode || order.isSimulated) && (
            <button
              type="button"
              onClick={() => applyInteractivePatch({ status: "orcamento" })}
              className="btn-ghost px-3.5 min-h-[38px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reabrir como Orçamento</span>
            </button>
          )}
        </div>
      )}

      {/* Próxima ação contextual exata por status */}
      {order.status !== "entregue" && order.status !== "cancelado" && (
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
                  if (order.isSimulated || onPatchOrder) {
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
                  className={`w-full px-3 min-h-[42px] rounded-xl text-xs font-bold cursor-pointer transition-[background-color,border-color,color,opacity] duration-150 inline-flex items-center justify-center gap-1.5 ${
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

        {balance > 0 && order.status !== "cancelado" && (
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
                className={`px-3 min-h-[44px] sm:min-h-[36px] rounded-lg text-xs font-bold cursor-pointer transition-[background-color,color,box-shadow] duration-150 ${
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
