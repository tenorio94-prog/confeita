export const APP_URL = (
  process.env.NEXT_PUBLIC_APP_URL || "https://lucast.app"
).replace(/\/$/, "");

export const APP_DOMAIN = APP_URL.replace(/^https?:\/\//, "");

export const IS_PRODUCTION =
  process.env.APP_ENV === "production" ||
  process.env.NEXT_PUBLIC_APP_ENV === "production";

export const SUPPORT_WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP || "5511987654321";

export function buildSupportWhatsAppUrl(atelierName?: string): string {
  const ctx = atelierName?.trim()
    ? ` (confeitaria: ${atelierName.trim()})`
    : "";
  const text = `Olá! Preciso de ajuda no painel do Confeita${ctx}.`;
  return `https://wa.me/${SUPPORT_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    text
  )}`;
}
