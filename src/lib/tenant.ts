import { getSessionFromRequest, getSessionFromServerCookies } from "./auth";
import { isBillingGatewayConfigured } from "./billing";
import { todayISO } from "./format";
import {
  buildEvergreenDemoData,
  getEvergreenDemoOccupancy,
} from "./demo-fixtures";
import { isGoogleAuthConfigured } from "./google-auth";
import { computeTenantBillingSummary } from "./plans";
import { prisma } from "./prisma";
import {
  DEFAULT_CATEGORIES,
  DEFAULT_MASSAS,
  DEFAULT_RECHEIOS,
  parseJsonStringList,
} from "./tenant-config";
import type {
  AuthUserDTO,
  BillingCycle,
  BootstrapPayload,
  CustomerDTO,
  DeliveryType,
  ItemCustomization,
  OrderDTO,
  OrderStatus,
  PlanStatus,
  PlanTier,
  ProductDTO,
  ProductSizeOption,
  TenantDTO,
} from "./types";

function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function serializeTenant(t: {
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
  avatarUrl?: string;
  coverUrl?: string;
  categoriesJson?: string;
  battersJson?: string;
  fillingsJson?: string;
  offersDelivery?: boolean;
  pickupNeighborhood?: string;
  depositPercent?: number;
  isDemo?: boolean;
  plan?: string;
  planStatus?: string;
  billingCycle?: string;
  monthlyOrderLimit?: number | null;
  trialEndsAt?: Date | string | null;
  currentPeriodEnd?: Date | string | null;
  billingCustomerId?: string | null;
}): TenantDTO {
  return {
    id: t.id,
    name: t.name,
    slug: t.slug,
    bio: t.bio,
    whatsapp: t.whatsapp,
    pixKey: t.pixKey,
    primaryColor: t.primaryColor,
    dailyOrderLimit: t.dailyOrderLimit,
    minLeadHours: t.minLeadHours,
    deliveryFee: t.deliveryFee,
    nextOrderSeq: t.nextOrderSeq,
    avatarUrl: t.avatarUrl || (t.isDemo ? "/images/marina-avatar.jpg" : ""),
    coverUrl: t.coverUrl || "/images/hero-atelie.jpg",
    categories: parseJsonStringList(t.categoriesJson, DEFAULT_CATEGORIES),
    batters: parseJsonStringList(t.battersJson, DEFAULT_MASSAS),
    fillings: parseJsonStringList(t.fillingsJson, DEFAULT_RECHEIOS),
    offersDelivery: t.offersDelivery !== false,
    pickupNeighborhood: t.pickupNeighborhood || "",
    depositPercent:
      typeof t.depositPercent === "number" && Number.isFinite(t.depositPercent)
        ? t.depositPercent
        : 50,
    isDemo: Boolean(t.isDemo),
    plan: (t.plan as PlanTier) || "free",
    planStatus: (t.planStatus as PlanStatus) || "active",
    billingCycle: (t.billingCycle as BillingCycle) || "monthly",
    monthlyOrderLimit: t.monthlyOrderLimit ?? (t.isDemo ? null : 10),
    trialEndsAt: t.trialEndsAt
      ? new Date(t.trialEndsAt).toISOString()
      : null,
    currentPeriodEnd: t.currentPeriodEnd
      ? new Date(t.currentPeriodEnd).toISOString()
      : null,
    billingCustomerId: t.billingCustomerId || null,
  };
}

export function serializePublicTenant(
  t: Parameters<typeof serializeTenant>[0]
): TenantDTO {
  const full = serializeTenant(t);
  return {
    ...full,
    pixKey: "",
    billingCustomerId: null,
    plan: "free",
    planStatus: "active",
    billingCycle: "monthly",
    monthlyOrderLimit: null,
    trialEndsAt: null,
    currentPeriodEnd: null,
    nextOrderSeq: 1001,
  };
}

