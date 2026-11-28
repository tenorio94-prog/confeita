import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const patchOrderSchema = z.object({
  status: z
    .enum(["orcamento", "confirmado", "producao", "pronto", "entregue"])
    .optional(),
  depositPaid: z.number().min(0).optional(),
  totalAmount: z.number().min(0).optional(),
  deliveryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  deliveryTime: z.string().optional(),
  deliveryType: z.enum(["retirada", "entrega"]).optional(),
  notes: z.string().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = patchOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dados inválidos", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const order = await prisma.order.update({
      where: { id },
      data: parsed.data,
      include: {
        customer: true,
        items: {
          include: {
            product: {
              select: { id: true, imageUrl: true, category: true },
            },
          },
        },
      },
    });

    return NextResponse.json({ order });
  } catch (error) {
    console.error("PATCH /api/orders/[id] error:", error);
    return NextResponse.json(
      { error: "Erro ao atualizar encomenda." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.order.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/orders/[id] error:", error);
    return NextResponse.json(
      { error: "Erro ao excluir encomenda." },
      { status: 500 }
    );
  }
}
