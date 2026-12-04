import { requireSession } from "@/lib/auth";
import { isBillingGatewayConfigured } from "@/lib/billing";
import { getTenantBillingStateFromDb } from "@/lib/plans";
import { prisma } from "@/lib/prisma";
import { cleanPhone, formatBRL, getStatusMeta } from "@/lib/format";
import { validateSlugFormat } from "@/lib/slugs";
import type { OrderStatus } from "@/lib/types";

function safeRelativeRedirect(target: string | null | undefined, fallback: string, notice?: string): Response {
  let path = fallback;
  if (target && target.startsWith("/") && !target.startsWith("//")) {
    path = target;
  }
  if (notice) {
    const [base, existingQs] = path.split("?");
    const params = new URLSearchParams(existingQs || "");
    params.set("notice", notice);
    path = `${base}?${params.toString()}`;
  }
  return new Response(null, {
    status: 303,
    headers: { Location: path },
  });
}

function getStr(fd: FormData, key: string, fallback = ""): string {
  const v = fd.get(key);
  return typeof v === "string" ? v.trim() : fallback;
}

function getNum(fd: FormData, key: string, fallback = 0): number {
  const raw = getStr(fd, key, "");
  if (!raw) return fallback;
  const n = Number(raw.replace(",", "."));
  return Number.isFinite(n) ? n : fallback;
}

