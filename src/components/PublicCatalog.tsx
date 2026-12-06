"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Copy,
  ExternalLink,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  Wallet,
} from "lucide-react";
import { ConfeitaLogo } from "./BrandMark";
import {
  addDaysISO,
  cleanPhone,
  formatBRL,
  formatBrPhoneInput,
  formatDateBR,
} from "@/lib/format";
import {
  DEFAULT_MASSAS,
  DEFAULT_RECHEIOS,
  getDepositAmount,
  getDepositBadgeText,
  getMinDeliveryDateISO,
  getStoreInitials,
  getTenantCategories,
  hasCustomAvatar,
} from "@/lib/tenant-config";
import type { ProductDTO, TenantDTO } from "@/lib/types";
import { AtelierStamp } from "./ui/AtelierArt";
import { BottomSheetModal } from "./ui/BottomSheetModal";
import { CustomSelect } from "./ui/CustomSelect";
import { OvenSpectrumBand } from "./ui/OvenSpectrumBand";
import { OvenThermometer } from "./ui/OvenThermometer";
import { PtBrDateField, PtBrTimeField } from "./ui/PtBrDateTimeFields";
import { RevealOnScroll } from "./ui/RevealOnScroll";
import { useAtelierSandbox } from "@/hooks/useAtelierSandbox";
import { detectAllergyAlert } from "@/lib/allergy";
import {
  ATELIER_PALETTES,
  buildStorefrontHref,
  paletteFromHex,
  type PaletteKey,
} from "@/lib/atelier-sandbox";
import { APP_DOMAIN } from "@/lib/site";
import { trackFunnelEvent } from "@/lib/analytics";

interface CartEntry {
  cartId: string;
  productId: string;
  itemName: string;
  sizeLabel: string;
  quantity: number;
  unitPrice: number;
  imageUrl: string;
  customization: {
    massa?: string;
    recheio?: string;
    tema?: string;
  };
}

function sanitizeCartEntries(raw: unknown): CartEntry[] {
  if (!Array.isArray(raw)) return [];
  const valid: CartEntry[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Partial<CartEntry>;
    if (typeof obj.productId !== "string" || !obj.productId) continue;
    if (typeof obj.itemName !== "string" || !obj.itemName) continue;
    const quantity =
      typeof obj.quantity === "number" && Number.isFinite(obj.quantity)
        ? Math.max(1, Math.min(20, Math.round(obj.quantity)))
        : 1;
    const unitPrice =
      typeof obj.unitPrice === "number" && Number.isFinite(obj.unitPrice)
        ? Math.max(0, obj.unitPrice)
        : 0;
    const custom =
      obj.customization && typeof obj.customization === "object"
        ? obj.customization
        : {};
    valid.push({
      cartId:
        typeof obj.cartId === "string" && obj.cartId
          ? obj.cartId
          : `${obj.productId}_${valid.length}`,
      productId: obj.productId,
      itemName: obj.itemName,
      sizeLabel:
        typeof obj.sizeLabel === "string" && obj.sizeLabel
          ? obj.sizeLabel
          : "Padrão",
      quantity,
      unitPrice,
      imageUrl:
        typeof obj.imageUrl === "string" && obj.imageUrl
          ? obj.imageUrl
          : "/images/bolo-artesanal.jpg",
      customization: {
        ...(typeof custom.massa === "string" && custom.massa
          ? { massa: custom.massa }
          : {}),
        ...(typeof custom.recheio === "string" && custom.recheio
          ? { recheio: custom.recheio }
          : {}),
        ...(typeof custom.tema === "string" && custom.tema
          ? { tema: custom.tema }
          : {}),
      },
    });
  }
  return valid;
}

interface PublicCatalogProps {
  tenant: TenantDTO;
  products: ProductDTO[];
  occupancy: Record<string, number>;
  initialToday: string;
  initialCategory?: string;
  initialProductId?: string | null;
  initialConfirmation?: {
    orderCode: string;
    orderId: string;
    whatsappMessage: string;
    whatsappUrl: string;
  } | null;
  initialNotice?: string | null;
  initialTestMode?: boolean;
  dbTenantSlug?: string;
  requestedSlug?: string;
  urlAtelier?: string | null;
  urlPalette?: PaletteKey | null;
  isRealStorefront?: boolean;
  showPreviewBar?: boolean;
}

