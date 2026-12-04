import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicCatalog } from "@/components/PublicCatalog";
import {
  ATELIER_PALETTES,
  humanizeSlug,
  isPaletteKey,
  type PaletteKey,
} from "@/lib/atelier-sandbox";
import { buildCatalogCheckoutMessage, cleanPhone, todayISO } from "@/lib/format";
import { getSessionFromServerCookies } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getPublicCatalogDataOrDemo, serializeOrder } from "@/lib/tenant";

export const dynamic = "force-dynamic";

function resolveCatalogIdentity(
  slug: string,
  baseName: string,
  basePrimaryColor: string,
  isVirtualSlug: boolean,
  query?: { atelier?: string; palette?: string }
): {
  urlAtelier: string | null;
  urlPalette: PaletteKey | null;
  resolvedName: string;
  resolvedPrimaryColor: string;
} {
  const rawAtelier = query?.atelier?.trim();
  const urlAtelier = rawAtelier ? rawAtelier.slice(0, 60) : null;
  const urlPalette = isPaletteKey(query?.palette) ? query.palette : null;

  const resolvedName =
    urlAtelier || (isVirtualSlug ? humanizeSlug(slug) : baseName);
  const resolvedPrimaryColor = urlPalette
    ? ATELIER_PALETTES[urlPalette].accent
    : basePrimaryColor;

  return {
    urlAtelier,
    urlPalette,
    resolvedName,
    resolvedPrimaryColor,
  };
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ atelier?: string; palette?: string }>;
}): Promise<Metadata> {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  if (slug.includes(".") || slug.startsWith("_")) {
    return { title: "Confeitaria não encontrada — Confeita" };
  }

  const data = await getPublicCatalogDataOrDemo(slug);
  if (!data) {
    return { title: "Confeitaria não encontrada — Confeita" };
  }

  const { resolvedName } = resolveCatalogIdentity(
    slug,
    data.tenant.name,
    data.tenant.primaryColor,
    data.isVirtualSlug,
    query
  );

  const title = `${resolvedName} — Encomendas Online | Confeita`;
  const description =
    data.tenant.bio ||
    "Monte seu pedido de bolos e doces artesanais sob encomenda.";
  const ogImage =
    data.tenant.coverUrl && data.tenant.coverUrl !== "/images/hero-atelie.jpg"
      ? data.tenant.coverUrl
      : data.products[0]?.imageUrl ||
        data.tenant.coverUrl ||
        "/images/hero-atelie.jpg";

  return {
    title,
    description,
    openGraph: {
      type: "website",
      locale: "pt_BR",
      url: `/${slug}`,
      siteName: resolvedName,
      title,
      description,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: resolvedName,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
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
    atelier?: string;
    palette?: string;
  }>;
}) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  if (slug.includes(".") || slug.startsWith("_")) {
    notFound();
  }

  const data = await getPublicCatalogDataOrDemo(slug);
  if (!data) {
    notFound();
  }

  const isRealStorefront = !data.isVirtualSlug && !data.tenant.isDemo;
  const session = await getSessionFromServerCookies();
  const isStoreOwner = Boolean(session && session.tenant.id === data.tenant.id);
  const showPreviewBar = !isRealStorefront || isStoreOwner || query.teste === "1";

  const { urlAtelier, urlPalette, resolvedName, resolvedPrimaryColor } =
    isRealStorefront
      ? {
          urlAtelier: null,
          urlPalette: null,
          resolvedName: data.tenant.name,
          resolvedPrimaryColor: data.tenant.primaryColor,
        }
      : resolveCatalogIdentity(
          slug,
          data.tenant.name,
          data.tenant.primaryColor,
          data.isVirtualSlug,
          query
        );

  const resolvedTenant = {
    ...data.tenant,
    name: resolvedName,
    primaryColor: resolvedPrimaryColor,
  };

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
        tenant: resolvedTenant,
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
          resolvedTenant.whatsapp
        )}?text=${encodeURIComponent(msg)}`,
      };
    }
  }

  return (
    <PublicCatalog
      tenant={resolvedTenant}
      products={data.products}
      occupancy={data.occupancy}
      initialToday={todayISO()}
      initialCategory={query.cat || "Todos"}
      initialProductId={query.product || null}
      initialConfirmation={initialConfirmation}
      initialNotice={query.notice || null}
      initialTestMode={query.teste === "1"}
      dbTenantSlug={data.dbTenantSlug}
      requestedSlug={slug}
      urlAtelier={urlAtelier}
      urlPalette={urlPalette}
      isRealStorefront={isRealStorefront}
      showPreviewBar={showPreviewBar}
    />
  );
}
