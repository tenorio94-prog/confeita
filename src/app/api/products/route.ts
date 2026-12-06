import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { assertSameOrigin, rejectDemoMutation } from "@/lib/security";
import { serializeProduct } from "@/lib/tenant";

const createProductSchema = z.object({
  name: z.string().trim().min(2),
  category: z.string().trim().min(2),
  description: z.string().optional().default(""),
  imageUrl: z
    .string()
    .trim()
    .refine(
      (val) =>
        (val.startsWith("/") && !val.startsWith("//")) ||
        val.startsWith("https://"),
      "URL de imagem inválida."
    )
    .optional()
    .default("/images/bolo-artesanal.jpg"),
  basePrice: z.number().positive(),
  customizable: z.boolean().optional().default(true),
  sizes: z
    .array(z.object({ label: z.string().trim().min(1), delta: z.number() }))
    .optional(),
});

export async function GET(request: Request) {
  try {
    const session = await requireSession(request);
    if (!session) {
      return NextResponse.json(
        { error: "Crie sua conta grátis para gerenciar produtos.", requiresAuth: true },
        { status: 401 }
      );
    }
    const tenant = session.tenant;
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
    const csrfError = assertSameOrigin(request);
    if (csrfError) return csrfError;

    const body = await request.json();
    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Dados de produto inválidos." }, { status: 400 });
    }
    const session = await requireSession(request);
    if (!session) {
      return NextResponse.json(
        { error: "Crie sua conta grátis para adicionar produtos.", requiresAuth: true },
        { status: 401 }
      );
    }
    const demoError = rejectDemoMutation(session.tenant.isDemo);
    if (demoError) return demoError;

    const tenant = session.tenant;
    const d = parsed.data;
    if (d.sizes && d.sizes.some((s) => d.basePrice + s.delta <= 0)) {
      return NextResponse.json(
        { error: "O preço final de cada tamanho deve ser maior que zero." },
        { status: 400 }
      );
    }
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
