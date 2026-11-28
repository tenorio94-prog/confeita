import {
  formatBRL,
  formatDateBR,
  OrderDTO,
  parseCustomization,
  sanitizePhone,
  TenantDTO,
} from "./format";

export function buildWhatsAppUrl(phone: string, message: string): string {
  const cleanPhone = sanitizePhone(phone);
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

function summarizeItems(order: OrderDTO): string {
  return order.items
    .map((item) => {
      const custom = parseCustomization(item.customizationJson);
      const details = [custom.tamanho, custom.massa, custom.recheio, custom.tema]
        .filter(Boolean)
        .join(" • ");
      return `• ${item.quantity}x ${item.productName}${details ? ` (${details})` : ""}`;
    })
    .join("\n");
}

export function buildStageWhatsAppMessage(
  order: OrderDTO,
  tenant: Pick<TenantDTO, "name" | "pixKey">
): string {
  const firstName = order.customer.name.split(" ")[0];
  const dateBR = formatDateBR(order.deliveryDate);
  const total = formatBRL(order.totalAmount);
  const sinal = formatBRL(order.totalAmount * 0.5);
  const remaining = formatBRL(Math.max(0, order.totalAmount - order.depositPaid));
  const deliveryLabel =
    order.deliveryType === "entrega"
      ? `entrega às ${order.deliveryTime}`
      : `retirada no ateliê às ${order.deliveryTime}`;
  const itemsText = summarizeItems(order);

  switch (order.status) {
    case "orcamento":
      return [
        `Olá, ${firstName}! Aqui é da *${tenant.name}*.`,
        `Recebemos seu pedido *${order.code}* para *${dateBR}* (${deliveryLabel}):`,
        itemsText,
        ``,
        `Valor total: *${total}*`,
        `Para reservar a data na agenda, fazemos com sinal de 50% (*${sinal}*) via Pix:`,
        tenant.pixKey ? `Chave Pix: *${tenant.pixKey}*` : "",
        `Qualquer dúvida, estou por aqui!`,
      ]
        .filter(Boolean)
        .join("\n");

    case "confirmado":
      return [
        `Oi, ${firstName}! Pedido *${order.code}* confirmado na agenda da *${tenant.name}*.`,
        `Data combinada: *${dateBR}* (${deliveryLabel}).`,
        order.depositPaid > 0
          ? `Sinal recebido: *${formatBRL(order.depositPaid)}*. Saldo restante: *${remaining}*.`
          : `Valor total: *${total}*${tenant.pixKey ? ` • Pix: *${tenant.pixKey}*` : ""}.`,
        `Assim que entrar em produção eu te aviso!`,
      ].join("\n");

    case "producao":
      return [
        `Oi, ${firstName}! Passando para avisar que seu pedido *${order.code}* já está *em produção* aqui no ateliê.`,
        `Está ficando lindo para *${dateBR}* às *${order.deliveryTime}*!`,
      ].join("\n");

    case "pronto":
      return [
        `Oi, ${firstName}! Seu pedido *${order.code}* está *pronto*!`,
        order.deliveryType === "entrega"
          ? `Vamos sair para entrega conforme combinado (*${dateBR} às ${order.deliveryTime}*).`
          : `Pode passar para retirar no ateliê (*${dateBR} às ${order.deliveryTime}*).`,
        order.totalAmount - order.depositPaid > 0.01
          ? `Saldo para acerto: *${remaining}*${tenant.pixKey ? ` (Pix: ${tenant.pixKey})` : ""}.`
          : `Pagamento 100% quitado. Te esperamos!`,
      ].join("\n");

    case "entregue":
      return [
        `Oi, ${firstName}! Obrigada por escolher a *${tenant.name}* para o pedido *${order.code}*.`,
        `Esperamos que tenham amado cada fatia! Quando puder, conta pra gente o que achou.`,
      ].join("\n");
  }
}

export function buildCatalogWhatsAppMessage(
  order: OrderDTO,
  tenant: Pick<TenantDTO, "name" | "pixKey">
): string {
  const dateBR = formatDateBR(order.deliveryDate);
  const itemsText = summarizeItems(order);
  const deliveryLine =
    order.deliveryType === "entrega"
      ? `Entrega no endereço (${order.customer.address || "a combinar"})`
      : "Retirada no ateliê";

  return [
    `Olá, *${tenant.name}*! Acabei de enviar um pedido pelo catálogo online:`,
    `*Código:* ${order.code}`,
    `*Cliente:* ${order.customer.name}`,
    `*Data e horário:* ${dateBR} às ${order.deliveryTime}`,
    `*Modalidade:* ${deliveryLine}`,
    ``,
    `*Itens:*`,
    itemsText,
    order.customer.allergies ? `*Restrição/Alergia:* ${order.customer.allergies}` : "",
    order.notes ? `*Observações:* ${order.notes}` : "",
    ``,
    `*Total estimado:* ${formatBRL(order.totalAmount)}`,
    `Aguardo a confirmação da agenda!`,
  ]
    .filter(Boolean)
    .join("\n");
}
