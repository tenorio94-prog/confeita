import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { buildCatalogCheckoutMessage, cleanPhone, formatDateBR, todayISO } from "@/lib/format";
import { serializeOrder, serializeTenant } from "@/lib/tenant";
import { getMinDeliveryDateISO } from "@/lib/tenant-config";

const publicCheckoutSchema = z.object({
  customerName: z.string().min(2),
  phone: z.string().min(8),
  deliveryDate: z.string().min(8),
  deliveryTime: z.string().min(4),
  deliveryType: z.enum(["retirada", "entrega"]),
  address: z.string().optional().default(""),
  notes: z.string().optional().default(""),
  customTenantName: z.string().optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        itemName: z.string().min(1),
        sizeLabel: z.string().min(1),
        quantity: z.number().int().positive(),
        unitPrice: z.number().positive(),
        customization: z
          .object({
            massa: z.string().optional(),
            recheio: z.string().optional(),
            tema: z.string().optional(),
          })
          .optional()
          .default({}),
      })
    )
    .min(1),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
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

    const subtotal = d.items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    const total = subtotal + (effectiveDeliveryType === "entrega" ? tenant.deliveryFee : 0);

    const normalizedIncomingPhone = cleanPhone(d.phone);
    const existingCustomers = await prisma.customer.findMany({
      where: { tenantId: tenant.id },
    });
    let customer = existingCustomers.find(
      (c) =>
        cleanPhone(c.phone) === normalizedIncomingPhone ||
        c.name.toLowerCase() === d.customerName.trim().toLowerCase()
    );

    if (!customer) {
      customer = await prisma.customer.create({
        data: {
          tenantId: tenant.id,
          name: d.customerName.trim(),
          phone: d.phone.trim(),
          address: effectiveDeliveryType === "entrega" ? d.address.trim() : "",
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

    const createdOrderBase = await prisma.order.create({
      data: {
        tenantId: tenant.id,
        customerId: customer.id,
        code,
        status: "orcamento",
        deliveryDate: d.deliveryDate,
        deliveryTime: d.deliveryTime,
        deliveryType: effectiveDeliveryType,
        address:
          effectiveDeliveryType === "entrega"
            ? d.address.trim() || "Endereço a combinar"
            : tenant.pickupNeighborhood
            ? `Retirada (${tenant.pickupNeighborhood})`
            : "Retirada no local",
        totalAmount: total,
        depositPaid: 0,
        notes: d.notes.trim() || "Pedido enviado pelo Catálogo Online.",
        source: "catalogo",
      },
    });

    const createdItems = [];
    for (const it of d.items) {
      const item = await prisma.orderItem.create({
        data: {
          orderId: createdOrderBase.id,
          productId: it.productId,
          itemName: it.itemName,
          sizeLabel: it.sizeLabel,
          quantity: it.quantity,
          unitPrice: it.unitPrice,
          customizationJson: JSON.stringify(it.customization ?? {}),
        },
      });
      createdItems.push(item);
    }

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
        await prisma.$executeRawUnsafe(
          `CREATE TABLE IF NOT EXISTS "AnalyticsEvent" (
            "id" TEXT NOT NULL PRIMARY KEY,
            "event" TEXT NOT NULL,
            "slug" TEXT NOT NULL DEFAULT '',
            "metaJson" TEXT NOT NULL DEFAULT '{}',
            "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
          )`
        );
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
    if (d.customTenantName && d.customTenantName.trim()) {
      tenantDTO.name = d.customTenantName.trim().slice(0, 60);
    }
    const whatsappMessage = buildCatalogCheckoutMessage({
      tenant: tenantDTO,
      customerName: d.customerName.trim(),
      phone: d.phone.trim(),
      deliveryDate: d.deliveryDate,
      deliveryTime: d.deliveryTime,
      deliveryType: effectiveDeliveryType,
      address: d.address.trim(),
      notes: d.notes.trim(),
      items: d.items,
      total,
      orderCode: createdOrder.code,
    });
    const whatsappUrl = `https://wa.me/${cleanPhone(tenant.whatsapp)}?text=${encodeURIComponent(
      whatsappMessage
    )}`;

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
