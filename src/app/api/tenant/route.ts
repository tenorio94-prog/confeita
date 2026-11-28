import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const patchTenantSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2).optional(),
  slug: z
    .string()
    .min(3)
    .regex(/^[a-z0-9-]+$/, "Use apenas letras minúsculas, números e hífen.")
    .optional(),
  bio: z.string().optional(),
  whatsapp: z.string().min(8).optional(),
  pixKey: z.string().optional(),
  primaryColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .optional(),
  dailyOrderLimit: z.number().int().min(1).max(50).optional(),
  minLeadHours: z.number().int().min(0).max(360).optional(),
  deliveryFee: z.number().min(0).optional(),
});

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const parsed = patchTenantSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dados inválidos", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { id, ...updates } = parsed.data;
    const current = id
      ? await prisma.tenant.findUnique({ where: { id } })
      : await prisma.tenant.findFirst({ orderBy: { createdAt: "asc" } });

    if (!current) {
      return NextResponse.json(
        { error: "Confeitaria não encontrada." },
        { status: 404 }
      );
    }

    if (updates.slug && updates.slug !== current.slug) {
      const collision = await prisma.tenant.findUnique({
        where: { slug: updates.slug },
      });
      if (collision) {
        return NextResponse.json(
          { error: "Esse link de catálogo já está em uso." },
          { status: 409 }
        );
      }
    }

    const tenant = await prisma.tenant.update({
      where: { id: current.id },
      data: updates,
    });

    return NextResponse.json({ tenant });
  } catch (error) {
    console.error("PATCH /api/tenant error:", error);
    return NextResponse.json(
      { error: "Erro ao atualizar configurações da loja." },
      { status: 500 }
    );
  }
}
