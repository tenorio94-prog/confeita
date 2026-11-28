import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { buildCatalogWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

const publicOrderSchema = z.object({
  customerName: z.string().min(2),
  customerWhatsapp: z.string().min(8),
  customerAddress: z.string().optional().default(""),
  allergies: z.string().optional().default(""),
  deliveryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  deliveryTime: z.string().default("14:00"),
  deliveryType: z.enum(["retirada", "entrega"]).default("retirada"),
  notes: z.string().optional().default(""),
  items: z
    .array(
      z.object({
        productId: z.string(),
        quantity: z.number().int().min(1).default(1),
        unitPrice: z.number().min(0),
        customization: z
          .object({
            tamanho: z.string().optional(),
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
      return NextResponse.json(
        { error: "Confeitaria não encontrada." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const parsed = publicOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dados do pedido inválidos.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const cleanWhatsapp = data.customerWhatsapp.replace(/\D/g, "");

    const products = await prisma.product.findMany({
      where: {
        tenantId: tenant.id,
        id: { in: data.items.map((i) => i.productId) },
      },
    });
    const productMap = new Map(products.map((p) => [p.id, p]));

    const itemsSubtotal = data.items.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );
    const deliveryFee = data.deliveryType === "entrega" ? tenant.deliveryFee : 0;
    const totalAmount = itemsSubtotal + deliveryFee;

    const order = await prisma.$transaction(async (tx) => {
      let customer = await tx.customer.findFirst({
        where: {
          tenantId: tenant.id,
          whatsapp: cleanWhatsapp,
        },
      });

      if (!customer) {
        customer = await tx.customer.create({
          data: {
            tenantId: tenant.id,
            name: data.customerName.trim(),
            whatsapp: cleanWhatsapp || data.customerWhatsapp.trim(),
            address: data.customerAddress ?? "",
            allergies: data.allergies ?? "",
            tags: "Catálogo",
          },
        });
      } else {
        customer = await tx.customer.update({
          where: { id: customer.id },
          data: {
            name: data.customerName.trim(),
            address: data.customerAddress || customer.address,
            allergies: data.allergies || customer.allergies,
          },
        });
      }

      const updatedTenant = await tx.tenant.update({
        where: { id: tenant.id },
        data: { nextOrderSeq: { increment: 1 } },
      });

      const code = `#CF-${updatedTenant.nextOrderSeq - 1}`;

      return tx.order.create({
        data: {
          tenantId: tenant.id,
          customerId: customer.id,
          code,
          status: "orcamento",
          deliveryDate: data.deliveryDate,
          deliveryTime: data.deliveryTime,
          deliveryType: data.deliveryType,
          totalAmount,
          depositPaid: 0,
          notes: data.notes ?? "",
          source: "catalogo",
          items: {
            create: data.items.map((item) => {
              const prod = productMap.get(item.productId);
              return {
                tenantId: tenant.id,
                productId: prod?.id ?? null,
                productName: prod?.name ?? "Produto Artesanal",
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                customizationJson: JSON.stringify(item.customization ?? {}),
              };
            }),
          },
        },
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
      });
    });

    const serializedOrder = {
      ...order,
      status: order.status as "orcamento",
      deliveryType: order.deliveryType as "retirada" | "entrega",
      createdAt: order.createdAt.toISOString(),
    };

    const whatsappMessage = buildCatalogWhatsAppMessage(serializedOrder, tenant);
    const whatsappUrl = buildWhatsAppUrl(tenant.whatsapp, whatsappMessage);

    return NextResponse.json(
      { order: serializedOrder, whatsappMessage, whatsappUrl },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/public/[slug]/orders error:", error);
    return NextResponse.json(
      { error: "Erro ao enviar pedido pelo catálogo." },
      { status: 500 }
    );
  }
}
