import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializeCustomer } from "@/lib/tenant";

const createCustomerSchema = z.object({
  name: z.string().min(2),
  phone: z.string().min(8),
  address: z.string().optional().default(""),
  birthday: z.string().optional().default(""),
  tags: z.array(z.string()).optional().default([]),
  notes: z.string().optional().default(""),
});

export async function GET(request: Request) {
  try {
    const session = await requireSession(request);
    if (!session) {
      return NextResponse.json(
        { error: "Crie sua conta grátis para gerenciar clientes.", requiresAuth: true },
        { status: 401 }
      );
    }
    const tenant = session.tenant;
    const customers = await prisma.customer.findMany({
      where: { tenantId: tenant.id },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ customers: customers.map(serializeCustomer) });
  } catch (err) {
    console.error("GET /api/customers error:", err);
    return NextResponse.json({ error: "Erro ao listar clientes." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createCustomerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Informe pelo menos nome e WhatsApp válidos." },
        { status: 400 }
      );
    }

    const session = await requireSession(request);
    if (!session) {
      return NextResponse.json(
        { error: "Crie sua conta grátis para cadastrar clientes.", requiresAuth: true },
        { status: 401 }
      );
    }
    const tenant = session.tenant;
    const d = parsed.data;
    const customer = await prisma.customer.create({
      data: {
        tenantId: tenant.id,
        name: d.name.trim(),
        phone: d.phone.trim(),
        address: d.address.trim(),
        birthday: d.birthday,
        tagsJson: JSON.stringify(d.tags.length ? d.tags : ["Novo"]),
        notes: d.notes.trim(),
      },
    });

    return NextResponse.json({ customer: serializeCustomer(customer) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/customers error:", err);
    return NextResponse.json({ error: "Erro ao cadastrar cliente." }, { status: 500 });
  }
}
