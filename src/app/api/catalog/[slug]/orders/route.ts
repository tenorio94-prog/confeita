import { NextResponse } from "next/server";
import { z } from "zod";
import { findCustomerByPhone } from "@/lib/customer-lookup";
import { buildCatalogCheckoutMessage, cleanPhone, formatDateBR, todayISO } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { serializeOrder, serializeTenant } from "@/lib/tenant";
import { getMinDeliveryDateISO } from "@/lib/tenant-config";
import type { OrderDTO } from "@/lib/types";

function isValidCalendarDateISO(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return (
    dt.getFullYear() === y &&
    dt.getMonth() === m - 1 &&
    dt.getDate() === d
  );
}

function isValidTime24h(hhmm: string): boolean {
  if (!/^\d{2}:\d{2}$/.test(hhmm)) return false;
  const [h, m] = hhmm.split(":").map(Number);
  return h >= 0 && h <= 23 && m >= 0 && m <= 59;
}

const publicCheckoutSchema = z.object({
  customerName: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(8).max(30),
  deliveryDate: z
    .string()
    .refine(isValidCalendarDateISO, "Data de entrega inválida."),
  deliveryTime: z
    .string()
    .refine(isValidTime24h, "Horário de entrega inválido."),
  deliveryType: z.enum(["retirada", "entrega"]),
  address: z.string().trim().max(250).optional().default(""),
  notes: z.string().trim().max(600).optional().default(""),
  customTenantName: z.string().trim().max(60).optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        itemName: z.string().optional(),
        sizeLabel: z.string().trim().max(80).optional().default(""),
        quantity: z.number().int().min(1).max(50),
        unitPrice: z.number().optional(),
        customization: z
          .object({
            massa: z.string().trim().max(80).optional(),
            recheio: z.string().trim().max(80).optional(),
            tema: z.string().trim().max(200).optional(),
          })
          .optional()
          .default({}),
      })
    )
    .min(1)
    .max(25),
});

interface SizeOption {
  label: string;
  delta: number;
}

