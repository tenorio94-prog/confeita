import {
  buildSessionCookieHeader,
  createSession,
  isRequestSecure,
  sha256Hex,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const rawToken = url.searchParams.get("token") || "";

  if (!rawToken) {
    return new Response(null, {
      status: 303,
      headers: { Location: "/entrar?error=Link+inválido+ou+expirado." },
    });
  }

  try {
    const tokenHash = await sha256Hex(rawToken);
    const record = await prisma.verificationToken.findUnique({
      where: { tokenHash },
    });

    if (!record || record.expiresAt.getTime() <= Date.now()) {
      if (record) {
        await prisma.verificationToken
          .deleteMany({ where: { id: record.id } })
          .catch(() => undefined);
      }
      return new Response(null, {
        status: 303,
        headers: { Location: "/entrar?error=Link+expirado.+Solicite+um+novo+acesso." },
      });
    }

    // Consume single-use token
    await prisma.verificationToken.deleteMany({ where: { id: record.id } });

    const user = await prisma.user.findUnique({
      where: { email: record.email.toLowerCase() },
    });

    if (!user) {
      return new Response(null, {
        status: 303,
        headers: { Location: "/entrar?error=Conta+não+encontrada." },
      });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { emailVerified: new Date() },
    });

    const { rawToken: sessionToken } = await createSession(
      user.id,
      user.tenantId
    );

    const headers = new Headers();
    headers.set(
      "Location",
      "/painel?notice=Login+realizado+com+sucesso!"
    );
    headers.append(
      "Set-Cookie",
      buildSessionCookieHeader(sessionToken, isRequestSecure(request))
    );

    return new Response(null, { status: 303, headers });
  } catch (err) {
    console.error("GET /api/auth/verify error:", err);
    return new Response(null, {
      status: 303,
      headers: { Location: "/entrar?error=Não+foi+possível+validar+seu+acesso." },
    });
  }
}
