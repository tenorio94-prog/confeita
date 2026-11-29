import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicCatalog } from "@/components/PublicCatalog";
import { buildCatalogCheckoutMessage, cleanPhone, todayISO } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { getPublicCatalogData, serializeOrder } from "@/lib/tenant";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getPublicCatalogData(slug);
  if (!data) {
    return { title: "Confeitaria não encontrada — Confeita" };
  }
  return {
    title: `${data.tenant.name} — Catálogo de Encomendas | Confeita`,
    description: data.tenant.bio,
  };
}

export default async function PublicCatalogPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    cat?: string;
    product?: string;
    confirmed?: string;
    notice?: string;
    teste?: string;
  }>;
}) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const data = await getPublicCatalogData(slug);

  if (!data) {
    notFound();
  }

  let initialConfirmation: {
    orderCode: string;
    orderId: string;
    whatsappMessage: string;
    whatsappUrl: string;
  } | null = null;

  if (query.confirmed) {
    const confirmedOrder = await prisma.order.findFirst({
      where: { id: query.confirmed, tenantId: data.tenant.id },
      include: { items: true, customer: true },
    });
    if (confirmedOrder) {
      const dto = serializeOrder(confirmedOrder);
      const msg = buildCatalogCheckoutMessage({
        tenant: data.tenant,
        customerName: confirmedOrder.customer.name,
        phone: confirmedOrder.customer.phone,
        deliveryDate: dto.deliveryDate,
        deliveryTime: dto.deliveryTime,
        deliveryType: dto.deliveryType,
        address: dto.address,
        notes: dto.notes,
        items: dto.items.map((i) => ({
          productId: i.productId || "",
          itemName: i.itemName,
          sizeLabel: i.sizeLabel,
          quantity: i.quantity,
          unitPrice: i.unitPrice,
          customization: i.customization,
        })),
        total: dto.totalAmount,
        orderCode: dto.code,
      });
      initialConfirmation = {
        orderCode: dto.code,
        orderId: dto.id,
        whatsappMessage: msg,
        whatsappUrl: `https://wa.me/${cleanPhone(
          data.tenant.whatsapp
        )}?text=${encodeURIComponent(msg)}`,
      };
    }
  }

  return (
    <PublicCatalog
      tenant={data.tenant}
      products={data.products}
      occupancy={data.occupancy}
      initialToday={todayISO()}
      initialCategory={query.cat || "Todos"}
      initialProductId={query.product || null}
      initialConfirmation={initialConfirmation}
      initialNotice={query.notice || null}
      initialTestMode={query.teste === "1"}
    />
  );
}
