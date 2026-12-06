"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, MessageCircle } from "lucide-react";
import {
  cleanPhone,
  formatBRL,
  formatDateBR,
  getOrderBalance,
  toCents,
} from "@/lib/format";
import { getDepositAmount } from "@/lib/tenant-config";
import type { CustomerDTO, OrderDTO, TenantDTO } from "@/lib/types";
import { BottomSheetModal } from "./ui/BottomSheetModal";

export type WhatsAppSheetMode =
  | "charge_deposit"
  | "confirm_order"
  | "in_production"
  | "notify_ready"
  | "thank_delivered";
export type MessageTone = "carinhoso" | "direto";

function getDepositPct(tenant: Pick<TenantDTO, "depositPercent">): number {
  return typeof tenant.depositPercent === "number" &&
    Number.isFinite(tenant.depositPercent)
    ? tenant.depositPercent
    : 50;
}

export function composeWhatsAppMessage(
  mode: WhatsAppSheetMode,
  tone: MessageTone,
  order: OrderDTO,
  customerName: string,
  tenant: TenantDTO
): string {
  const firstName = customerName.split(" ")[0] || "Cliente";
  const pct = getDepositPct(tenant);
  const depositAmount = getDepositAmount(order.totalAmount, pct);
  const balance = getOrderBalance(order);
  const hasPix = Boolean(tenant.pixKey && tenant.pixKey.trim());
  const pixLine = hasPix ? `\nChave Pix: ${tenant.pixKey.trim()}` : "";
  const itemsText = order.items
    .map((it) => `• ${it.quantity}x ${it.itemName} (${it.sizeLabel})`)
    .join("\n");

  if (mode === "charge_deposit") {
    if (pct <= 0) {
      if (tone === "direto") {
        return (
          `Olá ${firstName}, tudo bem? Recebi seu pedido *${order.code}* (${tenant.name}) para ${formatDateBR(
            order.deliveryDate
          )} às ${order.deliveryTime}.\n\n` +
          `${itemsText}\n` +
          `Total: ${formatBRL(order.totalAmount)}\n\n` +
          `Posso confirmar sua vaga na agenda?`
        );
      }
      return (
        `Olá ${firstName}! Recebi seu pedido *${order.code}* aqui na *${tenant.name}* 🎂\n\n` +
        `${itemsText}\n` +
        `📅 Data: ${formatDateBR(order.deliveryDate)} às ${order.deliveryTime}\n` +
        `💰 Total: ${formatBRL(order.totalAmount)}\n\n` +
        `Podemos confirmar os detalhes e o pagamento por aqui para garantir sua vaga no forno?`
      );
    }

    const depositDesc =
      pct >= 100
        ? `pagamento via Pix de *${formatBRL(depositAmount)}*`
        : `sinal de ${pct}% é de *${formatBRL(depositAmount)}*`;

    if (tone === "direto") {
      return (
        `Olá ${firstName}, tudo bem? Pedido *${order.code}* (${tenant.name}) para ${formatDateBR(
          order.deliveryDate
        )} às ${order.deliveryTime}.\n\n` +
        `${itemsText}\n` +
        `Total: ${formatBRL(order.totalAmount)}\n` +
        `${pct >= 100 ? "Pagamento via Pix" : `Sinal de ${pct}%`} para confirmar a vaga: *${formatBRL(depositAmount)}*` +
        `${pixLine}\n\n` +
        `Me envie o comprovante por aqui para confirmar na agenda.`
      );
    }
    return (
      `Olá ${firstName}! Recebi seu pedido *${order.code}* aqui na *${tenant.name}* 🎂\n\n` +
      `${itemsText}\n` +
      `📅 Data: ${formatDateBR(order.deliveryDate)} às ${order.deliveryTime}\n` +
      `💰 Total: ${formatBRL(order.totalAmount)}\n\n` +
      `Para garantir sua vaga no forno, o ${depositDesc}.${pixLine}\n\n` +
      `Assim que enviar o comprovante já deixo confirmadinho com carinho!`
    );
  }

  if (mode === "confirm_order") {
    const balanceLine =
      balance > 0
        ? `\nSaldo restante na ${
            order.deliveryType === "entrega" ? "entrega" : "retirada"
          }: ${formatBRL(balance)}`
        : `\nPagamento 100% quitado!`;

    if (tone === "direto") {
      return (
        `Olá ${firstName}! Seu pedido *${order.code}* da *${tenant.name}* está confirmado para *${formatDateBR(
          order.deliveryDate
        )} às ${order.deliveryTime}*.${balanceLine}\n` +
        `Qualquer dúvida, estou à disposição.`
      );
    }
    return (
      `Oi ${firstName}! Passando para confirmar que seu pedido *${order.code}* está garantido na agenda da *${tenant.name}* para *${formatDateBR(
        order.deliveryDate
      )} às ${order.deliveryTime}* ✅\n` +
      `Sinal registrado: ${formatBRL(order.depositPaid)}${balanceLine}\n\n` +
      `Qualquer detalhe adicional, pode me chamar por aqui!`
    );
  }

  if (mode === "in_production") {
    if (tone === "direto") {
      return (
        `Olá ${firstName}! Seu pedido *${order.code}* da *${tenant.name}* já entrou em produção para ${formatDateBR(
          order.deliveryDate
        )} às ${order.deliveryTime}.`
      );
    }
    return (
      `Oi ${firstName}! Seu pedido *${order.code}* já está em produção aqui na cozinha da *${tenant.name}* 🥣✨ ` +
      `Tudo sendo preparado com carinho para ${formatDateBR(
        order.deliveryDate
      )} às ${order.deliveryTime}!`
    );
  }

  if (mode === "thank_delivered") {
    if (tone === "direto") {
      return (
        `Olá ${firstName}! Obrigada pelo pedido *${order.code}* na *${tenant.name}*. ` +
        `Esperamos que tenham gostado!`
      );
    }
    return (
      `Oi ${firstName}! Muito obrigada pela confiança na *${tenant.name}* 💛 ` +
      `Espero que tenham amado o pedido ${order.code}! Se puder contar o que achou ou marcar a gente, vou adorar!`
    );
  }

  const deliveryNote =
    order.deliveryType === "entrega"
      ? `Já estamos organizando a entrega para ${order.address || "seu endereço"}.`
      : `Já está prontinho aguardando sua retirada aqui com a gente!`;
  const balancePix = hasPix ? ` (Pix: ${tenant.pixKey.trim()})` : "";
  const balanceNote =
    balance > 0
      ? `\n\nSaldo restante na ${
          order.deliveryType === "entrega" ? "entrega" : "retirada"
        }: *${formatBRL(balance)}*${balancePix}.`
      : `\n\nPagamento já está 100% quitado!`;

  if (tone === "direto") {
    return (
      `Olá ${firstName}! Seu pedido *${order.code}* da *${tenant.name}* ficou pronto.\n` +
      `${deliveryNote}${balanceNote}`
    );
  }
  return (
    `Oi ${firstName}! Boas notícias: seu pedido *${order.code}* acabou de ficar pronto aqui na *${tenant.name}* 🎉🎂\n` +
    `${deliveryNote}${balanceNote}`
  );
}

