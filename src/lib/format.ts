export type OrderStatus =
  | "orcamento"
  | "confirmado"
  | "producao"
  | "pronto"
  | "entregue";

export interface ProductSizeOption {
  label: string;
  serves: string;
  price: number;
}

export interface ItemCustomization {
  tamanho?: string;
  massa?: string;
  recheio?: string;
  tema?: string;
}

export interface TenantDTO {
  id: string;
  name: string;
  slug: string;
  bio: string;
  whatsapp: string;
  pixKey: string;
  primaryColor: string;
  dailyOrderLimit: number;
  minLeadHours: number;
  deliveryFee: number;
  nextOrderSeq: number;
  coverImageUrl: string;
  avatarImageUrl: string;
}

export interface ProductDTO {
  id: string;
  tenantId: string;
  name: string;
  description: string;
  category: string;
  imageUrl: string;
  basePrice: number;
  customizable: boolean;
  sizesJson: string;
  active: boolean;
}

export interface CustomerDTO {
  id: string;
  tenantId: string;
  name: string;
  whatsapp: string;
  email: string | null;
  tags: string;
  birthday: string | null;
  address: string;
  allergies: string;
  notes: string;
}

export interface OrderItemDTO {
  id: string;
  tenantId: string;
  orderId: string;
  productId: string | null;
  productName: string;
  quantity: number;
  unitPrice: number;
  customizationJson: string;
  product?: {
    id: string;
    imageUrl: string;
    category: string;
  } | null;
}

export interface OrderDTO {
  id: string;
  tenantId: string;
  customerId: string;
  code: string;
  status: OrderStatus;
  deliveryDate: string;
  deliveryTime: string;
  deliveryType: "retirada" | "entrega";
  totalAmount: number;
  depositPaid: number;
  notes: string;
  source: string;
  createdAt: string;
  customer: CustomerDTO;
  items: OrderItemDTO[];
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  {
    label: string;
    shortLabel: string;
    next: OrderStatus | null;
    nextLabel: string | null;
    bg: string;
    text: string;
    border: string;
  }
> = {
  orcamento: {
    label: "Orçamento",
    shortLabel: "Orçamentos",
    next: "confirmado",
    nextLabel: "Confirmar",
    bg: "bg-[#FBF3E8]",
    text: "text-[#8F5314]",
    border: "border-[#E9CFAF]",
  },
  confirmado: {
    label: "Confirmado",
    shortLabel: "Confirmados",
    next: "producao",
    nextLabel: "Produzir",
    bg: "bg-[#F7E8ED]",
    text: "text-[#8E2A48]",
    border: "border-[#E3BECA]",
  },
  producao: {
    label: "Em Produção",
    shortLabel: "Produção",
    next: "pronto",
    nextLabel: "Finalizar",
    bg: "bg-[#F3ECE6]",
    text: "text-[#5C3D2E]",
    border: "border-[#DCCBC0]",
  },
  pronto: {
    label: "Pronto",
    shortLabel: "Prontos",
    next: "entregue",
    nextLabel: "Entregar",
    bg: "bg-[#E9F2EC]",
    text: "text-[#2F5B43]",
    border: "border-[#C4DEC9]",
  },
  entregue: {
    label: "Entregue",
    shortLabel: "Entregues",
    next: null,
    nextLabel: null,
    bg: "bg-[#EFECE8]",
    text: "text-[#5E5457]",
    border: "border-[#DCD5CE]",
  },
};

export const ORDER_STATUS_LIST: OrderStatus[] = [
  "orcamento",
  "confirmado",
  "producao",
  "pronto",
  "entregue",
];

/**
 * Retorna a data de hoje (YYYY-MM-DD) no fuso America/Sao_Paulo.
 * Deve ser chamada no servidor e passada via props para evitar hydration mismatch.
 */
export function getTodayBrazilISO(): string {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(new Date());
}

export function addDaysISO(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function formatDateBR(isoDate: string): string {
  if (!isoDate || !isoDate.includes("-")) return isoDate;
  const [y, m, d] = isoDate.split("-");
  return `${d}/${m}/${y}`;
}

export function formatShortDateBR(isoDate: string): string {
  if (!isoDate || !isoDate.includes("-")) return isoDate;
  const [, m, d] = isoDate.split("-");
  return `${d}/${m}`;
}

const WEEKDAYS_PT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export function formatWeekdayShort(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return WEEKDAYS_PT[dt.getUTCDay()] ?? "";
}

export function formatBRL(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function parseSizes(sizesJson: string): ProductSizeOption[] {
  try {
    const parsed = JSON.parse(sizesJson);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function parseCustomization(customizationJson: string): ItemCustomization {
  try {
    const parsed = JSON.parse(customizationJson);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function sanitizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("55") && digits.length >= 12) return digits;
  if (digits.length === 10 || digits.length === 11) return `55${digits}`;
  return digits;
}