function parseProductSizes(raw: string): SizeOption[] {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      const valid = parsed.filter(
        (s): s is SizeOption =>
          Boolean(s) &&
          typeof s.label === "string" &&
          s.label.trim().length > 0 &&
          typeof s.delta === "number" &&
          Number.isFinite(s.delta)
      );
      if (valid.length > 0) return valid;
    }
  } catch {
    // fallback below
  }
  return [{ label: "Padrão", delta: 0 }];
}

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const rl = await checkRateLimit(request, {
      scope: "catalog_order",
      limit: 10,
      windowSec: 600,
    });
    if (!rl.allowed) {
      return rateLimitResponse(
        rl.retryAfterSec,
        "Muitos pedidos enviados em pouco tempo. Aguarde alguns minutos e tente novamente."
      );
    }

    const { slug } = await context.params;
    const tenant = await prisma.tenant.findUnique({ where: { slug } });
    if (!tenant) {
      return NextResponse.json({ error: "Confeitaria não encontrada." }, { status: 404 });
    }

    const body = await request.json();
    const parsed = publicCheckoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Preencha nome, WhatsApp, data e ao menos 1 item." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const effectiveDeliveryType = tenant.offersDelivery ? d.deliveryType : "retirada";

    const minDeliveryDate = getMinDeliveryDateISO(todayISO(), tenant.minLeadHours);
    if (!tenant.isDemo && d.deliveryDate < minDeliveryDate) {
      return NextResponse.json(
        {
          error: `Esta confeitaria precisa de ${tenant.minLeadHours}h de antecedência. Escolha a partir de ${formatDateBR(minDeliveryDate)}.`,
        },
        { status: 400 }
      );
    }

    if (!tenant.isDemo) {
      const dayCount = await prisma.order.count({
        where: {
          tenantId: tenant.id,
          deliveryDate: d.deliveryDate,
          status: { not: "cancelado" },
        },
      });
      if (dayCount >= tenant.dailyOrderLimit) {
        return NextResponse.json(
          { error: "A agenda desta data já lotou. Escolha outro dia disponível." },
          { status: 409 }
        );
      }
    }

    const uniqueProductIds = Array.from(new Set(d.items.map((i) => i.productId)));
    const dbProducts = await prisma.product.findMany({
      where: {
        tenantId: tenant.id,
        active: true,
        id: { in: uniqueProductIds },
      },
    });
    const productMap = new Map(dbProducts.map((p) => [p.id, p]));

    const resolvedItems: {
      productId: string;
      itemName: string;
      sizeLabel: string;
      quantity: number;
      unitPrice: number;
      customization: { massa?: string; recheio?: string; tema?: string };
    }[] = [];

    for (const it of d.items) {
      const product = productMap.get(it.productId);
      if (!product) {
        return NextResponse.json(
          {
            error:
              "Um dos itens escolhidos não está mais disponível no cardápio. Atualize a página.",
          },
          { status: 400 }
        );
      }

      const sizes = parseProductSizes(product.sizesJson);
      const requestedLabel = it.sizeLabel.trim().toLowerCase();
      let chosenSize: SizeOption | undefined;

      if (!requestedLabel && sizes.length === 1) {
        chosenSize = sizes[0];
      } else {
        chosenSize = sizes.find(
          (s) => s.label.trim().toLowerCase() === requestedLabel
        );
      }

      if (!chosenSize) {
        return NextResponse.json(
          {
            error: `Tamanho inválido para "${product.name}". Atualize o cardápio.`,
          },
          { status: 400 }
        );
      }

      const unitPrice = Number((product.basePrice + chosenSize.delta).toFixed(2));
      if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
        return NextResponse.json(
          { error: `Preço inválido para "${product.name}".` },
          { status: 400 }
        );
      }

      const customization = product.customizable
        ? {
            ...(it.customization?.massa ? { massa: it.customization.massa } : {}),
            ...(it.customization?.recheio ? { recheio: it.customization.recheio } : {}),
            ...(it.customization?.tema ? { tema: it.customization.tema } : {}),
          }
        : {
            ...(it.customization?.tema ? { tema: it.customization.tema } : {}),
          };

      resolvedItems.push({
        productId: product.id,
        itemName: product.name,
        sizeLabel: chosenSize.label,
        quantity: it.quantity,
        unitPrice,
        customization,
      });
    }

    const subtotal = resolvedItems.reduce(
      (sum, i) => sum + i.unitPrice * i.quantity,
      0
    );
    const total = Number(
      (subtotal + (effectiveDeliveryType === "entrega" ? tenant.deliveryFee : 0)).toFixed(2)
    );

    if (tenant.isDemo) {
      const ephemeralOrder: OrderDTO = {
        id: `demo_ord_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`,
        tenantId: tenant.id,
        customerId: "demo_cust_visitor",
        code: "#CF-1050",
        status: "orcamento",
        deliveryDate: d.deliveryDate,
        deliveryTime: d.deliveryTime,
        deliveryType: effectiveDeliveryType,
        address:
          effectiveDeliveryType === "entrega"
            ? d.address || "Endereço a combinar"
            : tenant.pickupNeighborhood
            ? `Retirada (${tenant.pickupNeighborhood})`
            : "Retirada no local",
        totalAmount: total,
        depositPaid: 0,
        notes: d.notes || "Pedido enviado pelo Catálogo Online.",
        source: "catalogo",
        createdAt: new Date().toISOString(),
        items: resolvedItems.map((it, idx) => ({
          id: `demo_item_${idx + 1}`,
          productId: it.productId,
          itemName: it.itemName,
          sizeLabel: it.sizeLabel,
          quantity: it.quantity,
          unitPrice: it.unitPrice,
          customization: it.customization,
        })),
      };

      const tenantDTO = serializeTenant(tenant);
      if (d.customTenantName) {
        tenantDTO.name = d.customTenantName.slice(0, 60);
      }
      const whatsappMessage = buildCatalogCheckoutMessage({
        tenant: tenantDTO,
        customerName: d.customerName,
        phone: d.phone,
        deliveryDate: d.deliveryDate,
        deliveryTime: d.deliveryTime,
        deliveryType: effectiveDeliveryType,
        address: d.address,
        notes: d.notes,
        items: resolvedItems,
        total,
        orderCode: ephemeralOrder.code,
      });
      const storeWa = cleanPhone(tenant.whatsapp);
      const whatsappUrl = storeWa
        ? `https://wa.me/${storeWa}?text=${encodeURIComponent(whatsappMessage)}`
        : "";

      return NextResponse.json(
        {
          order: ephemeralOrder,
          whatsappMessage,
          whatsappUrl,
        },
        { status: 201 }
      );
    }

    let customer = await findCustomerByPhone(tenant.id, d.phone);
    if (!customer) {
      customer = await prisma.customer.create({
        data: {
          tenantId: tenant.id,
          name: d.customerName,
          phone: d.phone,
          address: effectiveDeliveryType === "entrega" ? d.address : "",
          tagsJson: JSON.stringify(["Via Catálogo"]),
          notes: "Cadastrado automaticamente pelo Catálogo Online.",
        },
        select: { id: true, name: true, phone: true, address: true },
      });
    }

    const updatedTenant = await prisma.tenant.update({
      where: { id: tenant.id },
      data: { nextOrderSeq: { increment: 1 } },
    });
    const code = `#CF-${updatedTenant.nextOrderSeq - 1}`;
    const orderId = `ord_${crypto.randomUUID().replace(/-/g, "").slice(0, 20)}`;

    const [createdOrderBase, ...createdItems] = await prisma.$transaction([
      prisma.order.create({
        data: {
          id: orderId,
          tenantId: tenant.id,
          customerId: customer.id,
          code,
          status: "orcamento",
          deliveryDate: d.deliveryDate,
          deliveryTime: d.deliveryTime,
          deliveryType: effectiveDeliveryType,
          address:
            effectiveDeliveryType === "entrega"
              ? d.address || "Endereço a combinar"
              : tenant.pickupNeighborhood
              ? `Retirada (${tenant.pickupNeighborhood})`
              : "Retirada no local",
          totalAmount: total,
          depositPaid: 0,
          notes: d.notes || "Pedido enviado pelo Catálogo Online.",
          source: "catalogo",
        },
      }),
      ...resolvedItems.map((it) =>
        prisma.orderItem.create({
          data: {
            orderId,
            productId: it.productId,
            itemName: it.itemName,
            sizeLabel: it.sizeLabel,
            quantity: it.quantity,
            unitPrice: it.unitPrice,
            customizationJson: JSON.stringify(it.customization),
          },
        })
      ),
    ]);

    const createdOrder = { ...createdOrderBase, items: createdItems };

    // Funnel event: recebeu_1o_pedido_real (non-blocking)
    try {
      const realCatalogCount = await prisma.order.count({
        where: { tenantId: tenant.id, source: "catalogo" },
      });
      console.log(
        JSON.stringify({
          type: "funnel_event",
          event: "recebeu_1o_pedido_real",
          slug: tenant.slug,
          isFirst: realCatalogCount === 1,
        })
      );
      if (realCatalogCount === 1) {
        await prisma.analyticsEvent.create({
          data: {
            event: "recebeu_1o_pedido_real",
            slug: tenant.slug,
            metaJson: JSON.stringify({ orderCode: createdOrder.code }),
          },
        });
      }
    } catch {
      // Non-fatal
    }

    const tenantDTO = serializeTenant(tenant);
    if (tenant.isDemo && d.customTenantName) {
      tenantDTO.name = d.customTenantName.slice(0, 60);
    }
    const whatsappMessage = buildCatalogCheckoutMessage({
      tenant: tenantDTO,
      customerName: d.customerName,
      phone: d.phone,
      deliveryDate: d.deliveryDate,
      deliveryTime: d.deliveryTime,
      deliveryType: effectiveDeliveryType,
      address: d.address,
      notes: d.notes,
      items: resolvedItems,
      total,
      orderCode: createdOrder.code,
    });
    const storeWa = cleanPhone(tenant.whatsapp);
    const whatsappUrl = storeWa
      ? `https://wa.me/${storeWa}?text=${encodeURIComponent(whatsappMessage)}`
      : "";

    return NextResponse.json(
      {
        order: serializeOrder(createdOrder),
        whatsappMessage,
        whatsappUrl,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/catalog/[slug]/orders error:", err);
    return NextResponse.json(
      { error: "Não foi possível registrar seu pedido agora." },
      { status: 500 }
    );
  }
}
