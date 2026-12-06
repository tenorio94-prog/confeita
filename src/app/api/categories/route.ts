import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { assertSameOrigin, rejectDemoMutation } from "@/lib/security";
import { serializeTenant } from "@/lib/tenant";
import { getTenantCategories } from "@/lib/tenant-config";

const categoryActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("create"),
    name: z.string().trim().min(2).max(40),
  }),
  z.object({
    action: z.literal("rename"),
    oldName: z.string().trim().min(1).max(40),
    newName: z.string().trim().min(2).max(40),
  }),
  z.object({
    action: z.literal("delete"),
    name: z.string().trim().min(1).max(40),
    moveTo: z.string().trim().min(1).max(40).optional(),
  }),
  z.object({
    action: z.literal("reorder"),
    categories: z.array(z.string().trim().min(1).max(40)).min(1).max(20),
  }),
]);

export async function POST(request: Request) {
  try {
    const csrfError = assertSameOrigin(request);
    if (csrfError) return csrfError;

    const session = await requireSession(request);
    if (!session) {
      return NextResponse.json(
        { error: "Crie sua conta grátis para gerenciar categorias.", requiresAuth: true },
        { status: 401 }
      );
    }
    const demoError = rejectDemoMutation(session.tenant.isDemo);
    if (demoError) return demoError;

    const body = await request.json();
    const parsed = categoryActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Informe um nome válido para a categoria." },
        { status: 400 }
      );
    }

    const tenantId = session.tenant.id;
    const products = await prisma.product.findMany({
      where: { tenantId },
      select: { id: true, category: true },
    });
    const current = getTenantCategories(session.tenant, products);
    const data = parsed.data;

    if (data.action === "create") {
      const cleanName = data.name.trim();
      if (cleanName.toLowerCase() === "todos") {
        return NextResponse.json(
          { error: '"Todos" já existe automaticamente na loja.' },
          { status: 400 }
        );
      }
      if (current.some((c) => c.toLowerCase() === cleanName.toLowerCase())) {
        return NextResponse.json(
          { error: `A categoria "${cleanName}" já existe.` },
          { status: 409 }
        );
      }
      const next = [...current, cleanName];
      const updated = await prisma.tenant.update({
        where: { id: tenantId },
        data: { categoriesJson: JSON.stringify(next) },
      });
      return NextResponse.json({
        tenant: serializeTenant(updated),
        categories: next,
      });
    }

    if (data.action === "rename") {
      const oldClean = data.oldName.trim();
      const newClean = data.newName.trim();
      if (newClean.toLowerCase() === "todos") {
        return NextResponse.json(
          { error: 'Não é possível usar o nome "Todos".' },
          { status: 400 }
        );
      }
      const duplicate = current.find(
        (c) =>
          c.toLowerCase() === newClean.toLowerCase() &&
          c.toLowerCase() !== oldClean.toLowerCase()
      );
      if (duplicate) {
        return NextResponse.json(
          { error: `Já existe uma categoria chamada "${duplicate}".` },
          { status: 409 }
        );
      }

      const next = current.map((c) => (c === oldClean ? newClean : c));
      if (!next.includes(newClean)) next.push(newClean);

      const moveResult = await prisma.product.updateMany({
        where: { tenantId, category: oldClean },
        data: { category: newClean },
      });
      const updated = await prisma.tenant.update({
        where: { id: tenantId },
        data: { categoriesJson: JSON.stringify(next) },
      });

      return NextResponse.json({
        tenant: serializeTenant(updated),
        categories: next,
        updatedCount: moveResult.count,
      });
    }

    if (data.action === "delete") {
      const target = data.name.trim();
      const remaining = current.filter((c) => c !== target);
      const countInTarget = products.filter((p) => p.category === target).length;

      if (remaining.length === 0 && countInTarget > 0) {
        return NextResponse.json(
          {
            error: "Você precisa manter ao menos 1 categoria enquanto houver produtos.",
            productCount: countInTarget,
          },
          { status: 400 }
        );
      }

      let movedCount = 0;
      if (countInTarget > 0) {
        const moveTo = (data.moveTo || "").trim();
        if (!moveTo || moveTo === target || !remaining.includes(moveTo)) {
          return NextResponse.json(
            {
              error: `Escolha para qual categoria mover os ${countInTarget} produto(s).`,
              productCount: countInTarget,
            },
            { status: 400 }
          );
        }
        const moved = await prisma.product.updateMany({
          where: { tenantId, category: target },
          data: { category: moveTo },
        });
        movedCount = moved.count;
      }

      const updated = await prisma.tenant.update({
        where: { id: tenantId },
        data: { categoriesJson: JSON.stringify(remaining) },
      });
      return NextResponse.json({
        tenant: serializeTenant(updated),
        categories: remaining,
        movedCount,
      });
    }

    // reorder
    const deduped: string[] = [];
    const seen = new Set<string>();
    for (const item of data.categories) {
      const key = item.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        deduped.push(item);
      }
    }
    const updated = await prisma.tenant.update({
      where: { id: tenantId },
      data: { categoriesJson: JSON.stringify(deduped) },
    });
    return NextResponse.json({
      tenant: serializeTenant(updated),
      categories: deduped,
    });
  } catch (err) {
    console.error("POST /api/categories error:", err);
    return NextResponse.json(
      { error: "Não foi possível atualizar as categorias agora." },
      { status: 500 }
    );
  }
}
