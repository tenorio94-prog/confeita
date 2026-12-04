import type { OrderDTO, OrderStatus, TenantDTO } from "./types";

export const STATUSES: {
  id: OrderStatus;
  label: string;
  shortLabel: string;
  badgeClass: string;
}[] = [
  {
    id: "orcamento",
    label: "Orçamento",
    shortLabel: "Orçamento",
    badgeClass: "badge-orcamento",
  },
  {
    id: "confirmado",
    label: "Confirmado",
    shortLabel: "Confirmado",
    badgeClass: "badge-confirmado",
  },
  {
    id: "producao",
    label: "Em Produção",
    shortLabel: "Produção",
    badgeClass: "badge-producao",
  },
  {
    id: "pronto",
    label: "Pronto",
    shortLabel: "Pronto",
    badgeClass: "badge-pronto",
  },
  {
    id: "entregue",
    label: "Entregue",
    shortLabel: "Entregue",
    badgeClass: "badge-entregue",
  },
];

export const MASSAS = [
  "Baunilha Amanteigada",
  "Chocolate 50% Cacau",
  "Red Velvet",
  "Massa Branca de Ninho",
  "Pistache",
];

export const RECHEIOS = [
  "Ninho com Morango Fresco",
  "Brigadeiro Belga Meio Amargo",
  "Doce de Leite com Nozes",
  "Creme de Pistache",
  "Maracujá Trufado",
  "Frutas Vermelhas",
];

export const CATEGORIES = [
  "Todos",
  "Bolos Decorados",
  "Docinhos",
  "Kits Festa",
  "Sobremesas",
];

export function parseLocalISODate(isoDate: string): Date {
  const [y, m, d] = (isoDate || "").split("-").map(Number);
  return new Date(y || 2026, (m || 1) - 1, d || 1, 12, 0, 0);
}

export function addDays(baseDate: Date, days: number): Date {
  const d = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate(),
    12,
    0,
    0
  );
  d.setDate(d.getDate() + days);
  return d;
}

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDaysISO(isoDate: string, days: number): string {
  const base = parseLocalISODate(isoDate);
  base.setDate(base.getDate() + days);
  return toISODate(base);
}