interface WhatsAppPreviewSheetProps {
  order: OrderDTO;
  customer: CustomerDTO;
  tenant: TenantDTO;
  mode: WhatsAppSheetMode;
  justStamped?: boolean;
  onClose: () => void;
  onMarkDepositPaid: (amount: number) => void;
  onMarkReady?: () => void;
}

export function WhatsAppPreviewSheet({
  order,
  customer,
  tenant,
  mode,
  justStamped = false,
  onClose,
  onMarkDepositPaid,
  onMarkReady,
}: WhatsAppPreviewSheetProps) {
  const [tone, setTone] = useState<MessageTone>("carinhoso");
  const [message, setMessage] = useState(() =>
    composeWhatsAppMessage(mode, "carinhoso", order, customer.name, tenant)
  );
  const [copied, setCopied] = useState(false);

  const depositPct = getDepositPct(tenant);
  const depositAmount = getDepositAmount(order.totalAmount, depositPct);
  const isDepositPaid =
    depositPct > 0 && toCents(order.depositPaid) >= toCents(depositAmount);

  function handleToneChange(nextTone: MessageTone) {
    setTone(nextTone);
    setMessage(
      composeWhatsAppMessage(mode, nextTone, order, customer.name, tenant)
    );
  }

  const waHref = `https://wa.me/${cleanPhone(
    customer.phone
  )}?text=${encodeURIComponent(message)}`;

  function handleCopy() {
    const done = () => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(message).then(done, () => {
        fallbackCopy(message, done);
      });
    } else {
      fallbackCopy(message, done);
    }
  }

  function fallbackCopy(text: string, done: () => void) {
    const ta = document.createElement("textarea");
    ta.value = text;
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
  }

  return (
    <BottomSheetModal
      title={
        mode === "charge_deposit"
          ? depositPct > 0
            ? `Cobrar ${depositPct >= 100 ? "100%" : `sinal ${depositPct}%`} · ${order.code}`
            : `Confirmar pedido · ${order.code}`
          : mode === "confirm_order"
          ? `Confirmar agenda · ${order.code}`
          : mode === "in_production"
          ? `Avisar em produção · ${order.code}`
          : mode === "thank_delivered"
          ? `Agradecer entrega · ${order.code}`
          : `Avisar pedido pronto · ${order.code}`
      }
      subtitle={`${customer.name} · ${customer.phone}${
        mode === "charge_deposit" && depositPct > 0
          ? ` · ${formatBRL(depositAmount)} de sinal`
          : ""
      }`}
      onClose={onClose}
      maxWidth="lg"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className={`px-4 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 transition-colors duration-150 ${
              copied
                ? "bg-[#E6F3EC] text-[#1F5B40] border border-[#B6DEC9]"
                : "btn-ghost"
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 icon-pop" />
                <span>Copiada</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copiar mensagem</span>
              </>
            )}
          </button>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-zap flex-1 sm:flex-initial px-5 min-h-[44px] rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Abrir no WhatsApp</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      }
    >
      {/* Toggle de tom */}
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-bold text-[var(--ink-soft)]">
          Tom da mensagem
        </span>
        <div className="inline-grid grid-cols-2 p-1 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-warm)]">
          {(
            [
              { id: "carinhoso", label: "Carinhoso" },
              { id: "direto", label: "Direto" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleToneChange(item.id)}
              className={`px-3.5 min-h-[44px] sm:min-h-[34px] rounded-lg text-xs font-bold cursor-pointer transition-[background-color,color,box-shadow] duration-150 ${
                tone === item.id
                  ? "bg-white text-[var(--ink)] shadow-xs"
                  : "text-[var(--ink-soft)] hover:text-[var(--ink)]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Balão fiel editável do WhatsApp */}
      <div className="rounded-2xl bg-[#E6F3EC]/65 border border-[#B6DEC9] p-3.5 space-y-2">
        <div className="flex items-center justify-between text-[11px] font-bold text-[#1F5B40]">
          <span className="inline-flex items-center gap-1.5">
            <MessageCircle className="w-3.5 h-3.5" />
            Prévia editável para WhatsApp
          </span>
          <span className="tabular-nums">
            {depositPct > 0
              ? `Sinal ${depositPct}%: ${formatBRL(depositAmount)}`
              : `Total: ${formatBRL(order.totalAmount)}`}
          </span>
        </div>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={7}
          aria-label="Mensagem para WhatsApp"
          className="w-full rounded-xl bg-white border border-[#B6DEC9] p-3 text-xs sm:text-sm text-[var(--ink)] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#1F5B40]/30"
        />
      </div>

      {/* Ação de carimbo tátil */}
      {mode === "charge_deposit" && depositPct > 0 && (
        <div className="rounded-2xl bg-[var(--bg-page)] border border-[var(--border-warm)] p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-[var(--ink)]">
              Já recebeu o Pix de {formatBRL(depositAmount)}?
            </p>
            <p className="text-[11px] text-[var(--ink-soft)]">
              Carimbe o sinal e confirme a vaga na agenda.
            </p>
          </div>
          {isDepositPaid ? (
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border-[1.5px] border-[#B6DEC9] bg-[#E6F3EC] text-[#1F5B40] text-[11px] font-bold uppercase tracking-[0.12em] ${
                justStamped ? "paid-stamp-animate" : "-rotate-3"
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              SINAL PAGO · PIX
            </span>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (typeof navigator !== "undefined" && navigator.vibrate) {
                  navigator.vibrate(15);
                }
                onMarkDepositPaid(depositAmount);
              }}
              className="btn-brand px-4 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              Confirmar sinal pago
            </button>
          )}
        </div>
      )}

      {mode === "notify_ready" && order.status !== "pronto" && onMarkReady && (
        <div className="rounded-2xl bg-[var(--bg-page)] border border-[var(--border-warm)] p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-[var(--ink)]">
              Atualizar status para Pronto
            </p>
            <p className="text-[11px] text-[var(--ink-soft)]">
              Move a comanda para Pronto antes de avisar a cliente.
            </p>
          </div>
          <button
            type="button"
            onClick={onMarkReady}
            className="btn-tonal px-4 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            Marcar como pronto
          </button>
        </div>
      )}
    </BottomSheetModal>
  );
}
