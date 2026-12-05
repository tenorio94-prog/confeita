import { addDaysISO } from "./format";
import type { ProductDTO, TenantDTO } from "./types";

export const DEFAULT_CATEGORIES = [
  "Bolos Decorados",
  "Docinhos",
  "Kits Festa",
  "Sobremesas",
];

export const DEFAULT_MASSAS = [
  "Baunilha Amanteigada",
  "Chocolate 50% Cacau",
  "Massa Branca de Ninho",
  "Red Velvet",
];

export const DEFAULT_RECHEIOS = [
  "Ninho com Morango",
  "Brigadeiro Tradicional",
  "Doce de Leite",
  "Beijinho Cremoso",
  "Maracujá Trufado",
  "Frutas Vermelhas",
];

export function parseJsonStringList(
  raw: string | null | undefined,
  fallback: string[]
): string[] {
  if (!raw) return [...fallback];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [...fallback];
    const seen = new Set<string>();
    const list: string[] = [];
    for (const item of parsed) {
      if (typeof item !== "string") continue;
      const trimmed = item.trim();
      if (!trimmed) continue;
      const key = trimmed.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      list.push(trimmed);
    }
    return list.length > 0 ? list : [...fallback];
  } catch {
    return [...fallback];
  }
}

export function getTenantCategories(
  tenant: Pick<TenantDTO, "categories">,
  products?: Pick<ProductDTO, "category">[]
): string[] {
  const base =
    tenant.categories && tenant.categories.length > 0
      ? tenant.categories
      : DEFAULT_CATEGORIES;
  const seen = new Set(base.map((c) => c.toLowerCase()));
  const result = [...base];

  if (products) {
    for (const p of products) {
      const cat = (p.category || "").trim();
      if (!cat) continue;
      const key = cat.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        result.push(cat);
      }
    }
  }

  return result;
}

export function getDepositAmount(
  totalAmount: number,
  depositPercent: number
): number {
  const pct = Number.isFinite(depositPercent) ? depositPercent : 50;
  if (pct <= 0) return 0;
  if (pct >= 100) return Math.round(totalAmount * 100) / 100;
  return Math.round((Math.round(totalAmount * 100) * pct) / 100) / 100;
}

export function getDepositBadgeText(depositPercent: number): string {
  const pct = Number.isFinite(depositPercent) ? depositPercent : 50;
  if (pct <= 0) return "Pagamento a combinar no WhatsApp";
  if (pct >= 100) return "Pagamento antecipado via Pix";
  return `Sinal de ${pct}% via Pix`;
}

export function getMinDeliveryDateISO(
  todayISO: string,
  minLeadHours: number
): string {
  const hours = Number.isFinite(minLeadHours) ? Math.max(0, minLeadHours) : 48;
  const days = hours < 12 ? 0 : Math.ceil(hours / 24);
  return addDaysISO(todayISO, days);
}

const NAME_CONNECTORS = new Set(["de", "da", "do", "dos", "das", "e"]);

export function getStoreInitials(name: string): string {
  const words = (name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "CF";

  const significant = words.filter(
    (w) => !NAME_CONNECTORS.has(w.toLowerCase())
  );
  const chosen = significant.length >= 2 ? significant : words;

  if (chosen.length >= 2) {
    return `${chosen[0].charAt(0)}${chosen[1].charAt(0)}`.toUpperCase();
  }
  return chosen[0].slice(0, 2).toUpperCase();
}

export function hasCustomAvatar(
  avatarUrl: string | null | undefined,
  isDemo?: boolean
): boolean {
  const trimmed = (avatarUrl || "").trim();
  if (!trimmed) return false;
  if (!isDemo && trimmed === "/images/marina-avatar.jpg") return false;
  if (/^https?:\/\/lh\d+\.googleusercontent\.com\//i.test(trimmed)) return false;
  return true;
}
