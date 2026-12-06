import { NextResponse } from "next/server";
import {
  buildClearSessionCookieHeader,
  deleteSessionByToken,
  isRequestSecure,
  parseCookieTokenFromHeader,
} from "@/lib/auth";
import { assertSameOrigin } from "@/lib/security";

export async function POST(request: Request) {
  try {
    const csrfError = assertSameOrigin(request);
    if (csrfError) return csrfError;

    const rawToken = parseCookieTokenFromHeader(request.headers.get("cookie"));
    if (rawToken) {
      await deleteSessionByToken(rawToken);
    }

    const response = NextResponse.json({ ok: true });
    response.headers.append(
      "Set-Cookie",
      buildClearSessionCookieHeader(isRequestSecure(request))
    );
    return response;
  } catch (err) {
    console.error("POST /api/auth/logout error:", err);
    const response = NextResponse.json({ ok: true });
    response.headers.append(
      "Set-Cookie",
      buildClearSessionCookieHeader(isRequestSecure(request))
    );
    return response;
  }
}
