import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import { isBillingGatewayConfigured } from "@/lib/billing";
import { getTenantBillingStateFromDb } from "@/lib/plans";
import { prisma } from "@/lib/prisma";
import {
  assertSameOrigin,
  isValidCalendarDateISO,
  isValidTime24h,
  rejectDemoMutation,
} from "@/lib/security";
import { serializeOrder } from "@/lib/tenant";

const updateOrderSchema = z.object({
  status: z
    .enum(["orcamento", "confirmado", "producao", "pronto", "entregue", "cancelado"])
    .optional(),
  depositPaid: z.number().min(0).optional(),
  totalAmount: z.number().positive().max(1_000_000).optional(),
  notes: z.string().max(1000).optional(),
  deliveryDate: z
    .string()
    .refine(isValidCalendarDateISO, "Data inválida.")
    .optional(),
  deliveryTime: z
    .string()
    .refine(isValidTime24h, "Horário inválido.")
    .optional(),
  deliveryType: z.enum(["retirada", "entrega"]).optional(),
  address: z.string().trim().max(250).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const csrfError = assertSameOrigin(request);
    if (csrfError) return csrfError;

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
    const demoError = rejectDemoMutation(session.tenant.isDemo);
    if (demoError) return demoError;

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
    const effectiveTotal = data.totalAmount ?? existing.totalAmount;
    const depositPaid =
      data.depositPaid !== undefined
        ? Math.min(effectiveTotal, data.depositPaid)
        : data.totalAmount !== undefined && existing.depositPaid > effectiveTotal
        ? effectiveTotal
        : undefined;
    const effectiveAddress =
      data.address !== undefined
        ? data.address
        : data.deliveryType === "retirada"
        ? "Retirada no local"
        : undefined;

    const updated = await prisma.order.update({
      where: { id: existing.id },
      data: {
        ...(data.status ? { status: data.status } : {}),
        ...(data.totalAmount !== undefined ? { totalAmount: data.totalAmount } : {}),
        ...(depositPaid !== undefined ? { depositPaid } : {}),
        ...(data.notes !== undefined ? { notes: data.notes } : {}),
        ...(data.deliveryDate ? { deliveryDate: data.deliveryDate } : {}),
        ...(data.deliveryTime ? { deliveryTime: data.deliveryTime } : {}),
        ...(data.deliveryType ? { deliveryType: data.deliveryType } : {}),
        ...(effectiveAddress !== undefined ? { address: effectiveAddress } : {}),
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
    const csrfError = assertSameOrigin(request);
    if (csrfError) return csrfError;

    const { id } = await context.params;
    const session = await requireSession(request);
    if (!session) {
      return NextResponse.json(
        { error: "Crie sua conta grátis para salvar alterações.", requiresAuth: true },
        { status: 401 }
      );
    }
    const demoError = rejectDemoMutation(session.tenant.isDemo);
    if (demoError) return demoError;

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
