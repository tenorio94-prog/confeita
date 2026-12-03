import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { validateSlugFormat } from "@/lib/slugs";
import { serializeTenant } from "@/lib/tenant";

const updateTenantSchema = z.object({
  name: z.string().trim().min(2).optional(),
  slug: z.string().trim().min(3).optional(),
  bio: z.string().optional(),
  whatsapp: z.string().trim().min(8).optional(),
  pixKey: z.string().trim().min(3).optional(),
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  dailyOrderLimit: z.number().int().min(1).max(100).optional(),
  minLeadHours: z.number().int().min(1).max(336).optional(),
  deliveryFee: z.number().min(0).optional(),
  avatarUrl: z
    .string()
    .trim()
    .refine(
      (val) => val.startsWith("/") || val.startsWith("https://"),
      "URL de avatar inválida."
    )
    .optional(),
  coverUrl: z
    .string()
    .trim()
    .refine(
      (val) => val.startsWith("/") || val.startsWith("https://"),
      "URL de capa inválida."
    )
    .optional(),
});

export async function PATCH(request: Request) {
  try {
    const session = await requireSession(request);
    if (!session) {
      return NextResponse.json(
        { error: "Crie sua conta grátis para salvar configurações.", requiresAuth: true },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = updateTenantSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Verifique os campos de configuração.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = { ...parsed.data };
    if (data.slug !== undefined) {
      const slugCheck = validateSlugFormat(data.slug);
      if (!slugCheck.ok) {
        return NextResponse.json({ error: slugCheck.reason }, { status: 400 });
      }
      const existingSlug = await prisma.tenant.findUnique({
        where: { slug: slugCheck.slug },
        select: { id: true },
      });
      if (existingSlug && existingSlug.id !== session.tenant.id) {
        return NextResponse.json(
          { error: "Esse link já está em uso por outra confeitaria." },
          { status: 409 }
        );
      }
      data.slug = slugCheck.slug;
    }

    const updated = await prisma.tenant.update({
      where: { id: session.tenant.id },
      data,
    });

    return NextResponse.json({ tenant: serializeTenant(updated) });
  } catch (err) {
    console.error("PATCH /api/tenant error:", err);
    return NextResponse.json(
      { error: "Erro ao salvar configurações." },
      { status: 500 }
    );
  }
}
