export type FunnelEventName =
  | "visitou_hero"
  | "personalizou_atelier"
  | "simulou_pedido"
  | "criou_conta"
  | "recebeu_1o_pedido_real";

export function trackFunnelEvent(
  event: FunnelEventName,
  options?: {
    slug?: string;
    meta?: Record<string, unknown>;
    oncePerSession?: boolean;
  }
): void {
  if (typeof window === "undefined") return;

  if (options?.oncePerSession) {
    try {
      const key = `confeita:evt:${event}`;
      if (window.sessionStorage.getItem(key) === "1") return;
      window.sessionStorage.setItem(key, "1");
    } catch {
      // Ignore storage errors in private mode
    }
  }

  const payload = JSON.stringify({
    event,
    slug: options?.slug || "",
    meta: options?.meta || {},
  });

  try {
    if (typeof navigator !== "undefined" && navigator.sendBeacon) {
      const blob = new Blob([payload], { type: "application/json" });
      if (navigator.sendBeacon("/api/events", blob)) return;
    }
    fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // Non-fatal
  }
}
