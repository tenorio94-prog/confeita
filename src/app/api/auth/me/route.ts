import { NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const session = await getSessionFromRequest(request);
    if (!session) {
      return NextResponse.json({
        authenticated: false,
        user: null,
        tenant: null,
      });
    }
    return NextResponse.json({
      authenticated: true,
      user: session.user,
      tenant: session.tenant,
    });
  } catch (err) {
    console.error("GET /api/auth/me error:", err);
    return NextResponse.json(
      { authenticated: false, user: null, tenant: null },
      { status: 500 }
    );
  }
}
