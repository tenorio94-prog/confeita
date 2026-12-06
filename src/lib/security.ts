import { NextResponse } from "next/server";
import { APP_URL } from "./site";

function buildAllowedOrigins(request: Request): Set<string> {
  const allowed = new Set<string>();
  try {
    allowed.add(new URL(request.url).origin);
  } catch {
    // ignore invalid request.url
  }
  try {
    const appOriginUrl = new URL(APP_URL);
    allowed.add(appOriginUrl.origin);
    if (appOriginUrl.hostname.startsWith("www.")) {
      allowed.add(`${appOriginUrl.protocol}//${appOriginUrl.hostname.slice(4)}`);
    } else if (appOriginUrl.hostname !== "localhost") {
      allowed.add(`${appOriginUrl.protocol}//www.${appOriginUrl.hostname}`);
    }
  } catch {
    // ignore invalid APP_URL
  }
  return allowed;
}

export function assertSameOrigin(request: Request): NextResponse | null {
  const secFetchSite = request.headers.get("sec-fetch-site");
  if (
    secFetchSite &&
    secFetchSite !== "same-origin" &&
    secFetchSite !== "same-site" &&
    secFetchSite !== "none"
  ) {
    return NextResponse.json(
      { error: "Origem da requisição não permitida." },
      { status: 403 }
    );
  }

  const allowed = buildAllowedOrigins(request);
  const originHeader = request.headers.get("origin");
  if (originHeader !== null) {
    if (originHeader === "null") {
      return NextResponse.json(
        { error: "Origem da requisição não permitida." },
        { status: 403 }
      );
    }
    try {
      const origin = new URL(originHeader).origin;
      if (!allowed.has(origin)) {
        return NextResponse.json(
          { error: "Origem da requisição não permitida." },
          { status: 403 }
        );
      }
    } catch {
      return NextResponse.json(
        { error: "Origem da requisição não permitida." },
        { status: 403 }
      );
    }
    return null;
  }

  if (!secFetchSite) {
    const refererHeader = request.headers.get("referer");
    if (refererHeader) {
      try {
        const refOrigin = new URL(refererHeader).origin;
        if (!allowed.has(refOrigin)) {
          return NextResponse.json(
            { error: "Origem da requisição não permitida." },
            { status: 403 }
          );
        }
      } catch {
        return NextResponse.json(
          { error: "Origem da requisição não permitida." },
          { status: 403 }
        );
      }
    }
  }

  return null;
}

export function rejectDemoMutation(
  isDemo: boolean | undefined
): NextResponse | null {
  if (!isDemo) return null;
  return NextResponse.json(
    {
      error: "Modo demonstração: crie sua conta grátis para salvar alterações.",
      requiresAuth: true,
    },
    { status: 403 }
  );
}

export function isValidCalendarDateISO(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return (
    dt.getFullYear() === y &&
    dt.getMonth() === m - 1 &&
    dt.getDate() === d
  );
}

export function isValidTime24h(hhmm: string): boolean {
  if (!/^\d{2}:\d{2}$/.test(hhmm)) return false;
  const [h, m] = hhmm.split(":").map(Number);
  return h >= 0 && h <= 23 && m >= 0 && m <= 59;
}