export function serializeProduct(p: {
  id: string;
  tenantId: string;
  name: string;
  category: string;
  description: string;
  imageUrl: string;
  basePrice: number;
  customizable: boolean;
  sizesJson: string;
  active: boolean;
  sortOrder: number;
}): ProductDTO {
  const resolvedImageUrl =
    p.name === "Caixa Presente 12 Brigadeiros" &&
    p.imageUrl === "/images/brigadeiros-gourmet.jpg"
      ? "/images/caixa-brigadeiros.jpg"
      : p.imageUrl;

  return {
    id: p.id,
    tenantId: p.tenantId,
    name: p.name,
    category: p.category,
    description: p.description,
    imageUrl: resolvedImageUrl,
    basePrice: p.basePrice,
    customizable: p.customizable,
    sizes: safeJsonParse<ProductSizeOption[]>(p.sizesJson, [
      { label: "Padrão", delta: 0 },
    ]),
    active: p.active,
    sortOrder: p.sortOrder,
  };
}

export function serializeCustomer(c: {
  id: string;
  tenantId: string;
  name: string;
  phone: string;
  address: string;
  birthday: string;
  tagsJson: string;
  notes: string;
  createdAt: Date;
}): CustomerDTO {
  return {
    id: c.id,
    tenantId: c.tenantId,
    name: c.name,
    phone: c.phone,
    address: c.address,
    birthday: c.birthday,
    tags: safeJsonParse<string[]>(c.tagsJson, []),
    notes: c.notes,
    createdAt: c.createdAt.toISOString(),
  };
}

export function serializeOrder(o: {
  id: string;
  tenantId: string;
  customerId: string;
  code: string;
  status: string;
  deliveryDate: string;
  deliveryTime: string;
  deliveryType: string;
  address: string;
  totalAmount: number;
  depositPaid: number;
  notes: string;
  source: string;
  createdAt: Date;
  items: {
    id: string;
    productId: string | null;
    itemName: string;
    sizeLabel: string;
    quantity: number;
    unitPrice: number;
    customizationJson: string;
  }[];
}): OrderDTO {
  return {
    id: o.id,
    tenantId: o.tenantId,
    customerId: o.customerId,
    code: o.code,
    status: o.status as OrderStatus,
    deliveryDate: o.deliveryDate,
    deliveryTime: o.deliveryTime,
    deliveryType: o.deliveryType as DeliveryType,
    address: o.address,
    totalAmount: o.totalAmount,
    depositPaid: o.depositPaid,
    notes: o.notes,
    source: o.source,
    createdAt: o.createdAt.toISOString(),
    items: o.items.map((it) => ({
      id: it.id,
      productId: it.productId,
      itemName: it.itemName,
      sizeLabel: it.sizeLabel,
      quantity: it.quantity,
      unitPrice: it.unitPrice,
      customization: safeJsonParse<ItemCustomization>(it.customizationJson, {}),
    })),
  };
}

/**
 * Retorna o tenant de demonstração (somente-leitura para visitantes anônimos).
 */
export async function getDemoTenant() {
  const demo = await prisma.tenant.findFirst({
    where: { isDemo: true },
    orderBy: { createdAt: "asc" },
  });
  if (demo) return demo;

  const marina = await prisma.tenant.findUnique({
    where: { slug: "doceria-marina" },
  });
  if (marina) return marina;

  throw new Error(
    "Confeitaria de demonstração não encontrada. Execute o seed do banco."
  );
}

/**
 * Retorna o tenant + usuário da sessão autenticada, ou null se anônimo.
 */
export async function getSessionTenant(request?: Request) {
  return request
    ? getSessionFromRequest(request)
    : getSessionFromServerCookies();
}

/**
 * Wrapper somente-leitura para páginas públicas/simulador (/ e /mobile):
 * prioriza o tenant da sessão autenticada e cai no tenant de demonstração.
 */
