import { generateSecureToken, isRequestSecure } from "@/lib/auth";
import {
  buildOAuthStateCookieHeader,
  createPkceChallenge,
  encodeOAuthCookieState,
  getGoogleOAuthConfig,
  isGoogleAuthConfigured,
} from "@/lib/google-auth";
import { APP_URL } from "@/lib/site";

export async function GET(request: Request) {
  const origin = new URL(request.url).origin || APP_URL;

  if (!isGoogleAuthConfigured()) {
    const errUrl = `${origin}/entrar?error=${encodeURIComponent(
      "Cadastro com Google ainda está sendo ativado. Use e-mail e senha por enquanto."
    )}`;
    return Response.redirect(errUrl, 302);
  }

  const url = new URL(request.url);
  const rawName = (url.searchParams.get("name") || "").trim().slice(0, 60);
  const rawSlug = (url.searchParams.get("slug") || "").trim().slice(0, 40);
  const rawColor = (url.searchParams.get("color") || "").trim();
  const color = /^#[0-9a-fA-F]{6}$/.test(rawColor) ? rawColor : undefined;
  const parsedLimit = Number(url.searchParams.get("dailyLimit"));
  const dailyLimit =
    Number.isInteger(parsedLimit) && parsedLimit >= 1 && parsedLimit <= 100
      ? parsedLimit
      : undefined;
  const rawPromo = (
    url.searchParams.get("cupom") ||
    url.searchParams.get("coupon") ||
    ""
  )
    .trim()
    .slice(0, 40);

  const state = generateSecureToken(24);
  const codeVerifier = generateSecureToken(32);
  const codeChallenge = await createPkceChallenge(codeVerifier);

  const cookiePayload = encodeOAuthCookieState({
    state,
    codeVerifier,
    ...(rawName ? { name: rawName } : {}),
    ...(rawSlug ? { slug: rawSlug } : {}),
    ...(color ? { color } : {}),
    ...(dailyLimit ? { dailyLimit } : {}),
    ...(rawPromo ? { promoCode: rawPromo } : {}),
  });

  const { clientId } = getGoogleOAuthConfig();
  const redirectUri = `${origin}/api/auth/google/callback`;

  const googleUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  googleUrl.searchParams.set("client_id", clientId);
  googleUrl.searchParams.set("redirect_uri", redirectUri);
  googleUrl.searchParams.set("response_type", "code");
  googleUrl.searchParams.set("scope", "openid email profile");
  googleUrl.searchParams.set("state", state);
  googleUrl.searchParams.set("code_challenge", codeChallenge);
  googleUrl.searchParams.set("code_challenge_method", "S256");
  googleUrl.searchParams.set("prompt", "select_account");

  const headers = new Headers();
  headers.set("Location", googleUrl.toString());
  headers.set(
    "Set-Cookie",
    buildOAuthStateCookieHeader(cookiePayload, isRequestSecure(request))
  );

  return new Response(null, { status: 302, headers });
}
