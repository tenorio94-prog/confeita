import type { OrderDTO, OrderStatus } from "./types";
import { APP_URL } from "./site";

export type PaletteKey = "framboesa" | "pistache" | "cacau" | "baunilha";

export interface CuratedPalette {
  id: PaletteKey;
  name: string;
  accent: string;
  accentHover: string;
  soft: string;
  deep: string;
}

export const ATELIER_PALETTES: Record<PaletteKey, CuratedPalette> = {
  framboesa: {
    id: "framboesa",
    name: "Framboesa",
    accent: "#8E2A45",
    accentHover: "#711E35",
    soft: "#FDF2F5",
    deep: "#5B172C",
  },
  pistache: {
    id: "pistache",
    name: "Pistache",
    accent: "#2F5D46",
    accentHover: "#244937",
    soft: "#F2F7F4",
    deep: "#1D3B2C",
  },
  cacau: {
    id: "cacau",
    name: "Cacau",
    accent: "#5C3A28",
    accentHover: "#482C1E",
    soft: "#F7F2EE",
    deep: "#382116",
  },
  baunilha: {
    id: "baunilha",
    name: "Baunilha & Caramelo",
    accent: "#9A5B25",
    accentHover: "#7D481B",
    soft: "#FBF6EE",
    deep: "#603512",
  },
};

export const PALETTE_LIST: CuratedPalette[] = [
  ATELIER_PALETTES.framboesa,
  ATELIER_PALETTES.pistache,
  ATELIER_PALETTES.cacau,
  ATELIER_PALETTES.baunilha,
];

export function paletteFromHex(hex: string): PaletteKey {
  const norm = (hex || "").trim().toUpperCase();
  const found = PALETTE_LIST.find((p) => p.accent.toUpperCase() === norm);
  return found ? found.id : "framboesa";
}

