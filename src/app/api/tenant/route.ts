import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getActiveTenant, serializeTenant } from "@/lib/tenant";

const updateTenantSchema = z.object({
  name: z.string().min(2).optional(),
  slug: z
    .string()
    .min(2)
    .regex(/^[a-z0-9-]+$/, "O slug deve conter apenas letras minúsculas, números e hífens.")
    .optional(),
  bio: z.string().optional(),
  whatsapp: z.string().min(8).optional(),
  pixKey: z.string().min(3).optional(),
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  dailyOrderLimit: z.number().int().min(1).max(100).optional(),
  minLeadHours: z.number().int().min(1).max(336).optional(),
  deliveryFee: z.number().min(0).optional(),
});

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const parsed = updateTenantSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Verifique os campos de configuração.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const tenant = await getActiveTenant();
    const updated = await prisma.tenant.update({
      where: { id: tenant.id },
      data: parsed.data,
    });

    return NextResponse.json({ tenant: serializeTenant(updated) });
  } catch (err) {
    console.error("PATCH /api/tenant error:", err);
    return NextResponse.json(
      { error: "Erro ao salvar configurações (verifique se o slug já está em uso)." },
      { status: 500 }
    );
  }
}
