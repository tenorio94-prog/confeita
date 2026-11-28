import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const createCustomerSchema = z.object({
  tenantId: z.string().optional(),
  name: z.string().min(2),
  whatsapp: z.string().min(8),
  email: z.string().optional().nullable(),
  tags: z.string().optional().default(""),
  birthday: z.string().optional().nullable(),
  address: z.string().optional().default(""),
  allergies: z.string().optional().default(""),
  notes: z.string().optional().default(""),
});

export async function GET() {
  try {
    const tenant = await prisma.tenant.findFirst({
      orderBy: { createdAt: "asc" },
    });
    if (!tenant) return NextResponse.json({ customers: [] });

    const customers = await prisma.customer.findMany({
      where: { tenantId: tenant.id },
      orderBy: { name: "asc" },
    });

    return NextResponse.json({ customers });
  } catch (error) {
    console.error("GET /api/customers error:", error);
    return NextResponse.json(
      { error: "Erro ao listar clientes." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createCustomerSchema.safeParse(body);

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

    const customer = await prisma.customer.create({
      data: {
        tenantId: tenant.id,
        name: data.name.trim(),
        whatsapp: data.whatsapp.trim(),
        email: data.email || null,
        tags: data.tags ?? "",
        birthday: data.birthday || null,
        address: data.address ?? "",
        allergies: data.allergies ?? "",
        notes: data.notes ?? "",
      },
    });

    return NextResponse.json({ customer }, { status: 201 });
  } catch (error) {
    console.error("POST /api/customers error:", error);
    return NextResponse.json(
      { error: "Erro ao cadastrar cliente." },
      { status: 500 }
    );
  }
}
