import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import { findCustomerByPhone } from "@/lib/customer-lookup";
import { prisma } from "@/lib/prisma";
import {
  assertSameOrigin,
  isValidCalendarDateISO,
  rejectDemoMutation,
} from "@/lib/security";
import { serializeCustomer } from "@/lib/tenant";

const createCustomerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(8).max(30),
  address: z.string().trim().max(250).optional().default(""),
  birthday: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || isValidCalendarDateISO(v),
      "Data de aniversário inválida."
    )
    .optional()
    .default(""),
  tags: z.array(z.string().trim().max(30)).max(15).optional().default([]),
  notes: z.string().trim().max(1000).optional().default(""),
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
    const csrfError = assertSameOrigin(request);
    if (csrfError) return csrfError;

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
    const demoError = rejectDemoMutation(session.tenant.isDemo);
    if (demoError) return demoError;

    const tenant = session.tenant;
    const d = parsed.data;
    const existing = await findCustomerByPhone(tenant.id, d.phone);
    if (existing) {
      return NextResponse.json(
        {
          error: "Já existe uma cliente cadastrada com este WhatsApp.",
          existingCustomer: existing,
        },
        { status: 409 }
      );
    }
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
