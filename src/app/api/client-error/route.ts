import { env } from "cloudflare:workers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";

const clientErrorSchema = z.object({
  message: z.string().min(1).max(1000),
  digest: z.string().max(120).optional(),
  pathname: z.string().max(300).optional(),
  stack: z.string().max(2000).optional(),
});

function parseSentryDsn(dsn: string): { endpoint: string; key: string } | null {
  try {
    const u = new URL(dsn);
    const projectId = u.pathname.replace(/^\/+/, "");
    const key = u.username;
    if (!projectId || !key) return null;
    return {
      endpoint: `${u.protocol}//${u.host}/api/${projectId}/store/`,
      key,
    };
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  try {
    const rl = await checkRateLimit(request, {
      scope: "client_error",
      limit: 20,
      windowSec: 300,
    });
    if (!rl.allowed) {
      return rateLimitResponse(rl.retryAfterSec, "Muitos logs de erro em sequência.");
    }

    const body = await request.json();
    const parsed = clientErrorSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const { message, digest, pathname, stack } = parsed.data;
    console.error(
      JSON.stringify({
        type: "client_error",
        message,
        digest: digest || null,
        pathname: pathname || null,
        stack: stack ? stack.slice(0, 600) : null,
        ts: new Date().toISOString(),
      })
    );

    const workerEnv = env as unknown as { SENTRY_DSN?: string };
    const dsn = (workerEnv?.SENTRY_DSN || process.env.SENTRY_DSN || "").trim();
    if (dsn) {
      const target = parseSentryDsn(dsn);
      if (target) {
        await fetch(target.endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Sentry-Auth": `Sentry sentry_version=7, sentry_key=${target.key}, sentry_client=confeita-workers/1.0`,
          },
          body: JSON.stringify({
            message,
            level: "error",
            platform: "javascript",
            tags: {
              pathname: pathname || "unknown",
              digest: digest || "none",
            },
            extra: { stack },
          }),
        }).catch(() => undefined);
      }
    }

    return NextResponse.json({ ok: true }, { status: 202 });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
