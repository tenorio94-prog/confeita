import {
  buildSessionCookieHeader,
  createSession,
  isRequestSecure,
  sha256Hex,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";

function redirectWithNoStore(location: string, extraCookie?: string): Response {
  const headers = new Headers();
  headers.set("Location", location);
  headers.set("Cache-Control", "no-store");
  if (extraCookie) {
    headers.append("Set-Cookie", extraCookie);
  }
  return new Response(null, { status: 303, headers });
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const rawToken = url.searchParams.get("token") || "";

  const rl = await checkRateLimit(request, {
    scope: "auth_verify",
    limit: 20,
    windowSec: 900,
  });
  if (!rl.allowed) {
    return redirectWithNoStore(
      "/entrar?error=Muitas+tentativas.+Aguarde+alguns+minutos."
    );
  }

  if (!rawToken) {
    return redirectWithNoStore("/entrar?error=Link+inválido+ou+expirado.");
  }

  try {
    const tokenHash = await sha256Hex(rawToken);
    const record = await prisma.verificationToken.findUnique({
      where: { tokenHash },
    });

    if (
      !record ||
      record.purpose !== "magic_login" ||
      record.expiresAt.getTime() <= Date.now()
    ) {
      if (record) {
        await prisma.verificationToken
          .deleteMany({ where: { id: record.id } })
          .catch(() => undefined);
      }
      return redirectWithNoStore(
        "/entrar?error=Link+expirado.+Solicite+um+novo+acesso."
      );
    }

    // Consume single-use token atomically
    const consumed = await prisma.verificationToken.deleteMany({
      where: {
        id: record.id,
        purpose: "magic_login",
        expiresAt: { gt: new Date() },
      },
    });
    if (consumed.count !== 1) {
      return redirectWithNoStore(
        "/entrar?error=Link+expirado+ou+já+utilizado.+Solicite+um+novo+acesso."
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: record.email.toLowerCase() },
    });

    if (!user) {
      return redirectWithNoStore("/entrar?error=Conta+não+encontrada.");
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { emailVerified: new Date() },
    });

    const { rawToken: sessionToken } = await createSession(
      user.id,
      user.tenantId
    );

    return redirectWithNoStore(
      "/painel?notice=Login+realizado+com+sucesso!",
      buildSessionCookieHeader(sessionToken, isRequestSecure(request))
    );
  } catch (err) {
    console.error("GET /api/auth/verify error:", err);
    return redirectWithNoStore(
      "/entrar?error=Não+foi+possível+validar+seu+acesso."
    );
  }
}
