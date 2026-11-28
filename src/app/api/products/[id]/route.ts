import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getActiveTenant, serializeProduct } from "@/lib/tenant";

const updateProductSchema = z.object({
  basePrice: z.number().positive().optional(),
  active: z.boolean().optional(),
  name: z.string().min(2).optional(),
  description: z.string().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
    }

    const tenant = await getActiveTenant();
    const existing = await prisma.product.findFirst({
      where: { id, tenantId: tenant.id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Produto não encontrado." }, { status: 404 });
    }

    const updated = await prisma.product.update({
      where: { id: existing.id },
      data: parsed.data,
    });
    return NextResponse.json({ product: serializeProduct(updated) });
  } catch (err) {
    console.error("PATCH /api/products/[id] error:", err);
    return NextResponse.json({ error: "Erro ao atualizar produto." }, { status: 500 });
  }
}