export function PublicCatalog({
  tenant,
  products,
  occupancy,
  initialToday,
  initialCategory = "Todos",
  initialProductId = null,
  initialConfirmation = null,
  initialNotice = null,
  initialTestMode = false,
  dbTenantSlug,
  requestedSlug,
  urlAtelier = null,
  urlPalette = null,
  isRealStorefront = false,
  showPreviewBar = false,
}: PublicCatalogProps) {
  const router = useRouter();
  const sandbox = useAtelierSandbox();
  const tenantBatters =
    tenant.batters && tenant.batters.length > 0 ? tenant.batters : DEFAULT_MASSAS;
  const tenantFillings =
    tenant.fillings && tenant.fillings.length > 0
      ? tenant.fillings
      : DEFAULT_RECHEIOS;
  const visibleCategories = useMemo(
    () => [
      "Todos",
      ...getTenantCategories(tenant, products).filter((cat) =>
        products.some((p) => p.category === cat)
      ),
    ],
    [tenant, products]
  );
  const minDeliveryDate = getMinDeliveryDateISO(initialToday, tenant.minLeadHours);
  const firstAvailableDate = useMemo(() => {
    for (let i = 0; i < 30; i++) {
      const candidate = addDaysISO(minDeliveryDate, i);
      if ((occupancy[candidate] || 0) < tenant.dailyOrderLimit) {
        return candidate;
      }
    }
    return minDeliveryDate;
  }, [minDeliveryDate, occupancy, tenant.dailyOrderLimit]);
  const resolvedInitialCategory = visibleCategories.includes(initialCategory)
    ? initialCategory
    : "Todos";

  const isGuidedDemo = initialTestMode && !isRealStorefront;
  const [testGuided, setTestGuided] = useState(isGuidedDemo);
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedMassa, setSelectedMassa] = useState<string>(tenantBatters[0]);
  const [selectedRecheio, setSelectedRecheio] = useState<string>(tenantFillings[0]);
  const [itemNote, setItemNote] = useState("");
  const [checkoutNotes, setCheckoutNotes] = useState("");
  const [customerName, setCustomerName] = useState(() =>
    isGuidedDemo ? "Clara Mendes" : ""
  );
  const [customerPhone, setCustomerPhone] = useState(() =>
    isGuidedDemo ? "(11) 98765-4321" : ""
  );
  const [deliveryTime, setDeliveryTime] = useState("15:00");
  const [address, setAddress] = useState("");
  const [category, setCategory] = useState(resolvedInitialCategory);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(
    initialProductId
  );
  const [sizeIdx, setSizeIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [deliveryDate, setDeliveryDate] = useState(firstAvailableDate);
  const [deliveryType, setDeliveryType] = useState<"retirada" | "entrega">(
    "retirada"
  );
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [clientConfirmation, setClientConfirmation] =
    useState<PublicCatalogProps["initialConfirmation"]>(null);
  const [localOccupancyBump, setLocalOccupancyBump] = useState<
    Record<string, number>
  >({});
  const [copied, setCopied] = useState(false);
  const addressWrapRef = useRef<HTMLDivElement>(null);
  const lastInitialProductIdRef = useRef<string | null>(initialProductId);

  useEffect(() => {
    if (deliveryType !== "entrega") return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = window.setTimeout(() => {
      addressWrapRef.current?.scrollIntoView({
        behavior: reduce ? "auto" : "smooth",
        block: "nearest",
      });
    }, 120);
    return () => window.clearTimeout(id);
  }, [deliveryType]);

  useEffect(() => {
    setCategory(resolvedInitialCategory);
  }, [resolvedInitialCategory]);

  useEffect(() => {
    if (!initialProductId || lastInitialProductIdRef.current === initialProductId) {
      return;
    }
    lastInitialProductIdRef.current = initialProductId;
    setSelectedProductId(initialProductId);
    setSizeIdx(0);
    setQty(1);
    setDeliveryType("retirada");
    setTestGuided(false);
  }, [initialProductId]);

  const filteredProducts = useMemo(() => {
    if (category === "Todos") return products;
    return products.filter((p) => p.category === category);
  }, [products, category]);

  const activeProduct =
    products.find((p) => p.id === selectedProductId) || null;

  const effectiveOccupancy = useMemo(() => {
    const merged: Record<string, number> = { ...occupancy };
    for (const [dt, bump] of Object.entries(localOccupancyBump)) {
      merged[dt] = (merged[dt] || 0) + bump;
    }
    if (!isRealStorefront && sandbox.hydrated) {
      for (const so of sandbox.simulatedOrders) {
        merged[so.deliveryDate] = (merged[so.deliveryDate] || 0) + 1;
      }
    }
    return merged;
  }, [occupancy, localOccupancyBump, isRealStorefront, sandbox.hydrated, sandbox.simulatedOrders]);

  const effectiveDailyLimit =
    !isRealStorefront && sandbox.hydrated
      ? sandbox.dailyLimit
      : tenant.dailyOrderLimit;
  const dateOccupancy = effectiveOccupancy[deliveryDate] || 0;
  const isDateFull = dateOccupancy >= effectiveDailyLimit;
  const isDateTooSoon = Boolean(deliveryDate && deliveryDate < minDeliveryDate);

  const routeSlug = requestedSlug || tenant.slug;
  const apiSlug = dbTenantSlug || tenant.slug;
  const bagStorageKey = `confeita:bag:v1:${routeSlug}`;
  const matchesSandboxSlug =
    !isRealStorefront && sandbox.hydrated && sandbox.slug === routeSlug;

  function persistCart(next: CartEntry[]) {
    if (typeof window === "undefined") return;
    try {
      if (next.length === 0) {
        window.localStorage.removeItem(bagStorageKey);
      } else {
        window.localStorage.setItem(bagStorageKey, JSON.stringify(next));
      }
    } catch {
      /* ignore private mode / quota */
    }
  }

  useEffect(() => {
    if (initialTestMode || typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(bagStorageKey);
      if (!raw) return;
      const liveIds = new Set(products.map((p) => p.id));
      const restored = sanitizeCartEntries(JSON.parse(raw)).filter((item) =>
        liveIds.has(item.productId)
      );
      if (restored.length > 0) {
        setCart(restored);
      }
    } catch {
      setCart([]);
    }
  }, [bagStorageKey, initialTestMode, products]);

  const effectiveName = isRealStorefront
    ? tenant.name
    : urlAtelier || (matchesSandboxSlug ? sandbox.atelierName : tenant.name);
  const effectiveSlug = routeSlug;
  const fallbackPaletteKey = paletteFromHex(tenant.primaryColor);
  const effectivePaletteKey: PaletteKey = isRealStorefront
    ? fallbackPaletteKey
    : urlPalette ||
      (matchesSandboxSlug ? sandbox.palette : fallbackPaletteKey);
  const activePalette = ATELIER_PALETTES[effectivePaletteKey];
  const itemAllergyDetection = detectAllergyAlert(itemNote);
  const checkoutAllergy = detectAllergyAlert(
    [checkoutNotes, ...cart.map((c) => c.customization.tema || "")].join(" ")
  );
  const activeConfirmation = clientConfirmation || initialConfirmation;

  const catalogHref = (extra?: { cat?: string; product?: string }) =>
    !isRealStorefront && (urlAtelier || urlPalette || matchesSandboxSlug)
      ? buildStorefrontHref(routeSlug, effectiveName, effectivePaletteKey, extra)
      : extra?.cat && extra?.product
      ? `/${routeSlug}?cat=${encodeURIComponent(extra.cat)}&product=${extra.product}`
      : extra?.cat
      ? `/${routeSlug}?cat=${encodeURIComponent(extra.cat)}`
      : extra?.product
      ? `/${routeSlug}?product=${extra.product}`
      : `/${routeSlug}`;

  function handleCopyConfirmation() {
    if (!activeConfirmation) return;
    const text = activeConfirmation.whatsappMessage;
    const done = () => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text: string, done: () => void) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      done();
    } catch {
      /* noop */
    }
    document.body.removeChild(ta);
  }

  // Dynamic tenant brand color override on the storefront wrapper
  const tenantThemeVars = {
    "--brand": activePalette.accent,
    "--brand-hover": activePalette.accentHover,
    "--brand-soft": activePalette.soft,
  } as React.CSSProperties;

  const hasStoreWhatsapp = Boolean(cleanPhone(tenant.whatsapp));

  const currentItemUnitPrice = activeProduct
    ? activeProduct.basePrice + (activeProduct.sizes[sizeIdx]?.delta ?? 0)
    : 0;
  const currentItemTotal = currentItemUnitPrice * qty;

  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const effectiveDeliveryType = tenant.offersDelivery ? deliveryType : "retirada";
  const cartDeliveryFee =
    effectiveDeliveryType === "entrega" ? tenant.deliveryFee : 0;
  const cartTotal = cartSubtotal + cartDeliveryFee;
  const depositPercent =
    typeof tenant.depositPercent === "number" ? tenant.depositPercent : 50;
  const cartDepositAmount = getDepositAmount(cartTotal, depositPercent);

  function openProductConfigurator(product: ProductDTO) {
    setSelectedProductId(product.id);
    setSizeIdx(0);
    setQty(1);
    setSelectedMassa(tenantBatters[0]);
    setSelectedRecheio(tenantFillings[0]);
    setItemNote("");
  }

  function handleAddToCart() {
    if (!activeProduct) return;
    const chosenSize =
      activeProduct.sizes[sizeIdx] ?? { label: "Padrão", delta: 0 };
    const unitPrice = activeProduct.basePrice + chosenSize.delta;
    const trimmedNote = itemNote.trim();
    const customization: CartEntry["customization"] = activeProduct.customizable
      ? {
          massa: selectedMassa || tenantBatters[0],
          recheio: selectedRecheio || tenantFillings[0],
          ...(trimmedNote ? { tema: trimmedNote } : {}),
        }
      : trimmedNote
      ? { tema: trimmedNote }
      : {};

    setCart((prev) => {
      const existingIdx = prev.findIndex(
        (entry) =>
          entry.productId === activeProduct.id &&
          entry.sizeLabel === chosenSize.label &&
          (entry.customization.massa || "") === (customization.massa || "") &&
          (entry.customization.recheio || "") ===
            (customization.recheio || "") &&
          (entry.customization.tema || "") === (customization.tema || "")
      );
      const next =
        existingIdx >= 0
          ? prev.map((entry, idx) =>
              idx === existingIdx
                ? { ...entry, quantity: Math.min(20, entry.quantity + qty) }
                : entry
            )
          : [
              ...prev,
              {
                cartId: `${activeProduct.id}_${Date.now()}_${Math.random()
                  .toString(36)
                  .slice(2, 6)}`,
                productId: activeProduct.id,
                itemName: activeProduct.name,
                sizeLabel: chosenSize.label,
                quantity: qty,
                unitPrice,
                imageUrl: activeProduct.imageUrl || "/images/bolo-artesanal.jpg",
                customization,
              },
            ];
      if (!testGuided) persistCart(next);
      return next;
    });

    setSelectedProductId(null);
    setQty(1);
    setSizeIdx(0);
    setItemNote("");
    setCheckoutError(null);
  }

  function updateCartItemQty(cartId: string, delta: number) {
    setCart((prev) => {
      const next = prev
        .map((item) =>
          item.cartId === cartId
            ? { ...item, quantity: Math.min(50, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0);
      if (next.length === 0) {
        setCartOpen(false);
      }
      if (!testGuided) persistCart(next);
      return next;
    });
  }

  function removeCartItem(cartId: string) {
    setCart((prev) => {
      const next = prev.filter((item) => item.cartId !== cartId);
      if (next.length === 0) {
        setCartOpen(false);
      }
      if (!testGuided) persistCart(next);
      return next;
    });
  }

  async function handleCheckoutSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (cart.length === 0) return;

    const cleanName = customerName.trim();
    const cleanPhoneVal = customerPhone.trim();
    const cleanAddress = address.trim();

    if (!testGuided && cleanName.length < 2) {
      setCheckoutError("Informe seu nome para enviar o pedido.");
      return;
    }
    if (!testGuided && cleanPhoneVal.replace(/\D/g, "").length < 8) {
      setCheckoutError("Informe um WhatsApp válido com DDD.");
      return;
    }
    if (!testGuided && effectiveDeliveryType === "entrega" && cleanAddress.length < 4) {
      setCheckoutError("Informe o endereço completo para entrega.");
      return;
    }
    if (isDateTooSoon && !testGuided) {
      setCheckoutError(
        `Esta confeitaria precisa de ${tenant.minLeadHours}h de antecedência. Escolha a partir de ${formatDateBR(minDeliveryDate)}.`
      );
      return;
    }
    if (isDateFull && !testGuided) {
      setCheckoutError("Esta data está com a agenda cheia. Escolha outro dia.");
      return;
    }

    setCheckoutError(null);

    const itemNotes = cart
      .map((c) => c.customization.tema?.trim())
      .filter(Boolean)
      .join(" · ");
    const combinedNotes = [checkoutNotes.trim(), itemNotes]
      .filter(Boolean)
      .join(" · ");

    if (testGuided) {
      const created = sandbox.addSimulatedOrder(
        {
          customerName: cleanName || "Clara Mendes",
          customerPhone: cleanPhoneVal || "(11) 98765-4321",
          deliveryDate,
          deliveryTime,
          deliveryType: effectiveDeliveryType,
          address: effectiveDeliveryType === "entrega" ? cleanAddress : "",
          totalAmount: cartTotal,
          notes: combinedNotes,
          items: cart.map((c) => ({
            id: `sim_item_${c.cartId}`,
            productId: c.productId,
            itemName: c.itemName,
            sizeLabel: c.sizeLabel,
            quantity: c.quantity,
            unitPrice: c.unitPrice,
            customization: c.customization,
          })),
        },
        tenant.nextOrderSeq
      );
      setCart([]);
      setCartOpen(false);
      setTestGuided(false);
      trackFunnelEvent("simulou_pedido", {
        slug: routeSlug,
        meta: { itemsCount: cart.length, total: cartTotal },
      });
      router.push(`/painel?simulated=${encodeURIComponent(created.code)}`);
      return;
    }

    setSubmittingOrder(true);
    try {
      const res = await fetch(`/api/catalog/${apiSlug}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: cleanName,
          phone: cleanPhoneVal,
          deliveryDate,
          deliveryTime,
          deliveryType: effectiveDeliveryType,
          address: effectiveDeliveryType === "entrega" ? cleanAddress : "",
          notes: combinedNotes,
          customTenantName: effectiveName,
          items: cart.map((c) => ({
            productId: c.productId,
            itemName: c.itemName,
            sizeLabel: c.sizeLabel,
            quantity: c.quantity,
            unitPrice: c.unitPrice,
            customization: c.customization,
          })),
        }),
      });
      const payload = (await res.json()) as {
        error?: string;
        order?: { id: string; code: string };
        whatsappMessage?: string;
        whatsappUrl?: string;
      };
      if (!res.ok || !payload.order) {
        setCheckoutError(
          payload.error || "Não foi possível enviar seu pedido agora."
        );
        return;
      }

      setLocalOccupancyBump((prev) => ({
        ...prev,
        [deliveryDate]: (prev[deliveryDate] || 0) + 1,
      }));
      setCart([]);
      persistCart([]);
      setCartOpen(false);
      setClientConfirmation({
        orderCode: payload.order.code,
        orderId: payload.order.id,
        whatsappMessage: payload.whatsappMessage || "",
        whatsappUrl: payload.whatsappUrl || "",
      });
    } catch {
      setCheckoutError("Erro de conexão ao enviar pedido. Tente novamente.");
    } finally {
      setSubmittingOrder(false);
    }
  }

  return (
    <div style={tenantThemeVars} className="min-h-screen flex flex-col paper-grain">
      {/* Barra discreta de prévia — visível apenas para a dona da loja ou no modo demo/teste */}
      {showPreviewBar && (
        <div className="bg-[var(--surface-subtle)] border-b border-[var(--border-warm)]">
          <div className="max-w-4xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-[var(--ink-muted)]">
              {testGuided
                ? cart.length === 0
                  ? "Modo teste · Escolha um produto abaixo para simular um pedido"
                  : "Modo teste · Abra a sacola para finalizar e ver o pedido no painel"
                : !tenant.whatsapp.trim()
                  ? "Complete seu WhatsApp no painel para receber pedidos"
                  : "Assim sua cliente vê seu cardápio"}
            </span>
            <Link
              href="/painel"
              className="btn-ghost px-3.5 min-h-[38px] rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Painel da confeiteira</span>
            </Link>
          </div>
        </div>
      )}

      {/* Main Storefront */}
      <main
        className={`flex-1 max-w-4xl w-full mx-auto px-4 pt-3.5 sm:pt-5 space-y-4 sm:space-y-7 overflow-x-clip ${
          cart.length > 0 ? "pb-36" : "pb-20"
        }`}
      >
        {initialNotice && (
          <div className="badge-orcamento rounded-2xl px-4 py-3 text-xs font-bold">
            {initialNotice}
          </div>
        )}

        {/* Boutique Editorial Cover Header sobre grade hairline */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="hero-recipe-grid hidden sm:block pointer-events-none absolute inset-0 sm:-inset-4 rounded-3xl"
          />
          <section className="relative z-10 surface-editorial rounded-3xl overflow-hidden">
          <div className="hidden sm:block relative sm:h-56 w-full overflow-hidden bg-[#EFE7DC]">
            <img
              src={tenant.coverUrl || "/images/hero-atelie.jpg"}
              alt={tenant.name}
              width={1200}
              height={670}
              className="w-full h-full object-cover object-top ring-1 ring-black/5"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[rgba(26,24,22,0.4)] via-transparent to-transparent" />
          </div>

          <div className="p-4 sm:px-8 sm:pb-7 sm:pt-0">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4">
              <div className="flex items-center sm:items-end gap-3 sm:gap-4 min-w-0 flex-1 w-full sm:w-auto">
                {hasCustomAvatar(tenant.avatarUrl, !isRealStorefront || tenant.isDemo) ? (
                  <img
                    src={tenant.avatarUrl || "/images/marina-avatar.jpg"}
                    alt={effectiveName}
                    width={96}
                    height={96}
                    className="w-14 h-14 sm:w-24 sm:h-24 rounded-2xl object-cover object-top bg-[#EFE7DC] border-2 sm:border-4 border-[var(--surface)] ring-1 ring-black/5 shadow-md shrink-0 sm:-mt-12 relative z-10"
                  />
                ) : (
                  <div
                    style={{ backgroundColor: activePalette.accent }}
                    className="w-14 h-14 sm:w-24 sm:h-24 rounded-2xl border-2 sm:border-4 border-[var(--surface)] ring-1 ring-black/5 shadow-md shrink-0 sm:-mt-12 relative z-10 flex items-center justify-center font-display text-xl sm:text-3xl font-bold text-white tracking-tight"
                  >
                    {getStoreInitials(effectiveName)}
                  </div>
                )}
                <div className="sm:pt-3 min-w-0 flex-1">
                  <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.14em] font-semibold text-[var(--brand)] tabular-nums truncate">
                    {APP_DOMAIN}/{effectiveSlug}
                  </p>
                  <h1 className="font-display text-2xl sm:text-5xl font-semibold tracking-[-0.025em] text-[var(--ink)] leading-[1.08] sm:leading-[1.04] mt-0.5 sm:mt-1 break-words sm:truncate">
                    {effectiveName}
                  </h1>
                  {tenant.whatsapp.trim() && (
                    <a
                      href={`https://wa.me/${cleanPhone(tenant.whatsapp)}?text=${encodeURIComponent(
                        `Olá ${effectiveName}! Vi seu cardápio no Confeita e gostaria de tirar uma dúvida.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="sm:hidden inline-flex items-center gap-1.5 min-h-[44px] -my-2 text-xs font-bold text-[var(--brand)] underline underline-offset-2"
                    >
                      <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>Tirar dúvida no WhatsApp</span>
                    </a>
                  )}
                </div>
              </div>
              <div className="hidden sm:flex items-center gap-3 shrink-0 self-start sm:self-auto">
                {tenant.whatsapp.trim() && (
                  <a
                    href={`https://wa.me/${cleanPhone(tenant.whatsapp)}?text=${encodeURIComponent(
                      `Olá ${effectiveName}! Vi seu cardápio no Confeita e gostaria de tirar uma dúvida.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-ghost px-3 sm:px-3.5 min-h-[40px] rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[var(--brand)]" />
                    <span>Tirar dúvida</span>
                  </a>
                )}
                <AtelierStamp
                  variant="circular"
                  color={activePalette.accent}
                  className="hidden sm:block"
                />
              </div>
            </div>

            <p className="text-xs sm:text-base text-[var(--ink-soft)] mt-2.5 sm:mt-4 max-w-2xl leading-relaxed line-clamp-2 sm:line-clamp-none">
              {tenant.bio}
            </p>

            {/* Mobile: lista compacta sem pills pesados */}
            <ul className="sm:hidden mt-3 pt-2.5 border-t border-[var(--border-warm)] space-y-1.5 text-xs text-[var(--ink-soft)]">
              <li className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-[var(--brand)] shrink-0" />
                <span className="tabular-nums">
                  <strong className="text-[var(--ink)]">{tenant.minLeadHours}h de antecedência</strong> para encomendas
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Truck className="w-3.5 h-3.5 text-[var(--brand)] shrink-0 mt-0.5" />
                <span className="tabular-nums leading-snug">
                  {tenant.offersDelivery
                    ? `${
                        tenant.deliveryFee > 0
                          ? `Entrega (${formatBRL(tenant.deliveryFee)})`
                          : "Entrega grátis"
                      } ou retirada gratuita${
                        tenant.pickupNeighborhood ? ` · ${tenant.pickupNeighborhood}` : ""
                      }`
                    : `Somente retirada${
                        tenant.pickupNeighborhood ? ` · ${tenant.pickupNeighborhood}` : " no local"
                      }`}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Wallet className="w-3.5 h-3.5 text-[var(--brand)] shrink-0" />
                <span className="tabular-nums">{getDepositBadgeText(depositPercent)}</span>
              </li>
            </ul>

            {/* Desktop/Tablet: pílulas originais */}
            <div className="hidden sm:flex mt-3.5 sm:mt-5 pt-3 sm:pt-4 border-t border-[var(--border-warm)] flex-wrap items-center gap-2 text-xs text-[var(--ink-soft)]">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 rounded-lg bg-[var(--bg-page)] border border-[var(--border-warm)] font-semibold text-[var(--ink)] tabular-nums whitespace-nowrap shrink-0">
                <Clock className="w-3.5 h-3.5 text-[var(--brand)] shrink-0" />
                {tenant.minLeadHours}h de antecedência
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 rounded-lg bg-[var(--bg-page)] border border-[var(--border-warm)] font-medium tabular-nums max-w-full leading-snug">
                <Truck className="w-3.5 h-3.5 text-[var(--brand)] shrink-0" />
                <span>
                  {tenant.offersDelivery
                    ? `${
                        tenant.deliveryFee > 0
                          ? `Entrega (${formatBRL(tenant.deliveryFee)})`
                          : "Entrega grátis"
                      } ou retirada gratuita${
                        tenant.pickupNeighborhood ? ` · ${tenant.pickupNeighborhood}` : ""
                      }`
                    : `Somente retirada${
                        tenant.pickupNeighborhood ? ` · ${tenant.pickupNeighborhood}` : " no local"
                      }`}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 rounded-lg bg-[var(--bg-page)] border border-[var(--border-warm)] font-medium tabular-nums whitespace-nowrap shrink-0">
                {getDepositBadgeText(depositPercent)}
              </span>
            </div>
          </div>
        </section>
        </div>

        {/* Menu Category Tabs — Somente categorias com produtos ativos */}
        <div className="scroll-fade-x border-b border-[var(--border-warm)]">
          <div className="flex items-center gap-5 overflow-x-auto no-scrollbar pr-8">
            {visibleCategories.map((cat) => {
              const active = category === cat;
              const href =
                cat === "Todos" ? catalogHref() : catalogHref({ cat });
              return (
                <Link
                  key={cat}
                  href={href}
                  onClick={() => setCategory(cat)}
                  className={`min-h-[44px] min-w-[44px] shrink-0 justify-center inline-flex items-center text-sm cursor-pointer whitespace-nowrap border-b-2 transition-colors duration-150 ease-out ${
                    active
                      ? "border-[var(--brand)] text-[var(--ink)] font-bold"
                      : "border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)] font-medium"
                  }`}
                >
                  {cat}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Editorial Menu Grid */}
        {products.length === 0 ? (
          <div className="surface-card rounded-2xl py-12 px-6 text-center space-y-3">
            <p className="font-display text-xl font-bold text-[var(--ink)]">
              Cardápio em atualização
            </p>
            <p className="text-xs sm:text-sm text-[var(--ink-soft)] max-w-md mx-auto leading-relaxed">
              Esta confeitaria está preparando os itens da vitrine. Fale diretamente pelo WhatsApp para fazer sua encomenda!
            </p>
            {hasStoreWhatsapp && (
              <div className="pt-1">
                <a
                  href={`https://wa.me/${cleanPhone(tenant.whatsapp)}?text=${encodeURIComponent(
                    `Olá ${effectiveName}! Vi seu link no Confeita e gostaria de fazer uma encomenda.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-zap px-5 min-h-[44px] rounded-xl text-xs font-bold inline-flex items-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Chamar no WhatsApp</span>
                </a>
              </div>
            )}
          </div>
        ) : (
        <div
          key={category}
          className="filter-fade grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6"
        >
          {filteredProducts.map((p, idx) => {
            const minPrice = Math.min(
              ...p.sizes.map((s) => p.basePrice + s.delta)
            );
            const productHref =
              category !== "Todos"
                ? catalogHref({ cat: category, product: p.id })
                : catalogHref({ product: p.id });
            const qtyInCart = cart
              .filter((c) => c.productId === p.id)
              .reduce((sum, c) => sum + c.quantity, 0);
            return (
              <RevealOnScroll
                key={p.id}
                as="article"
                delay={(idx % 4) * 60}
                className="surface-card rounded-2xl overflow-hidden flex flex-col"
              >
                <div className="p-2.5 pb-0">
                  <div className="img-clip-frame relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-[var(--bg-page)]">
                    <div className="img-clip-media w-full h-full">
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        width={960}
                        height={717}
                        loading={idx < 2 ? "eager" : "lazy"}
                        decoding="async"
                        className="w-full h-full object-cover ring-1 ring-black/5"
                      />
                    </div>
                    {qtyInCart > 0 && (
                      <span className="absolute top-2.5 right-2.5 z-10 px-2.5 py-1 rounded-full bg-[var(--brand)] text-white text-[11px] font-bold tabular-nums shadow-xs">
                        {qtyInCart} na sacola
                      </span>
                    )}
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <h2 className="font-display text-xl font-bold">
                      {p.name}
                    </h2>
                    {p.customizable && (
                      <p className="text-xs font-medium text-[var(--brand)] mt-1">
                        Personalize massa e recheio
                      </p>
                    )}
                    <p className="text-xs sm:text-sm text-[var(--ink-soft)] mt-1.5 leading-relaxed">
                      {p.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-3.5 border-t border-[var(--border-warm)]">
                    <div>
                      {p.sizes.length > 1 && (
                        <span className="text-xs text-[var(--ink-muted)] block">
                          A partir de
                        </span>
                      )}
                      <span className="font-display text-2xl font-bold tabular-nums whitespace-nowrap text-[var(--ink)]">
                        {formatBRL(minPrice)}
                      </span>
                    </div>
                    <Link
                      href={productHref}
                      onClick={(e) => {
                        e.preventDefault();
                        openProductConfigurator(p);
                      }}
                      className="group/cta btn-brand px-5 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <span>{p.customizable || p.sizes.length > 1 ? "Montar pedido" : "Adicionar"}</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 ease-out group-hover/cta:translate-x-[3px]" />
                    </Link>
                  </div>
                </div>
              </RevealOnScroll>
            );
          })}
        </div>
        )}

        {/* Quiet Brand Attribution */}
        <footer className="pt-8 border-t border-[var(--border-warm)] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--ink-muted)]">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1">
            <span>{effectiveName} · Feito artesanalmente sob encomenda</span>
            <Link href="/termos" className="px-1.5 hover:text-[var(--ink)] underline underline-offset-2">
              Termos
            </Link>
            <Link href="/privacidade" className="px-1.5 hover:text-[var(--ink)] underline underline-offset-2">
              Privacidade
            </Link>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 opacity-85 hover:opacity-100"
          >
            <span>Vitrine por</span>
            <ConfeitaLogo size="sm" />
          </Link>
        </footer>
      </main>

      <OvenSpectrumBand compact accentColor={activePalette.accent} />

      {/* Modal 1: Product Configurator -> Adicionar à sacola */}
      {activeProduct && (
        <BottomSheetModal
          title={activeProduct.name}
          subtitle={activeProduct.category}
          onClose={() => {
            setSelectedProductId(null);
          }}
          maxWidth="lg"
          footer={
            <div className="flex items-center justify-between gap-3">
              {/* Stepper tátil 44x44 */}
              <div className="inline-flex items-center gap-1 rounded-full surface-subtle p-1">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  disabled={qty <= 1}
                  aria-label="Diminuir quantidade"
                  className="btn-ghost w-11 h-11 rounded-full inline-flex items-center justify-center cursor-pointer active:scale-[0.97] transition-transform duration-[120ms] ease-out"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-8 text-center text-sm font-bold tabular-nums">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(20, q + 1))}
                  disabled={qty >= 20}
                  aria-label="Aumentar quantidade"
                  className="btn-ghost w-11 h-11 rounded-full inline-flex items-center justify-center cursor-pointer active:scale-[0.97] transition-transform duration-[120ms] ease-out"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                className="btn-brand flex-1 sm:flex-initial px-5 min-h-[44px] rounded-xl text-xs sm:text-sm font-bold cursor-pointer tabular-nums whitespace-nowrap"
              >
                Adicionar à sacola · {formatBRL(currentItemTotal)}
              </button>
            </div>
          }
        >
          <div className="relative h-36 sm:h-44 w-full overflow-hidden rounded-2xl bg-[var(--surface-subtle)]">
            <img
              src={activeProduct.imageUrl}
              alt={activeProduct.name}
              width={960}
              height={717}
              className="w-full h-full object-cover ring-1 ring-black/5"
            />
          </div>

          <p className="text-xs sm:text-sm text-[var(--ink-soft)] leading-relaxed">
            {activeProduct.description}
          </p>

          {/* Size Options */}
          <div>
            <p className="text-xs font-bold text-[var(--ink-soft)] mb-2">
              1. Escolha o tamanho
            </p>
            <div className="space-y-2">
              {activeProduct.sizes.map((s, idx) => (
                <label
                  key={s.label}
                  className="flex items-center justify-between min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[var(--border-warm)] bg-[var(--surface-subtle)]/60 cursor-pointer has-[:checked]:border-[var(--brand)] has-[:checked]:bg-[var(--brand-soft)]"
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="radio"
                      name="sizeIdx"
                      value={idx}
                      checked={sizeIdx === idx}
                      onChange={() => setSizeIdx(idx)}
                      className="w-4 h-4 accent-[var(--brand)]"
                    />
                    <span className="text-xs sm:text-sm font-medium">
                      {s.label}
                    </span>
                  </div>
                  <span className="text-xs sm:text-sm font-bold tabular-nums whitespace-nowrap">
                    {formatBRL(activeProduct.basePrice + s.delta)}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {activeProduct.customizable && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
                  2. Escolha a massa
                </label>
                <CustomSelect
                  name="massa"
                  value={selectedMassa}
                  onChange={setSelectedMassa}
                  ariaLabel="Massa"
                  options={tenantBatters.map((m) => ({ value: m, label: m }))}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
                  3. Escolha o recheio
                </label>
                <CustomSelect
                  name="recheio"
                  value={selectedRecheio}
                  onChange={setSelectedRecheio}
                  ariaLabel="Recheio"
                  options={tenantFillings.map((r) => ({ value: r, label: r }))}
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
              {activeProduct.customizable
                ? "4. Tema, frase no bolo ou alergias"
                : "2. Sabores preferidos ou observações"}
            </label>
            <input
              type="text"
              name="itemNote"
              value={itemNote}
              onChange={(e) => setItemNote(e.target.value)}
              placeholder={
                activeProduct.customizable
                  ? 'Ex.: Tons pastéis, escrever "Parabéns Clara!"'
                  : "Ex.: Metade brigadeiro belga e metade pistache"
              }
              className="input-field w-full px-3.5 min-h-[44px] rounded-xl text-xs sm:text-sm"
            />
            {itemAllergyDetection && (
              <div className="mt-2 rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] text-[#991B1B] px-3 py-2 flex items-center gap-2 text-xs font-bold">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  {itemAllergyDetection.label} — destacaremos na comanda da
                  cozinha!
                </span>
              </div>
            )}
          </div>
        </BottomSheetModal>
      )}

      {/* Barra flutuante fixa da sacola multi-itens */}
      {cart.length > 0 && !activeProduct && !cartOpen && !activeConfirmation && (
        <div className="fixed bottom-0 inset-x-0 z-40 px-4 pt-3 safe-pb-floating bg-gradient-to-t from-[var(--bg-page)] via-[var(--bg-page)]/95 to-transparent pointer-events-none">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="pointer-events-auto max-w-4xl mx-auto w-full min-h-[52px] rounded-xl btn-brand px-4 flex items-center justify-between gap-3 shadow-[0_12px_28px_-8px_rgba(26,24,22,0.35)] cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold">
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span>
                {testGuided ? "Abrir sacola e testar pedido" : "Ver sacola"} ({cartItemCount}{" "}
                {cartItemCount === 1 ? "item" : "itens"})
              </span>
            </span>
            <span className="text-sm font-bold tabular-nums whitespace-nowrap">
              {formatBRL(cartSubtotal)}
            </span>
          </button>
        </div>
      )}

      {/* Modal 2: Checkout da Sacola Multi-Itens */}
      {cartOpen && cart.length > 0 && (
        <BottomSheetModal
          title={testGuided ? "Simulação guiada · Sua sacola" : "Sua sacola"}
          subtitle={`${cartItemCount} ${
            cartItemCount === 1 ? "item" : "itens"
          } · ${effectiveName}`}
          onClose={() => {
            setCartOpen(false);
          }}
          maxWidth="xl"
          footer={
            <div className="space-y-2">
              {checkoutError && (
                <p className="text-xs font-bold text-[#991B1B] bg-[#FEE2E2] border border-[#FCA5A5] rounded-xl px-3 py-2">
                  {checkoutError}
                </p>
              )}
              <button
                type="submit"
                form="confeita-bag-checkout-form"
                disabled={submittingOrder || ((isDateFull || isDateTooSoon) && !testGuided)}
                className="btn-brand w-full min-h-[48px] rounded-xl text-xs sm:text-sm font-bold cursor-pointer tabular-nums flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <span>
                  {submittingOrder
                    ? "Enviando pedido..."
                    : testGuided
                    ? `Confirmar pedido de teste · ${formatBRL(cartTotal)}`
                    : hasStoreWhatsapp
                    ? `Enviar pedido no WhatsApp · ${formatBRL(cartTotal)}`
                    : `Confirmar pedido · ${formatBRL(cartTotal)}`}
                </span>
              </button>
              {!testGuided && (
                <p className="text-[11px] text-center text-[var(--ink-soft)] font-medium">
                  {depositPercent <= 0 ? (
                    "Você não paga agora · Combinamos o pagamento no WhatsApp após confirmar."
                  ) : depositPercent >= 100 ? (
                    <>
                      Você não paga agora · O pagamento de{" "}
                      <strong className="text-[var(--ink)]">
                        {formatBRL(cartDepositAmount)}
                      </strong>{" "}
                      só acontece após a confeitaria confirmar.
                    </>
                  ) : (
                    <>
                      Você não paga agora · Só paga o sinal de{" "}
                      <strong className="text-[var(--ink)]">
                        {formatBRL(cartDepositAmount)}
                      </strong>{" "}
                      depois que a confeitaria confirmar.
                    </>
                  )}
                </p>
              )}
            </div>
          }
        >
          {/* Lista de itens da sacola */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-[var(--ink-soft)]">
                1. Itens escolhidos
              </p>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="text-xs font-bold text-[var(--brand)] hover:underline min-h-[36px] px-2 cursor-pointer inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Adicionar outro item</span>
              </button>
            </div>

            <div className="space-y-2">
              {cart.map((item) => {
                const details = [
                  item.sizeLabel,
                  item.customization.massa,
                  item.customization.recheio,
                  item.customization.tema,
                ]
                  .filter(Boolean)
                  .join(" · ");
                return (
                  <div
                    key={item.cartId}
                    className="rounded-2xl border border-[var(--border-warm)] bg-[var(--bg-page)] p-3 space-y-2.5"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#EFE7DC] shrink-0 ring-1 ring-black/5">
                        <img
                          src={item.imageUrl || "/images/bolo-artesanal.jpg"}
                          alt={item.itemName}
                          width={48}
                          height={48}
                          loading="eager"
                          decoding="sync"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs sm:text-sm font-bold text-[var(--ink)] leading-snug">
                          {item.itemName}
                        </p>
                        <p className="text-[11px] text-[var(--ink-soft)] line-clamp-2 mt-0.5">
                          {details}
                        </p>
                      </div>
                      <p className="text-xs sm:text-sm font-bold tabular-nums text-[var(--ink)] shrink-0">
                        {formatBRL(item.unitPrice * item.quantity)}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-[var(--border-warm)]/70 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateCartItemQty(item.cartId, -1)}
                          aria-label={`Diminuir ${item.itemName}`}
                          className="btn-ghost w-10 h-10 rounded-full inline-flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-bold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartItemQty(item.cartId, 1)}
                          aria-label={`Aumentar ${item.itemName}`}
                          className="btn-ghost w-10 h-10 rounded-full inline-flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeCartItem(item.cartId)}
                        aria-label={`Remover ${item.itemName}`}
                        className="px-2.5 min-h-[38px] rounded-lg text-xs font-semibold text-[var(--ink-muted)] hover:text-[#991B1B] hover:bg-[#FEE2E2] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remover</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bloco único de entrega, data e dados da cliente */}
          <form
            id="confeita-bag-checkout-form"
            onSubmit={handleCheckoutSubmit}
            className="pt-3 border-t border-[var(--border-warm)] space-y-3"
          >
            <p className="text-xs font-bold text-[var(--ink-soft)]">
              2. Seus dados, data e recebimento
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-5">
                <label
                  htmlFor="bag-customer-name"
                  className="block text-[11px] font-bold text-[var(--ink-muted)] mb-1"
                >
                  Seu nome
                </label>
                <input
                  id="bag-customer-name"
                  type="text"
                  autoComplete="name"
                  name="customerName"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  required={!testGuided}
                  placeholder="Seu nome"
                  className="input-field w-full px-3.5 min-h-[44px] rounded-xl text-xs sm:text-sm"
                />
              </div>
              <div className="sm:col-span-7">
                <label
                  htmlFor="bag-customer-phone"
                  className="block text-[11px] font-bold text-[var(--ink-muted)] mb-1"
                >
                  Seu WhatsApp
                </label>
                <input
                  id="bag-customer-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  name="phone"
                  value={customerPhone}
                  onChange={(e) =>
                    setCustomerPhone(formatBrPhoneInput(e.target.value))
                  }
                  onPaste={(e) => {
                    e.preventDefault();
                    const pasted = e.clipboardData.getData("text");
                    setCustomerPhone(formatBrPhoneInput(pasted));
                  }}
                  required={!testGuided}
                  placeholder="(11) 99999-9999"
                  className="input-field w-full px-3.5 min-h-[44px] rounded-xl text-xs sm:text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <div className="sm:col-span-4">
                <label className="block text-[11px] font-bold text-[var(--ink-muted)] mb-1">
                  Dia da entrega
                </label>
                <PtBrDateField
                  name="deliveryDate"
                  value={deliveryDate}
                  minISO={testGuided ? undefined : minDeliveryDate}
                  onChangeISO={(iso) => iso && setDeliveryDate(iso)}
                  required
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-[11px] font-bold text-[var(--ink-muted)] mb-1">
                  Horário
                </label>
                <PtBrTimeField
                  name="deliveryTime"
                  value={deliveryTime}
                  onChange={setDeliveryTime}
                />
              </div>
              <div className="sm:col-span-5">
                <label className="block text-[11px] font-bold text-[var(--ink-muted)] mb-1">
                  Recebimento
                </label>
                {tenant.offersDelivery ? (
                  <CustomSelect
                    name="deliveryType"
                    value={effectiveDeliveryType}
                    onChange={(v) =>
                      setDeliveryType(v === "entrega" ? "entrega" : "retirada")
                    }
                    ariaLabel="Modalidade de recebimento"
                    options={[
                      {
                        value: "retirada",
                        label: tenant.pickupNeighborhood
                          ? `Retirada · ${tenant.pickupNeighborhood}`
                          : "Retirada (Grátis)",
                      },
                      {
                        value: "entrega",
                        label:
                          tenant.deliveryFee > 0
                            ? `Entrega (+ ${formatBRL(tenant.deliveryFee)})`
                            : "Entrega grátis",
                      },
                    ]}
                  />
                ) : (
                  <div className="input-field w-full px-3 min-h-[44px] rounded-xl text-xs font-semibold flex items-center text-[var(--ink)] bg-[var(--surface-subtle)]">
                    Retirada grátis
                    {tenant.pickupNeighborhood ? ` · ${tenant.pickupNeighborhood}` : ""}
                  </div>
                )}
              </div>
            </div>

            {isDateTooSoon && !testGuided && (
              <div className="rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] text-[#991B1B] p-3 text-xs font-bold">
                Esta confeitaria precisa de {tenant.minLeadHours}h de antecedência — escolha a partir de {formatDateBR(minDeliveryDate)}.
              </div>
            )}

            <OvenThermometer
              used={dateOccupancy}
              limit={effectiveDailyLimit}
              dateLabel={
                deliveryDate === initialToday
                  ? "Hoje"
                  : deliveryDate.split("-").reverse().slice(0, 2).join("/")
              }
              compact
              customerFriendly
            />
            {isDateFull && !testGuided && (
              <div className="rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] text-[#991B1B] p-3 text-xs font-bold">
                Agenda cheia neste dia — escolha outra data para garantir sua
                vaga.
              </div>
            )}

            <div
              ref={addressWrapRef}
              className="collapse-row"
              data-open={effectiveDeliveryType === "entrega" ? "true" : "false"}
              aria-hidden={effectiveDeliveryType !== "entrega"}
              style={{
                gridTemplateRows: effectiveDeliveryType === "entrega" ? "1fr" : "0fr",
              }}
            >
              <div className="overflow-hidden min-h-0">
                <div className="pb-0.5">
                  <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
                    Endereço para entrega
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required={effectiveDeliveryType === "entrega" && !testGuided}
                    disabled={effectiveDeliveryType !== "entrega"}
                    tabIndex={effectiveDeliveryType === "entrega" ? 0 : -1}
                    placeholder="Rua, número, complemento e bairro"
                    className="input-field w-full px-3.5 min-h-[44px] rounded-xl text-xs sm:text-sm"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
                Observações gerais ou alergias
              </label>
              <input
                type="text"
                name="checkoutNotes"
                value={checkoutNotes}
                onChange={(e) => setCheckoutNotes(e.target.value)}
                placeholder="Ex.: Intolerância à lactose, embalagem para presente..."
                className="input-field w-full px-3.5 min-h-[44px] rounded-xl text-xs sm:text-sm"
              />
              {checkoutAllergy && (
                <div className="mt-2 rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] text-[#991B1B] px-3 py-2 flex items-center gap-2 text-xs font-bold">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>
                    {checkoutAllergy.label} — destacaremos na comanda da
                    cozinha!
                  </span>
                </div>
              )}
            </div>

            {/* Resumo total e sinal 50% Pix */}
            <div className="rounded-2xl bg-[var(--bg-page)] border border-[var(--border-warm)] p-3.5 space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-[var(--ink-soft)] tabular-nums">
                <span>Subtotal ({cartItemCount} {cartItemCount === 1 ? "item" : "itens"})</span>
                <span>{formatBRL(cartSubtotal)}</span>
              </div>
              {effectiveDeliveryType === "entrega" && (
                <div className="flex items-center justify-between text-[var(--ink-soft)] tabular-nums">
                  <span>Taxa de entrega</span>
                  <span>
                    {cartDeliveryFee > 0 ? formatBRL(cartDeliveryFee) : "Grátis"}
                  </span>
                </div>
              )}
              <div className="pt-1.5 border-t border-[var(--border-warm)] flex items-center justify-between font-bold text-sm text-[var(--ink)] tabular-nums">
                <span>Total estimado</span>
                <span>{formatBRL(cartTotal)}</span>
              </div>
              <div className="flex items-center justify-between text-[11px] font-bold text-[var(--brand)] tabular-nums">
                <span>
                  {depositPercent <= 0
                    ? "Pagamento"
                    : depositPercent >= 100
                    ? "Pagamento via Pix ao confirmar"
                    : `Sinal de ${depositPercent}% no Pix para confirmar`}
                </span>
                <span>
                  {depositPercent <= 0
                    ? "Combinar no WhatsApp"
                    : formatBRL(cartDepositAmount)}
                </span>
              </div>
            </div>
          </form>
        </BottomSheetModal>
      )}

      {/* Modal 3: Confirmação do Pedido (SSR ou Sacola) */}
      {activeConfirmation && (
        <BottomSheetModal
          title={`Pedido ${activeConfirmation.orderCode} registrado!`}
          subtitle={`Salvo em Orçamento da ${effectiveName} e pronto para enviar no WhatsApp.`}
          closeHref={initialConfirmation ? catalogHref() : undefined}
          onClose={() => {
            setClientConfirmation(null);
          }}
          maxWidth="lg"
          headerExtra={
            <div className="w-10 h-10 rounded-full inline-flex items-center justify-center badge-pronto">
              <Check className="w-5 h-5" />
            </div>
          }
          footer={
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyConfirmation}
                  className={`px-3.5 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5 transition-colors duration-150 ease-out ${
                    copied
                      ? "bg-[var(--success-soft)] text-[var(--success)] border-[1.5px] border-[var(--success)]/35"
                      : "btn-ghost"
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copiar
                    </>
                  )}
                </button>
                {activeConfirmation.whatsappUrl ? (
                  <a
                    href={activeConfirmation.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-zap px-4 min-h-[42px] rounded-xl text-xs font-bold flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : null}
              </div>
              {showPreviewBar && (
                <Link
                  href={`/painel?tab=orders&order=${activeConfirmation.orderId}`}
                  className="btn-brand px-4 min-h-[42px] rounded-xl text-xs font-bold inline-flex items-center"
                >
                  Ver no painel
                </Link>
              )}
            </div>
          }
        >
          {!activeConfirmation.whatsappUrl && (
            <div className="rounded-xl bg-[var(--tint-butter)] border border-[var(--border-warm)] px-3.5 py-2.5 text-xs text-[var(--ink-soft)]">
              Pedido registrado! Copie a mensagem abaixo e envie para a confeitaria.
            </div>
          )}
          <pre className="text-xs whitespace-pre-wrap font-sans p-3.5 rounded-2xl surface-subtle max-h-60 overflow-y-auto leading-relaxed">
            {activeConfirmation.whatsappMessage}
          </pre>
        </BottomSheetModal>
      )}
    </div>
  );
}
