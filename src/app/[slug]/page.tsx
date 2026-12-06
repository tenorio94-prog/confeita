import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicCatalog } from "@/components/PublicCatalog";
import {
  ATELIER_PALETTES,
  humanizeSlug,
  isPaletteKey,
  type PaletteKey,
} from "@/lib/atelier-sandbox";
import { todayISO } from "@/lib/format";
import { getSessionFromServerCookies } from "@/lib/auth";
import { APP_URL } from "@/lib/site";
import { RESERVED_SLUGS } from "@/lib/slugs";
import { getPublicCatalogDataOrDemo } from "@/lib/tenant";

export const dynamic = "force-dynamic";

const getCachedCatalog = cache((slug: string) =>
  getPublicCatalogDataOrDemo(slug)
);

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

  const data = await getCachedCatalog(slug);
  if (!data) {
    return { title: "Confeitaria não encontrada — Confeita" };
  }

  const isRealStorefront = !data.isVirtualSlug && !data.tenant.isDemo;
  const { resolvedName } = isRealStorefront
    ? { resolvedName: data.tenant.name }
    : resolveCatalogIdentity(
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
    robots: isRealStorefront
      ? { index: true, follow: true }
      : { index: false, follow: false },
    ...(isRealStorefront
      ? { alternates: { canonical: `/${data.tenant.slug}` } }
      : {}),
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

  const data = await getCachedCatalog(slug);
  if (!data) {
    notFound();
  }

  const hasPreviewIntent = Boolean(
    query.atelier || query.palette || query.teste === "1"
  );
  if (
    data.isVirtualSlug &&
    (RESERVED_SLUGS.has(slug.toLowerCase()) ||
      (slug !== "doceria-marina" && !hasPreviewIntent))
  ) {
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

  return (
    <>
      {isRealStorefront && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Bakery",
              name: resolvedTenant.name,
              description:
                resolvedTenant.bio ||
                "Bolos e doces artesanais feitos sob encomenda.",
              url: `${APP_URL}/${resolvedTenant.slug}`,
              image:
                resolvedTenant.coverUrl.startsWith("http")
                  ? resolvedTenant.coverUrl
                  : `${APP_URL}${resolvedTenant.coverUrl}`,
              hasOfferCatalog: {
                "@type": "OfferCatalog",
                name: `Cardápio ${resolvedTenant.name}`,
                itemListElement: data.products.slice(0, 30).map((p) => ({
                  "@type": "Offer",
                  itemOffered: {
                    "@type": "Product",
                    name: p.name,
                    description: p.description,
                  },
                  price: p.basePrice.toFixed(2),
                  priceCurrency: "BRL",
                })),
              },
            }).replace(/</g, "\\u003c"),
          }}
        />
      )}
      <PublicCatalog
        key={slug}
        tenant={resolvedTenant}
        products={data.products}
        occupancy={data.occupancy}
        initialToday={todayISO()}
        initialCategory={query.cat || "Todos"}
        initialProductId={query.product || null}
        initialConfirmation={null}
        initialNotice={query.notice || null}
        initialTestMode={query.teste === "1"}
        dbTenantSlug={data.dbTenantSlug}
        requestedSlug={slug}
        urlAtelier={urlAtelier}
        urlPalette={urlPalette}
        isRealStorefront={isRealStorefront}
        showPreviewBar={showPreviewBar}
      />
    </>
  );
}