export function slugifyAtelierName(name: string): string {
  const cleaned = (name || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return cleaned || "doceria-marina";
}

const SLUG_ACCENT_MAP: Record<string, string> = {
  atelie: "Ateliê",
  confeitaria: "Confeitaria",
  doceria: "Doceria",
  patisserie: "Pâtisserie",
  acucar: "Açúcar",
  cacau: "Cacau",
  baunilha: "Baunilha",
  cafe: "Café",
  chocolateria: "Chocolateria",
  delicia: "Delícia",
  delicias: "Delícias",
  paes: "Pães",
  pao: "Pão",
  maca: "Maçã",
};

const LOWER_PREPOSITIONS = new Set(["da", "de", "do", "das", "dos", "e"]);

export function humanizeSlug(slug: string): string {
  const parts = (slug || "")
    .trim()
    .toLowerCase()
    .split("-")
    .filter(Boolean);
  if (parts.length === 0) return DEFAULT_ATELIER_NAME;

  return parts
    .map((word, index) => {
      if (SLUG_ACCENT_MAP[word]) return SLUG_ACCENT_MAP[word];
      if (index > 0 && LOWER_PREPOSITIONS.has(word)) return word;
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ");
}

export function buildStorefrontHref(
  slug: string,
  atelierName: string,
  palette: PaletteKey,
  extra?: Record<string, string | undefined>
): string {
  const cleanSlug = slugifyAtelierName(slug || atelierName);
  const cleanName = (atelierName || "").trim() || humanizeSlug(cleanSlug);
  const params = new URLSearchParams();
  params.set("atelier", cleanName);
  params.set("palette", palette);

  if (extra) {
    for (const [k, v] of Object.entries(extra)) {
      if (v !== undefined && v !== "") {
        params.set(k, v);
      }
    }
  }

  return `/${cleanSlug}?${params.toString()}`;
}

export function buildSharePreviewWhatsAppUrl(
  origin: string,
  slug: string,
  atelierName: string,
  palette: PaletteKey
): string {
  const cleanOrigin = (origin || APP_URL).replace(/\/$/, "");
  const href = buildStorefrontHref(slug, atelierName, palette);
  const url = `${cleanOrigin}${href}`;
  const text = `Olha como ficou meu cardápio de encomendas no Confeita: ${url}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export interface SimulatedOrder extends OrderDTO {
  isSimulated: true;
  customerName: string;
  customerPhone: string;
}

export interface AtelierSandboxState {
  atelierName: string;
  slug: string;
  palette: PaletteKey;
  dailyLimit: number;
  simulatedOrders: SimulatedOrder[];
  reservedContact: string | null;
}

export const DEFAULT_ATELIER_NAME = "Doceria da Marina";

export const DEFAULT_SANDBOX: AtelierSandboxState = {
  atelierName: DEFAULT_ATELIER_NAME,
  slug: "doceria-marina",
  palette: "framboesa",
  dailyLimit: 5,
  simulatedOrders: [],
  reservedContact: null,
};

export const SANDBOX_STORAGE_KEY = "confeita:atelier-sandbox:v1";

export function isPaletteKey(val: unknown): val is PaletteKey {
  return (
    val === "framboesa" ||
    val === "pistache" ||
    val === "cacau" ||
    val === "baunilha"
  );
}

export function readSandboxFromStorage(): AtelierSandboxState {
  if (typeof window === "undefined") return DEFAULT_SANDBOX;
  try {
    const raw = window.localStorage.getItem(SANDBOX_STORAGE_KEY);
    if (!raw) return DEFAULT_SANDBOX;
    const parsed = JSON.parse(raw) as Partial<AtelierSandboxState>;
    const atelierName =
      typeof parsed.atelierName === "string" && parsed.atelierName.trim()
        ? parsed.atelierName
        : DEFAULT_SANDBOX.atelierName;
    const palette = isPaletteKey(parsed.palette)
      ? parsed.palette
      : DEFAULT_SANDBOX.palette;
    const dailyLimit =
      typeof parsed.dailyLimit === "number" && parsed.dailyLimit >= 1
        ? parsed.dailyLimit
        : DEFAULT_SANDBOX.dailyLimit;
    const simulatedOrders = Array.isArray(parsed.simulatedOrders)
      ? (parsed.simulatedOrders as SimulatedOrder[])
      : [];
    return {
      atelierName,
      slug: slugifyAtelierName(atelierName),
      palette,
      dailyLimit,
      simulatedOrders,
      reservedContact:
        typeof parsed.reservedContact === "string" ? parsed.reservedContact : null,
    };
  } catch {
    return DEFAULT_SANDBOX;
  }
}

export function writeSandboxToStorage(next: AtelierSandboxState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SANDBOX_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent("confeita:sandbox-updated"));
  } catch {
    /* ignore storage quota or private mode errors */
  }
}

export function patchSimulatedOrderStatus(
  order: SimulatedOrder,
  patch: Partial<
    Pick<
      SimulatedOrder,
      | "status"
      | "depositPaid"
      | "notes"
      | "deliveryDate"
      | "deliveryTime"
      | "deliveryType"
      | "address"
      | "totalAmount"
    >
  >
): SimulatedOrder {
  return {
    ...order,
    ...(patch.status ? { status: patch.status as OrderStatus } : {}),
    ...(patch.depositPaid !== undefined ? { depositPaid: patch.depositPaid } : {}),
    ...(patch.notes !== undefined ? { notes: patch.notes } : {}),
    ...(patch.deliveryDate ? { deliveryDate: patch.deliveryDate } : {}),
    ...(patch.deliveryTime ? { deliveryTime: patch.deliveryTime } : {}),
    ...(patch.deliveryType ? { deliveryType: patch.deliveryType } : {}),
    ...(patch.address !== undefined ? { address: patch.address } : {}),
    ...(patch.totalAmount !== undefined ? { totalAmount: patch.totalAmount } : {}),
  };
}