export function todayISO(): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Sao_Paulo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  } catch {
    const brt = new Date(Date.now() - 3 * 60 * 60 * 1000);
    const y = brt.getUTCFullYear();
    const m = String(brt.getUTCMonth() + 1).padStart(2, "0");
    const d = String(brt.getUTCDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
}

export function pluralize(count: number, singular: string, plural: string): string {
  return count === 1 ? `${count} ${singular}` : `${count} ${plural}`;
}

export function formatOrderItemSummary(item: {
  quantity: number;
  itemName: string;
  sizeLabel: string;
}): string {
  return `${item.quantity}x ${item.itemName} · ${item.sizeLabel}`;
}

export function formatOrderBagSummary(
  items: Array<{
    itemName: string;
    sizeLabel: string;
    quantity: number;
  }>
): string {
  if (!items || items.length === 0) return "";
  if (items.length === 1) return formatOrderItemSummary(items[0]);
  const head = items
    .slice(0, 3)
    .map((it) => `${it.quantity}x ${it.itemName} (${it.sizeLabel})`)
    .join(" + ");
  return items.length > 3 ? `${head} +${items.length - 3} itens` : head;
}

export function toCents(val: number): number {
  const n = Number(val);
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
}

export function fromCents(cents: number): number {
  return cents / 100;
}

export function getHalfDeposit(totalAmount: number): number {
  return fromCents(Math.round(toCents(totalAmount) / 2));
}

export function formatBRL(val: number): string {
  const n = Number(val);
  const safe = Number.isFinite(n) ? n : 0;
  return safe.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function formatDateBR(isoDate: string): string {
  if (!isoDate || !isoDate.includes("-")) return "—";
  const [y, m, d] = isoDate.split("-");
  return `${d}/${m}/${y}`;
}

export function formatShortDateBR(isoDate: string): string {
  if (!isoDate || !isoDate.includes("-")) return "—";
  const [, m, d] = isoDate.split("-");
  return `${d}/${m}`;
}

export function getWeekdayShort(isoDate: string): string {
  if (!isoDate || !isoDate.includes("-")) return "";
  const dt = parseLocalISODate(isoDate);
  const names = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  return names[dt.getDay()] ?? "";
}

export function relativeDayLabel(
  isoDate: string,
  referenceTodayISO?: string
): string {
  const t = referenceTodayISO || todayISO();
  const tom = addDaysISO(t, 1);
  if (isoDate === t) return "Hoje";
  if (isoDate === tom) return "Amanhã";
  return `${getWeekdayShort(isoDate)}, ${formatShortDateBR(isoDate)}`;
}

export function cleanPhone(phone: string): string {
  const digits = String(phone || "").replace(/\D/g, "");
  if (digits.length === 10 || digits.length === 11) return `55${digits}`;
  return digits;
}

export function formatBrPhoneInput(raw: string): string {
  const digits = String(raw || "")
    .replace(/\D/g, "")
    .replace(/^55(?=\d{10,11}$)/, "")
    .slice(0, 11);
  if (digits.length === 0) return "";
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function getStatusMeta(status: OrderStatus) {
  return STATUSES.find((s) => s.id === status) ?? STATUSES[0];
}

export function getNextStatus(status: OrderStatus) {
  const idx = STATUSES.findIndex((s) => s.id === status);
  if (idx === -1 || idx >= STATUSES.length - 1) return null;
  return STATUSES[idx + 1];
}

export function getOrderBalance(order: Pick<OrderDTO, "totalAmount" | "depositPaid">): number {
  return fromCents(
    Math.max(0, toCents(order.totalAmount) - toCents(order.depositPaid || 0))
  );
}

export function buildOrderUpdateMessage(
  order: OrderDTO,
  customerName: string,
  tenant: TenantDTO
): string {
  const firstName = customerName.split(" ")[0] || "Cliente";
  const balance = getOrderBalance(order);
  const itemsText = order.items
    .map((it) => `• ${it.quantity}x ${it.itemName} (${it.sizeLabel})`)
    .join("\n");

  if (order.status === "orcamento") {
    const pct =
      typeof tenant.depositPercent === "number" && Number.isFinite(tenant.depositPercent)
        ? tenant.depositPercent
        : 50;
    const deposit =
      pct <= 0
        ? 0
        : pct >= 100
        ? order.totalAmount
        : fromCents(Math.round((toCents(order.totalAmount) * pct) / 100));
    const paymentLine =
      pct <= 0
        ? `O pagamento combinamos aqui pelo WhatsApp.`
        : pct >= 100
        ? `Para confirmar sua vaga na agenda, o valor via Pix é de *${formatBRL(deposit)}*.\nChave Pix: ${tenant.pixKey || "(informar)"}`
        : `Para garantir a sua vaga na agenda, o sinal de ${pct}% é de *${formatBRL(deposit)}*.\nChave Pix: ${tenant.pixKey || "(informar)"}`;
    return (
      `Olá ${firstName}! Recebi seu pedido ${order.code} aqui na *${tenant.name}* 🎂\n\n` +
      `${itemsText}\n` +
      `📅 Data: ${formatDateBR(order.deliveryDate)} às ${order.deliveryTime}\n` +
      `💰 Total: ${formatBRL(order.totalAmount)}\n\n` +
      `${paymentLine}\n\n` +
      `Assim que enviar o comprovante já deixo confirmadinho!`
    );
  }

  if (order.status === "confirmado") {
    return (
      `Oi ${firstName}! Passando para confirmar que seu pedido *${order.code}* está garantido na nossa agenda para *${formatDateBR(order.deliveryDate)} às ${order.deliveryTime}* ✅\n\n` +
      `Sinal registrado: ${formatBRL(order.depositPaid)}\n` +
      `Saldo na ${order.deliveryType === "entrega" ? "entrega" : "retirada"}: ${formatBRL(balance)}\n\n` +
      `Qualquer detalhe adicional, pode me chamar aqui!`
    );
  }

  if (order.status === "producao") {
    return (
      `Oi ${firstName}! Seu pedido *${order.code}* já está em produção aqui na cozinha 🥣✨ ` +
      `Tudo sendo preparado com muito carinho para ${formatDateBR(order.deliveryDate)} às ${order.deliveryTime}!`
    );
  }

  if (order.status === "pronto") {
    const actionLine =
      order.deliveryType === "entrega"
        ? `Já está saindo para entrega no endereço combinado (${order.address}).`
        : `Já está prontinho aguardando sua retirada aqui com a gente!`;
    const balLine =
      balance > 0
        ? `\n\nSaldo pendente: *${formatBRL(balance)}* (Pix: ${tenant.pixKey}).`
        : `\n\nPagamento já está 100% quitado! 💚`;
    return `Oi ${firstName}! Boas notícias: seu pedido *${order.code}* ficou pronto! 🎉🎂\n${actionLine}${balLine}`;
  }

  return (
    `Oi ${firstName}! Muito obrigada pela confiança na *${tenant.name}* 💛 ` +
    `Espero que tenham amado o pedido ${order.code}! Se puder contar o que achou ou marcar a gente, vou adorar!`
  );
}

export interface CartItemInput {
  productId: string;
  itemName: string;
  sizeLabel: string;
  quantity: number;
  unitPrice: number;
  customization: {
    massa?: string;
    recheio?: string;
    tema?: string;
  };
}

export function buildCatalogCheckoutMessage(params: {
  tenant: TenantDTO;
  customerName: string;
  phone: string;
  deliveryDate: string;
  deliveryTime: string;
  deliveryType: "retirada" | "entrega";
  address: string;
  notes: string;
  items: CartItemInput[];
  total: number;
  orderCode?: string;
}): string {
  const {
    tenant,
    customerName,
    phone,
    deliveryDate,
    deliveryTime,
    deliveryType,
    address,
    notes,
    items,
    total,
    orderCode,
  } = params;

  const lines = items
    .map((it, idx) => {
      const parts = [
        `${idx + 1}. *${it.quantity}x ${it.itemName}* (${it.sizeLabel}) — ${formatBRL(
          it.unitPrice * it.quantity
        )}`,
      ];
      if (it.customization?.massa) parts.push(`   Massa: ${it.customization.massa}`);
      if (it.customization?.recheio) parts.push(`   Recheio: ${it.customization.recheio}`);
      if (it.customization?.tema) parts.push(`   Tema/Obs: ${it.customization.tema}`);
      return parts.join("\n");
    })
    .join("\n\n");

  const deliveryLine =
    deliveryType === "entrega"
      ? `🛵 Entrega (+ ${formatBRL(tenant.deliveryFee)}): ${address || "A combinar"}`
      : `🏠 Retirada no local${
          tenant.pickupNeighborhood ? ` (${tenant.pickupNeighborhood})` : ""
        }`;

  const pct =
    typeof tenant.depositPercent === "number" && Number.isFinite(tenant.depositPercent)
      ? tenant.depositPercent
      : 50;
  const depositAmount =
    pct <= 0
      ? 0
      : pct >= 100
      ? total
      : fromCents(Math.round((toCents(total) * pct) / 100));
  const depositLine =
    pct <= 0
      ? `💳 *Pagamento combinado direto no WhatsApp*\n`
      : pct >= 100
      ? `💳 *Pagamento total via Pix: ${formatBRL(depositAmount)}*\n`
      : `💳 *Sinal ${pct}% no Pix: ${formatBRL(depositAmount)}*\n`;

  return (
    `Olá *${tenant.name}*! Fiz um pedido pelo catálogo do Confeita 🎂\n` +
    (orderCode ? `Código: *${orderCode}*\n\n` : "\n") +
    `👤 Cliente: ${customerName || "(informar)"}\n` +
    `📱 WhatsApp: ${phone || "(informar)"}\n` +
    `📅 Data desejada: ${deliveryDate ? formatDateBR(deliveryDate) : "(informar)"} às ${
      deliveryTime || "15:00"
    }\n` +
    `${deliveryLine}\n\n` +
    `*Itens do pedido:*\n${lines}\n\n` +
    `💰 *Total estimado: ${formatBRL(total)}*\n` +
    depositLine +
    (notes ? `📝 Observações: ${notes}\n` : "") +
    `\nPode confirmar a disponibilidade na agenda?`
  );
}
