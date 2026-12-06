export type OrderStatus =
  | "orcamento"
  | "confirmado"
  | "producao"
  | "pronto"
  | "entregue"
  | "cancelado";

export type DeliveryType = "retirada" | "entrega";

export type PlanTier = "free" | "founding" | "pro";
export type PlanStatus = "active" | "trialing" | "past_due" | "canceled";
export type BillingCycle = "monthly" | "yearly";

export interface BillingSummaryDTO {
  plan: PlanTier;
  planStatus: PlanStatus;
  billingCycle: BillingCycle;
  monthlyOrderCount: number;
  monthlyOrderLimit: number | null;
  isUnlimited: boolean;
  isAtLimit: boolean;
  isNearLimit: boolean;
  lockedOrderIds: string[];
  monthLabel: string;
  trialEndsAt: string | null;
  currentPeriodEnd: string | null;
  isGatewayConfigured: boolean;
}

export interface ProductSizeOption {
  label: string;
  delta: number;
}

export interface ItemCustomization {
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
  avatarUrl: string;
  coverUrl: string;
  categories: string[];
  batters: string[];
  fillings: string[];
  offersDelivery: boolean;
  pickupNeighborhood: string;
  depositPercent: number;
  isDemo?: boolean;
  plan?: PlanTier;
  planStatus?: PlanStatus;
  billingCycle?: BillingCycle;
  monthlyOrderLimit?: number | null;
  trialEndsAt?: string | null;
  currentPeriodEnd?: string | null;
  billingCustomerId?: string | null;
}

export interface AuthUserDTO {
  id: string;
  name: string;
  email: string;
  role: string;
  hasPassword?: boolean;
}

export interface ProductDTO {
  id: string;
  tenantId: string;
  name: string;
  category: string;
  description: string;
  imageUrl: string;
  basePrice: number;
  customizable: boolean;
  sizes: ProductSizeOption[];
  active: boolean;
  sortOrder: number;
}

export interface CustomerDTO {
  id: string;
  tenantId: string;
  name: string;
  phone: string;
  address: string;
  birthday: string;
  tags: string[];
  notes: string;
  createdAt: string;
}

export interface OrderItemDTO {
  id: string;
  productId: string | null;
  itemName: string;
  sizeLabel: string;
  quantity: number;
  unitPrice: number;
  customization: ItemCustomization;
}

export interface OrderDTO {
  id: string;
  tenantId: string;
  customerId: string;
  code: string;
  status: OrderStatus;
  deliveryDate: string;
  deliveryTime: string;
  deliveryType: DeliveryType;
  address: string;
  totalAmount: number;
  depositPaid: number;
  notes: string;
  source: string;
  createdAt: string;
  items: OrderItemDTO[];
}

export interface BootstrapPayload {
  tenant: TenantDTO;
  products: ProductDTO[];
  customers: CustomerDTO[];
  orders: OrderDTO[];
  isDemoMode: boolean;
  currentUser: AuthUserDTO | null;
  billing: BillingSummaryDTO;
  googleEnabled?: boolean;
}
