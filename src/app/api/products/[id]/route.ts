import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import { deleteMediaObjectByUrl } from "@/lib/media-storage";
import { prisma } from "@/lib/prisma";
import { assertSameOrigin, rejectDemoMutation } from "@/lib/security";
import { serializeProduct } from "@/lib/tenant";

const updateProductSchema = z.object({
  basePrice: z.number().positive().optional(),
  active: z.boolean().optional(),
  name: z.string().trim().min(2).optional(),
  category: z.string().trim().min(2).optional(),
  description: z.string().trim().optional(),
  imageUrl: z
    .string()
    .trim()
    .refine(
      (val) =>
        (val.startsWith("/") && !val.startsWith("//")) ||
        val.startsWith("https://"),
      "URL de imagem inválida."
    )
    .optional(),
  customizable: z.boolean().optional(),
  sortOrder: z.number().int().min(0).optional(),
  sizes: z
    .array(
      z.object({
        label: z.string().trim().min(1),
        delta: z.number(),
      })
    )
    .min(1)
    .optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const csrfError = assertSameOrigin(request);
    if (csrfError) return csrfError;

    const session = await requireSession(request);
    if (!session) {
      return NextResponse.json(
        { error: "Crie sua conta grátis para editar produtos.", requiresAuth: true },
        { status: 401 }
      );
    }
    const demoError = rejectDemoMutation(session.tenant.isDemo);
    if (demoError) return demoError;

    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
    }

    const existing = await prisma.product.findFirst({
      where: { id, tenantId: session.tenant.id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Produto não encontrado." }, { status: 404 });
    }

    const { sizes, ...rest } = parsed.data;
    const effectiveBasePrice = rest.basePrice ?? existing.basePrice;
    let existingSizes: { label: string; delta: number }[] = [];
    if (!sizes) {
      try {
        const parsedSizes = JSON.parse(existing.sizesJson);
        if (Array.isArray(parsedSizes)) {
          existingSizes = parsedSizes.filter(
            (s): s is { label: string; delta: number } =>
              Boolean(s) && typeof s.delta === "number"
          );
        }
      } catch {
        existingSizes = [];
      }
    }
    const sizesToCheck = sizes ?? existingSizes;
    if (sizesToCheck.some((s) => effectiveBasePrice + s.delta <= 0)) {
      return NextResponse.json(
        { error: "O preço final de cada tamanho deve ser maior que zero." },
        { status: 400 }
      );
    }
    const updated = await prisma.product.update({
      where: { id: existing.id },
      data: {
        ...rest,
        ...(sizes ? { sizesJson: JSON.stringify(sizes) } : {}),
      },
    });

    if (rest.imageUrl && rest.imageUrl !== existing.imageUrl) {
      const stillUsed = await prisma.product.count({
        where: {
          tenantId: session.tenant.id,
          imageUrl: existing.imageUrl,
          id: { not: existing.id },
        },
      });
      if (stillUsed === 0) {
        await deleteMediaObjectByUrl(existing.imageUrl, session.tenant.id);
      }
    }

    return NextResponse.json({ product: serializeProduct(updated) });
  } catch (err) {
    console.error("PATCH /api/products/[id] error:", err);
    return NextResponse.json({ error: "Erro ao atualizar produto." }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const csrfError = assertSameOrigin(request);
    if (csrfError) return csrfError;

    const session = await requireSession(request);
    if (!session) {
      return NextResponse.json(
        { error: "Crie sua conta grátis para excluir produtos.", requiresAuth: true },
        { status: 401 }
      );
    }
    const demoError = rejectDemoMutation(session.tenant.isDemo);
    if (demoError) return demoError;

    const { id } = await context.params;
    const existing = await prisma.product.findFirst({
      where: { id, tenantId: session.tenant.id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Produto não encontrado." }, { status: 404 });
    }

    await prisma.product.delete({ where: { id: existing.id } });
    const stillUsed = await prisma.product.count({
      where: { tenantId: session.tenant.id, imageUrl: existing.imageUrl },
    });
    if (stillUsed === 0) {
      await deleteMediaObjectByUrl(existing.imageUrl, session.tenant.id);
    }

    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("DELETE /api/products/[id] error:", err);
    return NextResponse.json({ error: "Erro ao excluir produto." }, { status: 500 });
  }
}
