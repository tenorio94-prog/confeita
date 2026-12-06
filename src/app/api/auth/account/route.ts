import { NextResponse } from "next/server";
import { z } from "zod";
import {
  buildClearSessionCookieHeader,
  hashPassword,
  isRequestSecure,
  requireSession,
  verifyPassword,
} from "@/lib/auth";
import { deleteMediaObjectByUrl } from "@/lib/media-storage";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { assertSameOrigin } from "@/lib/security";

const optionalTrimmed = (minLen: number, maxLen: number, msg: string) =>
  z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    z.string().trim().min(minLen, msg).max(maxLen).optional()
  );

const accountSchema = z.object({
  name: optionalTrimmed(2, 80, "Informe seu nome (mínimo 2 letras)."),
  currentPassword: z.preprocess(
    (v) => (typeof v === "string" && v === "" ? undefined : v),
    z.string().max(120).optional()
  ),
  newPassword: z.preprocess(
    (v) => (typeof v === "string" && v === "" ? undefined : v),
    z
      .string()
      .min(6, "A nova senha deve ter pelo menos 6 caracteres.")
      .max(120)
      .optional()
  ),
});

export async function PATCH(request: Request) {
  try {
    const csrfError = assertSameOrigin(request);
    if (csrfError) return csrfError;

    const rl = await checkRateLimit(request, {
      scope: "auth_account",
      limit: 15,
      windowSec: 3600,
    });
    if (!rl.allowed) {
      return rateLimitResponse(
        rl.retryAfterSec,
        "Muitas alterações de conta em pouco tempo. Aguarde alguns minutos."
      );
    }

    const session = await requireSession(request);
    if (!session) {
      return NextResponse.json(
        { error: "Faça login para editar seus dados." },
        { status: 401 }
      );
    }

    if (session.tenant.isDemo) {
      return NextResponse.json(
        { error: "Crie sua conta gratuita para editar seus dados." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const parsed = accountSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Verifique os dados informados.",
        },
        { status: 400 }
      );
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        passwordHash: true,
      },
    });
    if (!dbUser) {
      return NextResponse.json(
        { error: "Conta não encontrada." },
        { status: 404 }
      );
    }

    const { name, currentPassword, newPassword } = parsed.data;
    const updateData: { name?: string; passwordHash?: string } = {};

    if (name && name !== dbUser.name) {
      updateData.name = name;
    }

    if (newPassword) {
      if (dbUser.passwordHash) {
        if (
          !currentPassword ||
          !(await verifyPassword(currentPassword, dbUser.passwordHash))
        ) {
          return NextResponse.json(
            { error: "Senha atual incorreta." },
            { status: 400 }
          );
        }
      }
      updateData.passwordHash = await hashPassword(newPassword);
    }

    if (!updateData.name && !updateData.passwordHash) {
      return NextResponse.json({
        ok: true,
        user: {
          id: dbUser.id,
          name: dbUser.name,
          email: dbUser.email,
          role: dbUser.role,
          hasPassword: Boolean(dbUser.passwordHash),
        },
        message: "Nenhuma alteração pendente.",
      });
    }

    const updated = await prisma.user.update({
      where: { id: dbUser.id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        passwordHash: true,
      },
    });

    if (updateData.passwordHash) {
      await prisma.session
        .deleteMany({
          where: { userId: dbUser.id, id: { not: session.sessionId } },
        })
        .catch(() => undefined);
    }

    const message =
      updateData.passwordHash && updateData.name
        ? "Senha e dados da conta atualizados!"
        : updateData.passwordHash
        ? "Senha atualizada com sucesso!"
        : "Dados da conta atualizados!";

    return NextResponse.json({
      ok: true,
      user: {
        id: updated.id,
        name: updated.name,
        email: updated.email,
        role: updated.role,
        hasPassword: Boolean(updated.passwordHash),
      },
      message,
    });
  } catch (err) {
    console.error("PATCH /api/auth/account error:", err);
    return NextResponse.json(
      { error: "Não foi possível atualizar sua conta agora." },
      { status: 500 }
    );
  }
}

const deleteAccountSchema = z.object({
  currentPassword: z.string().max(128).optional(),
  confirmation: z.string().trim().max(40).optional(),
});

export async function DELETE(request: Request) {
  try {
    const csrfError = assertSameOrigin(request);
    if (csrfError) return csrfError;

    const rl = await checkRateLimit(request, {
      scope: "auth_account_delete",
      limit: 5,
      windowSec: 3600,
    });
    if (!rl.allowed) {
      return rateLimitResponse(
        rl.retryAfterSec,
        "Muitas tentativas de exclusão. Aguarde alguns minutos."
      );
    }

    const session = await requireSession(request);
    if (!session) {
      return NextResponse.json(
        { error: "Faça login para excluir sua conta." },
        { status: 401 }
      );
    }

    if (session.tenant.isDemo) {
      return NextResponse.json(
        { error: "A conta de demonstração não pode ser excluída." },
        { status: 400 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const parsed = deleteAccountSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dados inválidos para exclusão." },
        { status: 400 }
      );
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        email: true,
        passwordHash: true,
        tenantId: true,
      },
    });
    if (!dbUser) {
      return NextResponse.json(
        { error: "Conta não encontrada." },
        { status: 404 }
      );
    }

    if (dbUser.passwordHash) {
      if (
        !parsed.data.currentPassword ||
        !(await verifyPassword(parsed.data.currentPassword, dbUser.passwordHash))
      ) {
        return NextResponse.json(
          { error: "Senha atual incorreta." },
          { status: 400 }
        );
      }
    } else {
      if ((parsed.data.confirmation || "").trim().toUpperCase() !== "EXCLUIR") {
        return NextResponse.json(
          { error: 'Digite "EXCLUIR" para confirmar a exclusão da conta.' },
          { status: 400 }
        );
      }
    }

    const [tenantMedia, productsMedia, assets] = await Promise.all([
      prisma.tenant.findUnique({
        where: { id: dbUser.tenantId },
        select: { avatarUrl: true, coverUrl: true },
      }),
      prisma.product.findMany({
        where: { tenantId: dbUser.tenantId },
        select: { imageUrl: true },
      }),
      prisma.mediaAsset.findMany({
        where: { tenantId: dbUser.tenantId },
        select: { key: true },
      }),
    ]);

    const urlsToClean = new Set<string>();
    if (tenantMedia?.avatarUrl) urlsToClean.add(tenantMedia.avatarUrl);
    if (tenantMedia?.coverUrl) urlsToClean.add(tenantMedia.coverUrl);
    for (const p of productsMedia) {
      if (p.imageUrl) urlsToClean.add(p.imageUrl);
    }
    for (const a of assets) {
      if (a.key) urlsToClean.add(`/api/media/${a.key}`);
    }
    for (const url of urlsToClean) {
      await deleteMediaObjectByUrl(url, dbUser.tenantId);
    }

    await prisma.tenant.delete({ where: { id: dbUser.tenantId } });
    await prisma.verificationToken
      .deleteMany({ where: { email: dbUser.email.toLowerCase() } })
      .catch(() => undefined);

    const response = NextResponse.json({ ok: true });
    response.headers.append(
      "Set-Cookie",
      buildClearSessionCookieHeader(isRequestSecure(request))
    );
    return response;
  } catch (err) {
    console.error("DELETE /api/auth/account error:", err);
    return NextResponse.json(
      { error: "Não foi possível excluir sua conta agora." },
      { status: 500 }
    );
  }
}
