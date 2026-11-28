import { prisma } from "@/lib/prisma";
import { getTodayBrazilISO, OrderDTO, OrderStatus } from "@/lib/format";
import { PainelApp, PainelTab } from "@/components/painel/PainelApp";

export const dynamic = "force-dynamic";

interface PainelPageProps {
  searchParams: Promise<{ tab?: string }>;
}

export default async function PainelPage({ searchParams }: PainelPageProps) {
  const params = await searchParams;
  const rawTab = params.tab;
  const initialTab: PainelTab =
    rawTab === "pedidos" ||
    rawTab === "clientes" ||
    rawTab === "cardapio" ||
    rawTab === "agenda"
      ? rawTab
      : "agenda";

  const initialToday = getTodayBrazilISO();

  const tenant = await prisma.tenant.findFirst({
    orderBy: { createdAt: "asc" },
  });

  if (!tenant) {
    return (
      <div className="flex min-h-screen items-center justify-center p-8 text-center">
        <p className="font-serif text-lg">
          Nenhuma confeitaria cadastrada. Execute <code>npx prisma db seed</code>.
        </p>
      </div>
    );
  }

  const [products, customers, ordersRaw] = await Promise.all([
    prisma.product.findMany({
      where: { tenantId: tenant.id },
      orderBy: { createdAt: "asc" },
    }),
    prisma.customer.findMany({
      where: { tenantId: tenant.id },
      orderBy: { name: "asc" },
    }),
    prisma.order.findMany({
      where: { tenantId: tenant.id },
      include: {
        customer: true,
        items: {
          include: {
            product: {
              select: { id: true, imageUrl: true, category: true },
            },
          },
        },
      },
      orderBy: [{ deliveryDate: "asc" }, { deliveryTime: "asc" }],
    }),
  ]);

  const initialOrders: OrderDTO[] = ordersRaw.map((o) => ({
    ...o,
    status: o.status as OrderStatus,
    deliveryType: o.deliveryType as "retirada" | "entrega",
    createdAt: o.createdAt.toISOString(),
  }));

  return (
    <PainelApp
      initialTenant={tenant}
      initialProducts={products}
      initialCustomers={customers}
      initialOrders={initialOrders}
      initialToday={initialToday}
      initialTab={initialTab}
    />
  );
}
