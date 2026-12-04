import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import { isBillingGatewayConfigured } from "@/lib/billing";
import { getTenantBillingStateFromDb } from "@/lib/plans";
import { prisma } from "@/lib/prisma";
import { serializeOrder } from "@/lib/tenant";

const updateOrderSchema = z.object({
  status: z
    .enum(["orcamento", "confirmado", "producao", "pronto", "entregue"])
    .optional(),
  depositPaid: z.number().min(0).optional(),
  notes: z.string().optional(),
  deliveryDate: z.string().optional(),
  deliveryTime: z.string().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
    }

    const session = await requireSession(request);
    if (!session) {
      return NextResponse.json(
        { error: "Crie sua conta grátis para salvar alterações.", requiresAuth: true },
        { status: 401 }
      );
    }
    const tenant = session.tenant;
    const existing = await prisma.order.findFirst({
      where: { id, tenantId: tenant.id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Encomenda não encontrada." }, { status: 404 });
    }

    const billing = await getTenantBillingStateFromDb(
      tenant,
      isBillingGatewayConfigured()
    );
    if (billing.lockedOrderIds.includes(existing.id) && !tenant.isDemo) {
      return NextResponse.json(
        {
          error:
            "Este pedido excedeu o limite gratuito de 10 pedidos/mês. Ative 7 dias grátis para desbloquear.",
          code: "PLAN_LIMIT_REACHED",
          upgradeRequired: true,
        },
        { status: 402 }
      );
    }

    const data = parsed.data;
    const depositPaid =
      data.depositPaid !== undefined
        ? Math.min(existing.totalAmount, data.depositPaid)
        : undefined;

    const updated = await prisma.order.update({
      where: { id: existing.id },
      data: {
        ...(data.status ? { status: data.status } : {}),
        ...(depositPaid !== undefined ? { depositPaid } : {}),
        ...(data.notes !== undefined ? { notes: data.notes } : {}),
        ...(data.deliveryDate ? { deliveryDate: data.deliveryDate } : {}),
        ...(data.deliveryTime ? { deliveryTime: data.deliveryTime } : {}),
      },
      include: { items: true },
    });

    return NextResponse.json({ order: serializeOrder(updated) });
  } catch (err) {
    console.error("PATCH /api/orders/[id] error:", err);
    return NextResponse.json({ error: "Erro ao atualizar encomenda." }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await requireSession(request);
    if (!session) {
      return NextResponse.json(
        { error: "Crie sua conta grátis para salvar alterações.", requiresAuth: true },
        { status: 401 }
      );
    }
    const tenant = session.tenant;
    const existing = await prisma.order.findFirst({
      where: { id, tenantId: tenant.id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Encomenda não encontrada." }, { status: 404 });
    }

    const billing = await getTenantBillingStateFromDb(
      tenant,
      isBillingGatewayConfigured()
    );
    if (billing.lockedOrderIds.includes(existing.id) && !tenant.isDemo) {
      return NextResponse.json(
        {
          error:
            "Este pedido excedeu o limite gratuito de 10 pedidos/mês. Ative 7 dias grátis para desbloquear.",
          code: "PLAN_LIMIT_REACHED",
          upgradeRequired: true,
        },
        { status: 402 }
      );
    }

    await prisma.orderItem.deleteMany({ where: { orderId: existing.id } });
    await prisma.order.delete({ where: { id: existing.id } });
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("DELETE /api/orders/[id] error:", err);
    return NextResponse.json({ error: "Erro ao excluir encomenda." }, { status: 500 });
  }
}