export async function POST(request: Request) {
  try {
    const fd = await request.formData();
    const intent = getStr(fd, "intent");
    const returnTo = getStr(fd, "returnTo", "/painel");

    // -----------------------------------------------------------------------
    // 8) PUBLIC CATALOG DIRECT ORDER (Works even with JS disabled!)
    // -----------------------------------------------------------------------
    // Note: handled first below or via session guard for all baker intents.
    const bakerSession =
      intent === "catalog_direct_order" ? null : await requireSession(request);
    if (intent !== "catalog_direct_order" && !bakerSession) {
      return safeRelativeRedirect(
        returnTo,
        "/painel",
        "Modo demonstração: crie sua conta grátis para salvar alterações."
      );
    }

    // -----------------------------------------------------------------------
    // 1) UPDATE ORDER (status and/or depositPaid)
    // -----------------------------------------------------------------------
    if (intent === "update_order") {
      const tenant = bakerSession!.tenant;
      const orderId = getStr(fd, "orderId");
      const status = getStr(fd, "status") as OrderStatus | "";
      const depositRaw = getStr(fd, "depositPaid");

      const existing = await prisma.order.findFirst({
        where: { id: orderId, tenantId: tenant.id },
      });
      if (!existing) {
        return safeRelativeRedirect(returnTo, "/painel", "Encomenda não encontrada.");
      }

      const billing = await getTenantBillingStateFromDb(
        tenant,
        isBillingGatewayConfigured()
      );
      if (billing.lockedOrderIds.includes(existing.id) && !tenant.isDemo) {
        return safeRelativeRedirect(
          "/painel?modal=upgrade",
          "/painel?modal=upgrade",
          "Ative 7 dias grátis para desbloquear este pedido."
        );
      }

      const data: { status?: string; depositPaid?: number } = {};
      if (
        status &&
        ["orcamento", "confirmado", "producao", "pronto", "entregue"].includes(status)
      ) {
        data.status = status;
      }
      if (depositRaw !== "") {
        const val = Math.max(0, Math.min(existing.totalAmount, Number(depositRaw)));
        if (Number.isFinite(val)) {
          data.depositPaid = val;
        }
      }

      const updated = await prisma.order.update({
        where: { id: existing.id },
        data,
      });

      const notice =
        depositRaw !== ""
          ? `Pagamento atualizado (${formatBRL(updated.depositPaid)}) em ${updated.code}.`
          : `Pedido ${updated.code} movido para ${getStatusMeta(updated.status as OrderStatus).label}.`;

      return safeRelativeRedirect(returnTo, "/painel?tab=orders", notice);
    }

    // -----------------------------------------------------------------------
    // 2) DELETE ORDER
    // -----------------------------------------------------------------------
    if (intent === "delete_order") {
      const tenant = bakerSession!.tenant;
      const orderId = getStr(fd, "orderId");
      const existing = await prisma.order.findFirst({
        where: { id: orderId, tenantId: tenant.id },
      });
      if (existing) {
        await prisma.orderItem.deleteMany({ where: { orderId: existing.id } });
        await prisma.order.delete({ where: { id: existing.id } });
      }
      return safeRelativeRedirect(returnTo, "/painel?tab=orders", "Encomenda excluída.");
    }

    // -----------------------------------------------------------------------
    // 3) CREATE ORDER (Manual from Baker Panel)
    // -----------------------------------------------------------------------
    if (intent === "create_order") {
      const tenant = bakerSession!.tenant;
      const billing = await getTenantBillingStateFromDb(
        tenant,
        isBillingGatewayConfigured()
      );
      if (billing.isAtLimit && !tenant.isDemo) {
        return safeRelativeRedirect(
          "/painel?modal=upgrade",
          "/painel?modal=upgrade",
          "Você atingiu 10 pedidos grátis este mês. Ative 7 dias grátis!"
        );
      }
      const customerMode = getStr(fd, "customerMode", "existing");
      const customerId = getStr(fd, "customerId");
      const newCustomerName = getStr(fd, "newCustomerName");
      const newCustomerPhone = getStr(fd, "newCustomerPhone");
      const productId = getStr(fd, "productId");
      const sizeLabel = getStr(fd, "sizeLabel", "Padrão");
      const massa = getStr(fd, "massa");
      const recheio = getStr(fd, "recheio");
      const deliveryDate = getStr(fd, "deliveryDate");
      const deliveryTime = getStr(fd, "deliveryTime", "15:00");
      const deliveryType = getStr(fd, "deliveryType", "retirada") === "entrega" ? "entrega" : "retirada";
      const totalAmount = Math.max(1, getNum(fd, "totalAmount", 155));
      const depositPaid = Math.max(0, Math.min(totalAmount, getNum(fd, "depositPaid", 0)));
      const notes = getStr(fd, "notes");

      const product = await prisma.product.findFirst({
        where: { id: productId, tenantId: tenant.id },
      });

      let customer =
        customerMode !== "new" && customerId
          ? await prisma.customer.findFirst({
              where: { id: customerId, tenantId: tenant.id },
            })
          : null;

      if (!customer && newCustomerName && newCustomerPhone) {
        const normalizedPhone = cleanPhone(newCustomerPhone);
        const existingCustomers = await prisma.customer.findMany({
          where: { tenantId: tenant.id },
        });
        customer =
          existingCustomers.find(
            (c) =>
              (normalizedPhone && cleanPhone(c.phone) === normalizedPhone) ||
              c.name.toLowerCase() === newCustomerName.toLowerCase()
          ) || null;

        if (!customer) {
          customer = await prisma.customer.create({
            data: {
              tenantId: tenant.id,
              name: newCustomerName,
              phone: newCustomerPhone,
              tagsJson: JSON.stringify([]),
              notes: "",
            },
          });
        }
      }

      if (!customer || !product) {
        return safeRelativeRedirect(returnTo, "/painel", "Selecione ou cadastre cliente e produto válidos.");
      }

      const updatedTenant = await prisma.tenant.update({
        where: { id: tenant.id },
        data: { nextOrderSeq: { increment: 1 } },
      });
      const code = `#CF-${updatedTenant.nextOrderSeq - 1}`;

      const created = await prisma.order.create({
        data: {
          tenantId: tenant.id,
          customerId: customer.id,
          code,
          status: depositPaid > 0 ? "confirmado" : "orcamento",
          deliveryDate,
          deliveryTime,
          deliveryType,
          address:
            deliveryType === "entrega"
              ? customer.address || "Endereço a confirmar"
              : "Retirada no local",
          totalAmount,
          depositPaid,
          notes,
          source: "painel",
        },
      });

      await prisma.orderItem.create({
        data: {
          orderId: created.id,
          productId: product.id,
          itemName: product.name,
          sizeLabel,
          quantity: 1,
          unitPrice: totalAmount,
          customizationJson: JSON.stringify(
            product.customizable ? { massa, recheio, tema: notes } : { tema: notes }
          ),
        },
      });

      return safeRelativeRedirect(
        returnTo,
        "/painel?tab=orders",
        `Encomenda ${created.code} criada na agenda!`
      );
    }

    // -----------------------------------------------------------------------
    // 4) CREATE CUSTOMER
    // -----------------------------------------------------------------------
    if (intent === "create_customer") {
      const tenant = bakerSession!.tenant;
      const name = getStr(fd, "name");
      const phone = getStr(fd, "phone");
      const address = getStr(fd, "address");
      const birthday = getStr(fd, "birthday");
      const tagsRaw = getStr(fd, "tags");
      const notes = getStr(fd, "notes");

      if (!name || !phone) {
        return safeRelativeRedirect(returnTo, "/painel?tab=customers", "Informe nome e WhatsApp.");
      }

      const tags = tagsRaw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const created = await prisma.customer.create({
        data: {
          tenantId: tenant.id,
          name,
          phone,
          address,
          birthday,
          tagsJson: JSON.stringify(tags.length ? tags : ["Novo"]),
          notes,
        },
      });

      return safeRelativeRedirect(
        `/painel?tab=customers&customer=${created.id}`,
        "/painel?tab=customers",
        `Cliente ${created.name} cadastrado!`
      );
    }

    // -----------------------------------------------------------------------
    // 5) TOGGLE PRODUCT ACTIVE
    // -----------------------------------------------------------------------
    if (intent === "toggle_product") {
      const tenant = bakerSession!.tenant;
      const productId = getStr(fd, "productId");
      const prod = await prisma.product.findFirst({
        where: { id: productId, tenantId: tenant.id },
      });
      if (prod) {
        const updated = await prisma.product.update({
          where: { id: prod.id },
          data: { active: !prod.active },
        });
        return safeRelativeRedirect(
          returnTo,
          "/painel?tab=menu",
          `"${updated.name}" ${updated.active ? "ativado" : "pausado"} no catálogo.`
        );
      }
      return safeRelativeRedirect(returnTo, "/painel?tab=menu");
    }

    // -----------------------------------------------------------------------
    // 6) UPDATE PRODUCT PRICE
    // -----------------------------------------------------------------------
    if (intent === "update_product_price") {
      const tenant = bakerSession!.tenant;
      const productId = getStr(fd, "productId");
      const basePrice = getNum(fd, "basePrice", 0);
      const prod = await prisma.product.findFirst({
        where: { id: productId, tenantId: tenant.id },
      });
      if (prod && basePrice > 0) {
        await prisma.product.update({
          where: { id: prod.id },
          data: { basePrice },
        });
        return safeRelativeRedirect(
          returnTo,
          "/painel?tab=menu",
          `Preço de "${prod.name}" atualizado para ${formatBRL(basePrice)}.`
        );
      }
      return safeRelativeRedirect(returnTo, "/painel?tab=menu");
    }

    // -----------------------------------------------------------------------
    // 6B) CREATE PRODUCT
    // -----------------------------------------------------------------------
    if (intent === "create_product") {
      const tenant = bakerSession!.tenant;
      const name = getStr(fd, "name");
      const category = getStr(fd, "category", "Bolos Decorados");
      const description = getStr(fd, "description");
      const imageUrl = getStr(fd, "imageUrl", "/images/bolo-artesanal.jpg");
      const basePrice = Math.max(1, getNum(fd, "basePrice", 80));
      const sizeLabel = getStr(fd, "sizeLabel", "Padrão");
      const customizable = getStr(fd, "customizable") === "on";

      if (!name) {
        return safeRelativeRedirect(
          "/painel?tab=menu",
          "/painel?tab=menu",
          "Informe o nome do produto."
        );
      }

      const count = await prisma.product.count({
        where: { tenantId: tenant.id },
      });

      const created = await prisma.product.create({
        data: {
          tenantId: tenant.id,
          name,
          category,
          description,
          imageUrl:
            imageUrl.startsWith("/") || imageUrl.startsWith("https://")
              ? imageUrl
              : "/images/bolo-artesanal.jpg",
          basePrice,
          customizable,
          sizesJson: JSON.stringify([{ label: sizeLabel || "Padrão", delta: 0 }]),
          active: true,
          sortOrder: count + 1,
        },
      });

      return safeRelativeRedirect(
        "/painel?tab=menu",
        "/painel?tab=menu",
        `Produto "${created.name}" adicionado ao cardápio!`
      );
    }

    // -----------------------------------------------------------------------
    // 7) UPDATE TENANT SETTINGS
    // -----------------------------------------------------------------------
    if (intent === "update_tenant") {
      const tenant = bakerSession!.tenant;
      const name = getStr(fd, "name", tenant.name);
      const rawSlug = getStr(fd, "slug", tenant.slug);
      const slugCheck = validateSlugFormat(rawSlug);
      if (!slugCheck.ok) {
        return safeRelativeRedirect(returnTo, "/painel?tab=menu", slugCheck.reason);
      }
      const existingSlug = await prisma.tenant.findUnique({
        where: { slug: slugCheck.slug },
        select: { id: true },
      });
      if (existingSlug && existingSlug.id !== tenant.id) {
        return safeRelativeRedirect(
          returnTo,
          "/painel?tab=menu",
          "Esse link já está em uso por outra confeitaria."
        );
      }

      const bio = getStr(fd, "bio", tenant.bio);
      const whatsapp = getStr(fd, "whatsapp", tenant.whatsapp);
      const pixKey = getStr(fd, "pixKey", tenant.pixKey);
      const primaryColor = getStr(fd, "primaryColor", tenant.primaryColor);
      const dailyOrderLimit = Math.max(1, Math.min(100, Math.round(getNum(fd, "dailyOrderLimit", tenant.dailyOrderLimit))));
      const minLeadHours = Math.max(1, Math.min(336, Math.round(getNum(fd, "minLeadHours", tenant.minLeadHours))));
      const deliveryFee = Math.max(0, getNum(fd, "deliveryFee", tenant.deliveryFee));
      const offersDeliveryRaw = fd.get("offersDelivery");
      const offersDelivery =
        offersDeliveryRaw === null
          ? tenant.offersDelivery
          : offersDeliveryRaw === "true" || offersDeliveryRaw === "1" || offersDeliveryRaw === "on";
      const pickupNeighborhood = fd.has("pickupNeighborhood")
        ? getStr(fd, "pickupNeighborhood", "")
        : tenant.pickupNeighborhood;
      const depositPercentRaw = Math.round(
        getNum(fd, "depositPercent", tenant.depositPercent)
      );
      const depositPercent = [0, 30, 50, 100].includes(depositPercentRaw)
        ? depositPercentRaw
        : tenant.depositPercent;
      const rawAvatarUrl = getStr(fd, "avatarUrl", "");
      const rawCoverUrl = getStr(fd, "coverUrl", "");
      const avatarUrl =
        fd.has("avatarUrl") &&
        (rawAvatarUrl === "" ||
          rawAvatarUrl.startsWith("/") ||
          rawAvatarUrl.startsWith("https://"))
          ? rawAvatarUrl
          : tenant.avatarUrl;
      const coverUrl =
        rawCoverUrl &&
        (rawCoverUrl.startsWith("/") || rawCoverUrl.startsWith("https://"))
          ? rawCoverUrl
          : tenant.coverUrl;

      await prisma.tenant.update({
        where: { id: tenant.id },
        data: {
          name,
          slug: slugCheck.slug,
          bio,
          whatsapp,
          pixKey,
          primaryColor: /^#[0-9a-fA-F]{6}$/.test(primaryColor)
            ? primaryColor
            : tenant.primaryColor,
          dailyOrderLimit,
          minLeadHours,
          deliveryFee,
          offersDelivery,
          pickupNeighborhood,
          depositPercent,
          avatarUrl,
          coverUrl,
        },
      });

      return safeRelativeRedirect(
        returnTo,
        "/painel?tab=menu",
        "Configurações da confeitaria salvas!"
      );
    }

    // -----------------------------------------------------------------------
    // 8) PUBLIC CATALOG DIRECT ORDER (Works even with JS disabled!)
    // -----------------------------------------------------------------------
    if (intent === "catalog_direct_order") {
      const slug = getStr(fd, "slug");
      const tenant = await prisma.tenant.findUnique({ where: { slug } });
      if (!tenant) {
        return safeRelativeRedirect("/", "/");
      }

      const productId = getStr(fd, "productId");
      const product = await prisma.product.findFirst({
        where: { id: productId, tenantId: tenant.id },
      });
      if (!product) {
        return safeRelativeRedirect(`/${slug}`, `/${slug}`);
      }

      const sizeIdx = Math.max(0, Math.round(getNum(fd, "sizeIdx", 0)));
      let sizes: { label: string; delta: number }[] = [{ label: "Padrão", delta: 0 }];
      try {
        sizes = JSON.parse(product.sizesJson);
      } catch {}
      const chosenSize = sizes[sizeIdx] || sizes[0] || { label: "Padrão", delta: 0 };

      const qty = Math.max(1, Math.min(20, Math.round(getNum(fd, "qty", 1))));
      const unitPrice = product.basePrice + chosenSize.delta;
      const massa = getStr(fd, "massa");
      const recheio = getStr(fd, "recheio");
      const tema = getStr(fd, "tema");
      const customerName = getStr(fd, "customerName");
      const phone = getStr(fd, "phone");
      const deliveryDate = getStr(fd, "deliveryDate");
      const deliveryTime = getStr(fd, "deliveryTime", "15:00");
      const deliveryType = getStr(fd, "deliveryType", "retirada") === "entrega" ? "entrega" : "retirada";
      const address = getStr(fd, "address");

      if (!customerName || !phone || !deliveryDate) {
        return safeRelativeRedirect(
          `/${slug}?product=${product.id}`,
          `/${slug}`,
          "Preencha nome, WhatsApp e data desejada."
        );
      }

      const total = unitPrice * qty + (deliveryType === "entrega" ? tenant.deliveryFee : 0);

      const normalizedPhone = cleanPhone(phone);
      const existingCustomers = await prisma.customer.findMany({
        where: { tenantId: tenant.id },
      });
      let customer = existingCustomers.find(
        (c) =>
          cleanPhone(c.phone) === normalizedPhone ||
          c.name.toLowerCase() === customerName.toLowerCase()
      );
      if (!customer) {
        customer = await prisma.customer.create({
          data: {
            tenantId: tenant.id,
            name: customerName,
            phone,
            address: deliveryType === "entrega" ? address : "",
            tagsJson: JSON.stringify(["Via Catálogo"]),
            notes: "Cadastrado automaticamente pelo Catálogo Online.",
          },
        });
      }

      const updatedTenant = await prisma.tenant.update({
        where: { id: tenant.id },
        data: { nextOrderSeq: { increment: 1 } },
      });
      const code = `#CF-${updatedTenant.nextOrderSeq - 1}`;

      const createdOrder = await prisma.order.create({
        data: {
          tenantId: tenant.id,
          customerId: customer.id,
          code,
          status: "orcamento",
          deliveryDate,
          deliveryTime,
          deliveryType,
          address:
            deliveryType === "entrega"
              ? address || "Endereço a combinar"
              : "Retirada no local",
          totalAmount: total,
          depositPaid: 0,
          notes: tema || "Pedido enviado pelo Catálogo Online.",
          source: "catalogo",
        },
      });

      await prisma.orderItem.create({
        data: {
          orderId: createdOrder.id,
          productId: product.id,
          itemName: product.name,
          sizeLabel: chosenSize.label,
          quantity: qty,
          unitPrice,
          customizationJson: JSON.stringify(
            product.customizable ? { massa, recheio, tema } : { tema }
          ),
        },
      });

      return safeRelativeRedirect(
        `/${slug}?confirmed=${createdOrder.id}`,
        `/${slug}`
      );
    }

    return safeRelativeRedirect(returnTo, "/painel");
  } catch (err) {
    console.error("POST /api/actions error:", err);
    return safeRelativeRedirect("/painel", "/painel", "Não foi possível concluir a ação.");
  }
}
