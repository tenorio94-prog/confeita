import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const tenant = await prisma.tenant.findFirst({
      orderBy: { createdAt: "asc" },
    });

    if (!tenant) {
      return NextResponse.json(
        { error: "Nenhuma confeitaria cadastrada." },
        { status: 404 }
      );
    }

    const [products, customers, orders] = await Promise.all([
      prisma.product.findMany({
        where: { tenantId: tenant.id },
        orderBy: { createdAt: "asc" },
      }),
      prisma.customer.findMany({
        where: { tenantId: tenant.id },
        orderBy: { name: "asc" },
      }),
      prisma.order.findMany({
        where: { tenantId: tenant.id },
        include: {
          customer: true,
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  imageUrl: true,
                  category: true,
                },
              },
            },
          },
        },
        orderBy: [{ deliveryDate: "asc" }, { deliveryTime: "asc" }],
      }),
    ]);

    return NextResponse.json({ tenant, products, customers, orders });
  } catch (error) {
    console.error("GET /api/bootstrap error:", error);
    return NextResponse.json(
      { error: "Erro ao carregar dados do painel." },
      { status: 500 }
    );
  }
}
