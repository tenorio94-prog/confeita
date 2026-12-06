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

const updateCustomerSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  phone: z.string().trim().min(8).max(30).optional(),
  address: z.string().trim().max(250).optional(),
  birthday: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || isValidCalendarDateISO(v),
      "Data de aniversário inválida."
    )
    .optional(),
  tags: z.array(z.string().trim().max(30)).max(15).optional(),
  notes: z.string().trim().max(1000).optional(),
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
        { error: "Crie sua conta grátis para editar clientes.", requiresAuth: true },
        { status: 401 }
      );
    }
    const demoError = rejectDemoMutation(session.tenant.isDemo);
    if (demoError) return demoError;

    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateCustomerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Verifique os dados da cliente." },
        { status: 400 }
      );
    }

    const existing = await prisma.customer.findFirst({
      where: { id, tenantId: session.tenant.id },
    });
    if (!existing) {
      return NextResponse.json(
        { error: "Cliente não encontrada." },
        { status: 404 }
      );
    }

    const d = parsed.data;
    if (d.phone && d.phone !== existing.phone) {
      const duplicate = await findCustomerByPhone(session.tenant.id, d.phone);
      if (duplicate && duplicate.id !== existing.id) {
        return NextResponse.json(
          { error: "Outra cliente já usa este WhatsApp." },
          { status: 409 }
        );
      }
    }

    const updated = await prisma.customer.update({
      where: { id: existing.id },
      data: {
        ...(d.name !== undefined ? { name: d.name } : {}),
        ...(d.phone !== undefined ? { phone: d.phone } : {}),
        ...(d.address !== undefined ? { address: d.address } : {}),
        ...(d.birthday !== undefined ? { birthday: d.birthday } : {}),
        ...(d.tags !== undefined
          ? { tagsJson: JSON.stringify(d.tags.filter(Boolean)) }
          : {}),
        ...(d.notes !== undefined ? { notes: d.notes } : {}),
      },
    });

    return NextResponse.json({ customer: serializeCustomer(updated) });
  } catch (err) {
    console.error("PATCH /api/customers/[id] error:", err);
    return NextResponse.json(
      { error: "Erro ao atualizar cliente." },
      { status: 500 }
    );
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
        { error: "Crie sua conta grátis para excluir clientes.", requiresAuth: true },
        { status: 401 }
      );
    }
    const demoError = rejectDemoMutation(session.tenant.isDemo);
    if (demoError) return demoError;

    const { id } = await context.params;
    const existing = await prisma.customer.findFirst({
      where: { id, tenantId: session.tenant.id },
    });
    if (!existing) {
      return NextResponse.json(
        { error: "Cliente não encontrada." },
        { status: 404 }
      );
    }

    const orderCount = await prisma.order.count({
      where: { tenantId: session.tenant.id, customerId: existing.id },
    });
    const force = new URL(request.url).searchParams.get("force") === "1";

    if (orderCount > 0 && !force) {
      return NextResponse.json(
        {
          error: `Esta cliente tem ${orderCount} pedido(s) no histórico. Confirme para apagar cliente e pedidos.`,
          orderCount,
          requiresForce: true,
        },
        { status: 409 }
      );
    }

    await prisma.customer.delete({ where: { id: existing.id } });
    return NextResponse.json({
      deleted: true,
      deletedOrderCount: orderCount,
    });
  } catch (err) {
    console.error("DELETE /api/customers/[id] error:", err);
    return NextResponse.json(
      { error: "Erro ao excluir cliente." },
      { status: 500 }
    );
  }
}