export async function getActiveTenant(request?: Request) {
  const session = await getSessionTenant(request);
  if (session) return session.tenant;
  return getDemoTenant();
}

export async function getBootstrapData(
  request?: Request
): Promise<BootstrapPayload> {
  const session = await getSessionTenant(request);
  const tenant = session ? session.tenant : await getDemoTenant();
  const isDemoMode = !session;
  const currentUser: AuthUserDTO | null = session ? session.user : null;
  const useEvergreenDemo = isDemoMode || Boolean(tenant.isDemo);

  if (useEvergreenDemo) {
    const products = await prisma.product.findMany({
      where: { tenantId: tenant.id },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    const demo = buildEvergreenDemoData(
      tenant.id,
      products.map(serializeProduct)
    );
    const billing = computeTenantBillingSummary(
      tenant,
      demo.orders,
      isBillingGatewayConfigured()
    );

    return {
      tenant: serializeTenant(tenant),
      products: demo.products,
      customers: demo.customers,
      orders: demo.orders,
      isDemoMode,
      currentUser,
      billing,
      googleEnabled: isGoogleAuthConfigured(),
    };
  }

  const [products, customers, orders] = await Promise.all([
    prisma.product.findMany({
      where: { tenantId: tenant.id },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
    prisma.customer.findMany({
      where: { tenantId: tenant.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.order.findMany({
      where: { tenantId: tenant.id },
      include: { items: true },
      orderBy: [{ deliveryDate: "asc" }, { deliveryTime: "asc" }],
    }),
  ]);

  const billing = computeTenantBillingSummary(
    tenant,
    orders,
    isBillingGatewayConfigured()
  );

  return {
    tenant: serializeTenant(tenant),
    products: products.map(serializeProduct),
    customers: customers.map(serializeCustomer),
    orders: orders.map(serializeOrder),
    isDemoMode,
    currentUser,
    billing,
    googleEnabled: isGoogleAuthConfigured(),
  };
}

export async function getPublicCatalogData(slug: string) {
  const tenant = await prisma.tenant.findUnique({ where: { slug } });
  if (!tenant) return null;

  if (tenant.isDemo) {
    const products = await prisma.product.findMany({
      where: { tenantId: tenant.id, active: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    const serializedProducts = products.map(serializeProduct);
    const resolvedProducts =
      serializedProducts.length > 0
        ? serializedProducts
        : buildEvergreenDemoData(tenant.id, []).products;

    return {
      tenant: serializePublicTenant(tenant),
      products: resolvedProducts,
      occupancy: getEvergreenDemoOccupancy(),
    };
  }

  const [products, orderCountsByDate] = await Promise.all([
    prisma.product.findMany({
      where: { tenantId: tenant.id, active: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
    prisma.order.groupBy({
      by: ["deliveryDate"],
      where: {
        tenantId: tenant.id,
        deliveryDate: { gte: todayISO() },
        status: { not: "cancelado" },
      },
      _count: { _all: true },
    }),
  ]);

  const occupancy: Record<string, number> = {};
  for (const row of orderCountsByDate) {
    occupancy[row.deliveryDate] = row._count._all;
  }

  return {
    tenant: serializePublicTenant(tenant),
    products: products.map(serializeProduct),
    occupancy,
  };
}

export async function getPublicCatalogDataOrDemo(slug: string) {
  const exact = await getPublicCatalogData(slug);
  if (exact) {
    return {
      ...exact,
      isVirtualSlug: false,
      dbTenantSlug: exact.tenant.slug,
    };
  }

  const demoTenant = await getDemoTenant();
  const demo = await getPublicCatalogData(demoTenant.slug);
  if (!demo) {
    return null;
  }

  return {
    tenant: {
      ...demo.tenant,
      slug,
    },
    products: demo.products,
    occupancy: demo.occupancy,
    isVirtualSlug: true,
    dbTenantSlug: demo.tenant.slug,
  };
}
