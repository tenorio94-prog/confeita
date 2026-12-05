import {
  buildSessionCookieHeader,
  createSession,
  isRequestSecure,
} from "@/lib/auth";
import {
  buildClearOAuthStateCookieHeader,
  decodeOAuthCookieState,
  findUniqueAvailableSlug,
  getGoogleOAuthConfig,
  isGoogleAuthConfigured,
  OAUTH_STATE_COOKIE_NAME,
  parseCookieValue,
} from "@/lib/google-auth";
import { computeTenantBillingSummary } from "@/lib/plans";
import { prisma } from "@/lib/prisma";
import {
  buildPromoTenantUpgradeData,
  validatePromoCoupon,
} from "@/lib/promo-coupons";
import { APP_URL } from "@/lib/site";
import { createStarterMenuForTenant } from "@/lib/starter-menu";

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin = url.origin || APP_URL;
  const secure = isRequestSecure(request);

  function redirectWithError(message: string): Response {
    const headers = new Headers();
    headers.set(
      "Location",
      `${origin}/entrar?error=${encodeURIComponent(message)}`
    );
    headers.set("Set-Cookie", buildClearOAuthStateCookieHeader(secure));
    return new Response(null, { status: 302, headers });
  }

  if (!isGoogleAuthConfigured()) {
    return redirectWithError(
      "Cadastro com Google ainda está sendo ativado. Use e-mail e senha."
    );
  }

  const oauthError = url.searchParams.get("error");
  if (oauthError) {
    return redirectWithError("Entrada com Google cancelada.");
  }

  const code = url.searchParams.get("code") || "";
  const state = url.searchParams.get("state") || "";
  const rawCookie = parseCookieValue(
    request.headers.get("cookie"),
    OAUTH_STATE_COOKIE_NAME
  );
  const savedState = decodeOAuthCookieState(rawCookie);

  if (
    !code ||
    !state ||
    !savedState ||
    !constantTimeEqual(savedState.state, state)
  ) {
    return redirectWithError("Sessão de login expirada. Tente novamente.");
  }

  try {
    const { clientId, clientSecret } = getGoogleOAuthConfig();
    const redirectUri = `${origin}/api/auth/google/callback`;

    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
        code_verifier: savedState.codeVerifier,
      }).toString(),
    });

    if (!tokenRes.ok) {
      console.error("Google token exchange failed:", tokenRes.status);
      return redirectWithError(
        "Não foi possível validar sua conta Google. Tente novamente."
      );
    }

    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      return redirectWithError(
        "Não foi possível concluir o acesso com Google."
      );
    }

    const userRes = await fetch(
      "https://openidconnect.googleapis.com/v1/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      }
    );

    if (!userRes.ok) {
      return redirectWithError("Não foi possível ler seu perfil do Google.");
    }

    const profile = (await userRes.json()) as {
      email?: string;
      email_verified?: boolean;
      name?: string;
      picture?: string;
    };

    if (!profile.email || profile.email_verified !== true) {
      return redirectWithError(
        "Sua conta Google precisa ter um e-mail verificado."
      );
    }

    const email = profile.email.trim().toLowerCase();
    const promoResult = savedState.promoCode
      ? validatePromoCoupon(savedState.promoCode)
      : null;
    const validCoupon =
      promoResult && promoResult.valid ? promoResult.coupon : null;

    const existingUser = await prisma.user.findUnique({
      where: { email },
      include: { tenant: true },
    });

    if (existingUser) {
      if (!existingUser.emailVerified) {
        await prisma.user.update({
          where: { id: existingUser.id },
          data: { emailVerified: new Date(), passwordHash: null },
        });
        await prisma.session.deleteMany({
          where: { userId: existingUser.id },
        });
      }

      let targetUrl = `${origin}/painel`;
      if (
        validCoupon &&
        !existingUser.tenant.isDemo &&
        existingUser.tenant.trialEndsAt === null &&
        !computeTenantBillingSummary(existingUser.tenant, [], false).isUnlimited
      ) {
        await prisma.tenant.update({
          where: { id: existingUser.tenantId },
          data: buildPromoTenantUpgradeData(validCoupon),
        });
        try {
          await prisma.analyticsEvent.create({
            data: {
              event: "resgatou_cupom",
              slug: existingUser.tenant.slug,
              metaJson: JSON.stringify({
                code: validCoupon.code,
                days: validCoupon.durationDays,
                mode: "google_oauth_existing",
              }),
            },
          });
        } catch {
          // Non-fatal
        }
        const couponNotice = `Cupom ${validCoupon.code} ativado! Você ganhou ${validCoupon.durationDays} dias de Plano Profissional por R$ 0 (sem Pix e sem cartão).`;
        targetUrl = `${origin}/painel?notice=${encodeURIComponent(couponNotice)}`;
      }

      const { rawToken } = await createSession(
        existingUser.id,
        existingUser.tenantId
      );
      const headers = new Headers();
      headers.set("Location", targetUrl);
      headers.append("Set-Cookie", buildSessionCookieHeader(rawToken, secure));
      headers.append("Set-Cookie", buildClearOAuthStateCookieHeader(secure));
      return new Response(null, { status: 303, headers });
    }

    const ownerName = (
      profile.name ||
      email.split("@")[0] ||
      "Confeiteira"
    )
      .trim()
      .slice(0, 80);
    const rawFirst = ownerName.split(/\s+/)[0] || "Confeiteira";
    const firstName =
      rawFirst.charAt(0).toUpperCase() + rawFirst.slice(1);
    const bakeryName = (
      savedState.name?.trim() || `Doces de ${firstName}`
    ).slice(0, 60);
    const uniqueSlug = await findUniqueAvailableSlug(
      savedState.slug || bakeryName
    );
    const avatarUrl = "";

    const tenantId = `ten_${crypto.randomUUID().replace(/-/g, "").slice(0, 20)}`;
    const userId = `usr_${crypto.randomUUID().replace(/-/g, "").slice(0, 20)}`;

    const [tenant, user] = await prisma.$transaction([
      prisma.tenant.create({
        data: {
          id: tenantId,
          name: bakeryName,
          slug: uniqueSlug,
          bio: "Doces e bolos artesanais feitos sob encomenda com carinho.",
          whatsapp: "",
          pixKey: "",
          primaryColor: savedState.color || "#8E2A45",
          dailyOrderLimit: savedState.dailyLimit || 5,
          avatarUrl,
          isDemo: false,
          ...(validCoupon ? buildPromoTenantUpgradeData(validCoupon) : {}),
        },
      }),
      prisma.user.create({
        data: {
          id: userId,
          tenantId,
          name: ownerName,
          email,
          passwordHash: null,
          emailVerified: new Date(),
          role: "OWNER",
        },
      }),
    ]);

    await createStarterMenuForTenant(tenant.id);

    try {
      await prisma.analyticsEvent.create({
        data: {
          event: "criou_conta",
          slug: uniqueSlug,
          metaJson: JSON.stringify({
            mode: "google_oauth",
            promoCode: validCoupon?.code ?? null,
          }),
        },
      });
    } catch {
      // non-fatal
    }

    const { rawToken } = await createSession(user.id, tenant.id);
    const noticeMsg = validCoupon
      ? `Conta criada com Google! Cupom ${validCoupon.code} ativo: você tem ${validCoupon.durationDays} dias de Plano Profissional por R$ 0 (sem Pix nem cartão).`
      : "Conta criada com Google! Informe seu WhatsApp e chave Pix para começar.";
    const headers = new Headers();
    headers.set(
      "Location",
      `${origin}/painel?notice=${encodeURIComponent(noticeMsg)}`
    );
    headers.append("Set-Cookie", buildSessionCookieHeader(rawToken, secure));
    headers.append("Set-Cookie", buildClearOAuthStateCookieHeader(secure));
    return new Response(null, { status: 303, headers });
  } catch (err) {
    console.error("GET /api/auth/google/callback error:", err);
    return redirectWithError(
      "Não foi possível concluir o acesso com Google. Tente novamente."
    );
  }
}
