import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getTodayBrazilISO } from "@/lib/format";
import { CatalogoClient } from "@/components/catalogo/CatalogoClient";

export const dynamic = "force-dynamic";

interface CatalogoPageProps {
  params: Promise<{ slug: string }>;
}

export default async function CatalogoPage({ params }: CatalogoPageProps) {
  const { slug } = await params;
  const initialToday = getTodayBrazilISO();

  const tenant = await prisma.tenant.findUnique({
    where: { slug },
  });

  if (!tenant) {
    notFound();
  }

  const [products, futureOrders] = await Promise.all([
    prisma.product.findMany({
      where: { tenantId: tenant.id, active: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.order.findMany({
      where: {
        tenantId: tenant.id,
        deliveryDate: { gte: initialToday },
      },
      select: { deliveryDate: true },
    }),
  ]);

  const ordersCountByDate: Record<string, number> = {};
  for (const o of futureOrders) {
    ordersCountByDate[o.deliveryDate] =
      (ordersCountByDate[o.deliveryDate] ?? 0) + 1;
  }

  return (
    <CatalogoClient
      tenant={tenant}
      products={products}
      ordersCountByDate={ordersCountByDate}
      initialToday={initialToday}
    />
  );
}
