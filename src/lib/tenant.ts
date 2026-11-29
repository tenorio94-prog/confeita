import { prisma } from "./prisma";
import type {
  BootstrapPayload,
  CustomerDTO,
  DeliveryType,
  ItemCustomization,
  OrderDTO,
  OrderStatus,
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
 * Resolve o tenant ativo no modo single-tenant inicial.
 * Quando evoluir para SaaS multi-tenant com autenticação, basta substituir
 * esta função pela leitura do tenantId da sessão do usuário logado.
 */
export async function getActiveTenant() {
  const tenant = await prisma.tenant.findFirst({
    orderBy: { createdAt: "asc" },
  });
  if (!tenant) {
    throw new Error(
      "Nenhuma confeitaria cadastrada no banco. Execute `npx tsx prisma/seed.ts`."
    );
  }
  return tenant;
}

export async function getBootstrapData(): Promise<BootstrapPayload> {
  const tenant = await getActiveTenant();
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

  return {
    tenant: serializeTenant(tenant),
    products: products.map(serializeProduct),
    customers: customers.map(serializeCustomer),
    orders: orders.map(serializeOrder),
  };
}

export async function getPublicCatalogData(slug: string) {
  const tenant = await prisma.tenant.findUnique({ where: { slug } });
  if (!tenant) return null;

  const [products, orderCountsByDate] = await Promise.all([
    prisma.product.findMany({
      where: { tenantId: tenant.id, active: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
    prisma.order.groupBy({
      by: ["deliveryDate"],
      where: { tenantId: tenant.id },
      _count: { _all: true },
    }),
  ]);

  const occupancy: Record<string, number> = {};
  for (const row of orderCountsByDate) {
    occupancy[row.deliveryDate] = row._count._all;
  }

  return {
    tenant: serializeTenant(tenant),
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

  const demoTenant = await getActiveTenant();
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
