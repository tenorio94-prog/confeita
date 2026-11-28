import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getActiveTenant, serializeProduct } from "@/lib/tenant";

const createProductSchema = z.object({
  name: z.string().min(2),
  category: z.string().min(2),
  description: z.string().optional().default(""),
  imageUrl: z.string().optional().default("/images/bolo-artesanal.jpg"),
  basePrice: z.number().positive(),
  customizable: z.boolean().optional().default(true),
  sizes: z
    .array(z.object({ label: z.string().min(1), delta: z.number() }))
    .optional(),
});

export async function GET() {
  try {
    const tenant = await getActiveTenant();
    const products = await prisma.product.findMany({
      where: { tenantId: tenant.id },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    return NextResponse.json({ products: products.map(serializeProduct) });
  } catch (err) {
    console.error("GET /api/products error:", err);
    return NextResponse.json({ error: "Erro ao listar produtos." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Dados de produto inválidos." }, { status: 400 });
    }
    const tenant = await getActiveTenant();
    const d = parsed.data;
    const count = await prisma.product.count({ where: { tenantId: tenant.id } });

    const created = await prisma.product.create({
      data: {
        tenantId: tenant.id,
        name: d.name.trim(),
        category: d.category,
        description: d.description.trim(),
        imageUrl: d.imageUrl,
        basePrice: d.basePrice,
        customizable: d.customizable,
        sizesJson: JSON.stringify(
          d.sizes && d.sizes.length > 0 ? d.sizes : [{ label: "Padrão", delta: 0 }]
        ),
        active: true,
        sortOrder: count + 1,
      },
    });

    return NextResponse.json({ product: serializeProduct(created) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/products error:", err);
    return NextResponse.json({ error: "Erro ao criar produto." }, { status: 500 });
  }
}
