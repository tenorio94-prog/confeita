import { NextResponse } from "next/server";
import { z } from "zod";
import {
  buildSessionCookieHeader,
  createSession,
  isRequestSecure,
  verifyPassword,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { serializeTenant } from "@/lib/tenant";

const loginSchema = z.object({
  email: z.string().trim().email("Informe um e-mail válido."),
  password: z.string().min(1, "Informe sua senha.").max(128, "Senha muito longa."),
});

export async function POST(request: Request) {
  try {
    const rl = await checkRateLimit(request, {
      scope: "auth_login",
      limit: 10,
      windowSec: 900,
    });
    if (!rl.allowed) {
      return rateLimitResponse(
        rl.retryAfterSec,
        "Muitas tentativas de login. Aguarde alguns minutos antes de tentar novamente."
      );
    }

    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Informe e-mail e senha válidos." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email },
      include: { tenant: true },
    });

    if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
      return NextResponse.json(
        { error: "E-mail ou senha incorretos." },
        { status: 401 }
      );
    }

    const { rawToken } = await createSession(user.id, user.tenantId);

    const response = NextResponse.json({
      ok: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      tenant: serializeTenant(user.tenant),
    });
    response.headers.append(
      "Set-Cookie",
      buildSessionCookieHeader(rawToken, isRequestSecure(request))
    );
    return response;
  } catch (err) {
    console.error("POST /api/auth/login error:", err);
    return NextResponse.json(
      { error: "Não foi possível entrar agora." },
      { status: 500 }
    );
  }
}
