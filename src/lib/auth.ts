import { cookies } from "next/headers";
import { prisma } from "./prisma";
import {
  DEFAULT_CATEGORIES,
  DEFAULT_MASSAS,
  DEFAULT_RECHEIOS,
  parseJsonStringList,
} from "./tenant-config";
import type {
  AuthUserDTO,
  BillingCycle,
  PlanStatus,
  PlanTier,
  TenantDTO,
} from "./types";

export const SESSION_COOKIE_NAME = "confeita_session";
export const SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60; // 30 dias

const PBKDF2_ITERATIONS = 100_000;

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.trim();
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function generateSecureToken(byteLength = 32): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

export async function sha256Hex(value: string): Promise<string> {
  const encoded = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", encoded);
  return bytesToHex(new Uint8Array(digest));
}

export async function hashPassword(password: string): Promise<string> {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    key,
    256
  );
  return `pbkdf2_sha256$${PBKDF2_ITERATIONS}$${bytesToHex(salt)}$${bytesToHex(
    new Uint8Array(bits)
  )}`;
}

export async function verifyPassword(
  password: string,
  stored: string | null | undefined
): Promise<boolean> {
  if (!stored || !password) return false;
  const parts = stored.split("$");
  if (parts.length !== 4 || parts[0] !== "pbkdf2_sha256") return false;
  const iterations = Number(parts[1]);
  const saltHex = parts[2];
  const expectedHex = parts[3];
  if (!Number.isFinite(iterations) || iterations < 1000 || !saltHex || !expectedHex) {
    return false;
  }

  const saltBytes = hexToBytes(saltHex);
  const saltBuffer = saltBytes.buffer.slice(
    saltBytes.byteOffset,
    saltBytes.byteOffset + saltBytes.byteLength
  ) as ArrayBuffer;

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: saltBuffer,
      iterations,
      hash: "SHA-256",
    },
    key,
    256
  );
  const derivedHex = bytesToHex(new Uint8Array(bits));
  return constantTimeEqual(derivedHex, expectedHex);
}

export async function createSession(
  userId: string,
  tenantId: string
): Promise<{ rawToken: string; expiresAt: Date }> {
  const rawToken = generateSecureToken(32);
  const tokenHash = await sha256Hex(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000);

  await prisma.session.create({
    data: {
      tokenHash,
      userId,
      tenantId,
      expiresAt,
    },
  });

  return { rawToken, expiresAt };
}

export async function deleteSessionByToken(rawToken: string): Promise<void> {
  if (!rawToken) return;
  const tokenHash = await sha256Hex(rawToken);
  await prisma.session.deleteMany({ where: { tokenHash } });
}

export function isRequestSecure(request?: Request): boolean {
  if (request) {
    const proto = request.headers.get("x-forwarded-proto");
    if (proto) return proto.includes("https");
    try {
      return new URL(request.url).protocol === "https:";
    } catch {
      return false;
    }
  }
  return (
    process.env.APP_ENV === "production" ||
    process.env.NEXT_PUBLIC_APP_ENV === "production"
  );
}

export function buildSessionCookieHeader(
  rawToken: string,
  secure: boolean
): string {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(rawToken)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${SESSION_MAX_AGE_SECONDS}`,
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export function buildClearSessionCookieHeader(secure: boolean): string {
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=0",
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export function parseCookieTokenFromHeader(
  cookieHeader: string | null
): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (key === SESSION_COOKIE_NAME) {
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

export interface AuthSessionContext {
  sessionId: string;
  user: AuthUserDTO;
  tenant: TenantDTO;
}

async function resolveSessionByRawToken(
  rawToken: string | null | undefined
): Promise<AuthSessionContext | null> {
  if (!rawToken) return null;
  const tokenHash = await sha256Hex(rawToken);

  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          passwordHash: true,
        },
      },
      tenant: true,
    },
  });

  if (!session) return null;
  if (session.expiresAt.getTime() <= Date.now()) {
    await prisma.session.deleteMany({ where: { id: session.id } }).catch(() => undefined);
    return null;
  }

  return {
    sessionId: session.id,
    user: {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
      role: session.user.role,
      hasPassword: Boolean(session.user.passwordHash),
    },
    tenant: {
      id: session.tenant.id,
      name: session.tenant.name,
      slug: session.tenant.slug,
      bio: session.tenant.bio,
      whatsapp: session.tenant.whatsapp,
      pixKey: session.tenant.pixKey,
      primaryColor: session.tenant.primaryColor,
      dailyOrderLimit: session.tenant.dailyOrderLimit,
      minLeadHours: session.tenant.minLeadHours,
      deliveryFee: session.tenant.deliveryFee,
      nextOrderSeq: session.tenant.nextOrderSeq,
      avatarUrl:
        session.tenant.avatarUrl ||
        (session.tenant.isDemo ? "/images/marina-avatar.jpg" : ""),
      coverUrl: session.tenant.coverUrl || "/images/hero-atelie.jpg",
      categories: parseJsonStringList(
        session.tenant.categoriesJson,
        DEFAULT_CATEGORIES
      ),
      batters: parseJsonStringList(session.tenant.battersJson, DEFAULT_MASSAS),
      fillings: parseJsonStringList(
        session.tenant.fillingsJson,
        DEFAULT_RECHEIOS
      ),
      offersDelivery: session.tenant.offersDelivery !== false,
      pickupNeighborhood: session.tenant.pickupNeighborhood || "",
      depositPercent:
        typeof session.tenant.depositPercent === "number" &&
        Number.isFinite(session.tenant.depositPercent)
          ? session.tenant.depositPercent
          : 50,
      isDemo: session.tenant.isDemo,
      plan: (session.tenant.plan as PlanTier) || "free",
      planStatus: (session.tenant.planStatus as PlanStatus) || "active",
      billingCycle: (session.tenant.billingCycle as BillingCycle) || "monthly",
      monthlyOrderLimit: session.tenant.monthlyOrderLimit,
      trialEndsAt: session.tenant.trialEndsAt
        ? session.tenant.trialEndsAt.toISOString()
        : null,
      currentPeriodEnd: session.tenant.currentPeriodEnd
        ? session.tenant.currentPeriodEnd.toISOString()
        : null,
      billingCustomerId: session.tenant.billingCustomerId || null,
    },
  };
}

export async function getSessionFromRequest(
  request: Request
): Promise<AuthSessionContext | null> {
  const rawToken = parseCookieTokenFromHeader(request.headers.get("cookie"));
  return resolveSessionByRawToken(rawToken);
}

export async function getSessionFromServerCookies(): Promise<AuthSessionContext | null> {
  try {
    const store = await cookies();
    const rawToken = store.get(SESSION_COOKIE_NAME)?.value;
    return resolveSessionByRawToken(rawToken);
  } catch {
    return null;
  }
}

export async function requireSession(
  request: Request
): Promise<AuthSessionContext | null> {
  return getSessionFromRequest(request);
}
