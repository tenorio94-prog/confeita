import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const createProductSchema = z.object({
  tenantId: z.string().optional(),
  name: z.string().min(2),
  description: z.string().optional().default(""),
  category: z.string().min(2),
  imageUrl: z.string().min(1).default("/images/bolo-morangos.png"),
  basePrice: z.number().min(0),
  customizable: z.boolean().optional().default(true),
  sizesJson: z.string().optional().default("[]"),
  active: z.boolean().optional().default(true),
});

export async function GET() {
  try {
    const tenant = await prisma.tenant.findFirst({
      orderBy: { createdAt: "asc" },
    });
    if (!tenant) return NextResponse.json({ products: [] });

    const products = await prisma.product.findMany({
      where: { tenantId: tenant.id },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({ products });
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json(
      { error: "Erro ao listar produtos." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createProductSchema.safeParse(body);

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

    const product = await prisma.product.create({
      data: {
        tenantId: tenant.id,
        name: data.name.trim(),
        description: data.description ?? "",
        category: data.category.trim(),
        imageUrl: data.imageUrl,
        basePrice: data.basePrice,
        customizable: data.customizable,
        sizesJson: data.sizesJson,
        active: data.active,
      },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("POST /api/products error:", error);
    return NextResponse.json(
      { error: "Erro ao criar produto." },
      { status: 500 }
    );
  }
}
