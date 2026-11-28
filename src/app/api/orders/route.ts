import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const orderItemInputSchema = z.object({
  productId: z.string().nullable().optional(),
  productName: z.string().min(1),
  quantity: z.number().int().min(1).default(1),
  unitPrice: z.number().min(0),
  customizationJson: z.string().optional().default("{}"),
});

const createOrderSchema = z.object({
  tenantId: z.string().optional(),
  customerId: z.string().optional(),
  newCustomer: z
    .object({
      name: z.string().min(2),
      whatsapp: z.string().min(8),
      address: z.string().optional().default(""),
      allergies: z.string().optional().default(""),
    })
    .optional(),
  status: z
    .enum(["orcamento", "confirmado", "producao", "pronto", "entregue"])
    .optional()
    .default("orcamento"),
  deliveryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  deliveryTime: z.string().default("14:00"),
  deliveryType: z.enum(["retirada", "entrega"]).default("retirada"),
  totalAmount: z.number().min(0),
  depositPaid: z.number().min(0).optional().default(0),
  notes: z.string().optional().default(""),
  source: z.enum(["painel", "catalogo"]).optional().default("painel"),
  items: z.array(orderItemInputSchema).min(1),
});

export async function GET() {
  try {
    const tenant = await prisma.tenant.findFirst({
      orderBy: { createdAt: "asc" },
    });
    if (!tenant) {
      return NextResponse.json({ orders: [] });
    }

    const orders = await prisma.order.findMany({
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
    });

    return NextResponse.json({ orders });
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return NextResponse.json(
      { error: "Erro ao listar encomendas." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dados inválidos", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const tenant = data.tenantId
      ? await prisma.tenant.findUnique({ where: { id: data.tenantId } })
      : await prisma.tenant.findFirst({ orderBy: { createdAt: "asc" } });

    if (!tenant) {
      return NextResponse.json(
        { error: "Confeitaria não encontrada." },
        { status: 404 }
      );
    }

    const order = await prisma.$transaction(async (tx) => {
      let customerId = data.customerId;

      if (!customerId && data.newCustomer) {
        const createdCustomer = await tx.customer.create({
          data: {
            tenantId: tenant.id,
            name: data.newCustomer.name.trim(),
            whatsapp: data.newCustomer.whatsapp.trim(),
            address: data.newCustomer.address ?? "",
            allergies: data.newCustomer.allergies ?? "",
          },
        });
        customerId = createdCustomer.id;
      }

      if (!customerId) {
        throw new Error("CUSTOMER_REQUIRED");
      }

      const updatedTenant = await tx.tenant.update({
        where: { id: tenant.id },
        data: { nextOrderSeq: { increment: 1 } },
      });

      const seqNumber = updatedTenant.nextOrderSeq - 1;
      const code = `#CF-${seqNumber}`;

      return tx.order.create({
        data: {
          tenantId: tenant.id,
          customerId,
          code,
          status: data.status,
          deliveryDate: data.deliveryDate,
          deliveryTime: data.deliveryTime,
          deliveryType: data.deliveryType,
          totalAmount: data.totalAmount,
          depositPaid: data.depositPaid,
          notes: data.notes,
          source: data.source,
          items: {
            create: data.items.map((item) => ({
              tenantId: tenant.id,
              productId: item.productId || null,
              productName: item.productName,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              customizationJson: item.customizationJson || "{}",
            })),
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

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "CUSTOMER_REQUIRED") {
      return NextResponse.json(
        { error: "Selecione ou cadastre um cliente para a encomenda." },
        { status: 400 }
      );
    }
    console.error("POST /api/orders error:", error);
    return NextResponse.json(
      { error: "Erro ao criar encomenda." },
      { status: 500 }
    );
  }
}
