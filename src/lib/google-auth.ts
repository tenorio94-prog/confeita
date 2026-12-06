import { env } from "cloudflare:workers";
import { generateSecureToken } from "./auth";
import { prisma } from "./prisma";
import { normalizeSlug, validateSlugFormat } from "./slugs";

export const OAUTH_STATE_COOKIE_NAME = "confeita_oauth_state";

type GoogleWorkerEnv = {
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
};

export function getGoogleOAuthConfig(): {
  clientId: string;
  clientSecret: string;
} {
  const w = env as unknown as GoogleWorkerEnv;
  const clientId = (
    w?.GOOGLE_CLIENT_ID ||
    process.env.GOOGLE_CLIENT_ID ||
    ""
  ).trim();
  const clientSecret = (
    w?.GOOGLE_CLIENT_SECRET ||
    process.env.GOOGLE_CLIENT_SECRET ||
    ""
  ).trim();
  return { clientId, clientSecret };
}

export function isGoogleAuthConfigured(): boolean {
  const { clientId, clientSecret } = getGoogleOAuthConfig();
  return Boolean(clientId && clientSecret);
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function fromBase64Url(str: string): Uint8Array {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function createPkceChallenge(verifier: string): Promise<string> {
  const encoded = new TextEncoder().encode(verifier);
  const digest = await crypto.subtle.digest("SHA-256", encoded);
  return toBase64Url(new Uint8Array(digest));
}

export interface OAuthStatePayload {
  state: string;
  codeVerifier: string;
  name?: string;
  slug?: string;
  color?: string;
  dailyLimit?: number;
  promoCode?: string;
}

export function encodeOAuthCookieState(data: OAuthStatePayload): string {
  const json = JSON.stringify(data);
  return toBase64Url(new TextEncoder().encode(json));
}

export function decodeOAuthCookieState(
  raw: string | null
): OAuthStatePayload | null {
  if (!raw) return null;
  try {
    const bytes = fromBase64Url(raw);
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as OAuthStatePayload;
    if (!parsed?.state || !parsed?.codeVerifier) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function buildOAuthStateCookieHeader(
  value: string,
  secure: boolean
): string {
  const parts = [
    `${OAUTH_STATE_COOKIE_NAME}=${encodeURIComponent(value)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=600",
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export function buildClearOAuthStateCookieHeader(secure: boolean): string {
  const parts = [
    `${OAUTH_STATE_COOKIE_NAME}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=0",
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export function parseCookieValue(
  cookieHeader: string | null,
  name: string
): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (key === name) {
      const val = part.slice(idx + 1).trim();
      if (!val) return null;
      try {
        return decodeURIComponent(val);
      } catch {
        return null;
      }
    }
  }
  return null;
}

export async function findUniqueAvailableSlug(
  preferred: string
): Promise<string> {
  const normalized = normalizeSlug(preferred);
  const check = validateSlugFormat(normalized);
  const base = check.ok ? check.slug : "minha-confeitaria";

  const firstTaken = await prisma.tenant.findUnique({
    where: { slug: base },
    select: { id: true },
  });
  if (!firstTaken) return base;

  for (let i = 2; i <= 9; i++) {
    const candidate = `${base.slice(0, 36)}-${i}`;
    const taken = await prisma.tenant.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!taken) return candidate;
  }

  return `${base.slice(0, 32)}-${generateSecureToken(2)}`;
}
