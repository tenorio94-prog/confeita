import { NextResponse } from "next/server";
import { z } from "zod";
import { generateSecureToken, sha256Hex } from "@/lib/auth";
import { isEmailConfigured, sendMagicLinkEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { APP_URL, IS_PRODUCTION } from "@/lib/site";

const magicSchema = z.object({
  email: z.string().trim().email("Informe um e-mail válido."),
});

export async function POST(request: Request) {
  try {
    const rl = await checkRateLimit(request, {
      scope: "auth_magic",
      limit: 5,
      windowSec: 900,
    });
    if (!rl.allowed) {
      return rateLimitResponse(
        rl.retryAfterSec,
        "Muitos pedidos de link por e-mail. Aguarde alguns minutos."
      );
    }

    const body = await request.json();
    const parsed = magicSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Informe um e-mail válido." },
        { status: 400 }
      );
    }

    if (!isEmailConfigured()) {
      return NextResponse.json(
        {
          error:
            "Login sem senha por e-mail ainda está sendo ativado. Use seu e-mail e senha para entrar agora.",
        },
        { status: 503 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const emailHash = (await sha256Hex(email)).slice(0, 12);
    const emailRl = await checkRateLimit(request, {
      scope: `auth_magic_em:${emailHash}`,
      limit: 3,
      windowSec: 900,
    });
    if (!emailRl.allowed) {
      return rateLimitResponse(
        emailRl.retryAfterSec,
        "Muitos pedidos de link para este e-mail. Aguarde alguns minutos."
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: { tenant: { select: { name: true } } },
    });

    const genericSuccessMessage =
      "Se este e-mail estiver cadastrado, enviamos seu link de acesso!";

    if (!user) {
      return NextResponse.json({
        ok: true,
        message: genericSuccessMessage,
      });
    }

    await prisma.verificationToken
      .deleteMany({ where: { email, purpose: "magic_login" } })
      .catch(() => undefined);

    const rawToken = generateSecureToken(32);
    const tokenHash = await sha256Hex(rawToken);
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await prisma.verificationToken.create({
      data: {
        email,
        tokenHash,
        purpose: "magic_login",
        expiresAt,
      },
    });

    const origin = IS_PRODUCTION
      ? APP_URL
      : new URL(request.url).origin || APP_URL;
    const magicUrl = `${origin}/api/auth/verify?token=${encodeURIComponent(rawToken)}`;

    const sent = await sendMagicLinkEmail({
      to: email,
      magicUrl,
      atelierName: user.tenant.name,
    });

    if (!sent.ok) {
      return NextResponse.json(
        { error: sent.error || "Não foi possível enviar o link agora." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: genericSuccessMessage,
    });
  } catch (err) {
    console.error("POST /api/auth/magic-link error:", err);
    return NextResponse.json(
      { error: "Não foi possível enviar o link de acesso agora." },
      { status: 500 }
    );
  }
}
