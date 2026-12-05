import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import { isBillingGatewayConfigured } from "@/lib/billing";
import { getTenantBillingStateFromDb } from "@/lib/plans";
import { prisma } from "@/lib/prisma";
import { serializeOrder } from "@/lib/tenant";

const createOrderSchema = z.object({
  customerId: z.string().min(1),
  deliveryDate: z.string().min(8),
  deliveryTime: z.string().min(4),
  deliveryType: z.enum(["retirada", "entrega"]),
  address: z.string().optional().default(""),
  totalAmount: z.number().positive(),
  depositPaid: z.number().min(0).optional().default(0),
  notes: z.string().optional().default(""),
  source: z.enum(["painel", "whatsapp", "catalogo"]).optional().default("painel"),
  items: z
    .array(
      z.object({
        productId: z.string().nullable().optional(),
        itemName: z.string().min(1),
        sizeLabel: z.string().optional().default("Padrão"),
        quantity: z.number().int().positive().default(1),
        unitPrice: z.number().min(0),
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

export async function GET(request: Request) {
  try {
    const session = await requireSession(request);
    if (!session) {
      return NextResponse.json(
        { error: "Crie sua conta grátis para gerenciar encomendas.", requiresAuth: true },
        { status: 401 }
      );
    }
    const tenant = session.tenant;
    const orders = await prisma.order.findMany({
      where: { tenantId: tenant.id },
      include: { items: true },
      orderBy: [{ deliveryDate: "asc" }, { deliveryTime: "asc" }],
    });
    return NextResponse.json({ orders: orders.map(serializeOrder) });
  } catch (err) {
    console.error("GET /api/orders error:", err);
    return NextResponse.json({ error: "Erro ao listar encomendas." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dados inválidos para criar encomenda.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const session = await requireSession(request);
    if (!session) {
      return NextResponse.json(
        { error: "Crie sua conta grátis para gerenciar encomendas.", requiresAuth: true },
        { status: 401 }
      );
    }
    const tenant = session.tenant;
    const data = parsed.data;

    const billing = await getTenantBillingStateFromDb(
      tenant,
      isBillingGatewayConfigured()
    );
    if (billing.isAtLimit && !tenant.isDemo) {
      return NextResponse.json(
        {
          error:
            "Você atingiu o limite de 10 pedidos grátis deste mês. Ative 7 dias grátis no Plano Profissional para continuar.",
          code: "PLAN_LIMIT_REACHED",
          upgradeRequired: true,
          billing,
        },
        { status: 402 }
      );
    }

    const customer = await prisma.customer.findFirst({
      where: { id: data.customerId, tenantId: tenant.id },
    });
    if (!customer) {
      return NextResponse.json({ error: "Cliente não encontrado." }, { status: 404 });
    }

    const suppliedProductIds = Array.from(
      new Set(
        data.items
          .map((it) => it.productId)
          .filter((pid): pid is string => Boolean(pid))
      )
    );
    if (suppliedProductIds.length > 0) {
      const ownedProducts = await prisma.product.findMany({
        where: { tenantId: tenant.id, id: { in: suppliedProductIds } },
        select: { id: true },
      });
      if (ownedProducts.length !== suppliedProductIds.length) {
        return NextResponse.json(
          { error: "Produto inválido para esta confeitaria." },
          { status: 400 }
        );
      }
    }

    const updatedTenant = await prisma.tenant.update({
      where: { id: tenant.id },
      data: { nextOrderSeq: { increment: 1 } },
    });
    const code = `#CF-${updatedTenant.nextOrderSeq - 1}`;
    const orderId = `ord_${crypto.randomUUID().replace(/-/g, "").slice(0, 20)}`;

    const [createdBase, ...createdItems] = await prisma.$transaction([
      prisma.order.create({
        data: {
          id: orderId,
          tenantId: tenant.id,
          customerId: customer.id,
          code,
          status: data.depositPaid > 0 ? "confirmado" : "orcamento",
          deliveryDate: data.deliveryDate,
          deliveryTime: data.deliveryTime,
          deliveryType: data.deliveryType,
          address:
            data.deliveryType === "entrega"
              ? data.address || customer.address || "Endereço a confirmar"
              : "Retirada no local",
          totalAmount: data.totalAmount,
          depositPaid: Math.min(data.totalAmount, data.depositPaid),
          notes: data.notes,
          source: data.source,
        },
      }),
      ...data.items.map((it) =>
        prisma.orderItem.create({
          data: {
            orderId,
            productId: it.productId ?? null,
            itemName: it.itemName,
            sizeLabel: it.sizeLabel,
            quantity: it.quantity,
            unitPrice: it.unitPrice,
            customizationJson: JSON.stringify(it.customization ?? {}),
          },
        })
      ),
    ]);

    const created = { ...createdBase, items: createdItems };

    return NextResponse.json({ order: serializeOrder(created) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/orders error:", err);
    return NextResponse.json({ error: "Erro ao criar encomenda." }, { status: 500 });
  }
}
