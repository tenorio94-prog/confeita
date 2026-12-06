"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Cake,
  CalendarDays,
  Check,
  ChevronRight,
  ClipboardList,
  Copy,
  Crown,
  ExternalLink,
  LayoutGrid,
  List,
  Loader2,
  Lock,
  MapPin,
  MessageCircle,
  Pencil,
  Plus,
  Search,
  Settings2,
  Smartphone,
  Store,
  Users,
  X,
} from "lucide-react";
import { ConfeitaLogo } from "./BrandMark";
import { AccountSettingsModal } from "./AccountSettingsModal";
import { CategoryManagerBar } from "./CategoryManagerBar";
import { EditCustomerModal } from "./EditCustomerModal";
import { EditProductModal } from "./EditProductModal";
import { InstallAppBanner } from "./InstallAppBanner";
import { OrderDetailModal, type OrderEditablePatch } from "./OrderDetailModal";
import { NewOrderModal } from "./NewOrderModal";
import { NewCustomerModal } from "./NewCustomerModal";
import { NewProductModal } from "./NewProductModal";
import { StoreSettingsPanel } from "./StoreSettingsPanel";
import { UpgradePlanModal } from "./UpgradePlanModal";
import { UserAccountMenu } from "./UserAccountMenu";
import { BottomSheetModal } from "./ui/BottomSheetModal";
import { ClientMonogram, TicketNotchDivider } from "./ui/AtelierArt";
import { EmptyState } from "./ui/EmptyState";
import { SectionTabs } from "./ui/SectionTabs";
import { StatusBadge } from "./ui/StatusBadge";
import {
  WhatsAppPreviewSheet,
  type WhatsAppSheetMode,
} from "./WhatsAppPreviewSheet";
import { useAtelierSandbox } from "@/hooks/useAtelierSandbox";
import { detectAllergyAlert } from "@/lib/allergy";
import { trackFunnelEvent } from "@/lib/analytics";
import { formatTrialEndShortBR, validatePromoCoupon } from "@/lib/promo-coupons";
import { APP_DOMAIN, APP_URL, buildSupportWhatsAppUrl } from "@/lib/site";
import { normalizeSlug } from "@/lib/slugs";
import {
  ATELIER_PALETTES,
  buildSharePreviewWhatsAppUrl,
  buildStorefrontHref,
  paletteFromHex,
} from "@/lib/atelier-sandbox";
import {
  getDepositAmount,
  getStoreInitials,
  getTenantCategories,
  hasCustomAvatar,
} from "@/lib/tenant-config";
import {
  addDaysISO,
  CANCELED_STATUS_META,
  cleanPhone,
  formatBRL,
  formatBrPhoneInput,
  formatDateBR,
  formatOrderBagSummary,
  formatOrderItemSummary,
  formatShortDateBR,
  fromCents,
  getNextStatus,
  getOrderBalance,
  getWeekdayShort,
  pluralize,
  relativeDayLabel,
  STATUSES,
  toCents,
} from "@/lib/format";
import type {
  AuthUserDTO,
  BootstrapPayload,
  CustomerDTO,
  OrderDTO,
  ProductDTO,
  TenantDTO,
} from "@/lib/types";

type BakerTab = "agenda" | "orders" | "customers" | "menu";
type AgendaFilter =
  | "all"
  | "today"
  | "pending"
  | "saldo"
  | "producao"
  | "entrega"
  | "retirada";

function getStatusBarColor(status: string): string {
  switch (status) {
    case "orcamento":
      return "oklch(0.68 0.14 72)";
    case "confirmado":
      return "oklch(0.54 0.08 252)";
    case "producao":
      return "oklch(0.60 0.11 52)";
    case "pronto":
      return "oklch(0.56 0.13 152)";
    case "cancelado":
      return "oklch(0.54 0.18 25)";
    default:
      return "oklch(0.76 0.01 85)";
  }
}

function buildPainelHref(params: {
  tab: BakerTab;
  view?: "kanban" | "list";
  status?: string;
  filter?: AgendaFilter;
  date?: string | null;
  customer?: string | null;
  order?: string | null;
  modal?: "new-order" | "new-customer" | "new-product" | null;
  q?: string;
}): string {
  const q = new URLSearchParams();
  if (params.tab !== "agenda" || params.order) q.set("tab", params.tab);
  if (params.view === "list") q.set("view", "list");
  if (params.status && params.status !== "all") q.set("status", params.status);
  if (params.filter && params.filter !== "all") q.set("filter", params.filter);
  if (params.date) q.set("date", params.date);
  if (params.customer) q.set("customer", params.customer);
  if (params.order) q.set("order", params.order);
  if (params.modal) q.set("modal", params.modal);
  if (params.q) q.set("q", params.q);
  const qs = q.toString();
  return qs ? `/painel?${qs}` : "/painel";
}

export function BakerWorkspace({
  initialData,
  initialToday,
  initialTab = "agenda",
  initialOrdersView,
  initialStatusFilter = "all",
  initialAgendaFilter = "all",
  initialAgendaDate = null,
  initialCustomerId = null,
  initialOrderId = null,
  initialModal = null,
  initialSearch = "",
  initialNotice = null,
  initialSimulatedCode = null,
  initialCoupon = "",
}: {
  initialData: BootstrapPayload;
  initialToday: string;
  initialTab?: BakerTab;
  initialOrdersView?: "kanban" | "list";
  initialStatusFilter?: string;
  initialAgendaFilter?: AgendaFilter;
  initialAgendaDate?: string | null;
  initialCustomerId?: string | null;
  initialOrderId?: string | null;
  initialModal?: "new-order" | "new-customer" | "new-product" | "upgrade" | null;
  initialSearch?: string;
  initialNotice?: string | null;
  initialSimulatedCode?: string | null;
  initialCoupon?: string;
}) {
  const sandbox = useAtelierSandbox();
  const isDemoMode = initialData.isDemoMode;
  const [currentUserState, setCurrentUserState] = useState<AuthUserDTO | null>(
    initialData.currentUser
  );
  const billing = initialData.billing;
  const trialEndShort = formatTrialEndShortBR(billing.trialEndsAt);
  const lockedOrderSet = useMemo(
    () => new Set(billing.lockedOrderIds),
    [billing.lockedOrderIds]
  );

  const [quickWhatsapp, setQuickWhatsapp] = useState(
    initialData.tenant.whatsapp || ""
  );
  const [quickPixKey, setQuickPixKey] = useState(
    initialData.tenant.pixKey || ""
  );
  const [savingQuickSetup, setSavingQuickSetup] = useState(false);
  const [tenantPatch, setTenantPatch] = useState<Partial<TenantDTO>>({});

  const tenant: TenantDTO = useMemo(() => {
    const base = {
      ...initialData.tenant,
      ...tenantPatch,
    };
    if (!isDemoMode || !sandbox.hydrated) {
      return base;
    }
    return {
      ...base,
      name: sandbox.atelierName,
      slug: sandbox.slug,
      pixKey:
        sandbox.slug !== initialData.tenant.slug
          ? `pix@${sandbox.slug}.com.br`
          : base.pixKey,
      primaryColor: sandbox.activePalette.accent,
      dailyOrderLimit: sandbox.dailyLimit,
    };
  }, [
    isDemoMode,
    initialData.tenant,
    tenantPatch,
    sandbox.hydrated,
    sandbox.atelierName,
    sandbox.slug,
    sandbox.activePalette.accent,
    sandbox.dailyLimit,
  ]);

  const depositPct =
    typeof tenant.depositPercent === "number" &&
    Number.isFinite(tenant.depositPercent)
      ? tenant.depositPercent
      : 50;

  const [addedProducts, setAddedProducts] = useState<ProductDTO[]>([]);
  const [productOverrides, setProductOverrides] = useState<
    Record<string, ProductDTO>
  >({});
  const [deletedProductIds, setDeletedProductIds] = useState<
    Record<string, boolean>
  >({});
  const products: ProductDTO[] = useMemo(() => {
    const seen = new Set<string>();
    const combined: ProductDTO[] = [];
    for (const p of [...initialData.products, ...addedProducts]) {
      if (deletedProductIds[p.id] || seen.has(p.id)) continue;
      seen.add(p.id);
      combined.push(productOverrides[p.id] ?? p);
    }
    return combined;
  }, [initialData.products, addedProducts, productOverrides, deletedProductIds]);
  const bakerCategories = useMemo(
    () => getTenantCategories(tenant, products),
    [tenant, products]
  );

  const [addedCustomers, setAddedCustomers] = useState<CustomerDTO[]>([]);
  const [customerOverrides, setCustomerOverrides] = useState<
    Record<string, CustomerDTO>
  >({});
  const [deletedCustomerIds, setDeletedCustomerIds] = useState<
    Record<string, boolean>
  >({});
  const customers: CustomerDTO[] = useMemo(() => {
    const seen = new Set<string>();
    const list: CustomerDTO[] = [];
    for (const c of [...addedCustomers, ...initialData.customers]) {
      if (deletedCustomerIds[c.id] || seen.has(c.id)) continue;
      seen.add(c.id);
      list.push(customerOverrides[c.id] ?? c);
    }
    return list;
  }, [initialData.customers, addedCustomers, customerOverrides, deletedCustomerIds]);

  const [addedOrders, setAddedOrders] = useState<OrderDTO[]>([]);
  const [orderPatches, setOrderPatches] = useState<
    Record<string, OrderEditablePatch>
  >({});

  type WorkspaceOrder = OrderDTO & {
    isSimulated?: boolean;
    customerName?: string;
    customerPhone?: string;
  };

  const orders: WorkspaceOrder[] = useMemo(() => {
    const seen = new Set<string>();
    const basePatched: WorkspaceOrder[] = [];
    for (const o of [...addedOrders, ...initialData.orders]) {
      if (deletedCustomerIds[o.customerId] || seen.has(o.id)) {
        continue;
      }
      seen.add(o.id);
      basePatched.push(orderPatches[o.id] ? { ...o, ...orderPatches[o.id] } : o);
    }
    if (!isDemoMode || !sandbox.hydrated || sandbox.simulatedOrders.length === 0) {
      return basePatched;
    }
    const usedCodes = new Set(basePatched.map((o) => o.code));
    let maxCodeNum = basePatched.reduce((max, o) => {
      const n = Number(o.code.replace(/\D/g, ""));
      return Number.isFinite(n) && n > max ? n : max;
    }, 1049);
    const dedupedSimulated = sandbox.simulatedOrders.map((so) => {
      if (!usedCodes.has(so.code)) {
        usedCodes.add(so.code);
        return so;
      }
      maxCodeNum += 1;
      const nextCode = `#CF-${maxCodeNum}`;
      usedCodes.add(nextCode);
      return { ...so, code: nextCode };
    });
    return [...dedupedSimulated, ...basePatched];
  }, [
    isDemoMode,
    addedOrders,
    initialData.orders,
    deletedCustomerIds,
    orderPatches,
    sandbox.hydrated,
    sandbox.simulatedOrders,
  ]);

  const [activeTab, setActiveTab] = useState<BakerTab>(initialTab);
  const [menuSubTab, setMenuSubTab] = useState<"products" | "settings">("products");
  const [cashPeriod, setCashPeriod] = useState<"week" | "month">("week");
  const [reorderingProductId, setReorderingProductId] = useState<string | null>(
    null
  );
  const [editingCustomer, setEditingCustomer] = useState<CustomerDTO | null>(
    null
  );
  const [agendaFilter, setAgendaFilter] =
    useState<AgendaFilter>(initialAgendaFilter);
  const [selectedAgendaDate, setSelectedAgendaDate] = useState<string | null>(
    initialAgendaDate
  );
  const [ordersView, setOrdersView] = useState<"kanban" | "list">(
    initialOrdersView ?? "list"
  );
  useEffect(() => {
    if (initialOrdersView) return;
    if (typeof window === "undefined") return;
    const timer = window.setTimeout(() => {
      if (window.innerWidth >= 1024) {
        setOrdersView("kanban");
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [initialOrdersView]);
  const [ordersStatusFilter, setOrdersStatusFilter] =
    useState<string>(initialStatusFilter);
  const [ordersSearch, setOrdersSearch] = useState(
    initialTab === "orders" ? initialSearch : ""
  );
  const [customerSearch, setCustomerSearch] = useState(
    initialTab === "customers" ? initialSearch : ""
  );
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(
    initialCustomerId || initialData.customers[0]?.id || ""
  );
  const [mobileCustomerDetailOpen, setMobileCustomerDetailOpen] = useState<boolean>(
    Boolean(initialCustomerId)
  );
  const [activeOrderId, setActiveOrderId] = useState<string | null>(
    initialOrderId || null
  );
  const [activeModal, setActiveModal] = useState<
    "new-order" | "new-customer" | "new-product" | null
  >(
    initialModal === "new-order" ||
      initialModal === "new-customer" ||
      initialModal === "new-product"
      ? initialModal
      : null
  );
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(
    initialModal === "upgrade"
  );

  function openNewOrderOrUpgrade(e?: React.MouseEvent) {
    if (!isDemoMode && billing.isAtLimit) {
      e?.preventDefault();
      setUpgradeModalOpen(true);
      return;
    }
    setActiveModal("new-order");
  }
  const [copiedSlug, setCopiedSlug] = useState(false);
  const [advancingId, setAdvancingId] = useState<string | null>(null);
  const [celebrationCode, setCelebrationCode] = useState<string | null>(
    initialSimulatedCode
  );
  const [reserveModalOpen, setReserveModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductDTO | null>(null);
  const [newProductInitialCategory, setNewProductInitialCategory] = useState<
    string | undefined
  >(undefined);
  const [duplicatingProductId, setDuplicatingProductId] = useState<
    string | null
  >(null);
  const [togglingProductId, setTogglingProductId] = useState<string | null>(
    null
  );
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [claimOwnerName, setClaimOwnerName] = useState("");
  const [claimAtelierName, setClaimAtelierName] = useState("");
  const [claimSlug, setClaimSlug] = useState("");
  const [claimSlugTouched, setClaimSlugTouched] = useState(false);
  const [claimWhatsapp, setClaimWhatsapp] = useState("");
  const [claimEmail, setClaimEmail] = useState("");
  const [claimPassword, setClaimPassword] = useState("");
  const [claimCoupon, setClaimCoupon] = useState(initialCoupon);
  const [claimError, setClaimError] = useState<string | null>(null);
  const [claimSubmitting, setClaimSubmitting] = useState(false);
  const [claimSlugStatus, setClaimSlugStatus] = useState<{
    checking: boolean;
    available?: boolean;
    reason?: string;
    suggestion?: string;
  }>({ checking: false });
  const [finalizeOrderTarget, setFinalizeOrderTarget] =
    useState<WorkspaceOrder | null>(null);
  const [whatsAppSheet, setWhatsAppSheet] = useState<{
    orderId: string;
    mode: WhatsAppSheetMode;
  } | null>(null);
  const [stampedOrderIds, setStampedOrderIds] = useState<
    Record<string, boolean>
  >({});
  const [testedWhatsAppStep, setTestedWhatsAppStep] = useState(false);
  const [stampedDepositStep, setStampedDepositStep] = useState(false);
  const [thermometerPulseDate, setThermometerPulseDate] = useState<string | null>(
    null
  );
  const simulatedMobileCardRef = useRef<HTMLElement | null>(null);
  const hasScrolledToSimulatedRef = useRef(false);
  const hasPulsedThermometerRef = useRef(false);

  const currentPaletteKey =
    isDemoMode && sandbox.hydrated
      ? sandbox.palette
      : paletteFromHex(tenant.primaryColor);
  const activePaletteName = ATELIER_PALETTES[currentPaletteKey].name;
  const storefrontHref =
    isDemoMode && sandbox.hydrated
      ? buildStorefrontHref(tenant.slug, tenant.name, currentPaletteKey)
      : `/${tenant.slug}`;

  const cleanClaimSlug = normalizeSlug(claimSlug);
  const shortClaimSlugError =
    cleanClaimSlug.length > 0 && cleanClaimSlug.length < 3
      ? "Mínimo de 3 letras ou números."
      : undefined;

  useEffect(() => {
    if (!reserveModalOpen) return;
    const timer = window.setTimeout(() => {
      setClaimAtelierName((prev) => prev || tenant.name);
      if (!claimSlugTouched) {
        setClaimSlug((prev) => prev || normalizeSlug(tenant.slug));
      }
      setClaimError(null);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [reserveModalOpen, tenant.name, tenant.slug, claimSlugTouched]);

  useEffect(() => {
    if (!reserveModalOpen || cleanClaimSlug.length < 3) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setClaimSlugStatus({ checking: true });
      try {
        const res = await fetch(
          `/api/tenants/check-slug?slug=${encodeURIComponent(cleanClaimSlug)}`
        );
        const data = (await res.json()) as {
          available: boolean;
          reason?: string;
          suggestion?: string;
        };
        if (!cancelled) {
          setClaimSlugStatus({
            checking: false,
            available: data.available,
            reason: data.reason,
            suggestion: data.suggestion,
          });
        }
      } catch {
        if (!cancelled) setClaimSlugStatus({ checking: false });
      }
    }, 300);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [reserveModalOpen, cleanClaimSlug]);

  const simulatedOrder = useMemo(
    () =>
      celebrationCode
        ? orders.find((o) => o.code === celebrationCode) || null
        : null,
    [celebrationCode, orders]
  );

  const simulatedDepositDone =
    stampedDepositStep ||
    Boolean(
      simulatedOrder &&
        depositPct > 0 &&
        toCents(simulatedOrder.depositPaid) >=
          toCents(getDepositAmount(simulatedOrder.totalAmount, depositPct))
    );
  const completedAtLeastOneStep = testedWhatsAppStep || simulatedDepositDone;

  useEffect(() => {
    if (!celebrationCode || !simulatedOrder || !sandbox.hydrated) return;

    if (!hasPulsedThermometerRef.current) {
      hasPulsedThermometerRef.current = true;
      const targetDate = simulatedOrder.deliveryDate;
      const startTimer = window.setTimeout(() => {
        setThermometerPulseDate(targetDate);
      }, 80);
      const clearTimer = window.setTimeout(() => {
        setThermometerPulseDate((cur) => (cur === targetDate ? null : cur));
      }, 4080);

      let scrollTimer: number | undefined;
      if (
        !hasScrolledToSimulatedRef.current &&
        typeof window !== "undefined" &&
        window.innerWidth < 768
      ) {
        hasScrolledToSimulatedRef.current = true;
        const reduce = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;
        scrollTimer = window.setTimeout(() => {
          simulatedMobileCardRef.current?.scrollIntoView({
            behavior: reduce ? "auto" : "smooth",
            block: "center",
          });
        }, 320);
      }

      return () => {
        window.clearTimeout(startTimer);
        window.clearTimeout(clearTimer);
        if (scrollTimer !== undefined) window.clearTimeout(scrollTimer);
      };
    }
  }, [celebrationCode, simulatedOrder, sandbox.hydrated]);

  async function patchAnyOrder(
    order: WorkspaceOrder,
    patch: OrderEditablePatch,
    triggerStamp = false
  ) {
    if (triggerStamp) {
      setStampedOrderIds((prev) => ({ ...prev, [order.id]: true }));
    }
    if (order.isSimulated) {
      sandbox.updateSimulatedOrder(order.id, patch);
      return;
    }
    const previousPatch = orderPatches[order.id];
    setOrderPatches((prev) => ({
      ...prev,
      [order.id]: { ...prev[order.id], ...patch },
    }));
    if (isDemoMode) return;
    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        upgradeRequired?: boolean;
      };
      if (!res.ok) {
        setOrderPatches((prev) => {
          const next = { ...prev };
          if (previousPatch) {
            next[order.id] = previousPatch;
          } else {
            delete next[order.id];
          }
          return next;
        });
        if (res.status === 402 || data.upgradeRequired) {
          setUpgradeModalOpen(true);
        } else {
          setNotice(data.error || "Não foi possível salvar a alteração.");
        }
      }
    } catch {
      setOrderPatches((prev) => {
        const next = { ...prev };
        if (previousPatch) {
          next[order.id] = previousPatch;
        } else {
          delete next[order.id];
        }
        return next;
      });
      setNotice("Falha de conexão ao salvar alteração.");
    }
  }

  function handleFinalizeDelivery(order: WorkspaceOrder) {
    const remaining = getOrderBalance(order);
    if (remaining > 0) {
      setFinalizeOrderTarget(order);
      return;
    }
    patchAnyOrder(order, { status: "entregue" });
    setNotice(`Entrega de ${order.code} finalizada!`);
  }

  async function handleSaveQuickSetup(e: React.FormEvent) {
    e.preventDefault();
    const needsWa = !tenant.whatsapp.trim();
    const needsPix = !tenant.pixKey.trim();
    const waDigits = quickWhatsapp.replace(/\D/g, "");
    if (needsWa && waDigits.length < 10) {
      setNotice("Informe um WhatsApp válido com DDD.");
      return;
    }
    if (needsPix && quickPixKey.trim().length < 3) {
      setNotice("Informe sua Chave Pix (telefone, CPF ou e-mail).");
      return;
    }
    setSavingQuickSetup(true);
    try {
      const payload: { whatsapp?: string; pixKey?: string } = {};
      if (needsWa) payload.whatsapp = quickWhatsapp.trim();
      if (needsPix) payload.pixKey = quickPixKey.trim();

      const res = await fetch("/api/tenant", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as {
        tenant?: TenantDTO;
        error?: string;
      };
      if (res.ok) {
        if (data.tenant) {
          setTenantPatch((prev) => ({ ...prev, ...data.tenant }));
          setQuickWhatsapp(data.tenant.whatsapp || "");
          setQuickPixKey(data.tenant.pixKey || "");
        } else {
          setTenantPatch((prev) => ({ ...prev, ...payload }));
        }
        setNotice("Dados salvos! Seu cardápio já está pronto para receber pedidos.");
      } else {
        setNotice(data.error || "Não foi possível salvar agora. Tente novamente.");
      }
    } finally {
      setSavingQuickSetup(false);
    }
  }

  async function handleClaimSubmit(e: React.FormEvent) {
    e.preventDefault();
    setClaimError(null);
    setClaimSubmitting(true);
    try {
      const res = await fetch("/api/auth/claim-sandbox", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ownerName: claimOwnerName,
          email: claimEmail,
          password: claimPassword,
          whatsapp: claimWhatsapp,
          atelierName: claimAtelierName || tenant.name,
          slug: normalizeSlug(claimSlug || tenant.slug),
          primaryColor: tenant.primaryColor,
          dailyOrderLimit: tenant.dailyOrderLimit,
          includeStarterMenu: true,
          promoCode: claimCoupon.trim() || undefined,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        suggestion?: string;
        promoApplied?: boolean;
        promoCode?: string | null;
        promoDays?: number | null;
      };
      if (!res.ok) {
        if (data.suggestion) {
          setClaimSlugStatus({
            checking: false,
            available: false,
            reason: data.error,
            suggestion: data.suggestion,
          });
        }
        setClaimError(data.error || "Não foi possível criar sua conta.");
        return;
      }
      trackFunnelEvent("criou_conta", {
        slug: normalizeSlug(claimSlug || tenant.slug),
        meta: { palette: currentPaletteKey, mode: "real_claim" },
      });
      try {
        window.localStorage.removeItem("confeita:atelier-sandbox:v1");
      } catch {
        /* ignore */
      }
      const nextNotice = data.promoApplied
        ? `Confeitaria no ar! Cupom ${data.promoCode || "promocional"} ativo: ${data.promoDays || 30} dias de Plano Profissional por R$ 0.`
        : "Sua confeitaria está no ar!";
      window.location.href = `/painel?notice=${encodeURIComponent(nextNotice)}`;
    } catch {
      setClaimError("Falha de conexão. Tente novamente.");
    } finally {
      setClaimSubmitting(false);
    }
  }

  async function handleLogout() {
    setNotice("Saindo da conta...");
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    window.location.href = "/entrar?mode=login";
  }

  function openStoreSettings() {
    setActiveTab("menu");
    setMenuSubTab("settings");
  }
  const [notice, setNotice] = useState<string | null>(initialNotice);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  // Reset scroll position when switching tabs (mobile bottom nav & desktop)
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0 });
    }
  }, [activeTab]);

  // Sync SSR props on soft <Link> transitions
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);
  useEffect(() => {
    if (initialOrdersView) setOrdersView(initialOrdersView);
  }, [initialOrdersView]);
  useEffect(() => {
    setOrdersStatusFilter(initialStatusFilter);
  }, [initialStatusFilter]);
  useEffect(() => {
    setAgendaFilter(initialAgendaFilter);
  }, [initialAgendaFilter]);
  useEffect(() => {
    setSelectedAgendaDate(initialAgendaDate);
  }, [initialAgendaDate]);
  useEffect(() => {
    if (initialCustomerId) setSelectedCustomerId(initialCustomerId);
  }, [initialCustomerId]);
  useEffect(() => {
    setActiveOrderId(initialOrderId || null);
  }, [initialOrderId]);
  useEffect(() => {
    setActiveModal(initialModal === "upgrade" ? null : initialModal);
    setUpgradeModalOpen(initialModal === "upgrade");
  }, [initialModal]);
  useEffect(() => {
    setNotice(initialNotice);
  }, [initialNotice]);

  const customerMap = useMemo(() => {
    const m = new Map<string, CustomerDTO>();
    for (const c of customers) m.set(c.id, c);
    return m;
  }, [customers]);

  const productMap = useMemo(() => {
    const m = new Map<string, ProductDTO>();
    for (const p of products) m.set(p.id, p);
    return m;
  }, [products]);

  function getCustomer(id: string): CustomerDTO {
    const found = customerMap.get(id);
    if (found) return found;
    const sim = sandbox.simulatedOrders.find((o) => o.customerId === id);
    if (sim) {
      return {
        id,
        tenantId: tenant.id,
        name: sim.customerName,
        phone: sim.customerPhone,
        address: sim.address,
        birthday: "",
        tags: ["Pedido Teste"],
        notes: sim.notes,
        createdAt: sim.createdAt,
      };
    }
    return {
      id,
      tenantId: tenant.id,
      name: "Cliente",
      phone: "",
      address: "",
      birthday: "",
      tags: [],
      notes: "",
      createdAt: "",
    };
  }

  function getOrderThumb(order: OrderDTO): string {
    const pid = order.items[0]?.productId;
    if (pid && productMap.has(pid)) {
      return productMap.get(pid)!.imageUrl;
    }
    return "/images/bolo-artesanal.jpg";
  }

  const tISO = initialToday;
  const next7Days = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => addDaysISO(tISO, i));
  }, [tISO]);

  const ordersByDate = useMemo(() => {
    const map: Record<string, OrderDTO[]> = {};
    for (const o of orders) {
      if (o.status === "cancelado") continue;
      if (!map[o.deliveryDate]) map[o.deliveryDate] = [];
      map[o.deliveryDate].push(o);
    }
    for (const key of Object.keys(map)) {
      map[key].sort((a, b) => a.deliveryTime.localeCompare(b.deliveryTime));
    }
    return map;
  }, [orders]);

  // Metrics & Spotlight
  const weekOrders = orders.filter(
    (o) => o.status !== "cancelado" && next7Days.includes(o.deliveryDate)
  );
  const activeWeekOrdersCount = weekOrders.filter(
    (o) => o.status !== "entregue"
  ).length;
  const pendingQuotes = orders.filter((o) => o.status === "orcamento");
  const activeOrdersCount = orders.filter(
    (o) => o.status !== "entregue" && o.status !== "cancelado"
  ).length;
  const unpaidBalanceCount = orders.filter(
    (o) =>
      o.status !== "cancelado" &&
      o.status !== "orcamento" &&
      getOrderBalance(o) > 0
  ).length;
  const canceledCount = orders.filter((o) => o.status === "cancelado").length;

  const confirmedWeek = weekOrders.filter((o) => o.status !== "orcamento");
  const weekTotal = fromCents(
    confirmedWeek.reduce((s, o) => s + toCents(o.totalAmount), 0)
  );
  const weekPaid = fromCents(
    confirmedWeek.reduce((s, o) => s + toCents(o.depositPaid || 0), 0)
  );
  const weekPending = fromCents(
    Math.max(0, toCents(weekTotal) - toCents(weekPaid))
  );
  const paidPct =
    weekTotal > 0 ? Math.min(100, Math.round((weekPaid / weekTotal) * 100)) : 0;

  const monthPrefix = tISO.slice(0, 7);
  const confirmedMonth = orders.filter(
    (o) =>
      o.deliveryDate.startsWith(monthPrefix) &&
      o.status !== "orcamento" &&
      o.status !== "cancelado"
  );
  const monthTotal = fromCents(
    confirmedMonth.reduce((s, o) => s + toCents(o.totalAmount), 0)
  );
  const monthPaid = fromCents(
    confirmedMonth.reduce((s, o) => s + toCents(o.depositPaid || 0), 0)
  );
  const monthPending = fromCents(
    Math.max(0, toCents(monthTotal) - toCents(monthPaid))
  );
  const monthPaidPct =
    monthTotal > 0
      ? Math.min(100, Math.round((monthPaid / monthTotal) * 100))
      : 0;

  const cashTotal = cashPeriod === "month" ? monthTotal : weekTotal;
  const cashPaid = cashPeriod === "month" ? monthPaid : weekPaid;
  const cashPending = cashPeriod === "month" ? monthPending : weekPending;
  const cashPaidPct = cashPeriod === "month" ? monthPaidPct : paidPct;

  const nextUpcomingOrder = useMemo(() => {
    const upcoming = orders
      .filter(
        (o) =>
          o.status !== "entregue" &&
          o.status !== "cancelado" &&
          o.deliveryDate >= tISO
      )
      .sort((a, b) =>
        `${a.deliveryDate} ${a.deliveryTime}`.localeCompare(
          `${b.deliveryDate} ${b.deliveryTime}`
        )
      );
    return upcoming[0] || null;
  }, [orders, tISO]);

  function handleCopyStorefrontLink() {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}${storefrontHref}`
        : `${APP_URL}${storefrontHref}`;
    navigator.clipboard?.writeText(url).then(() => {
      setCopiedSlug(true);
      setNotice("Link do catálogo copiado!");
      setTimeout(() => setCopiedSlug(false), 1800);
    });
  }

  // Filtered lists
  const agendaFilteredOrders = useMemo(() => {
    let list = orders.filter((o) => {
      if (agendaFilter === "saldo") {
        if (selectedAgendaDate && o.deliveryDate !== selectedAgendaDate) {
          return false;
        }
        return (
          o.status !== "cancelado" &&
          o.status !== "orcamento" &&
          getOrderBalance(o) > 0
        );
      }
      if (selectedAgendaDate) {
        return o.deliveryDate === selectedAgendaDate && o.status !== "cancelado";
      }
      return o.status !== "entregue" && o.status !== "cancelado";
    });
    if (agendaFilter === "today")
      list = list.filter((o) => o.deliveryDate === tISO);
    if (agendaFilter === "pending")
      list = list.filter(
        (o) =>
          o.status === "orcamento" ||
          (depositPct > 0 &&
            toCents(o.depositPaid) <
              toCents(getDepositAmount(o.totalAmount, depositPct)))
      );
    if (agendaFilter === "producao")
      list = list.filter(
        (o) => o.status === "confirmado" || o.status === "producao"
      );
    if (agendaFilter === "entrega")
      list = list.filter((o) => o.deliveryType === "entrega");
    if (agendaFilter === "retirada")
      list = list.filter((o) => o.deliveryType === "retirada");

    return [...list].sort((a, b) =>
      `${a.deliveryDate} ${a.deliveryTime}`.localeCompare(
        `${b.deliveryDate} ${b.deliveryTime}`
      )
    );
  }, [orders, selectedAgendaDate, agendaFilter, tISO, depositPct]);

  const ordersFiltered = useMemo(() => {
    const q = ordersSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (ordersStatusFilter === "saldo") {
        if (
          o.status === "cancelado" ||
          o.status === "orcamento" ||
          getOrderBalance(o) <= 0
        ) {
          return false;
        }
      } else if (ordersStatusFilter === "all") {
        if (o.status === "cancelado") return false;
      } else if (o.status !== ordersStatusFilter) {
        return false;
      }
      if (!q) return true;
      const c = getCustomer(o.customerId);
      const itemsStr = o.items
        .map(
          (i) =>
            `${i.itemName} ${i.customization?.recheio || ""} ${
              i.customization?.tema || ""
            }`
        )
        .join(" ");
      return `${o.code} ${c.name} ${c.phone} ${itemsStr} ${o.notes}`
        .toLowerCase()
        .includes(q);
    });
  }, [orders, ordersStatusFilter, ordersSearch, customerMap]);

  const customersFiltered = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    return customers.filter((c) => {
      if (!q) return true;
      return `${c.name} ${c.phone} ${c.address} ${c.tags.join(" ")} ${c.notes}`
        .toLowerCase()
        .includes(q);
    });
  }, [customers, customerSearch]);

  const currentMonthNum = tISO.slice(5, 7);
  const monthBirthdays = useMemo(() => {
    return customers
      .filter((c) => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(c.birthday || "")) return false;
        return c.birthday.slice(5, 7) === currentMonthNum;
      })
      .sort((a, b) => a.birthday.slice(8, 10).localeCompare(b.birthday.slice(8, 10)));
  }, [customers, currentMonthNum]);

  const selectedCustomer =
    customers.find((c) => c.id === selectedCustomerId) ||
    customersFiltered[0] ||
    null;

  const activeOrder = orders.find((o) => o.id === activeOrderId) || null;

  const currentBaseHref = buildPainelHref({
    tab: activeTab,
    view: ordersView,
    status: ordersStatusFilter,
    filter: agendaFilter,
    date: selectedAgendaDate,
    customer: activeTab === "customers" ? selectedCustomer?.id || null : null,
  });

  const currentOrderHref = activeOrder
    ? buildPainelHref({
        tab: activeTab,
        view: ordersView,
        status: ordersStatusFilter,
        filter: agendaFilter,
        date: selectedAgendaDate,
        customer:
          activeTab === "customers" ? selectedCustomer?.id || null : null,
        order: activeOrder.id,
      })
    : currentBaseHref;

  const newOrderHref = buildPainelHref({
    tab: activeTab,
    view: ordersView,
    status: ordersStatusFilter,
    filter: agendaFilter,
    date: selectedAgendaDate,
    customer: activeTab === "customers" ? selectedCustomer?.id || null : null,
    modal: "new-order",
  });

  const newCustomerHref = buildPainelHref({
    tab: "customers",
    modal: "new-customer",
  });

  const newProductHref = buildPainelHref({
    tab: "menu",
    modal: "new-product",
  });

  const navItems: {
    id: BakerTab;
    label: string;
    shortLabel: string;
    icon: typeof CalendarDays;
    badge?: number;
  }[] = [
    {
      id: "agenda",
      label: "Agenda",
      shortLabel: "Agenda",
      icon: CalendarDays,
    },
    {
      id: "orders",
      label: "Pedidos",
      shortLabel: "Pedidos",
      icon: ClipboardList,
      badge: activeOrdersCount,
    },
    {
      id: "customers",
      label: "Clientes",
      shortLabel: "Clientes",
      icon: Users,
    },
    {
      id: "menu",
      label: "Cardápio & Loja",
      shortLabel: "Cardápio",
      icon: Settings2,
    },
  ];

  const showOnboardingChecklist =
    !isDemoMode && activeTab === "agenda" && orders.length === 0;
  const needsQuickSetup =
    !isDemoMode && (!tenant.whatsapp.trim() || !tenant.pixKey.trim());

  const quickSetupFields = (
    <div className="flex flex-wrap items-center gap-2">
      {!tenant.whatsapp.trim() && (
        <input
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          required
          value={quickWhatsapp}
          onChange={(e) => setQuickWhatsapp(formatBrPhoneInput(e.target.value))}
          placeholder="Seu WhatsApp (11) 99999-9999"
          className="input-field px-3 min-h-[40px] rounded-xl text-xs flex-1 min-w-[180px] bg-white"
        />
      )}
      {!tenant.pixKey.trim() && (
        <input
          type="text"
          required
          value={quickPixKey}
          onChange={(e) => setQuickPixKey(e.target.value)}
          placeholder="Sua Chave Pix (CPF, telefone ou e-mail)"
          className="input-field px-3 min-h-[40px] rounded-xl text-xs flex-1 min-w-[200px] bg-white"
        />
      )}
      <button
        type="submit"
        disabled={savingQuickSetup}
        className="btn-ink px-4 min-h-[40px] rounded-xl text-xs font-bold cursor-pointer shrink-0 disabled:opacity-60"
      >
        {savingQuickSetup ? "Salvando..." : "Salvar e liberar"}
      </button>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* ==================== EDITORIAL SIDEBAR (DESKTOP) ==================== */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-[var(--border-warm)] bg-[var(--surface-sidebar)] sticky top-0 h-screen justify-between p-5">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <Link href="/" title="Voltar para a página inicial do Confeita">
              <ConfeitaLogo size="md" />
            </Link>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <Link
                  key={item.id}
                  href={buildPainelHref({ tab: item.id })}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 min-h-[42px] rounded-xl text-sm cursor-pointer transition-colors duration-150 ${
                    isActive
                      ? "bg-[var(--surface)] text-[var(--ink)] font-bold shadow-xs border border-[var(--border-warm)]"
                      : "text-[var(--ink-soft)] hover:text-[var(--ink)] hover:bg-[var(--surface)]/65 font-medium border border-transparent"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={`w-4 h-4 ${
                        isActive ? "text-[var(--brand)]" : "text-[var(--ink-muted)]"
                      }`}
                    />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      title={`${item.badge} em aberto`}
                      className={`px-2 py-0.5 rounded-full text-xs tabular-nums font-bold ${
                        isActive
                          ? "bg-[var(--brand-soft)] text-[var(--brand)]"
                          : "bg-[var(--border-warm)] text-[var(--ink-soft)]"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {pendingQuotes.length > 0 && (
            <Link
              href={buildPainelHref({ tab: "orders", status: "orcamento" })}
              onClick={() => {
                setActiveTab("orders");
                setOrdersStatusFilter("orcamento");
              }}
              className="block w-full text-left rounded-2xl p-3.5 bg-[#FEF8E7] border border-[#E9D6A7] text-[var(--ink)] cursor-pointer transition-colors hover:bg-[#FEF2D4]"
            >
              <div className="flex items-center gap-2 text-xs font-bold">
                <span className="w-2 h-2 rounded-full bg-[var(--warning)] shrink-0" />
                <span>
                  {pluralize(pendingQuotes.length, "orçamento aguardando", "orçamentos aguardando")}
                </span>
              </div>
              <p className="text-xs text-[var(--ink-soft)] mt-1">
                {depositPct > 0
                  ? `Revisar pedido e enviar Pix de ${depositPct}%.`
                  : "Revisar pedido e confirmar no WhatsApp."}
              </p>
            </Link>
          )}
        </div>

        {/* Storefront Business Card & Account */}
        <div className="space-y-3">
          {!isDemoMode && (
            <div className="surface-card rounded-2xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--ink-muted)]">
                  <Crown className="w-3.5 h-3.5 text-[var(--brand)]" />
                  {billing.isUnlimited
                    ? billing.planStatus === "trialing"
                      ? "Pro grátis"
                      : "Plano Profissional"
                    : "Plano Grátis"}
                </span>
                {billing.isUnlimited ? (
                  <span className="px-2 py-0.5 rounded-full bg-[#E6F3EC] text-[#1F5B40] text-[10px] font-bold">
                    Ilimitado
                  </span>
                ) : (
                  <span className="text-xs font-bold tabular-nums text-[var(--ink)]">
                    {billing.monthlyOrderCount}/{billing.monthlyOrderLimit}
                  </span>
                )}
              </div>

              {billing.isUnlimited ? (
                <div className="space-y-2">
                  <p className="text-[11px] text-[var(--ink-soft)] leading-snug">
                    {billing.planStatus === "trialing" && trialEndShort
                      ? `Pedidos ilimitados grátis até ${trialEndShort}.`
                      : `Pedidos ilimitados ativos em ${billing.monthLabel}.`}
                  </p>
                  <button
                    type="button"
                    onClick={() => setUpgradeModalOpen(true)}
                    className="btn-ghost w-full min-h-[34px] px-2 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    {billing.planStatus === "trialing"
                      ? "Assinar / Ver plano"
                      : "Gerenciar plano"}
                  </button>
                </div>
              ) : (
                <>
                  <div className="h-1.5 w-full rounded-full overflow-hidden bg-[var(--border-warm)]">
                    <div
                      className="h-full rounded-full transition-[width] duration-300"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.round(
                            (billing.monthlyOrderCount /
                              (billing.monthlyOrderLimit || 10)) *
                              100
                          )
                        )}%`,
                        backgroundColor: billing.isAtLimit
                          ? "var(--danger)"
                          : billing.isNearLimit
                          ? "var(--warning)"
                          : "var(--brand)",
                      }}
                    />
                  </div>
                  <p className="text-[11px] text-[var(--ink-muted)] leading-snug">
                    {billing.isAtLimit
                      ? "Limite grátis atingido neste mês."
                      : `${billing.monthlyOrderCount} de ${billing.monthlyOrderLimit} pedidos em ${billing.monthLabel}.`}
                  </p>
                  <button
                    type="button"
                    onClick={() => setUpgradeModalOpen(true)}
                    className="btn-secondary-warm w-full min-h-[36px] px-2 rounded-xl text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <ArrowRight className="w-3.5 h-3.5 text-[var(--brand)]" />
                    <span>Testar 7 dias grátis</span>
                  </button>
                </>
              )}
            </div>
          )}

          <div className="surface-card rounded-2xl p-3.5 space-y-3">
            <div className="flex items-center gap-2.5">
              {hasCustomAvatar(tenant.avatarUrl, isDemoMode) ? (
                <img
                  src={tenant.avatarUrl}
                  alt={tenant.name}
                  width={36}
                  height={36}
                  className="w-9 h-9 rounded-full object-cover bg-[#EFE7DC] border border-[var(--border-warm)] shrink-0"
                />
              ) : (
                <div
                  style={{ backgroundColor: tenant.primaryColor }}
                  className="w-9 h-9 rounded-full shrink-0 flex items-center justify-center font-display text-xs font-bold text-white"
                >
                  {getStoreInitials(tenant.name)}
                </div>
              )}
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">{tenant.name}</div>
                <div className="flex items-center gap-1.5 text-xs text-[var(--ink-muted)] truncate">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: tenant.primaryColor }}
                  />
                  <span className="truncate">{APP_DOMAIN}/{tenant.slug}</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={handleCopyStorefrontLink}
                className="btn-ghost min-h-[36px] px-2 rounded-xl text-xs font-bold cursor-pointer flex items-center justify-center gap-1"
              >
                {copiedSlug ? (
                  <>
                    <Check className="w-3 h-3 text-[var(--success)] icon-pop" /> Copiado
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" /> Link
                  </>
                )}
              </button>
              <Link
                href={storefrontHref}
                className="btn-tonal min-h-[36px] px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1"
              >
                <span>Cardápio</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>

            <UserAccountMenu
              variant="sidebar"
              user={currentUserState}
              tenant={tenant}
              billing={billing}
              isDemoMode={isDemoMode}
              onOpenPlan={() => setUpgradeModalOpen(true)}
              onOpenAccount={() => setAccountModalOpen(true)}
              onOpenStoreSettings={openStoreSettings}
              onOpenAuth={() => setReserveModalOpen(true)}
              onLogout={handleLogout}
            />
          </div>

          <div className="flex items-center justify-between gap-2 px-1 pt-0.5 text-[11px] font-semibold text-[var(--ink-muted)]">
            <a
              href={buildSupportWhatsAppUrl(tenant.name)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[var(--ink)] transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#1F5B40]" />
              <span>Suporte</span>
            </a>
            {isDemoMode && (
              <Link
                href="/mobile"
                className="inline-flex items-center gap-1.5 hover:text-[var(--ink)] transition-colors"
              >
                <Smartphone className="w-3.5 h-3.5 text-[var(--brand)]" />
                <span>Modo mobile</span>
              </Link>
            )}
          </div>
        </div>
      </aside>

      {/* ==================== MOBILE TOP BAR ==================== */}
      <header className="lg:hidden sticky top-0 z-30 bg-[var(--bg-page)]/92 backdrop-blur-md border-b border-[var(--border-warm)] px-3 sm:px-4 pb-2.5 safe-pt-header flex items-center justify-between gap-2">
        <Link href="/" className="shrink-0">
          <ConfeitaLogo size="sm" />
        </Link>
        <div className="flex items-center gap-1.5 shrink-0">
          <Link
            href={storefrontHref}
            aria-label="Abrir cardápio"
            className="btn-ghost px-2.5 min-w-[44px] min-h-[44px] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <Store className="w-3.5 h-3.5 text-[var(--brand)] shrink-0" />
            <span className="hidden min-[400px]:inline">Cardápio</span>
          </Link>
          <Link
            href={newOrderHref}
            onClick={(e) => openNewOrderOrUpgrade(e)}
            className="btn-brand px-2.5 sm:px-3 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span>Encomenda</span>
          </Link>
          <UserAccountMenu
            variant="mobile-avatar"
            user={currentUserState}
            tenant={tenant}
            billing={billing}
            isDemoMode={isDemoMode}
            onOpenPlan={() => setUpgradeModalOpen(true)}
            onOpenAccount={() => setAccountModalOpen(true)}
            onOpenStoreSettings={openStoreSettings}
            onOpenAuth={() => setReserveModalOpen(true)}
            onLogout={handleLogout}
          />
        </div>
      </header>

      {/* ==================== MAIN WORKSPACE ==================== */}
      <main className="flex-1 min-w-0 max-w-6xl w-full mx-auto px-4 sm:px-8 pt-3.5 sm:py-8 safe-pb-main">
        <InstallAppBanner />
        {needsQuickSetup && !showOnboardingChecklist && (
          <form
            id="quick-setup-card"
            onSubmit={handleSaveQuickSetup}
            className="mb-4 rounded-2xl bg-[var(--tint-butter)] border border-[var(--border-warm)] p-4 space-y-3 text-xs"
          >
            <div>
              <strong className="text-[var(--ink)]">Falta só configurar seu atendimento:</strong>{" "}
              <span className="text-[var(--ink-soft)]">
                {depositPct > 0
                  ? `preencha abaixo para receber pedidos e cobrar o sinal de ${depositPct}% no Pix.`
                  : "preencha abaixo para começar a receber pedidos pelo cardápio."}
              </span>
            </div>
            {quickSetupFields}
          </form>
        )}
        {!isDemoMode && !billing.isUnlimited && (billing.isAtLimit || billing.isNearLimit) && (
          <div
            className={`mb-4 rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs ${
              billing.isAtLimit
                ? "bg-[#FDF2F5] border-[#F3C6D0] text-[var(--ink)]"
                : "bg-[#FEF8E7] border-[#E9D6A7] text-[var(--ink)]"
            }`}
          >
            <div className="flex items-start sm:items-center gap-2.5 min-w-0">
              <Crown className="w-4 h-4 text-[var(--brand)] shrink-0 mt-0.5 sm:mt-0" />
              <div className="leading-snug">
                {billing.isAtLimit ? (
                  <>
                    <strong>
                      Você chegou ao limite de {billing.monthlyOrderLimit} pedidos grátis em {billing.monthLabel}.
                    </strong>{" "}
                    {billing.lockedOrderIds.length > 0 ? (
                      <span>
                        Há{" "}
                        <strong>
                          {pluralize(billing.lockedOrderIds.length, "pedido novo", "pedidos novos")}
                        </strong>{" "}
                        aguardando desbloqueio.
                      </span>
                    ) : (
                      <span>
                        Seus pedidos do cardápio continuam chegando e ficam aguardando você liberar o plano.
                      </span>
                    )}
                  </>
                ) : (
                  <span>
                    Você já usou{" "}
                    <strong className="tabular-nums">
                      {billing.monthlyOrderCount} de {billing.monthlyOrderLimit}
                    </strong>{" "}
                    pedidos grátis em {billing.monthLabel}.
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setUpgradeModalOpen(true)}
              className="btn-brand px-3.5 min-h-[36px] rounded-xl text-xs font-bold cursor-pointer shrink-0"
            >
              Ativar 7 dias grátis
            </button>
          </div>
        )}
        {isDemoMode && !celebrationCode && (
          <div className="mb-3 sm:mb-4 rounded-xl sm:rounded-2xl bg-[var(--tint-butter)] border border-[var(--border-warm)] px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between gap-2 text-xs">
            <span className="text-[var(--ink-soft)] min-w-0 truncate">
              <strong className="text-[var(--ink)]">Modo teste</strong>
              <span className="hidden sm:inline"> · seus testes ficam só neste aparelho.</span>
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <Link
                href="/entrar?mode=login"
                className="font-bold text-[var(--ink-soft)] hover:text-[var(--ink)] underline whitespace-nowrap min-h-[44px] lg:min-h-0 inline-flex items-center px-1.5"
              >
                Entrar
              </Link>
              <button
                type="button"
                onClick={() => setReserveModalOpen(true)}
                className="btn-brand px-2.5 sm:px-3 min-h-[30px] sm:min-h-[32px] rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap"
              >
                Criar conta
              </button>
            </div>
          </div>
        )}
        {/* Celebration Banner pós-simulação 30s — Mini-checklist interativo de 2 cliques */}
        {celebrationCode && simulatedOrder && (
          <div className="mb-5 rounded-2xl bg-[#E6F3EC] border border-[#B6DEC9] px-4 py-3.5 space-y-3 text-xs text-[#1F5B40]">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                <Check className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" />
                <p className="font-semibold leading-relaxed">
                  Pedido{" "}
                  <strong className="tabular-nums">{celebrationCode}</strong>{" "}
                  entrou na agenda — teste os 2 cliques abaixo para sentir o
                  ritmo da cozinha:
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCelebrationCode(null)}
                className="px-2.5 min-h-[36px] rounded-xl text-xs font-bold text-[#1F5B40] hover:bg-white/60 cursor-pointer shrink-0"
              >
                Fechar
              </button>
            </div>

            {simulatedOrder && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setTestedWhatsAppStep(true);
                    setWhatsAppSheet({
                      orderId: simulatedOrder.id,
                      mode: "charge_deposit",
                    });
                  }}
                  className={`px-3.5 min-h-[44px] sm:min-h-[38px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 transition-colors ${
                    testedWhatsAppStep
                      ? "bg-white text-[#1F5B40] border border-[#B6DEC9]"
                      : "bg-white text-[#1A1816] border border-[#B6DEC9] hover:bg-[#FAF6F0]"
                  }`}
                >
                  {testedWhatsAppStep ? (
                    <Check className="w-3.5 h-3.5 text-[#1F5B40]" />
                  ) : (
                    <MessageCircle className="w-3.5 h-3.5 text-[#1F5B40]" />
                  )}
                  <span>
                    {testedWhatsAppStep
                      ? "Cobrança Pix testada"
                      : depositPct > 0
                      ? `Testar cobrança Pix ${depositPct}%`
                      : "Testar mensagem WhatsApp"}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={simulatedDepositDone}
                  onClick={() => {
                    if (typeof navigator !== "undefined" && navigator.vibrate) {
                      navigator.vibrate(15);
                    }
                    const depAmount = getDepositAmount(
                      simulatedOrder.totalAmount,
                      depositPct
                    );
                    patchAnyOrder(
                      simulatedOrder,
                      {
                        ...(depAmount > 0 ? { depositPaid: depAmount } : {}),
                        ...(simulatedOrder.status === "orcamento"
                          ? { status: "confirmado" }
                          : {}),
                      },
                      true
                    );
                    setStampedDepositStep(true);
                  }}
                  className={`px-3.5 min-h-[44px] sm:min-h-[38px] rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                    simulatedDepositDone
                      ? "bg-white text-[#1F5B40] border border-[#B6DEC9] cursor-default"
                      : "bg-white text-[#1A1816] border border-[#B6DEC9] hover:bg-[#FAF6F0] cursor-pointer"
                  }`}
                >
                  <Check className="w-3.5 h-3.5 text-[#1F5B40]" />
                  <span>
                    {simulatedDepositDone
                      ? "Sinal pago carimbado"
                      : "Confirmar sinal pago"}
                  </span>
                </button>

                {completedAtLeastOneStep ? (
                  <button
                    type="button"
                    onClick={() => setReserveModalOpen(true)}
                    className="btn-brand px-4 min-h-[44px] sm:min-h-[38px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shadow-xs"
                  >
                    <span>
                      {sandbox.reservedContact
                        ? "Link garantido ✓"
                        : "Garantir meu link grátis"}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setReserveModalOpen(true)}
                    className="px-2 min-h-[44px] sm:min-h-[38px] text-xs font-semibold text-[#1F5B40] underline underline-offset-2 hover:text-[#143E2B] cursor-pointer inline-flex items-center whitespace-nowrap"
                  >
                    {sandbox.reservedContact
                      ? "Link garantido ✓"
                      : "Garantir meu link grátis"}
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Feedback Notice Toast flutuante estilo Sonner (sem layout shift e sem bloquear cliques) */}
        {notice && (
          <div
            role="status"
            aria-live="polite"
            className="fixed top-4 right-4 z-[55] pointer-events-none max-w-sm w-[calc(100%-2rem)]"
          >
            <div className="toast-enter pointer-events-auto surface-card rounded-2xl pl-3.5 pr-2.5 py-2.5 border border-[var(--border-warm)] bg-white shadow-[0_12px_30px_-10px_rgba(26,24,22,0.18),0_2px_6px_rgba(26,24,22,0.06)] flex items-center justify-between gap-2.5 text-xs">
              <span className="flex items-center gap-2.5 min-w-0">
                <span className="w-6 h-6 rounded-full bg-[var(--success-soft)] text-[var(--success)] inline-flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5 icon-pop" />
                </span>
                <span className="line-clamp-2 font-semibold text-[var(--ink)]">{notice}</span>
              </span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="Fechar aviso"
                className="w-7 h-7 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-subtle)] inline-flex items-center justify-center cursor-pointer shrink-0 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Contextual Workspace Header */}
        <div className="flex flex-wrap items-end justify-between gap-3 pb-2.5 mb-3 lg:pb-5 lg:mb-6 border-b border-[var(--border-warm)]">
          <div className="min-w-0 flex-1">
            <div className="hidden lg:flex items-center justify-between gap-2">
              <p className="text-[11px] uppercase tracking-[0.12em] font-semibold text-[var(--ink-muted)] truncate">
                {tenant.name}
              </p>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <h1 className="font-display text-xl sm:text-3xl font-bold tracking-[-0.02em] mt-0.5">
                {activeTab === "agenda" && "Hoje na cozinha"}
                {activeTab === "orders" && "Encomendas"}
                {activeTab === "customers" && "Clientes e histórico"}
                {activeTab === "menu" && "Cardápio e loja"}
              </h1>
              {activeTab === "agenda" && (
                <span className="lg:hidden text-xs font-semibold text-[var(--ink-soft)] tabular-nums whitespace-nowrap shrink-0">
                  {activeOrdersCount} em aberto
                </span>
              )}
            </div>
            {activeTab === "agenda" && (
              <p className="hidden lg:block text-xs sm:text-sm text-[var(--ink-soft)] mt-1 tabular-nums text-balance">
                {activeWeekOrdersCount} nos próximos 7 dias ·{" "}
                {activeOrdersCount} em aberto
              </p>
            )}
            {activeTab === "orders" && (
              <p className="text-xs sm:text-sm text-[var(--ink-soft)] mt-1 tabular-nums">
                {activeOrdersCount} em aberto · {orders.length} no total
              </p>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            {activeTab === "customers" ? (
              <Link
                href={newCustomerHref}
                onClick={() => setActiveModal("new-customer")}
                className="btn-brand px-5 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Novo cliente</span>
              </Link>
            ) : (
              <Link
                href={newOrderHref}
                onClick={(e) => openNewOrderOrUpgrade(e)}
                className="hidden lg:inline-flex btn-brand px-5 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Nova encomenda</span>
              </Link>
            )}
          </div>
        </div>

        {/* ======================== TAB 1: HOJE & AGENDA ======================== */}
        {activeTab === "agenda" && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* Left Main Column (8 cols) */}
            <div className="xl:col-span-8 space-y-3 lg:space-y-6">
              {showOnboardingChecklist && (
                <section className="surface-editorial rounded-2xl p-4 sm:p-5 space-y-3.5 border-[var(--brand)]/25">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="editorial-index text-[var(--brand)]">
                        Primeiros 3 passos
                      </p>
                      <h2 className="font-display text-lg font-bold text-[var(--ink)]">
                        Deixe sua loja pronta para receber pedidos
                      </h2>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                    <div className="rounded-xl p-3 bg-[var(--bg-page)] border border-[var(--border-warm)] flex flex-col justify-between gap-1.5">
                      <div className="flex items-center justify-between gap-2 font-bold text-[var(--ink)]">
                        <span>1. WhatsApp e Pix</span>
                        {tenant.whatsapp.trim() && tenant.pixKey.trim() ? (
                          <span className="text-[#1F5B40] whitespace-nowrap shrink-0">✓ Pronto</span>
                        ) : (
                          <span className="text-[var(--warning)] whitespace-nowrap shrink-0">Pendente</span>
                        )}
                      </div>
                      <p className="text-[11px] text-[var(--ink-soft)] leading-snug">
                        Para o pedido cair no seu WhatsApp com o sinal certo.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab("menu");
                        setMenuSubTab("products");
                      }}
                      className="text-left rounded-xl p-3 bg-[var(--bg-page)] border border-[var(--border-warm)] hover:border-[var(--brand)] transition-colors flex flex-col justify-between gap-1.5 cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2 font-bold text-[var(--ink)]">
                        <span>2. Revisar cardápio</span>
                        <span className="text-[var(--brand)] whitespace-nowrap shrink-0">Abrir →</span>
                      </div>
                      <p className="text-[11px] text-[var(--ink-soft)] leading-snug">
                        Ajuste preços, fotos e descrições dos {products.length} itens.
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyStorefrontLink}
                      className="text-left rounded-xl p-3 bg-[var(--bg-page)] border border-[var(--border-warm)] hover:border-[var(--brand)] transition-colors flex flex-col justify-between gap-1.5 cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2 font-bold text-[var(--ink)]">
                        <span>3. Divulgar link</span>
                        <span className="text-[var(--brand)] whitespace-nowrap shrink-0">
                          {copiedSlug ? "Copiado ✓" : "Copiar →"}
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--ink-soft)] leading-snug truncate">
                        {APP_DOMAIN}/{tenant.slug}
                      </p>
                    </button>
                  </div>

                  {needsQuickSetup && (
                    <form
                      id="quick-setup-card"
                      onSubmit={handleSaveQuickSetup}
                      className="rounded-xl bg-[var(--tint-butter)] border border-[var(--border-warm)] p-3.5 space-y-2.5 text-xs"
                    >
                      <p className="text-[var(--ink-soft)]">
                        <strong className="text-[var(--ink)]">Passo 1:</strong>{" "}
                        {depositPct > 0
                          ? `preencha abaixo para receber pedidos e cobrar o sinal de ${depositPct}% no Pix.`
                          : "preencha abaixo para começar a receber pedidos pelo cardápio."}
                      </p>
                      {quickSetupFields}
                    </form>
                  )}
                </section>
              )}

              {/* Mobile (< lg): Bloco unificado Caixa e forno (Stitch V3) */}
              <section className="lg:hidden surface-card rounded-2xl p-3.5 space-y-3">
                {orders.length > 0 && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[var(--ink-muted)]">
                        Caixa e forno
                      </span>
                      <div className="inline-flex items-center shrink-0 p-0.5 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border-warm)]">
                        <button
                          type="button"
                          onClick={() => setCashPeriod("week")}
                          className={`px-2.5 min-h-[44px] min-w-[44px] justify-center inline-flex items-center rounded-md text-[11px] font-bold cursor-pointer whitespace-nowrap shrink-0 ${
                            cashPeriod === "week"
                              ? "bg-white text-[var(--ink)] shadow-xs"
                              : "text-[var(--ink-muted)]"
                          }`}
                        >
                          7 dias
                        </button>
                        <button
                          type="button"
                          onClick={() => setCashPeriod("month")}
                          className={`px-2.5 min-h-[44px] min-w-[44px] justify-center inline-flex items-center rounded-md text-[11px] font-bold cursor-pointer whitespace-nowrap shrink-0 ${
                            cashPeriod === "month"
                              ? "bg-white text-[var(--ink)] shadow-xs"
                              : "text-[var(--ink-muted)]"
                          }`}
                        >
                          Mês
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-xl bg-[#E6F3EC]/70 border border-[#B6DEC9] px-3 py-2">
                        <p className="text-[11px] font-semibold text-[#1F5B40]">
                          Pix recebido
                        </p>
                        <p className="font-display text-lg font-bold tabular-nums text-[#1F5B40] mt-0.5">
                          {formatBRL(cashPaid)}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#FEF3C7]/60 border border-[#FCD34D]/80 px-3 py-2">
                        <p className="text-[11px] font-semibold text-[#92400E]">
                          Saldo a receber
                        </p>
                        <p className="font-display text-lg font-bold tabular-nums text-[#92400E] mt-0.5">
                          {formatBRL(cashPending)}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] tabular-nums">
                        <span className="text-[var(--ink-soft)]">
                          Previsto ({cashPeriod === "month" ? "no mês" : "7 dias"}):{" "}
                          <strong className="text-[var(--ink)]">{formatBRL(cashTotal)}</strong>
                        </span>
                        <span className="font-bold text-[var(--success)]">
                          {cashPaidPct}% pago
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full overflow-hidden bg-[var(--surface-subtle)]">
                        <div
                          className="bar-grow-x h-full rounded-full"
                          style={{
                            width: `${cashPaidPct}%`,
                            backgroundColor: "var(--success)",
                          }}
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className={orders.length > 0 ? "pt-2.5 border-t border-[var(--border-warm)] space-y-2" : "space-y-2"}>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xs font-bold text-[var(--ink)]">
                      Ritmo dos próximos 7 dias
                    </h2>
                    <div className="flex items-center gap-2">
                      {selectedAgendaDate && (
                        <Link
                          href={buildPainelHref({
                            tab: "agenda",
                            filter: agendaFilter,
                          })}
                          onClick={() => setSelectedAgendaDate(null)}
                          className="text-[11px] font-bold text-[var(--brand)] underline underline-offset-2"
                        >
                          Semana toda
                        </Link>
                      )}
                      <span className="text-[11px] text-[var(--ink-muted)] tabular-nums">
                        Limite: {tenant.dailyOrderLimit}/dia
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-7 gap-1 pt-0.5">
                    {next7Days.map((iso) => {
                      const dayOrders = ordersByDate[iso] || [];
                      const isSel = selectedAgendaDate === iso;
                      const isToday = iso === tISO;
                      const isPulsingSlot = thermometerPulseDate === iso;
                      const pct = Math.min(
                        100,
                        Math.round(
                          (dayOrders.length / tenant.dailyOrderLimit) * 100
                        )
                      );
                      const barColor =
                        dayOrders.length >= tenant.dailyOrderLimit
                          ? "var(--danger)"
                          : dayOrders.length >=
                            Math.ceil(tenant.dailyOrderLimit * 0.7)
                          ? "var(--warning)"
                          : "var(--brand)";

                      return (
                        <Link
                          key={iso}
                          href={buildPainelHref({
                            tab: "agenda",
                            filter: agendaFilter,
                            date: isSel ? null : iso,
                          })}
                          onClick={() =>
                            setSelectedAgendaDate(isSel ? null : iso)
                          }
                          className={`relative min-h-[44px] flex flex-col items-center justify-center rounded-xl p-1 text-center transition-[background-color,border-color,box-shadow] duration-200 cursor-pointer border ${
                            isPulsingSlot
                              ? "border-[var(--brand)] bg-[var(--brand-soft)] ring-2 ring-[var(--brand)]/45 shadow-sm"
                              : isSel
                              ? "border-[var(--brand)] bg-[var(--brand-soft)] shadow-xs"
                              : isToday
                              ? "border-[var(--border-warm)] bg-[var(--bg-page)] shadow-xs"
                              : "border-transparent hover:bg-[var(--bg-page)]"
                          }`}
                        >
                          <div className="text-[10px] font-semibold truncate text-[var(--ink-muted)]">
                            {isToday ? (
                              <span className="text-[var(--ink)] font-bold">Hoje</span>
                            ) : (
                              getWeekdayShort(iso)
                            )}
                          </div>
                          <div
                            className={`mt-0.5 w-6 h-6 rounded-full grid place-items-center font-display text-xs font-bold tabular-nums ${
                              isToday
                                ? "bg-[var(--ink)] text-white"
                                : "text-[var(--ink)]"
                            }`}
                          >
                            {formatShortDateBR(iso).split("/")[0]}
                          </div>
                          <div
                            className={`mt-0.5 text-[10px] font-bold tabular-nums ${
                              isPulsingSlot
                                ? "text-[var(--brand)] slot-bump-animate"
                                : "text-[var(--ink-soft)]"
                            }`}
                          >
                            {dayOrders.length}/{tenant.dailyOrderLimit}
                          </div>
                          <div className="mt-1 w-full h-1 rounded-full overflow-hidden bg-[var(--border-warm)]">
                            <div
                              className="bar-grow-x h-full rounded-full"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: barColor,
                              }}
                            />
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* Tablet (lg .. < xl): Resumo completo */}
              <section className="hidden lg:grid xl:hidden grid-cols-2 gap-3">
                {nextUpcomingOrder &&
                  (lockedOrderSet.has(nextUpcomingOrder.id) ? (
                    <button
                      type="button"
                      onClick={() => setUpgradeModalOpen(true)}
                      className="text-left surface-card rounded-2xl p-4 flex items-center justify-between gap-3 border border-[var(--brand)]/35 bg-[var(--brand-soft)]/25 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold text-[var(--brand)] inline-flex items-center gap-1">
                          <Lock className="w-3 h-3" />
                          <span>Próxima saída · {nextUpcomingOrder.code}</span>
                        </div>
                        <div className="font-display text-lg font-bold tabular-nums mt-0.5">
                          {relativeDayLabel(nextUpcomingOrder.deliveryDate, tISO)}{" "}
                          às {nextUpcomingOrder.deliveryTime}
                        </div>
                        <div className="text-xs text-[var(--ink-soft)] truncate">
                          Ative 7 dias grátis para desbloquear este pedido
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[var(--brand)] shrink-0" />
                    </button>
                  ) : (
                    <Link
                      href={buildPainelHref({
                        tab: "agenda",
                        order: nextUpcomingOrder.id,
                      })}
                      onClick={(e) => {
                        e.preventDefault();
                        setActiveOrderId(nextUpcomingOrder.id);
                      }}
                      className="surface-card rounded-2xl p-4 flex items-center justify-between gap-3 hover:border-[var(--border-input)] transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold text-[var(--brand)]">
                          Próxima saída · {nextUpcomingOrder.code}
                        </div>
                        <div className="font-display text-lg font-bold tabular-nums mt-0.5">
                          {relativeDayLabel(nextUpcomingOrder.deliveryDate, tISO)}{" "}
                          às {nextUpcomingOrder.deliveryTime}
                        </div>
                        <div className="text-xs text-[var(--ink-soft)] truncate">
                          {getCustomer(nextUpcomingOrder.customerId).name} ·{" "}
                          {nextUpcomingOrder.items[0]?.itemName}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[var(--ink-muted)] shrink-0" />
                    </Link>
                  ))}

                <div className="surface-card rounded-2xl p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="inline-flex items-center shrink-0 p-0.5 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border-warm)]">
                      <button
                        type="button"
                        onClick={() => setCashPeriod("week")}
                        className={`px-2.5 min-h-[44px] min-w-[44px] lg:min-h-[26px] justify-center inline-flex items-center rounded-md text-[11px] font-bold cursor-pointer whitespace-nowrap shrink-0 ${
                          cashPeriod === "week"
                            ? "bg-white text-[var(--ink)] shadow-xs"
                            : "text-[var(--ink-muted)]"
                        }`}
                      >
                        7 dias
                      </button>
                      <button
                        type="button"
                        onClick={() => setCashPeriod("month")}
                        className={`px-2.5 min-h-[44px] min-w-[44px] lg:min-h-[26px] justify-center inline-flex items-center rounded-md text-[11px] font-bold cursor-pointer whitespace-nowrap shrink-0 ${
                          cashPeriod === "month"
                            ? "bg-white text-[var(--ink)] shadow-xs"
                            : "text-[var(--ink-muted)]"
                        }`}
                      >
                        Mês
                      </button>
                    </div>
                    <span className="font-bold tabular-nums text-[var(--success)]">
                      {cashPaidPct}% recebido
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full overflow-hidden bg-[var(--surface-subtle)]">
                    <div
                      className="bar-grow-x h-full rounded-full"
                      style={{
                        width: `${cashPaidPct}%`,
                        backgroundColor: "var(--success)",
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <span className="text-[var(--success)] font-semibold whitespace-nowrap">
                      Pago {formatBRL(cashPaid)}
                    </span>
                    <span className="text-[var(--warning)] font-semibold whitespace-nowrap">
                      Falta {formatBRL(cashPending)}
                    </span>
                  </div>
                </div>
              </section>

              {/* 7-Day Editorial Rhythm Strip (Tablet & Desktop; mobile usa o bloco unificado acima) */}
              <section className="hidden lg:block pb-3 lg:pb-4 border-b border-[var(--border-warm)]">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2 lg:mb-3">
                  <div>
                    <h2 className="font-display text-base sm:text-lg font-bold">
                      Ritmo dos próximos 7 dias
                    </h2>
                    <p className="text-[11px] sm:text-xs text-[var(--ink-muted)]">
                      Limite: {tenant.dailyOrderLimit}/dia · toque para filtrar.
                    </p>
                  </div>
                  {selectedAgendaDate && (
                    <Link
                      href={buildPainelHref({
                        tab: "agenda",
                        filter: agendaFilter,
                      })}
                      onClick={() => setSelectedAgendaDate(null)}
                      className="btn-ghost px-3.5 min-h-[36px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center"
                    >
                      Semana toda
                    </Link>
                  )}
                </div>

                <div className="grid grid-cols-7 gap-1 sm:gap-2 overflow-visible pt-1">
                  {next7Days.map((iso) => {
                    const dayOrders = ordersByDate[iso] || [];
                    const isSel = selectedAgendaDate === iso;
                    const isToday = iso === tISO;
                    const isPulsingSlot = thermometerPulseDate === iso;
                    const pct = Math.min(
                      100,
                      Math.round(
                        (dayOrders.length / tenant.dailyOrderLimit) * 100
                      )
                    );
                    const barColor =
                      dayOrders.length >= tenant.dailyOrderLimit
                        ? "var(--danger)"
                        : dayOrders.length >=
                          Math.ceil(tenant.dailyOrderLimit * 0.7)
                        ? "var(--warning)"
                        : "var(--brand)";

                    return (
                      <Link
                        key={iso}
                        href={buildPainelHref({
                          tab: "agenda",
                          filter: agendaFilter,
                          date: isSel ? null : iso,
                        })}
                        onClick={() =>
                          setSelectedAgendaDate(isSel ? null : iso)
                        }
                        className={`relative block rounded-xl sm:rounded-2xl p-1.5 sm:p-3 text-center transition-[background-color,border-color,box-shadow,transform] duration-300 ease-out cursor-pointer border ${
                          isPulsingSlot
                            ? "border-[var(--brand)] bg-[var(--brand-soft)] ring-2 ring-[var(--brand)]/45 shadow-sm"
                            : isSel
                            ? "border-[var(--brand)] bg-[var(--brand-soft)] shadow-xs"
                            : isToday
                            ? "border-[var(--border-warm)] bg-[var(--surface)] shadow-xs"
                            : "border-transparent hover:bg-[var(--surface)]/80"
                        }`}
                      >
                        {isPulsingSlot && (
                          <span className="slot-bump-animate absolute -top-2.5 left-1/2 -translate-x-1/2 z-10 px-1.5 py-0.5 rounded-full bg-[var(--brand)] text-white text-[9px] sm:text-[10px] font-bold whitespace-nowrap shadow-xs">
                            +1 vaga
                          </span>
                        )}
                        <div className="text-[11px] sm:text-xs font-semibold truncate text-[var(--ink-muted)]">
                          {isToday ? (
                            <span className="text-[var(--ink)] font-bold">Hoje</span>
                          ) : (
                            getWeekdayShort(iso)
                          )}
                        </div>
                        <div
                          className={`mt-0.5 sm:mt-1 mx-auto w-6 h-6 sm:w-7 sm:h-7 rounded-full grid place-items-center font-display text-xs sm:text-sm font-bold tabular-nums ${
                            isToday
                              ? "bg-[var(--ink)] text-white"
                              : "text-[var(--ink)]"
                          }`}
                        >
                          {formatShortDateBR(iso).split("/")[0]}
                        </div>
                        <div className="mt-0.5 sm:mt-1 h-1 flex justify-center">
                          {isToday && (
                            <span
                              aria-hidden="true"
                              className="w-1 h-1 rounded-full bg-[var(--brand)]"
                            />
                          )}
                        </div>
                        <div
                          className={`mt-0.5 sm:mt-1 text-[11px] font-bold tabular-nums ${
                            isPulsingSlot
                              ? "text-[var(--brand)] slot-bump-animate"
                              : "text-[var(--ink-soft)]"
                          }`}
                        >
                          {dayOrders.length}/{tenant.dailyOrderLimit}
                        </div>
                        <div className="mt-1 sm:mt-1.5 w-full h-1 rounded-full overflow-hidden bg-[var(--border-warm)]">
                          <div
                            className="bar-grow-x h-full rounded-full"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: barColor,
                              "--bar-delay": `${next7Days.indexOf(iso) * 35}ms`,
                            } as React.CSSProperties}
                          />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>

              {/* Kitchen Timeline */}
              <section className="space-y-3 lg:space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 lg:gap-3">
                  <h2 className="font-display text-lg sm:text-xl font-bold">
                    {selectedAgendaDate
                      ? `Programação de ${relativeDayLabel(
                          selectedAgendaDate,
                          tISO
                        )} (${formatDateBR(selectedAgendaDate)})`
                      : "Entregas e retiradas"}
                  </h2>
                  <div className="scroll-fade-x w-full sm:w-auto max-w-full overflow-hidden">
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pr-8 sm:flex-wrap sm:overflow-visible sm:pr-0">
                    {(
                      [
                        { id: "all", label: "Todos" },
                        { id: "today", label: "Hoje" },
                        { id: "pending", label: "Aguardando sinal" },
                        {
                          id: "saldo",
                          label:
                            unpaidBalanceCount > 0
                              ? `Saldo em aberto (${unpaidBalanceCount})`
                              : "Saldo em aberto",
                        },
                        { id: "producao", label: "Produção" },
                        { id: "entrega", label: "Entrega" },
                        { id: "retirada", label: "Retirada" },
                      ] as const
                    ).map((f) => (
                      <Link
                        key={f.id}
                        href={buildPainelHref({
                          tab: "agenda",
                          filter: f.id,
                          date: selectedAgendaDate,
                        })}
                        onClick={() => setAgendaFilter(f.id)}
                        className={`px-3 min-h-[44px] sm:min-h-[36px] shrink-0 rounded-full text-xs font-bold cursor-pointer whitespace-nowrap inline-flex items-center transition-[background-color,border-color,color,transform] duration-150 ease-out ${
                          agendaFilter === f.id ? "btn-ink" : "btn-ghost"
                        }`}
                      >
                        {f.label}
                      </Link>
                    ))}
                    </div>
                  </div>
                </div>

                {agendaFilteredOrders.length === 0 ? (
                  <div className="surface-card rounded-2xl py-10 px-6 text-center space-y-3">
                    <p className="editorial-index">Agenda livre</p>
                    <p className="font-display text-xl font-bold text-[var(--ink)]">
                      Nenhum pedido agendado ainda.
                    </p>
                    <p className="text-xs sm:text-sm text-[var(--ink-soft)] max-w-md mx-auto leading-relaxed">
                      Compartilhe seu link nos Stories para receber encomendas já
                      com massa, recheio e data preenchidos.
                    </p>
                    <div className="pt-1 flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={handleCopyStorefrontLink}
                        className="btn-brand px-5 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>
                          {copiedSlug ? "Link copiado ✓" : "Copiar meu link da bio"}
                        </span>
                      </button>
                      {(agendaFilter !== "all" || selectedAgendaDate) && (
                        <Link
                          href="/painel"
                          onClick={() => {
                            setAgendaFilter("all");
                            setSelectedAgendaDate(null);
                          }}
                          className="inline-flex items-center btn-ghost px-4 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer"
                        >
                          Ver semana toda
                        </Link>
                      )}
                    </div>
                  </div>
                ) : (
                  <>
                    {/* MOBILE (< 768px): Timeline Vertical "Hoje na Cozinha" */}
                    <div className="md:hidden space-y-5">
                      {(
                        [
                          {
                            title: "Pendentes / Atrasados",
                            urgent: true,
                            list: agendaFilteredOrders.filter(
                              (o) =>
                                o.deliveryDate < tISO && o.status !== "entregue"
                            ),
                          },
                          {
                            title: "Hoje",
                            urgent: false,
                            list: agendaFilteredOrders.filter(
                              (o) => o.deliveryDate === tISO
                            ),
                          },
                          {
                            title: "Amanhã",
                            urgent: false,
                            list: agendaFilteredOrders.filter(
                              (o) => o.deliveryDate === addDaysISO(tISO, 1)
                            ),
                          },
                          {
                            title: "Próximos dias",
                            urgent: false,
                            list: agendaFilteredOrders.filter(
                              (o) => o.deliveryDate > addDaysISO(tISO, 1)
                            ),
                          },
                        ] as const
                      )
                        .filter((g) => g.list.length > 0)
                        .map((group) => (
                          <div key={group.title} className="space-y-2.5">
                            <div className="flex items-center justify-between">
                              <h3
                                className={`editorial-index flex items-center gap-1.5 ${
                                  group.urgent
                                    ? "text-[#9A3412]"
                                    : "text-[var(--ink)]"
                                }`}
                              >
                                <span
                                  aria-hidden="true"
                                  className={`w-2 h-2 rounded-full shrink-0 ${
                                    group.urgent
                                      ? "bg-[#D97706]"
                                      : group.title === "Hoje"
                                      ? "bg-[var(--brand)]"
                                      : "bg-[var(--ink-muted)]"
                                  }`}
                                />
                                <span>
                                  {group.title === "Hoje"
                                    ? `Hoje · ${formatShortDateBR(tISO)}`
                                    : group.title === "Amanhã"
                                    ? `Amanhã · ${formatShortDateBR(addDaysISO(tISO, 1))}`
                                    : group.title}
                                </span>
                              </h3>
                              <span
                                className={`text-[11px] font-bold tabular-nums ${
                                  group.urgent
                                    ? "px-2 py-0.5 rounded-full bg-[#FEF3C7] border border-[#FCD34D] text-[#92400E]"
                                    : "text-[var(--ink-muted)]"
                                }`}
                              >
                                {pluralize(group.list.length, "pedido", "pedidos")}
                              </span>
                            </div>

                            <div className="space-y-3">
                              {group.list.map((order) => {
                                const isLocked = lockedOrderSet.has(order.id);
                                if (isLocked) {
                                  return (
                                    <article
                                      key={order.id}
                                      onClick={() => setUpgradeModalOpen(true)}
                                      role="button"
                                      tabIndex={0}
                                      onKeyDown={(e) => {
                                        if (e.key === "Enter" || e.key === " ") {
                                          e.preventDefault();
                                          setUpgradeModalOpen(true);
                                        }
                                      }}
                                      className="surface-card rounded-2xl p-4 space-y-3 border border-[var(--brand)]/35 bg-[var(--brand-soft)]/25 cursor-pointer"
                                    >
                                      <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-bold tabular-nums text-[var(--ink-muted)]">
                                          {order.deliveryTime} · {relativeDayLabel(order.deliveryDate, tISO)} · {order.code}
                                        </span>
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--brand-soft)] text-[var(--brand)] text-[10px] font-bold uppercase tracking-[0.08em]">
                                          <Lock className="w-3 h-3" />
                                          Bloqueado
                                        </span>
                                      </div>
                                      <p className="text-sm font-bold text-[var(--ink)]">
                                        Novo pedido recebido pelo seu cardápio
                                      </p>
                                      <p className="text-xs text-[var(--ink-soft)] leading-snug">
                                        Você passou de {billing.monthlyOrderLimit} pedidos grátis em {billing.monthLabel}. Ative 7 dias grátis para ver cliente, itens e cobrar o sinal.
                                      </p>
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setUpgradeModalOpen(true);
                                        }}
                                        className="btn-brand w-full min-h-[44px] rounded-xl text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5"
                                      >
                                        <Crown className="w-3.5 h-3.5" />
                                        <span>Desbloquear pedido · 7 dias grátis</span>
                                      </button>
                                    </article>
                                  );
                                }
                                const cust = getCustomer(order.customerId);
                                const itemNotes = order.items
                                  .map((it) => it.customization?.tema || "")
                                  .join(" ");
                                const allergy = detectAllergyAlert(
                                  `${order.notes} ${cust.notes} ${itemNotes}`
                                );
                                const depTarget = getDepositAmount(
                                  order.totalAmount,
                                  depositPct
                                );
                                const bal = getOrderBalance(order);
                                const isFullyPaid = bal <= 0;
                                const isPaid =
                                  depositPct > 0 &&
                                  toCents(order.depositPaid) >= toCents(depTarget);
                                const justStamped = Boolean(
                                  stampedOrderIds[order.id]
                                );
                                const isSimulatedTarget = Boolean(
                                  celebrationCode &&
                                    order.code === celebrationCode
                                );

                                return (
                                  <article
                                    key={order.id}
                                    ref={
                                      isSimulatedTarget
                                        ? simulatedMobileCardRef
                                        : undefined
                                    }
                                    className={`surface-card rounded-2xl overflow-hidden transition-shadow duration-200 ${
                                      isSimulatedTarget
                                        ? "ring-2 ring-[var(--brand)] ring-offset-2 ring-offset-[var(--bg-page)]"
                                        : ""
                                    }`}
                                  >
                                    {allergy && (
                                      <div className="bg-[#FEE2E2] border-b border-[#FCA5A5] text-[#991B1B] px-4 py-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.1em]">
                                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                        <span>{allergy.label}</span>
                                      </div>
                                    )}

                                    <div
                                      onClick={() => setActiveOrderId(order.id)}
                                      role="button"
                                      tabIndex={0}
                                      onKeyDown={(e) => {
                                        if (e.key === "Enter" || e.key === " ") {
                                          e.preventDefault();
                                          setActiveOrderId(order.id);
                                        }
                                      }}
                                      className="p-4 space-y-2.5 cursor-pointer"
                                    >
                                      <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-baseline gap-2 min-w-0">
                                          <span className="font-display text-xl font-bold tabular-nums text-[var(--ink)] leading-none shrink-0">
                                            {order.deliveryTime}
                                          </span>
                                          <span className="text-xs font-semibold tabular-nums text-[var(--ink-muted)] truncate">
                                            {order.code} · {order.deliveryType === "entrega" ? "Entrega" : "Retirada"}
                                          </span>
                                        </div>
                                        {order.status === "orcamento" ? (
                                          <StatusBadge status={order.status} />
                                        ) : !isFullyPaid && bal > 0 ? (
                                          <span className="px-2.5 py-0.5 rounded-full bg-[#FEF3C7] border border-[#FCD34D] text-[#92400E] text-[11px] font-bold tabular-nums whitespace-nowrap shrink-0">
                                            Falta {formatBRL(bal)}
                                          </span>
                                        ) : (
                                          <span className="px-2.5 py-0.5 rounded-full bg-[#E6F3EC] border border-[#B6DEC9] text-[#1F5B40] text-[11px] font-bold whitespace-nowrap shrink-0">
                                            Quitado
                                          </span>
                                        )}
                                      </div>

                                      <div className="flex items-start justify-between gap-2.5">
                                        <div className="min-w-0">
                                          <h4 className="font-display text-base font-bold text-[var(--ink)] leading-snug">
                                            {cust.name}
                                          </h4>
                                          <p className="text-xs text-[var(--ink-soft)] leading-snug mt-0.5 line-clamp-2">
                                            {formatOrderBagSummary(order.items)}
                                          </p>
                                        </div>
                                        <div className="text-right shrink-0 tabular-nums space-y-1">
                                          <span className="font-display text-base font-bold whitespace-nowrap text-[var(--ink)] block">
                                            {formatBRL(order.totalAmount)}
                                          </span>
                                          {order.status !== "orcamento" && (
                                            <StatusBadge status={order.status} />
                                          )}
                                        </div>
                                      </div>
                                    </div>

                                    <div className="px-4 pb-4 space-y-2">
                                      {order.status === "orcamento" ? (
                                        <>
                                          <button
                                            type="button"
                                            onClick={() => {
                                              if (order.code === celebrationCode) {
                                                setTestedWhatsAppStep(true);
                                              }
                                              setWhatsAppSheet({
                                                orderId: order.id,
                                                mode: "charge_deposit",
                                              });
                                            }}
                                            className="btn-brand w-full min-h-[48px] rounded-xl text-xs font-bold cursor-pointer flex items-center justify-center gap-2"
                                          >
                                            <MessageCircle className="w-4 h-4" />
                                            <span>
                                              {depositPct > 0
                                                ? `WhatsApp · Cobrar ${
                                                    depositPct >= 100
                                                      ? "Pix"
                                                      : `sinal ${depositPct}%`
                                                  }`
                                                : "WhatsApp · Confirmar pedido"}
                                            </span>
                                          </button>
                                          {!isPaid && depTarget > 0 && (
                                            <button
                                              type="button"
                                              onClick={() => {
                                                if (
                                                  typeof navigator !== "undefined" &&
                                                  navigator.vibrate
                                                ) {
                                                  navigator.vibrate(15);
                                                }
                                                if (order.code === celebrationCode) {
                                                  setStampedDepositStep(true);
                                                }
                                                patchAnyOrder(
                                                  order,
                                                  {
                                                    depositPaid: depTarget,
                                                    status: "confirmado",
                                                  },
                                                  true
                                                );
                                              }}
                                              className="btn-ghost w-full min-h-[44px] rounded-xl text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5"
                                            >
                                              <Check className="w-3.5 h-3.5 text-[#1F5B40]" />
                                              <span>
                                                Confirmar sinal ({formatBRL(depTarget)})
                                              </span>
                                            </button>
                                          )}
                                        </>
                                      ) : order.status === "confirmado" ? (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            patchAnyOrder(order, {
                                              status: "producao",
                                            });
                                            setNotice(
                                              `Produção iniciada para ${order.code}`
                                            );
                                          }}
                                          className="btn-brand w-full min-h-[48px] rounded-xl text-xs font-bold cursor-pointer flex items-center justify-center gap-2"
                                        >
                                          <ArrowRight className="w-4 h-4" />
                                          <span>Iniciar produção</span>
                                        </button>
                                      ) : order.status === "producao" ? (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            patchAnyOrder(order, {
                                              status: "pronto",
                                            });
                                            setWhatsAppSheet({
                                              orderId: order.id,
                                              mode: "notify_ready",
                                            });
                                          }}
                                          className="btn-tonal w-full min-h-[48px] rounded-xl text-xs font-bold cursor-pointer flex items-center justify-center gap-2"
                                        >
                                          <MessageCircle className="w-4 h-4" />
                                          <span>Marcar pronto e avisar</span>
                                        </button>
                                      ) : order.status === "pronto" ? (
                                        <>
                                          <button
                                            type="button"
                                            onClick={() =>
                                              handleFinalizeDelivery(order)
                                            }
                                            className="btn-zap w-full min-h-[48px] rounded-xl text-xs font-bold cursor-pointer flex items-center justify-center gap-2"
                                          >
                                            <Check className="w-4 h-4" />
                                            <span>
                                              {bal > 0
                                                ? `Finalizar e quitar (${formatBRL(bal)})`
                                                : "Finalizar entrega"}
                                            </span>
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() =>
                                              setWhatsAppSheet({
                                                orderId: order.id,
                                                mode: "notify_ready",
                                              })
                                            }
                                            className="btn-ghost w-full min-h-[44px] rounded-xl text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5"
                                          >
                                            <MessageCircle className="w-3.5 h-3.5 text-[#1F5B40]" />
                                            <span>WhatsApp · Avisar saída</span>
                                          </button>
                                        </>
                                      ) : (
                                        <button
                                          type="button"
                                          onClick={() => setActiveOrderId(order.id)}
                                          className="btn-ghost w-full min-h-[44px] rounded-xl text-xs font-bold cursor-pointer"
                                        >
                                          Ver ficha
                                        </button>
                                      )}
                                    </div>
                                  </article>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                    </div>

                    {/* DESKTOP (>= 768px): Timeline editorial completa */}
                    <div className="hidden md:block surface-card rounded-2xl divide-y divide-[var(--border-warm)]">
                    {agendaFilteredOrders.map((order) => {
                      if (lockedOrderSet.has(order.id)) {
                        return (
                          <div
                            key={order.id}
                            onClick={() => setUpgradeModalOpen(true)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                setUpgradeModalOpen(true);
                              }
                            }}
                            className="p-4 sm:p-5 flex items-center justify-between gap-4 bg-[var(--brand-soft)]/25 hover:bg-[var(--brand-soft)]/40 transition-colors cursor-pointer"
                          >
                            <div className="flex items-center gap-3.5 min-w-0">
                              <span className="w-10 h-10 rounded-xl bg-[var(--brand-soft)] text-[var(--brand)] flex items-center justify-center shrink-0">
                                <Lock className="w-4 h-4" />
                              </span>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 text-xs font-bold tabular-nums text-[var(--ink-muted)]">
                                  <span>{order.deliveryTime} · {relativeDayLabel(order.deliveryDate, tISO)}</span>
                                  <span>{order.code}</span>
                                </div>
                                <p className="text-sm font-bold text-[var(--ink)] mt-0.5">
                                  Novo pedido recebido pelo cardápio — aguardando desbloqueio
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setUpgradeModalOpen(true);
                              }}
                              className="btn-brand px-4 min-h-[38px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 shrink-0"
                            >
                              <Crown className="w-3.5 h-3.5" />
                              <span>Desbloquear · 7 dias grátis</span>
                            </button>
                          </div>
                        );
                      }
                      const cust = getCustomer(order.customerId);
                      const bal = getOrderBalance(order);
                      const first = order.items[0];
                      const itemNotes = order.items
                        .map((it) => it.customization?.tema || "")
                        .join(" ");
                      const allergy = detectAllergyAlert(
                        `${order.notes} ${cust.notes} ${itemNotes}`
                      );
                      const isFullyPaid = bal <= 0;
                      const isSimulatedTarget = Boolean(
                        celebrationCode && order.code === celebrationCode
                      );
                      const orderHref = buildPainelHref({
                        tab: "agenda",
                        filter: agendaFilter,
                        date: selectedAgendaDate,
                        order: order.id,
                      });

                      return (
                        <div
                          key={order.id}
                          className={`hover:bg-[var(--bg-page)]/60 transition-[background-color,opacity,box-shadow] duration-150 ${
                            order.status === "entregue" ? "opacity-65 hover:opacity-100" : ""
                          } ${
                            isSimulatedTarget
                              ? "ring-2 ring-inset ring-[var(--brand)] bg-[var(--brand-soft)]/35"
                              : ""
                          }`}
                        >
                          {allergy && (
                            <div className="bg-[#FEE2E2] border-b border-[#FCA5A5] text-[#991B1B] px-5 py-1.5 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.1em]">
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                              <span>{allergy.label}</span>
                            </div>
                          )}
                          <div className="p-4 sm:p-5 flex items-center justify-between gap-3.5">
                          <Link
                            href={orderHref}
                            onClick={(e) => {
                              if (order.isSimulated) e.preventDefault();
                              setActiveOrderId(order.id);
                            }}
                            className="flex items-stretch gap-3.5 min-w-0 flex-1 cursor-pointer"
                          >
                            <span
                              aria-hidden="true"
                              className="w-[3px] rounded-full shrink-0"
                              style={{ backgroundColor: getStatusBarColor(order.status) }}
                            />
                            <div className="min-w-[68px] shrink-0 pt-0.5">
                              <div className="font-display text-base font-bold tabular-nums text-[var(--ink)] leading-tight whitespace-nowrap">
                                {order.deliveryTime}
                              </div>
                              <div className="text-[11px] font-semibold text-[var(--ink-muted)] whitespace-nowrap">
                                {relativeDayLabel(order.deliveryDate, tISO)}
                              </div>
                            </div>
                            <img
                              src={getOrderThumb(order)}
                              alt={first?.itemName || "Encomenda"}
                              width={48}
                              height={48}
                              className="w-12 h-12 rounded-xl object-cover ring-1 ring-black/5 shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className={advancingId === order.id ? "inline-flex badge-pulse" : "inline-flex"}>
                                  <StatusBadge status={order.status} />
                                </span>
                                <span className="text-xs font-semibold tabular-nums whitespace-nowrap text-[var(--ink-muted)]">
                                  {order.code}
                                </span>
                                {order.deliveryDate < tISO &&
                                  order.status !== "entregue" && (
                                    <span className="text-[11px] font-semibold text-[#92400E] whitespace-nowrap">
                                      · Atrasado
                                    </span>
                                  )}
                              </div>
                              <p className="text-sm font-bold mt-1.5 text-[var(--ink)]">
                                {cust.name}
                              </p>
                              <p className="text-xs sm:text-sm text-[var(--ink-soft)] leading-snug line-clamp-2">
                                {formatOrderBagSummary(order.items)}
                              </p>
                              <div className="flex items-center gap-2 mt-1.5 text-xs text-[var(--ink-muted)]">
                                <span className="px-2 py-0.5 rounded-full bg-[var(--surface-subtle)] text-[var(--ink-soft)] font-medium">
                                  {order.deliveryType === "entrega"
                                    ? "Entrega"
                                    : "Retirada"}
                                </span>
                              </div>
                            </div>

                            <div className="text-right shrink-0 min-w-[96px] tabular-nums pr-1 self-center">
                              <div className="font-display text-sm sm:text-base font-bold text-[var(--ink)] whitespace-nowrap">
                                {formatBRL(order.totalAmount)}
                              </div>
                              {isFullyPaid ? (
                                <div className="text-[11px] font-semibold text-[var(--success)] whitespace-nowrap">
                                  Quitado
                                </div>
                              ) : (
                                <div className="text-[11px] font-semibold text-[var(--warning)] whitespace-nowrap">
                                  Falta {formatBRL(bal)}
                                </div>
                              )}
                            </div>
                          </Link>

                          <div className="flex items-center gap-2 shrink-0">
                            {order.status === "orcamento" ? (
                              <button
                                type="button"
                                onClick={() => {
                                  if (order.code === celebrationCode) {
                                    setTestedWhatsAppStep(true);
                                  }
                                  setWhatsAppSheet({
                                    orderId: order.id,
                                    mode: "charge_deposit",
                                  });
                                }}
                                className="btn-brand px-3.5 min-h-[38px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>
                                  {depositPct > 0
                                    ? depositPct >= 100
                                      ? "Cobrar Pix"
                                      : `Cobrar ${depositPct}%`
                                    : "Confirmar"}
                                </span>
                              </button>
                            ) : order.status === "confirmado" ? (
                              <button
                                type="button"
                                onClick={() => {
                                  patchAnyOrder(order, { status: "producao" });
                                  setNotice(
                                    `Produção iniciada para ${order.code}`
                                  );
                                }}
                                className="btn-brand px-3.5 min-h-[38px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                              >
                                <ArrowRight className="w-3.5 h-3.5" />
                                <span>Iniciar produção</span>
                              </button>
                            ) : order.status === "producao" ? (
                              <button
                                type="button"
                                onClick={() => {
                                  patchAnyOrder(order, { status: "pronto" });
                                  setWhatsAppSheet({
                                    orderId: order.id,
                                    mode: "notify_ready",
                                  });
                                }}
                                className="btn-tonal px-3.5 min-h-[38px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>Marcar pronto e avisar</span>
                              </button>
                            ) : order.status === "pronto" && (
                              <button
                                type="button"
                                onClick={() => handleFinalizeDelivery(order)}
                                className="btn-zap px-3.5 min-h-[38px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Finalizar entrega</span>
                              </button>
                            )}
                            <Link
                              href={orderHref}
                              onClick={(e) => {
                                if (order.isSimulated) e.preventDefault();
                                setActiveOrderId(order.id);
                              }}
                              aria-label="Abrir ficha do pedido"
                              className={`btn-ghost min-h-[44px] sm:min-h-[38px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center justify-center ${
                                order.status === "entregue" || order.status === "cancelado"
                                  ? "px-4"
                                  : "w-9 px-0"
                              }`}
                            >
                              {order.status === "entregue" || order.status === "cancelado" ? (
                                "Ficha"
                              ) : (
                                <ChevronRight className="w-4 h-4" />
                              )}
                            </Link>
                          </div>
                          </div>
                        </div>
                      );
                    })}
                    </div>
                  </>
                )}
              </section>
            </div>

            {/* Right Asymmetric Editorial Column (4 cols) */}
            <aside className="xl:col-span-4 space-y-5">
              {/* Spotlight Next Delivery (Porcelana limpa com filete Azul Louça) */}
              {nextUpcomingOrder &&
                (lockedOrderSet.has(nextUpcomingOrder.id) ? (
                  <section className="surface-workbench rounded-3xl overflow-hidden p-5 sm:p-6 space-y-4 border border-[var(--brand)]/35 bg-[var(--brand-soft)]/20">
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                      <span className="font-bold text-[var(--brand)] inline-flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5" />
                        <span>Próxima entrega</span>
                      </span>
                      <span className="font-semibold tabular-nums">
                        {nextUpcomingOrder.code}
                      </span>
                    </div>
                    <div className="font-display text-2xl font-bold text-[var(--ink)] tabular-nums">
                      {relativeDayLabel(nextUpcomingOrder.deliveryDate, tISO)}{" "}
                      às {nextUpcomingOrder.deliveryTime}
                    </div>
                    <p className="text-xs text-[var(--ink-soft)] leading-relaxed">
                      Você atingiu {billing.monthlyOrderLimit} pedidos grátis em{" "}
                      {billing.monthLabel}. Ative 7 dias grátis para ver
                      cliente, itens e cobrar o sinal.
                    </p>
                    <button
                      type="button"
                      onClick={() => setUpgradeModalOpen(true)}
                      className="btn-brand flex items-center justify-center gap-1.5 w-full min-h-[42px] rounded-xl text-xs font-bold cursor-pointer"
                    >
                      <Crown className="w-3.5 h-3.5" />
                      <span>Desbloquear pedido · 7 dias grátis</span>
                    </button>
                  </section>
                ) : (
                  <section className="surface-workbench rounded-3xl overflow-hidden p-5 sm:p-6 space-y-4">
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                      <span className="font-bold text-[var(--brand)]">
                        Próxima entrega
                      </span>
                      <span className="font-semibold tabular-nums">
                        {nextUpcomingOrder.code}
                      </span>
                    </div>

                    <div>
                      <div className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink)] tabular-nums">
                        {relativeDayLabel(nextUpcomingOrder.deliveryDate, tISO)}{" "}
                        às {nextUpcomingOrder.deliveryTime}
                      </div>
                      <p className="text-sm font-semibold text-[var(--ink-soft)] mt-1">
                        {getCustomer(nextUpcomingOrder.customerId).name}
                      </p>
                    </div>

                    <TicketNotchDivider notchBg="var(--bg-page)" className="-mx-5 sm:-mx-6" />

                    <div className="rounded-2xl bg-[var(--bg-page)] border border-[var(--border-warm)] p-3.5 space-y-1 text-xs text-[var(--ink-soft)]">
                      <p className="font-bold text-[var(--ink)]">
                        {formatOrderBagSummary(nextUpcomingOrder.items)}
                      </p>
                      {nextUpcomingOrder.items[0]?.customization?.recheio && (
                        <p>
                          {nextUpcomingOrder.items[0].customization.massa} ·{" "}
                          {nextUpcomingOrder.items[0].customization.recheio}
                        </p>
                      )}
                      <p className="flex items-center gap-1 pt-1 text-[var(--ink-muted)]">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">
                          {nextUpcomingOrder.address || "Retirada no local"}
                        </span>
                      </p>
                    </div>

                    <Link
                      href={buildPainelHref({
                        tab: "agenda",
                        order: nextUpcomingOrder.id,
                      })}
                      onClick={() => setActiveOrderId(nextUpcomingOrder.id)}
                      className="btn-tonal flex items-center justify-center w-full min-h-[42px] rounded-xl text-xs font-bold cursor-pointer"
                    >
                      Abrir ficha e avisar no WhatsApp
                    </Link>
                  </section>
                ))}

              {/* Financial Ledger */}
              <section
                className={`surface-card rounded-2xl p-5 space-y-4 ${
                  orders.length === 0 ? "hidden lg:block" : ""
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-base sm:text-lg font-bold whitespace-nowrap">
                    {cashPeriod === "month" ? "Caixa do mês" : "Caixa da semana"}
                  </h2>
                  <div className="inline-flex items-center shrink-0 p-0.5 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border-warm)]">
                    <button
                      type="button"
                      onClick={() => setCashPeriod("week")}
                      className={`px-2.5 min-h-[44px] min-w-[44px] lg:min-h-[28px] justify-center inline-flex items-center rounded-md text-[11px] font-bold cursor-pointer whitespace-nowrap shrink-0 ${
                        cashPeriod === "week"
                          ? "bg-white text-[var(--ink)] shadow-xs"
                          : "text-[var(--ink-muted)]"
                      }`}
                    >
                      7 dias
                    </button>
                    <button
                      type="button"
                      onClick={() => setCashPeriod("month")}
                      className={`px-2.5 min-h-[44px] min-w-[44px] lg:min-h-[28px] justify-center inline-flex items-center rounded-md text-[11px] font-bold cursor-pointer whitespace-nowrap shrink-0 ${
                        cashPeriod === "month"
                          ? "bg-white text-[var(--ink)] shadow-xs"
                          : "text-[var(--ink-muted)]"
                      }`}
                    >
                      Mês
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-end">
                    <span className="text-xs font-bold tabular-nums text-[var(--success)]">
                      {cashPaidPct}% recebido
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full overflow-hidden bg-[var(--surface-subtle)]">
                    <div
                      className="bar-grow-x h-full rounded-full"
                      style={{
                        width: `${cashPaidPct}%`,
                        backgroundColor: "var(--success)",
                      }}
                    />
                  </div>
                </div>

                <dl className="divide-y divide-[var(--border-warm)] text-sm">
                  <div className="py-2.5 flex items-center justify-between">
                    <dt className="text-xs text-[var(--ink-muted)]">
                      {cashPeriod === "month"
                        ? "Confirmado no mês"
                        : "Confirmado (7 dias)"}
                    </dt>
                    <dd className="font-display text-lg font-bold tabular-nums">
                      {formatBRL(cashTotal)}
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between">
                    <dt className="text-xs text-[var(--ink-muted)]">
                      Sinais recebidos
                    </dt>
                    <dd className="font-bold tabular-nums text-xs sm:text-sm text-[var(--success)]">
                      {formatBRL(cashPaid)}
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between">
                    <dt className="text-xs text-[var(--ink-muted)]">
                      Saldo na entrega/retirada
                    </dt>
                    <dd className="font-bold tabular-nums text-xs sm:text-sm text-[var(--warning)]">
                      {formatBRL(cashPending)}
                    </dd>
                  </div>
                  <div className="pt-2.5 flex items-center justify-between">
                    <dt className="text-xs text-[var(--ink-muted)]">
                      Em orçamento (sem sinal)
                    </dt>
                    <dd>
                      <Link
                        href={buildPainelHref({
                          tab: "orders",
                          status: "orcamento",
                        })}
                        onClick={() => {
                          setActiveTab("orders");
                          setOrdersStatusFilter("orcamento");
                        }}
                        className="tap-44 text-xs font-bold text-[var(--brand)] hover:underline cursor-pointer tabular-nums"
                      >
                        Ver {pluralize(pendingQuotes.length, "pedido", "pedidos")}
                      </Link>
                    </dd>
                  </div>
                </dl>
              </section>
            </aside>
          </div>
        )}

        {/* ======================== TAB 2: ENCOMENDAS ======================== */}
        {activeTab === "orders" && (
          <div className="space-y-4">
            {/* Search & View Toggle */}
            <div className="surface-card rounded-2xl p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <form
                  method="GET"
                  action="/painel"
                  onSubmit={(e) => e.preventDefault()}
                  className="relative flex-1 min-w-[200px] max-w-md flex items-center gap-2"
                >
                  <input type="hidden" name="tab" value="orders" />
                  {ordersView === "list" && (
                    <input type="hidden" name="view" value="list" />
                  )}
                  {ordersStatusFilter !== "all" && (
                    <input
                      type="hidden"
                      name="status"
                      value={ordersStatusFilter}
                    />
                  )}
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      name="q"
                      value={ordersSearch}
                      onChange={(e) => setOrdersSearch(e.target.value)}
                      placeholder="Buscar cliente ou pedido..."
                      className="input-field w-full pl-9 pr-9 py-2 rounded-xl text-xs sm:text-sm"
                    />
                    {ordersSearch.trim() !== "" && (
                      <button
                        type="button"
                        onClick={() => setOrdersSearch("")}
                        aria-label="Limpar busca"
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-subtle)] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </form>

                <div className="relative grid grid-cols-2 p-1 rounded-xl surface-subtle">
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-lg bg-[var(--surface)] shadow-xs transition-transform duration-150 ease-out pointer-events-none"
                    style={{
                      transform:
                        ordersView === "list"
                          ? "translateX(100%)"
                          : "translateX(0%)",
                    }}
                  />
                  <Link
                    href={buildPainelHref({
                      tab: "orders",
                      view: "kanban",
                      status: ordersStatusFilter,
                      q: ordersSearch,
                    })}
                    onClick={() => setOrdersView("kanban")}
                    className={`relative z-10 justify-center px-3.5 min-h-[44px] lg:min-h-[34px] rounded-lg text-xs font-bold cursor-pointer flex items-center gap-1.5 transition-colors duration-150 ${
                      ordersView === "kanban"
                        ? "text-[var(--ink)]"
                        : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>Por etapa</span>
                  </Link>
                  <Link
                    href={buildPainelHref({
                      tab: "orders",
                      view: "list",
                      status: ordersStatusFilter,
                      q: ordersSearch,
                    })}
                    onClick={() => setOrdersView("list")}
                    className={`relative z-10 justify-center px-3.5 min-h-[44px] lg:min-h-[34px] rounded-lg text-xs font-bold cursor-pointer flex items-center gap-1.5 transition-colors duration-150 ${
                      ordersView === "list"
                        ? "text-[var(--ink)]"
                        : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    <List className="w-3.5 h-3.5" />
                    <span>Lista</span>
                  </Link>
                </div>
              </div>

              {/* Status Filter Pills com quebra limpa */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <Link
                    href={buildPainelHref({
                      tab: "orders",
                      view: ordersView,
                      status: "all",
                      q: ordersSearch,
                    })}
                    onClick={() => setOrdersStatusFilter("all")}
                    className={`px-3 min-h-[34px] sm:min-h-[36px] rounded-full text-[11px] sm:text-xs font-bold whitespace-nowrap cursor-pointer inline-flex items-center ${
                      ordersStatusFilter === "all" ? "btn-ink" : "btn-ghost"
                    }`}
                  >
                    Todos ({orders.filter((o) => o.status !== "cancelado").length})
                  </Link>
                  {STATUSES.map((s) => {
                    const cnt = orders.filter((o) => o.status === s.id).length;
                    const active = ordersStatusFilter === s.id;
                    return (
                      <Link
                        key={s.id}
                        href={buildPainelHref({
                          tab: "orders",
                          view: ordersView,
                          status: s.id,
                          q: ordersSearch,
                        })}
                        onClick={() => setOrdersStatusFilter(s.id)}
                        className={`px-3 min-h-[34px] sm:min-h-[36px] rounded-full text-[11px] sm:text-xs font-bold whitespace-nowrap cursor-pointer tabular-nums inline-flex items-center ${
                          active ? "btn-ink" : "btn-ghost"
                        }`}
                      >
                        {s.shortLabel} ({cnt})
                      </Link>
                    );
                  })}
                  <Link
                    href={buildPainelHref({
                      tab: "orders",
                      view: ordersView,
                      status: "saldo",
                      q: ordersSearch,
                    })}
                    onClick={() => setOrdersStatusFilter("saldo")}
                    className={`px-3 min-h-[34px] sm:min-h-[36px] rounded-full text-[11px] sm:text-xs font-bold whitespace-nowrap cursor-pointer tabular-nums inline-flex items-center ${
                      ordersStatusFilter === "saldo" ? "btn-ink" : "btn-ghost"
                    }`}
                  >
                    Saldo em aberto ({unpaidBalanceCount})
                  </Link>
                  {(canceledCount > 0 || ordersStatusFilter === "cancelado") && (
                    <Link
                      href={buildPainelHref({
                        tab: "orders",
                        view: ordersView,
                        status: "cancelado",
                        q: ordersSearch,
                      })}
                      onClick={() => setOrdersStatusFilter("cancelado")}
                      className={`px-3 min-h-[34px] sm:min-h-[36px] rounded-full text-[11px] sm:text-xs font-bold whitespace-nowrap cursor-pointer tabular-nums inline-flex items-center ${
                        ordersStatusFilter === "cancelado"
                          ? "btn-ink"
                          : "btn-ghost"
                      }`}
                    >
                      Cancelados ({canceledCount})
                    </Link>
                  )}
              </div>
            </div>

            {ordersView === "kanban" ? (
              <div className="w-full min-w-0 overflow-x-auto pb-4 kanban-scroll">
                <div className="flex gap-3.5 pr-8 w-max items-start">
                  {(ordersStatusFilter === "cancelado"
                    ? [CANCELED_STATUS_META]
                    : ordersStatusFilter === "all" || ordersStatusFilter === "saldo"
                    ? STATUSES
                    : STATUSES.filter((s) => s.id === ordersStatusFilter)
                  ).map((col) => {
                    const colOrders = ordersFiltered
                      .filter((o) => o.status === col.id)
                      .sort((a, b) =>
                        `${a.deliveryDate} ${a.deliveryTime}`.localeCompare(
                          `${b.deliveryDate} ${b.deliveryTime}`
                        )
                      );
                    return (
                      <div
                        key={col.id}
                        className="w-[280px] min-w-[280px] shrink-0 rounded-2xl p-3 space-y-2.5 bg-[var(--surface-subtle)] border border-[var(--border-warm)]"
                      >
                        <div className="flex items-center justify-between pb-2.5 border-b border-[var(--border-warm)]">
                          <div className="flex items-center gap-2">
                            <span
                              aria-hidden="true"
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: getStatusBarColor(col.id) }}
                            />
                            <span className="text-[11px] uppercase tracking-[0.12em] font-bold text-[var(--ink)]">
                              {col.label}
                            </span>
                          </div>
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums bg-[var(--surface)] border border-[var(--border-warm)] text-[var(--ink-muted)]">
                            {colOrders.length}
                          </span>
                        </div>

                        {colOrders.length === 0 ? (
                          <div className="py-8 text-center text-xs text-[var(--ink-muted)] opacity-75">
                            Sem pedidos
                          </div>
                        ) : (
                          colOrders.map((order) => {
                            if (lockedOrderSet.has(order.id)) {
                              return (
                                <article
                                  key={order.id}
                                  onClick={() => setUpgradeModalOpen(true)}
                                  className="surface-card rounded-xl p-3.5 space-y-2.5 border border-[var(--brand)]/35 bg-[var(--brand-soft)]/25 cursor-pointer"
                                >
                                  <div className="flex items-center justify-between gap-2 text-xs">
                                    <span className="font-bold tabular-nums text-[var(--ink-muted)]">
                                      {order.code}
                                    </span>
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--brand-soft)] text-[var(--brand)] text-[10px] font-bold">
                                      <Lock className="w-3 h-3" />
                                      Bloqueado
                                    </span>
                                  </div>
                                  <p className="text-xs font-bold text-[var(--ink)]">
                                    Novo pedido recebido · {relativeDayLabel(order.deliveryDate, tISO)}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setUpgradeModalOpen(true);
                                    }}
                                    className="btn-brand w-full min-h-[36px] rounded-xl text-xs font-bold cursor-pointer"
                                  >
                                    Desbloquear · 7 dias grátis
                                  </button>
                                </article>
                              );
                            }
                            const cust = getCustomer(order.customerId);
                            const bal = getOrderBalance(order);
                            const nextSt = getNextStatus(order.status);
                            const first = order.items[0];
                            const allergy = Boolean(
                              detectAllergyAlert(
                                `${order.notes} ${cust.notes} ${order.items
                                  .map((it) => it.customization?.tema || "")
                                  .join(" ")}`
                              )
                            );
                            const orderHref = buildPainelHref({
                              tab: "orders",
                              view: ordersView,
                              status: ordersStatusFilter,
                              order: order.id,
                            });
                            return (
                              <article
                                key={order.id}
                                className={`surface-card rounded-xl p-3.5 space-y-2.5 border-l-[3px] hover:border-[var(--border-input)] transition-[border-color,opacity] duration-150 ${
                                  order.status === "entregue" ? "opacity-65 hover:opacity-100" : ""
                                }`}
                                style={{ borderLeftColor: getStatusBarColor(order.status) }}
                              >
                                <Link
                                  href={orderHref}
                                  onClick={() => setActiveOrderId(order.id)}
                                  className="block cursor-pointer space-y-1.5"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-bold tabular-nums whitespace-nowrap text-[var(--ink-muted)]">
                                      {order.code}
                                    </span>
                                    <span className="text-xs font-bold tabular-nums whitespace-nowrap text-[var(--ink)]">
                                      {relativeDayLabel(order.deliveryDate, tISO)}{" "}
                                      · {order.deliveryTime}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2.5">
                                    <img
                                      src={getOrderThumb(order)}
                                      alt={first?.itemName || "Produto"}
                                      width={40}
                                      height={40}
                                      className="w-10 h-10 rounded-lg object-cover ring-1 ring-black/5 shrink-0"
                                    />
                                    <div className="min-w-0">
                                      <h3 className="text-sm font-bold truncate">
                                        {cust.name}
                                      </h3>
                                      <p className="text-xs text-[var(--ink-muted)] truncate">
                                        {first?.itemName}
                                      </p>
                                    </div>
                                  </div>
                                  {first?.customization?.recheio && (
                                    <p className="text-xs font-medium truncate text-[var(--ink-soft)]">
                                      {first.customization.recheio}
                                    </p>
                                  )}
                                  {allergy && (
                                    <span className="whitespace-nowrap inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold badge-danger">
                                      <AlertTriangle className="w-3 h-3" />
                                      Restrição alimentar
                                    </span>
                                  )}
                                </Link>
                                <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[var(--border-warm)] text-xs">
                                  <div className="min-w-0">
                                    <div className="font-bold tabular-nums whitespace-nowrap">
                                      {formatBRL(order.totalAmount)}
                                    </div>
                                    <div
                                      className={`tabular-nums whitespace-nowrap font-semibold ${
                                        bal > 0
                                          ? "text-[var(--warning)]"
                                          : "text-[var(--success)]"
                                      }`}
                                    >
                                      {order.depositPaid === 0
                                        ? "Sem sinal"
                                        : bal > 0
                                        ? `Falta ${formatBRL(bal)}`
                                        : "Pago"}
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2 shrink-0">
                                    <Link
                                      href={orderHref}
                                      onClick={() => setActiveOrderId(order.id)}
                                      className="btn-ghost px-3 min-h-[36px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center"
                                    >
                                      Abrir
                                    </Link>
                                    {nextSt && (
                                      <form
                                        method="POST"
                                        action="/api/actions"
                                        onSubmit={() => setAdvancingId(order.id)}
                                      >
                                        <input
                                          type="hidden"
                                          name="intent"
                                          value="update_order"
                                        />
                                        <input
                                          type="hidden"
                                          name="orderId"
                                          value={order.id}
                                        />
                                        <input
                                          type="hidden"
                                          name="status"
                                          value={nextSt.id}
                                        />
                                        <input
                                          type="hidden"
                                          name="returnTo"
                                          value={currentBaseHref}
                                        />
                                          <button
                                            type="submit"
                                            title={`Avançar para ${nextSt.label}`}
                                            aria-label={`Avançar ${cust.name} para ${nextSt.label}`}
                                            className="btn-tonal px-3 min-h-[36px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1 whitespace-nowrap active:scale-[0.95]"
                                          >
                                            {advancingId === order.id ? (
                                              <Check className="w-3.5 h-3.5 badge-pulse" />
                                            ) : (
                                              <>
                                                <span>Avançar</span>
                                                <ArrowRight className="w-3.5 h-3.5" />
                                              </>
                                            )}
                                          </button>
                                      </form>
                                    )}
                                  </div>
                                </div>
                              </article>
                            );
                          })
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : ordersFiltered.length === 0 ? (
              <EmptyState
                eyebrow="Pedidos"
                title={
                  orders.length === 0
                    ? "Nenhum pedido recebido ainda."
                    : "Nenhum pedido encontrado com esse filtro."
                }
                description={
                  orders.length === 0
                    ? depositPct > 0
                      ? `Quando uma cliente montar o pedido no seu cardápio, ele aparece aqui pronto para cobrar o sinal de ${depositPct}%. Você também pode lançar um pedido manual.`
                      : "Quando uma cliente montar o pedido no seu cardápio, ele aparece aqui pronto para você confirmar. Você também pode lançar um pedido manual."
                    : "Limpe a busca ou troque o filtro acima para ver todos os pedidos."
                }
                actions={
                  <>
                    <button
                      type="button"
                      onClick={handleCopyStorefrontLink}
                      className="btn-brand px-4 min-h-[42px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copiedSlug ? "Link copiado ✓" : "Copiar link do cardápio"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openNewOrderOrUpgrade()}
                      className="btn-ghost px-4 min-h-[42px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Lançar pedido manual</span>
                    </button>
                  </>
                }
              />
            ) : (
              <>
                {/* Mobile Lista: cards responsivos sem tabela cortada */}
                <div className="md:hidden space-y-3">
                  {ordersFiltered.map((o) => {
                    if (lockedOrderSet.has(o.id)) {
                      return (
                        <article
                          key={o.id}
                          onClick={() => setUpgradeModalOpen(true)}
                          className="surface-card rounded-2xl p-4 space-y-2.5 border border-[var(--brand)]/35 bg-[var(--brand-soft)]/25 cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold tabular-nums text-[var(--ink-muted)]">
                              {o.code}
                            </span>
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--brand-soft)] text-[var(--brand)] text-[10px] font-bold">
                              <Lock className="w-3 h-3" />
                              Aguardando desbloqueio
                            </span>
                          </div>
                          <p className="text-sm font-bold text-[var(--ink)]">
                            Novo pedido recebido pelo seu cardápio
                          </p>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setUpgradeModalOpen(true);
                            }}
                            className="btn-brand w-full min-h-[42px] rounded-xl text-xs font-bold cursor-pointer"
                          >
                            Desbloquear pedido · 7 dias grátis
                          </button>
                        </article>
                      );
                    }
                    const c = getCustomer(o.customerId);
                    const bal = getOrderBalance(o);
                    const orderHref = buildPainelHref({
                      tab: "orders",
                      view: "list",
                      status: ordersStatusFilter,
                      order: o.id,
                    });
                    return (
                      <article
                        key={o.id}
                        className={`surface-card rounded-2xl p-4 space-y-2.5 border-l-[3px] ${
                          o.status === "entregue" ? "opacity-65 hover:opacity-100" : ""
                        }`}
                        style={{ borderLeftColor: getStatusBarColor(o.status) }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold tabular-nums whitespace-nowrap text-[var(--ink-muted)]">
                            {o.code}
                          </span>
                          <StatusBadge status={o.status} />
                        </div>

                        <div>
                          <h3 className="text-sm font-bold text-[var(--ink)]">
                            {c.name}
                          </h3>
                          <p className="text-xs text-[var(--ink-muted)] tabular-nums whitespace-nowrap">
                            {c.phone}
                          </p>
                          <p className="text-xs text-[var(--ink-soft)] mt-1 leading-snug">
                            {o.items
                              .map((it) => formatOrderItemSummary(it))
                              .join(" · ")}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[var(--border-warm)] text-xs">
                          <div className="tabular-nums">
                            <span className="font-bold text-[var(--ink)] whitespace-nowrap">
                              {formatBRL(o.totalAmount)}
                            </span>
                            <span className="mx-1.5 text-[var(--ink-muted)]">
                              ·
                            </span>
                            <span
                              className={`font-semibold whitespace-nowrap ${
                                bal > 0
                                  ? "text-[var(--warning)]"
                                  : "text-[var(--success)]"
                              }`}
                            >
                              {bal > 0 ? `Falta ${formatBRL(bal)}` : "Pago"}
                            </span>
                            <div className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                              {formatDateBR(o.deliveryDate)} · {o.deliveryTime} ·{" "}
                              {o.deliveryType === "entrega"
                                ? "Entrega"
                                : "Retirada"}
                            </div>
                          </div>

                          <Link
                            href={orderHref}
                            onClick={() => setActiveOrderId(o.id)}
                            className="btn-ghost px-4 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center whitespace-nowrap"
                          >
                            Abrir ficha
                          </Link>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {/* Desktop Lista: tabela com whitespace-nowrap */}
                <div className="hidden md:block surface-card rounded-2xl overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[720px] lg:min-w-0">
                    <thead>
                      <tr className="border-b border-[var(--border-warm)] text-xs text-[var(--ink-muted)]">
                        <th className="py-3 pl-4 pr-2.5 xl:px-3 xl:pl-4 font-bold whitespace-nowrap">
                          Código
                        </th>
                        <th className="py-3 px-2.5 xl:px-3 font-bold">Cliente</th>
                        <th className="py-3 px-2.5 xl:px-3 font-bold">Itens</th>
                        <th className="py-3 px-2.5 xl:px-3 font-bold whitespace-nowrap">
                          Data / Hora
                        </th>
                        <th className="py-3 px-2.5 xl:px-3 font-bold">Status</th>
                        <th className="py-3 px-2.5 xl:px-3 font-bold text-right whitespace-nowrap">
                          Total / Saldo
                        </th>
                        <th className="py-3 pl-2.5 pr-4 xl:pl-3 font-bold text-right whitespace-nowrap">
                          Ação
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-warm)] text-xs sm:text-sm">
                      {ordersFiltered.map((o) => {
                        if (lockedOrderSet.has(o.id)) {
                          return (
                            <tr
                              key={o.id}
                              onClick={() => setUpgradeModalOpen(true)}
                              className="bg-[var(--brand-soft)]/20 hover:bg-[var(--brand-soft)]/35 cursor-pointer"
                            >
                              <td className="py-3 pl-4 pr-2.5 text-xs font-bold tabular-nums text-[var(--ink-muted)]">
                                {o.code}
                              </td>
                              <td colSpan={4} className="py-3 px-2.5 text-xs font-bold text-[var(--ink)]">
                                <span className="inline-flex items-center gap-1.5">
                                  <Lock className="w-3.5 h-3.5 text-[var(--brand)]" />
                                  Novo pedido recebido pelo cardápio · aguardando desbloqueio
                                </span>
                              </td>
                              <td colSpan={2} className="py-3 pl-2.5 pr-4 text-right">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setUpgradeModalOpen(true);
                                  }}
                                  className="btn-brand px-3.5 min-h-[36px] rounded-xl text-xs font-bold cursor-pointer"
                                >
                                  7 dias grátis
                                </button>
                              </td>
                            </tr>
                          );
                        }
                        const c = getCustomer(o.customerId);
                        const bal = getOrderBalance(o);
                        const orderHref = buildPainelHref({
                          tab: "orders",
                          view: "list",
                          status: ordersStatusFilter,
                          order: o.id,
                        });
                        return (
                          <tr
                            key={o.id}
                            className={`hover:bg-[var(--bg-page)]/60 transition-[background-color,opacity] duration-150 ${
                              o.status === "entregue" ? "opacity-65 hover:opacity-100" : ""
                            }`}
                          >
                            <td className="py-3 pl-4 pr-2.5 xl:px-3 xl:pl-4 text-xs font-bold tabular-nums whitespace-nowrap text-[var(--ink-muted)]">
                              {o.code}
                            </td>
                            <td className="py-3 px-2.5 xl:px-3 max-w-[155px] xl:max-w-[185px]">
                              <div className="font-bold truncate">
                                {c.name}
                              </div>
                              <div className="text-xs text-[var(--ink-muted)] tabular-nums whitespace-nowrap">
                                {c.phone}
                              </div>
                            </td>
                            <td className="py-3 px-2.5 xl:px-3 text-xs max-w-[155px] xl:max-w-[210px] truncate">
                              {o.items
                                .map((i) => `${i.quantity}x ${i.itemName}`)
                                .join(", ")}
                            </td>
                            <td className="py-3 px-2.5 xl:px-3 text-xs tabular-nums whitespace-nowrap">
                              <div className="font-bold">
                                {formatDateBR(o.deliveryDate)} · {o.deliveryTime}
                              </div>
                              <div className="text-[var(--ink-muted)]">
                                {o.deliveryType === "entrega"
                                  ? "Entrega"
                                  : "Retirada"}
                              </div>
                            </td>
                            <td className="py-3 px-2.5 xl:px-3 whitespace-nowrap">
                              <StatusBadge status={o.status} />
                            </td>
                            <td className="py-3 px-2.5 xl:px-3 text-right tabular-nums whitespace-nowrap">
                              <div className="font-bold">
                                {formatBRL(o.totalAmount)}
                              </div>
                              <div
                                className={`text-xs font-semibold ${
                                  bal > 0
                                    ? "text-[var(--warning)]"
                                    : "text-[var(--success)]"
                                }`}
                              >
                                {bal > 0 ? `Falta ${formatBRL(bal)}` : "Pago"}
                              </div>
                            </td>
                            <td className="py-3 pl-2.5 pr-4 xl:pl-3 text-right whitespace-nowrap">
                              <Link
                                href={orderHref}
                                onClick={() => setActiveOrderId(o.id)}
                                className="btn-ghost px-3.5 min-h-[38px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center"
                              >
                                Ficha
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}

        {/* ======================== TAB 3: CLIENTES ======================== */}
        {activeTab === "customers" && (
          <div className="space-y-4">
            {monthBirthdays.length > 0 && (
              <div className="rounded-2xl bg-[var(--tint-butter)] border border-[var(--border-warm)] px-4 py-3 flex flex-wrap items-center justify-between gap-2.5 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <Cake className="w-4 h-4 text-[var(--brand)] shrink-0" />
                  <span className="font-bold text-[var(--ink)]">
                    Aniversariantes do mês:
                  </span>
                  <span className="text-[var(--ink-soft)] truncate">
                    {monthBirthdays
                      .slice(0, 4)
                      .map(
                        (b) =>
                          `${b.name.split(" ")[0]} (${b.birthday.slice(8, 10)}/${b.birthday.slice(5, 7)})`
                      )
                      .join(" · ")}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {monthBirthdays.slice(0, 3).map((b) => (
                    <a
                      key={b.id}
                      href={`https://wa.me/${cleanPhone(b.phone)}?text=${encodeURIComponent(
                        `Oi ${b.name.split(" ")[0]}! Passando para desejar um feliz aniversário cheio de doçuras da ${tenant.name}! 🎂✨`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 min-h-[44px] sm:min-h-[34px] rounded-lg bg-white border border-[var(--border-warm)] text-[11px] font-bold text-[#1F5B40] inline-flex items-center gap-1 hover:bg-[#E6F3EC]"
                    >
                      <MessageCircle className="w-3 h-3" />
                      <span>Parabenizar {b.name.split(" ")[0]}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <section
              className={`lg:col-span-5 surface-card rounded-2xl p-4 space-y-3 ${
                mobileCustomerDetailOpen ? "hidden lg:block" : "block"
              }`}
            >
              <form
                method="GET"
                action="/painel"
                onSubmit={(e) => e.preventDefault()}
                className="flex items-center gap-2"
              >
                <input type="hidden" name="tab" value="customers" />
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    name="q"
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    placeholder="Buscar por nome ou WhatsApp..."
                    className="input-field w-full pl-9 pr-9 min-h-[44px] rounded-xl text-xs sm:text-sm"
                  />
                  {customerSearch.trim() !== "" && (
                    <button
                      type="button"
                      onClick={() => setCustomerSearch("")}
                      aria-label="Limpar busca"
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-subtle)] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </form>

              <div className="divide-y divide-[var(--border-warm)]">
                {customersFiltered.length === 0 ? (
                  <div className="py-10 px-4 text-center space-y-3">
                    <p className="font-display text-lg font-bold text-[var(--ink)]">
                      {customers.length === 0
                        ? "Nenhuma cliente cadastrada ainda."
                        : "Nenhuma cliente encontrada."}
                    </p>
                    <p className="text-xs text-[var(--ink-soft)] max-w-sm mx-auto leading-relaxed">
                      Suas clientes ficam salvas aqui automaticamente quando pedem pelo cardápio — com histórico de sabores e alergias.
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveModal("new-customer")}
                      className="btn-brand px-4 min-h-[40px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Cadastrar cliente</span>
                    </button>
                  </div>
                ) : (
                  customersFiltered.map((c) => {
                  const custOrders = orders.filter(
                    (o) => o.customerId === c.id && o.status !== "cancelado"
                  );
                  const confirmedCustOrders = custOrders.filter(
                    (o) => o.status !== "orcamento"
                  );
                  const ltv = fromCents(
                    confirmedCustOrders.reduce((s, o) => s + toCents(o.totalAmount), 0)
                  );
                  const isSel = selectedCustomer?.id === c.id;
                  return (
                    <Link
                      key={c.id}
                      href={buildPainelHref({
                        tab: "customers",
                        customer: c.id,
                      })}
                      onClick={() => {
                        setSelectedCustomerId(c.id);
                        setMobileCustomerDetailOpen(true);
                        if (typeof window !== "undefined") {
                          window.scrollTo({ top: 0 });
                        }
                      }}
                      className={`w-full text-left py-3 px-3 rounded-xl transition-colors cursor-pointer flex items-start gap-3 border ${
                        isSel
                          ? "bg-[var(--tint-porcelain)] border-[var(--brand)]/25"
                          : "border-transparent hover:bg-[var(--bg-page)]"
                      }`}
                    >
                      <ClientMonogram name={c.name} size="sm" />
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-sm font-bold text-[var(--ink)] leading-snug">
                            {c.name}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-xs font-bold tabular-nums whitespace-nowrap text-[var(--ink)]">
                              {formatBRL(ltv)}
                            </span>
                            <ChevronRight className="w-4 h-4 text-[var(--ink-muted)] lg:hidden" />
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--ink-muted)] tabular-nums">
                          <span>
                            {c.phone} · {pluralize(custOrders.length, "pedido", "pedidos")}
                          </span>
                          {c.tags.slice(0, 1).map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-[var(--bg-page)] border border-[var(--border-warm)] text-[var(--ink-soft)] whitespace-nowrap"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </Link>
                  );
                })
                )}
              </div>
            </section>

            <section
              className={`lg:col-span-7 space-y-3 ${
                mobileCustomerDetailOpen ? "block" : "hidden lg:block"
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  setMobileCustomerDetailOpen(false);
                  if (typeof window !== "undefined") {
                    window.scrollTo({ top: 0 });
                  }
                }}
                className="lg:hidden btn-ghost px-4 min-h-[44px] rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Voltar para clientes</span>
              </button>

                            {!selectedCustomer ? (
                <div className="surface-card rounded-2xl p-5 sm:p-6 py-12 text-center text-xs text-[var(--ink-muted)]">
                  Selecione um cliente para ver histórico e preferências.
                </div>
              ) : (
                (() => {
                  const c = selectedCustomer;
                  const custOrders = orders
                    .filter((o) => o.customerId === c.id)
                    .sort((a, b) =>
                      b.deliveryDate.localeCompare(a.deliveryDate)
                    );
                  const confirmedCustOrders = custOrders.filter(
                    (o) => o.status !== "orcamento" && o.status !== "cancelado"
                  );
                  const ltv = fromCents(
                    confirmedCustOrders.reduce((s, o) => s + toCents(o.totalAmount), 0)
                  );
                  const avg = confirmedCustOrders.length
                    ? ltv / confirmedCustOrders.length
                    : 0;
                  const allergyAlert = Boolean(
                    detectAllergyAlert(`${c.notes} ${c.tags.join(" ")}`)
                  );
                  return (
                    <div className="space-y-6">
                      {/* Cabeçalho branco-porcelana do fichário */}
                      <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex items-start gap-3.5 min-w-0">
                            <ClientMonogram name={c.name} size="lg" />
                            <div className="min-w-0">
                              <p className="editorial-index mb-1">Ficha da cliente</p>
                              <div className="flex flex-wrap items-center gap-2">
                                <h2 className="font-display text-2xl font-bold text-[var(--ink)]">
                                  {c.name}
                                </h2>
                                {c.tags.map((t) => (
                                  <span
                                    key={t}
                                    className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[var(--bg-page)] border border-[var(--border-warm)] text-[var(--ink-soft)]"
                                  >
                                    {t}
                                  </span>
                                ))}
                              </div>
                              <p className="text-xs text-[var(--ink-muted)] mt-1 tabular-nums">
                                {c.phone}
                                {c.birthday
                                  ? ` · Aniversário: ${formatDateBR(c.birthday)}`
                                  : ""}
                              </p>
                              {c.address && (
                                <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                                  {c.address}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            {!isDemoMode && (
                              <button
                                type="button"
                                onClick={() => setEditingCustomer(c)}
                                className="btn-ghost px-3 min-h-[38px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                <span>Editar</span>
                              </button>
                            )}
                            <a
                              href={`https://wa.me/${cleanPhone(c.phone)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-zap px-3.5 min-h-[38px] rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>WhatsApp</span>
                            </a>
                            <Link
                              href={buildPainelHref({
                                tab: "customers",
                                customer: c.id,
                                modal: "new-order",
                              })}
                              onClick={(e) => {
                                e.preventDefault();
                                openNewOrderOrUpgrade(e);
                              }}
                              className="btn-brand px-4 min-h-[38px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center"
                            >
                              + Nova encomenda
                            </Link>
                          </div>
                        </div>

                        <div className="rounded-xl bg-[var(--bg-page)] border border-[var(--border-warm)] px-3 sm:px-4 py-3 sm:py-3.5 grid grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)] sm:grid-cols-3 gap-2.5 sm:gap-5">
                          <div>
                            <div className="text-[10px] sm:text-[11px] uppercase tracking-[0.06em] sm:tracking-[0.12em] font-semibold text-[var(--ink-muted)] whitespace-nowrap">
                              Encomendas
                            </div>
                            <div className="font-display text-lg sm:text-2xl font-semibold mt-1 tabular-nums leading-tight text-[var(--ink)]">
                              {custOrders.length}
                            </div>
                          </div>
                          <div className="border-l border-[var(--border-warm)] pl-2.5 sm:pl-5 min-w-0">
                            <div className="text-[10px] sm:text-[11px] uppercase tracking-[0.06em] sm:tracking-[0.12em] font-semibold text-[var(--ink-muted)] whitespace-nowrap">
                              Total Gasto
                            </div>
                            <div className="font-display text-[15px] sm:text-2xl font-semibold mt-1 tabular-nums whitespace-nowrap leading-tight text-[var(--ink)]">
                              {formatBRL(ltv)}
                            </div>
                          </div>
                          <div className="border-l border-[var(--border-warm)] pl-2.5 sm:pl-5 min-w-0">
                            <div className="text-[10px] sm:text-[11px] uppercase tracking-[0.06em] sm:tracking-[0.12em] font-semibold text-[var(--ink-muted)] whitespace-nowrap">
                              Média por pedido
                            </div>
                            <div className="font-display text-[15px] sm:text-2xl font-semibold mt-1 tabular-nums whitespace-nowrap leading-tight text-[var(--ink)]">
                              {formatBRL(avg)}
                            </div>
                          </div>
                        </div>

                        <div
                          className="rounded-xl p-4 flex items-stretch gap-3.5 border"
                          style={{
                            backgroundColor: allergyAlert
                              ? "var(--danger-soft)"
                              : "var(--tint-butter)",
                            borderColor: allergyAlert
                              ? "color-mix(in oklch, var(--danger) 24%, transparent)"
                              : "var(--border-warm)",
                          }}
                        >
                          <span
                            aria-hidden="true"
                            className="w-[3px] rounded-full shrink-0"
                            style={{
                              backgroundColor: allergyAlert
                                ? "var(--danger)"
                                : "var(--tint-butter-ink)",
                            }}
                          />
                          <div className="min-w-0">
                            <div
                              className="text-[11px] uppercase tracking-[0.14em] font-semibold mb-1"
                              style={{
                                color: allergyAlert
                                  ? "var(--danger)"
                                  : "var(--tint-butter-ink)",
                              }}
                            >
                              Preferências, alergias e anotações
                            </div>
                            <p className="text-xs sm:text-sm text-[var(--ink)] leading-relaxed">
                              {c.notes || "Sem observações cadastradas."}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Linha do tempo editorial sobre --bg-page (zero caixotes cinzas) */}
                      <div className="space-y-3.5">
                        <div className="flex items-center justify-between gap-3">
                          <h3 className="font-display text-lg font-bold text-[var(--ink)]">
                            Histórico de Encomendas
                          </h3>
                          <span className="editorial-index tabular-nums">
                            {pluralize(custOrders.length, "registro", "registros")}
                          </span>
                        </div>

                        {custOrders.length === 0 ? (
                          <div className="surface-card rounded-2xl border-dashed px-5 py-8 text-center space-y-3">
                            <p className="editorial-index">00 / Sem histórico</p>
                            <p className="font-display text-base font-semibold text-[var(--ink)]">
                              Nenhuma encomenda registrada ainda para {c.name}.
                            </p>
                            <div className="pt-1">
                              <Link
                                href={buildPainelHref({
                                  tab: "customers",
                                  customer: c.id,
                                  modal: "new-order",
                                })}
                                onClick={(e) => {
                                  e.preventDefault();
                                  openNewOrderOrUpgrade(e);
                                }}
                                className="btn-brand px-4 min-h-[44px] sm:min-h-[40px] rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Criar primeira encomenda</span>
                              </Link>
                            </div>
                          </div>
                        ) : (
                          <div className="relative pl-6 sm:pl-7 space-y-3.5">
                            <span
                              aria-hidden="true"
                              className="absolute left-[5px] top-5 bottom-5 w-px bg-[var(--border-warm)]"
                            />
                            {custOrders.map((o) => {
                              if (lockedOrderSet.has(o.id)) {
                                return (
                                  <div key={o.id} className="relative">
                                    <span
                                      aria-hidden="true"
                                      className="absolute -left-6 sm:-left-7 top-5 w-3 h-3 rounded-full ring-4 ring-[var(--bg-page)] bg-[var(--brand)]"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => setUpgradeModalOpen(true)}
                                      className="w-full text-left surface-card rounded-2xl p-4 sm:p-5 border border-[var(--brand)]/35 bg-[var(--brand-soft)]/25 flex items-center justify-between gap-3 cursor-pointer"
                                    >
                                      <div className="min-w-0">
                                        <div className="flex items-center gap-2 text-xs font-bold text-[var(--ink-muted)] tabular-nums">
                                          <span>{o.code}</span>
                                          <span>{formatDateBR(o.deliveryDate)}</span>
                                        </div>
                                        <p className="text-xs font-bold text-[var(--ink)] mt-1 inline-flex items-center gap-1.5">
                                          <Lock className="w-3.5 h-3.5 text-[var(--brand)]" />
                                          <span>Pedido bloqueado · ative 7 dias grátis para ver</span>
                                        </p>
                                      </div>
                                      <span className="btn-brand px-3 min-h-[36px] rounded-xl text-xs font-bold inline-flex items-center shrink-0">
                                        Desbloquear
                                      </span>
                                    </button>
                                  </div>
                                );
                              }
                              const statusColor = getStatusBarColor(o.status);
                              const orderHref = buildPainelHref({
                                tab: "customers",
                                customer: c.id,
                                order: o.id,
                              });
                              return (
                                <div key={o.id} className="relative">
                                  <span
                                    aria-hidden="true"
                                    className="absolute -left-6 sm:-left-7 top-5 w-3 h-3 rounded-full ring-4 ring-[var(--bg-page)]"
                                    style={{ backgroundColor: statusColor }}
                                  />
                                  <Link
                                    href={orderHref}
                                    onClick={() => setActiveOrderId(o.id)}
                                    className="group/open surface-card rounded-2xl p-4 sm:p-5 hover:border-[var(--border-input)] transition-[border-color,box-shadow] duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer"
                                  >
                                    <div className="min-w-0 flex-1">
                                      <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-xs font-bold tabular-nums whitespace-nowrap text-[var(--ink-muted)]">
                                          {o.code}
                                        </span>
                                        <StatusBadge status={o.status} />
                                        <span className="text-xs text-[var(--ink-muted)] tabular-nums whitespace-nowrap">
                                          {formatDateBR(o.deliveryDate)}
                                        </span>
                                      </div>
                                      <p className="text-xs sm:text-sm font-bold mt-1.5 leading-snug text-[var(--ink)]">
                                        {o.items
                                          .map((i) => formatOrderItemSummary(i))
                                          .join(" · ")}
                                      </p>
                                      {o.items[0]?.customization?.recheio && (
                                        <p className="text-xs text-[var(--ink-soft)] truncate mt-0.5">
                                          Recheio: {o.items[0].customization.recheio}
                                        </p>
                                      )}
                                    </div>
                                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1.5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[var(--border-warm)]">
                                      <div className="font-display text-xl sm:text-2xl font-bold tabular-nums whitespace-nowrap text-[var(--ink)]">
                                        {formatBRL(o.totalAmount)}
                                      </div>
                                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--brand)] min-h-[44px] sm:min-h-[28px] whitespace-nowrap">
                                        <span>Abrir ficha</span>
                                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 ease-out group-hover/open:translate-x-[3px]" />
                                      </span>
                                    </div>
                                  </Link>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()
              )}
            </section>
          </div>
          </div>
        )}

        {/* ======================== TAB 4: CARDÁPIO & LOJA ======================== */}
        {activeTab === "menu" && (
          <div className="space-y-4">
            {/* Barra rápida de compartilhamento do cardápio */}
            <div className="surface-card rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[var(--ink-muted)]">
                  Link do seu cardápio
                </p>
                <p className="text-xs sm:text-sm font-bold text-[var(--ink)] truncate">
                  {APP_DOMAIN}/{tenant.slug}
                </p>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                <button
                  type="button"
                  onClick={handleCopyStorefrontLink}
                  className="btn-brand px-3.5 min-h-[44px] sm:min-h-[40px] flex-1 sm:flex-initial justify-center rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                >
                  {copiedSlug ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedSlug ? "Copiado" : "Copiar link"}</span>
                </button>
                <Link
                  href={storefrontHref}
                  className="btn-ghost px-3.5 min-h-[44px] sm:min-h-[40px] flex-1 sm:flex-initial justify-center rounded-xl text-xs font-bold inline-flex items-center gap-1"
                >
                  <span>Ver cardápio</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Sub-abas (visível em desktop e mobile) para eliminar colunas desiguais */}
            <SectionTabs
              ariaLabel="Seções de Cardápio e Loja"
              value={menuSubTab}
              onChange={setMenuSubTab}
              options={[
                { id: "products", label: `Produtos e categorias (${products.length})` },
                { id: "settings", label: "Aparência e regras da loja" },
              ]}
            />

            {menuSubTab === "products" ? (
            <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-5 max-w-4xl">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold">
                    Seus produtos
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Alterações de preço e disponibilidade atualizam{" "}
                    <span className="font-semibold text-[var(--ink)]">/{tenant.slug}</span> na hora.
                  </p>
                </div>
                <Link
                  href={newProductHref}
                  onClick={(e) => {
                    e.preventDefault();
                    setNewProductInitialCategory(bakerCategories[0]);
                    setActiveModal("new-product");
                  }}
                  className="btn-brand px-4 min-h-[44px] sm:min-h-[40px] rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Novo produto</span>
                </Link>
              </div>

              <CategoryManagerBar
                categories={bakerCategories}
                products={products}
                isDemoMode={isDemoMode}
                onUpdated={(updatedTenant, categoryRename) => {
                  setTenantPatch((prev) => ({
                    ...prev,
                    categories: updatedTenant.categories,
                  }));
                  if (categoryRename) {
                    setProductOverrides((prev) => {
                      const next = { ...prev };
                      for (const p of products) {
                        if (p.category === categoryRename.from) {
                          next[p.id] = { ...p, category: categoryRename.to };
                        }
                      }
                      return next;
                    });
                  }
                }}
                onNotice={(msg) => setNotice(msg)}
                onRequireAuth={() => {
                  setNotice("Crie sua conta grátis para organizar suas categorias.");
                  setReserveModalOpen(true);
                }}
              />

              <div className="space-y-5">
                {bakerCategories.map((cat) => {
                  const catProducts = products
                    .filter((p) => p.category === cat)
                    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
                  return (
                    <div key={cat} className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-[var(--border-warm)]">
                        <div className="flex items-center gap-2">
                          <h3 className="font-display text-sm sm:text-base font-bold text-[var(--ink)]">
                            {cat}
                          </h3>
                          <span className="text-[11px] font-semibold text-[var(--ink-muted)] tabular-nums">
                            ({catProducts.length})
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setNewProductInitialCategory(cat);
                            setActiveModal("new-product");
                          }}
                          className="px-2.5 min-h-[44px] sm:min-h-[36px] rounded-xl text-xs font-bold text-[var(--brand)] inline-flex items-center gap-1 cursor-pointer hover:bg-[var(--brand-soft)]/60 whitespace-nowrap shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5 shrink-0" />
                          <span className="sm:hidden">Novo item</span>
                          <span className="hidden sm:inline">Adicionar em {cat}</span>
                        </button>
                      </div>

                      {catProducts.length === 0 ? (
                        <p className="text-xs text-[var(--ink-muted)] py-2">
                          Nenhum produto nesta categoria ainda — ela só aparece na sua loja quando tiver pelo menos 1 item ativo.
                        </p>
                      ) : (
                        <div className="divide-y divide-[var(--border-warm)]">
                          {catProducts.map((p, pIdx) => {
                            const optionPrices =
                              p.sizes.length > 0
                                ? p.sizes.map((s) => Math.max(1, p.basePrice + s.delta))
                                : [p.basePrice];
                            const minOptionPrice = Math.min(...optionPrices);
                            const maxOptionPrice = Math.max(...optionPrices);
                            const isToggling = togglingProductId === p.id;
                            const isDuplicating = duplicatingProductId === p.id;
                            const isReordering = reorderingProductId === p.id;

                            async function moveProduct(dir: -1 | 1) {
                              if (isDemoMode) {
                                setNotice("Crie sua conta grátis para reordenar produtos.");
                                setReserveModalOpen(true);
                                return;
                              }
                              const swapIdx = pIdx + dir;
                              if (swapIdx < 0 || swapIdx >= catProducts.length) return;
                              const other = catProducts[swapIdx];
                              const pOrder =
                                p.sortOrder !== other.sortOrder ? p.sortOrder : pIdx + 1;
                              const oOrder =
                                p.sortOrder !== other.sortOrder
                                  ? other.sortOrder
                                  : swapIdx + 1;

                              setReorderingProductId(p.id);
                              try {
                                const [r1, r2] = await Promise.all([
                                  fetch(`/api/products/${p.id}`, {
                                    method: "PATCH",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({ sortOrder: oOrder }),
                                  }),
                                  fetch(`/api/products/${other.id}`, {
                                    method: "PATCH",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({ sortOrder: pOrder }),
                                  }),
                                ]);
                                if (r1.ok && r2.ok) {
                                  setProductOverrides((prev) => ({
                                    ...prev,
                                    [p.id]: { ...p, sortOrder: oOrder },
                                    [other.id]: { ...other, sortOrder: pOrder },
                                  }));
                                } else {
                                  setNotice("Não foi possível reordenar agora.");
                                }
                              } finally {
                                setReorderingProductId(null);
                              }
                            }

                            async function toggleActive() {
                              if (isDemoMode) {
                                setNotice("Crie sua conta grátis para pausar ou ativar produtos.");
                                setReserveModalOpen(true);
                                return;
                              }
                              setTogglingProductId(p.id);
                              try {
                                const res = await fetch(`/api/products/${p.id}`, {
                                  method: "PATCH",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({ active: !p.active }),
                                });
                                const data = (await res.json()) as { product?: ProductDTO };
                                if (res.ok && data.product) {
                                  setProductOverrides((prev) => ({
                                    ...prev,
                                    [p.id]: data.product!,
                                  }));
                                  setNotice(
                                    `"${data.product.name}" ${
                                      data.product.active ? "ativado" : "pausado"
                                    } no cardápio.`
                                  );
                                }
                              } finally {
                                setTogglingProductId(null);
                              }
                            }

                            async function duplicateProduct() {
                              if (isDemoMode) {
                                setNotice("Crie sua conta grátis para duplicar produtos.");
                                setReserveModalOpen(true);
                                return;
                              }
                              setDuplicatingProductId(p.id);
                              try {
                                const res = await fetch("/api/products", {
                                  method: "POST",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({
                                    name: `${p.name} (Cópia)`.slice(0, 80),
                                    category: p.category,
                                    description: p.description,
                                    imageUrl: p.imageUrl,
                                    basePrice: p.basePrice,
                                    customizable: p.customizable,
                                    sizes: p.sizes,
                                  }),
                                });
                                const data = (await res.json()) as { product?: ProductDTO };
                                if (res.ok && data.product) {
                                  setAddedProducts((prev) => [...prev, data.product!]);
                                  setNotice(`"${p.name}" duplicado! Agora é só editar.`);
                                }
                              } finally {
                                setDuplicatingProductId(null);
                              }
                            }

                            return (
                              <div
                                key={p.id}
                                className="py-4 flex flex-col gap-3"
                              >
                                <div className="flex items-start justify-between gap-3 min-w-0">
                                  <div className="flex items-start gap-3 min-w-0 flex-1">
                                    <img
                                      src={p.imageUrl}
                                      alt={p.name}
                                      width={56}
                                      height={56}
                                      className="w-14 h-14 rounded-xl object-cover ring-1 ring-black/5 shrink-0"
                                    />
                                    <div className="min-w-0 flex-1">
                                      <h4 className="text-sm font-bold leading-snug text-[var(--ink)]">
                                        {p.name}
                                      </h4>
                                      <p className="text-xs text-[var(--ink-muted)] line-clamp-2 mt-0.5">
                                        {p.description || "Sem descrição"}
                                      </p>
                                    </div>
                                  </div>

                                  <button
                                    type="button"
                                    disabled={isToggling}
                                    onClick={toggleActive}
                                    className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-full text-xs font-bold cursor-pointer ${
                                      p.active ? "badge-pronto" : "badge-entregue"
                                    }`}
                                  >
                                    <span className="tag-dot" />
                                    {p.active ? "Ativo · Pausar" : "Pausado · Ativar"}
                                  </button>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-warm)]/70 sm:pl-[68px] sm:pt-0 sm:border-t-0">
                                  <span className="font-display text-base font-bold tabular-nums whitespace-nowrap text-[var(--ink)]">
                                    {minOptionPrice < maxOptionPrice
                                      ? `A partir de ${formatBRL(minOptionPrice)}`
                                      : formatBRL(p.basePrice)}
                                  </span>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <button
                                      type="button"
                                      disabled={isReordering || pIdx === 0}
                                      onClick={() => moveProduct(-1)}
                                      aria-label={`Subir ${p.name}`}
                                      className="btn-ghost w-11 sm:w-9 min-h-[44px] sm:min-h-[38px] rounded-xl inline-flex items-center justify-center cursor-pointer disabled:opacity-35"
                                    >
                                      <ArrowUp className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isReordering || pIdx === catProducts.length - 1}
                                      onClick={() => moveProduct(1)}
                                      aria-label={`Descer ${p.name}`}
                                      className="btn-ghost w-11 sm:w-9 min-h-[44px] sm:min-h-[38px] rounded-xl inline-flex items-center justify-center cursor-pointer disabled:opacity-35"
                                    >
                                      <ArrowDown className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isDuplicating}
                                      onClick={duplicateProduct}
                                      title="Duplicar produto"
                                      className="btn-ghost px-3 min-h-[44px] sm:min-h-[38px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                                    >
                                      <Copy className="w-3.5 h-3.5" />
                                      <span>
                                        {isDuplicating ? "Duplicando..." : "Duplicar"}
                                      </span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingProduct(p)}
                                      className="btn-ghost px-3 min-h-[44px] sm:min-h-[38px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                                    >
                                      <Pencil className="w-3.5 h-3.5" />
                                      <span>Editar</span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
            ) : (
            <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-5">
              <div>
                <h2 className="font-display text-lg font-bold">
                  Configurar minha loja
                </h2>
                <p className="text-xs text-[var(--ink-muted)]">
                  Personalize o visual, entregas, pagamento e sabores que aparecem no seu cardápio.
                </p>
              </div>

              <StoreSettingsPanel
                key={`${tenant.whatsapp}|${tenant.pixKey}`}
                tenant={tenant}
                isDemoMode={isDemoMode}
                storefrontHref={storefrontHref}
                onTenantUpdated={(updated) => {
                  setTenantPatch(updated);
                  setQuickWhatsapp(updated.whatsapp || "");
                  setQuickPixKey(updated.pixKey || "");
                }}
                onNotice={(msg) => setNotice(msg)}
                onRequireAuth={(reason) => {
                  if (reason) setNotice(reason);
                  setReserveModalOpen(true);
                }}
              />

              <div className="lg:hidden pt-2 border-t border-[var(--border-warm)] space-y-2">
                <a
                  href={buildSupportWhatsAppUrl(tenant.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost w-full min-h-[44px] px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4 text-[#1F5B40]" />
                  <span>Precisa de ajuda? Suporte no WhatsApp</span>
                </a>
                {(isDemoMode || !currentUserState) && (
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href="/entrar?mode=login"
                      className="btn-ghost min-h-[44px] px-3 rounded-xl text-xs font-bold flex items-center justify-center"
                    >
                      Entrar
                    </Link>
                    <button
                      type="button"
                      onClick={() => setReserveModalOpen(true)}
                      className="btn-brand min-h-[44px] px-3 rounded-xl text-xs font-bold cursor-pointer"
                    >
                      Criar conta grátis
                    </button>
                  </div>
                )}
              </div>
            </section>
            )}
          </div>
        )}
      </main>

      {/* ==================== MOBILE BOTTOM NAV ==================== */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--surface)] border-t border-[var(--border-warm)] px-2 pt-1 safe-pb-nav grid grid-cols-4 gap-1 shadow-[0_-4px_16px_rgba(26,24,22,0.06)]">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <Link
              key={item.id}
              href={buildPainelHref({ tab: item.id })}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center min-h-[44px] py-0.5 rounded-xl text-[11px] cursor-pointer transition-colors duration-150 ease-out ${
                isActive
                  ? "text-[var(--ink)] font-bold"
                  : "text-[var(--ink-muted)] font-medium"
              }`}
            >
              <span
                className={`px-3 py-0.5 rounded-full mb-0.5 transition-colors duration-150 ease-out ${
                  isActive
                    ? "bg-[var(--tint-porcelain)] text-[var(--brand)]"
                    : "bg-transparent"
                }`}
              >
                <Icon className="w-4 h-4" />
              </span>
              <span>{item.shortLabel}</span>
            </Link>
          );
        })}
      </nav>

      {/* Modals */}
      {activeOrder && (
        <OrderDetailModal
          order={activeOrder}
          customer={getCustomer(activeOrder.customerId)}
          tenant={tenant}
          currentHref={currentOrderHref}
          closeHref={currentBaseHref}
          isDemoMode={isDemoMode}
          onClose={() => setActiveOrderId(null)}
          onPatchOrder={(patch) =>
            patchAnyOrder(activeOrder, patch, patch.depositPaid !== undefined)
          }
          onDeleteSimulated={
            activeOrder.isSimulated
              ? () => sandbox.deleteSimulatedOrder(activeOrder.id)
              : undefined
          }
          onOpenWhatsAppSheet={(mode) => {
            setActiveOrderId(null);
            setWhatsAppSheet({ orderId: activeOrder.id, mode });
          }}
        />
      )}

      {whatsAppSheet &&
        (() => {
          const target = orders.find((o) => o.id === whatsAppSheet.orderId);
          if (!target) return null;
          return (
            <WhatsAppPreviewSheet
              order={target}
              customer={getCustomer(target.customerId)}
              tenant={tenant}
              mode={whatsAppSheet.mode}
              justStamped={Boolean(stampedOrderIds[target.id])}
              onClose={() => setWhatsAppSheet(null)}
              onMarkDepositPaid={(amount) => {
                if (target.code === celebrationCode) {
                  setStampedDepositStep(true);
                }
                patchAnyOrder(
                  target,
                  {
                    depositPaid: amount,
                    ...(target.status === "orcamento"
                      ? { status: "confirmado" }
                      : {}),
                  },
                  true
                );
              }}
              onMarkReady={() => patchAnyOrder(target, { status: "pronto" })}
            />
          );
        })()}

      {reserveModalOpen && (
        <BottomSheetModal
          title={`Garantir ${APP_DOMAIN}/${normalizeSlug(claimSlug || tenant.slug)}`}
          subtitle="Crie sua conta grátis para publicar sua vitrine real, editar cardápio e receber pedidos."
          onClose={() => setReserveModalOpen(false)}
          maxWidth="md"
          footer={
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  if (typeof window === "undefined") return;
                  const url = buildSharePreviewWhatsAppUrl(
                    window.location.origin,
                    normalizeSlug(claimSlug || tenant.slug),
                    claimAtelierName || tenant.name,
                    currentPaletteKey
                  );
                  window.open(url, "_blank", "noopener,noreferrer");
                }}
                className="btn-ghost px-3.5 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#1F5B40]" />
                <span>Mandar prévia no WhatsApp</span>
              </button>
              <button
                type="submit"
                form="claim-sandbox-form"
                disabled={claimSubmitting || claimSlugStatus.available === false}
                className="btn-brand px-5 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {claimSubmitting ? "Criando seu painel..." : "Garantir meu link grátis"}
              </button>
            </div>
          }
        >
          <form
            id="claim-sandbox-form"
            onSubmit={handleClaimSubmit}
            className="space-y-3"
          >
            {initialData.googleEnabled && (() => {
              const qs = new URLSearchParams();
              if (claimAtelierName.trim()) qs.set("name", claimAtelierName.trim());
              const norm = normalizeSlug(claimSlug || tenant.slug);
              if (norm) qs.set("slug", norm);
              if (tenant.primaryColor) qs.set("color", tenant.primaryColor);
              if (tenant.dailyOrderLimit) qs.set("dailyLimit", String(tenant.dailyOrderLimit));
              if (claimCoupon.trim()) qs.set("cupom", claimCoupon.trim());
              const googleHref = `/api/auth/google?${qs.toString()}`;
              return (
                <div className="space-y-2.5 pb-1">
                  <a
                    href={googleHref}
                    className="w-full min-h-[44px] px-4 rounded-xl border border-[var(--border-input)] bg-white hover:bg-[#FAF6F0] text-xs sm:text-sm font-bold text-[var(--ink)] inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                      <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                    </svg>
                    <span>Continuar com Google (1 clique)</span>
                  </a>
                  <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.12em] font-semibold text-[#706860]">
                    <span className="h-px flex-1 bg-[#E8E0D5]" />
                    <span>ou preencha abaixo</span>
                    <span className="h-px flex-1 bg-[#E8E0D5]" />
                  </div>
                </div>
              );
            })()}
            {claimError && (
              <div className="rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] text-[#991B1B] px-3 py-2 text-xs font-semibold">
                {claimError}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[#5C554E] mb-1">
                Nome da sua confeitaria
              </label>
              <input
                type="text"
                required
                value={claimAtelierName}
                onChange={(e) => {
                  const v = e.target.value;
                  setClaimAtelierName(v);
                  if (!claimSlugTouched) setClaimSlug(normalizeSlug(v));
                }}
                placeholder="Ex.: Doces da Marina"
                className="input-field w-full px-3.5 min-h-[42px] rounded-xl text-sm"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <label className="block text-xs font-bold text-[#5C554E]">
                  Link exclusivo ({activePaletteName})
                </label>
                {claimSlugStatus.checking ? (
                  <span className="text-[11px] text-[#5C554E] inline-flex items-center gap-1">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Conferindo...
                  </span>
                ) : claimSlugStatus.available ? (
                  <span className="text-[11px] font-bold text-[#1F5B40] inline-flex items-center gap-1">
                    <Check className="w-3 h-3" />
                    Disponível
                  </span>
                ) : null}
              </div>
              <div className="flex items-center input-field rounded-xl overflow-hidden min-h-[42px]">
                <span className="px-3 text-xs font-bold text-[#5C554E] bg-[#FAF6F0] py-2.5 border-r border-[#E8E0D5] shrink-0">
                  {APP_DOMAIN}/
                </span>
                <input
                  type="text"
                  required
                  value={claimSlug}
                  onChange={(e) => {
                    setClaimSlugTouched(true);
                    setClaimSlug(normalizeSlug(e.target.value));
                  }}
                  className="bg-transparent px-3 py-2 min-h-[42px] text-sm w-full focus:outline-none font-medium"
                />
              </div>
              {(shortClaimSlugError || (claimSlugStatus.reason && !claimSlugStatus.available)) && (
                <p className="text-[11px] text-[#991B1B] mt-1">
                  {shortClaimSlugError || claimSlugStatus.reason}{" "}
                  {!shortClaimSlugError && claimSlugStatus.suggestion && (
                    <button
                      type="button"
                      onClick={() => {
                        setClaimSlugTouched(true);
                        setClaimSlug(claimSlugStatus.suggestion!);
                      }}
                      className="underline font-bold cursor-pointer text-[var(--brand)]"
                    >
                      Usar {claimSlugStatus.suggestion}
                    </button>
                  )}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#5C554E] mb-1">
                  Seu nome
                </label>
                <input
                  type="text"
                  required
                  value={claimOwnerName}
                  onChange={(e) => setClaimOwnerName(e.target.value)}
                  placeholder="Marina Oliveira"
                  className="input-field w-full px-3.5 min-h-[42px] rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#5C554E] mb-1">
                  WhatsApp
                </label>
                <input
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  required
                  value={claimWhatsapp}
                  onChange={(e) =>
                    setClaimWhatsapp(formatBrPhoneInput(e.target.value))
                  }
                  placeholder="(11) 99999-9999"
                  className="input-field w-full px-3.5 min-h-[42px] rounded-xl text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#5C554E] mb-1">
                  Seu e-mail
                </label>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={claimEmail}
                  onChange={(e) => setClaimEmail(e.target.value)}
                  placeholder="seuemail@gmail.com"
                  className="input-field w-full px-3.5 min-h-[42px] rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#5C554E] mb-1">
                  Crie uma senha
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={claimPassword}
                  onChange={(e) => setClaimPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="input-field w-full px-3.5 min-h-[42px] rounded-xl text-sm"
                />
              </div>
            </div>

            {(() => {
              const claimPromoCheck = claimCoupon.trim()
                ? validatePromoCoupon(claimCoupon)
                : null;
              return (
                <div>
                  <label className="block text-xs font-bold text-[#5C554E] mb-1">
                    Cupom promocional (opcional)
                  </label>
                  <input
                    type="text"
                    value={claimCoupon}
                    onChange={(e) => setClaimCoupon(e.target.value)}
                    placeholder="Ex.: LANCAMENTO"
                    className="input-field w-full px-3.5 min-h-[42px] rounded-xl text-xs sm:text-sm uppercase tracking-[0.06em] font-semibold"
                  />
                  {claimPromoCheck && (
                    <p
                      className={`text-[11px] font-semibold mt-1 ${
                        claimPromoCheck.valid
                          ? "text-[#1F5B40]"
                          : "text-[#991B1B]"
                      }`}
                    >
                      {claimPromoCheck.valid
                        ? `${claimPromoCheck.coupon.code} válido: ${claimPromoCheck.coupon.label} (sem Pix).`
                        : claimPromoCheck.message}
                    </p>
                  )}
                </div>
              );
            })()}
          </form>
        </BottomSheetModal>
      )}

      {editingProduct && (
        <EditProductModal
          product={editingProduct}
          categories={bakerCategories}
          isDemoMode={isDemoMode}
          onClose={() => setEditingProduct(null)}
          onSaved={(updated) => {
            setProductOverrides((prev) => ({ ...prev, [updated.id]: updated }));
            setNotice(`Produto "${updated.name}" atualizado!`);
          }}
          onDeleted={(productId) => {
            setDeletedProductIds((prev) => ({ ...prev, [productId]: true }));
            setNotice("Produto removido do cardápio.");
          }}
          onRequireAuth={() => {
            setNotice("Crie sua conta grátis para editar produtos.");
            setReserveModalOpen(true);
          }}
        />
      )}

      {finalizeOrderTarget && (
        <BottomSheetModal
          title={`Finalizar entrega · ${finalizeOrderTarget.code}`}
          subtitle={`${getCustomer(finalizeOrderTarget.customerId).name} · Saldo restante de ${formatBRL(
            getOrderBalance(finalizeOrderTarget)
          )}`}
          onClose={() => setFinalizeOrderTarget(null)}
          maxWidth="md"
          footer={
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  const target = finalizeOrderTarget;
                  if (typeof navigator !== "undefined" && navigator.vibrate) {
                    navigator.vibrate(15);
                  }
                  patchAnyOrder(
                    target,
                    {
                      status: "entregue",
                      depositPaid: target.totalAmount,
                    },
                    true
                  );
                  setFinalizeOrderTarget(null);
                  setNotice(
                    `Entrega de ${target.code} finalizada e 100% quitada!`
                  );
                }}
                className="btn-brand w-full min-h-[48px] rounded-xl text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>
                  Finalizar e quitar saldo (
                  {formatBRL(getOrderBalance(finalizeOrderTarget))})
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = finalizeOrderTarget;
                  patchAnyOrder(target, { status: "entregue" });
                  setFinalizeOrderTarget(null);
                  setNotice(
                    `Entrega de ${target.code} finalizada (saldo em aberto).`
                  );
                }}
                className="btn-ghost w-full min-h-[44px] rounded-xl text-xs font-bold cursor-pointer"
              >
                Finalizar mantendo saldo em aberto
              </button>
            </div>
          }
        >
          <div className="rounded-2xl bg-[var(--bg-page)] border border-[var(--border-warm)] p-4 text-xs text-[var(--ink-soft)] space-y-1.5 tabular-nums">
            <div className="flex items-center justify-between">
              <span>Total da comanda</span>
              <strong className="text-[var(--ink)]">
                {formatBRL(finalizeOrderTarget.totalAmount)}
              </strong>
            </div>
            <div className="flex items-center justify-between">
              <span>Já pago</span>
              <strong className="text-[var(--success)]">
                {formatBRL(finalizeOrderTarget.depositPaid)}
              </strong>
            </div>
            <div className="flex items-center justify-between pt-1.5 border-t border-[var(--border-warm)]">
              <span>Saldo restante na entrega</span>
              <strong className="text-[var(--warning)]">
                {formatBRL(getOrderBalance(finalizeOrderTarget))}
              </strong>
            </div>
          </div>
        </BottomSheetModal>
      )}

      {activeModal === "new-order" && (
        <NewOrderModal
          customers={customers}
          products={products}
          batters={tenant.batters}
          fillings={tenant.fillings}
          offersDelivery={tenant.offersDelivery !== false}
          deliveryFee={tenant.deliveryFee}
          initialToday={tISO}
          preselectedCustomerId={
            activeTab === "customers" ? selectedCustomer?.id || null : null
          }
          closeHref={currentBaseHref}
          onClose={() => setActiveModal(null)}
          isDemoMode={isDemoMode}
          onCreated={(createdOrder, createdCustomer) => {
            if (createdCustomer) {
              setAddedCustomers((prev) => [createdCustomer, ...prev]);
            }
            setAddedOrders((prev) => [createdOrder, ...prev]);
            setNotice(`Encomenda ${createdOrder.code} criada na agenda!`);
          }}
          onUpgradeRequired={() => setUpgradeModalOpen(true)}
          onRequireAuth={() => {
            setNotice("Crie sua conta grátis para salvar encomendas.");
            setReserveModalOpen(true);
          }}
        />
      )}

      {activeModal === "new-customer" && (
        <NewCustomerModal
          closeHref={buildPainelHref({ tab: "customers" })}
          onClose={() => setActiveModal(null)}
          isDemoMode={isDemoMode}
          onCreated={(created) => {
            setAddedCustomers((prev) => [created, ...prev]);
            setSelectedCustomerId(created.id);
            setMobileCustomerDetailOpen(true);
            setNotice(`Cliente ${created.name} cadastrado!`);
          }}
          onRequireAuth={() => {
            setNotice("Crie sua conta grátis para cadastrar clientes.");
            setReserveModalOpen(true);
          }}
        />
      )}

      {editingCustomer && (
        <EditCustomerModal
          customer={editingCustomer}
          orderCount={
            orders.filter((o) => o.customerId === editingCustomer.id).length
          }
          isDemoMode={isDemoMode}
          onSaved={(updated) => {
            setCustomerOverrides((prev) => ({ ...prev, [updated.id]: updated }));
            setNotice(`Dados de ${updated.name} atualizados!`);
          }}
          onDeleted={(customerId, deletedCount) => {
            setDeletedCustomerIds((prev) => ({ ...prev, [customerId]: true }));
            if (selectedCustomerId === customerId) {
              setSelectedCustomerId("");
              setMobileCustomerDetailOpen(false);
            }
            setNotice(
              deletedCount > 0
                ? `Cliente e ${deletedCount} pedido(s) removidos.`
                : "Cliente removida."
            );
          }}
          onRequireAuth={() => {
            setNotice("Crie sua conta grátis para editar clientes.");
            setReserveModalOpen(true);
          }}
          onClose={() => setEditingCustomer(null)}
        />
      )}

      {activeModal === "new-product" && (
        <NewProductModal
          closeHref={buildPainelHref({ tab: "menu" })}
          onClose={() => setActiveModal(null)}
          categories={bakerCategories}
          initialCategory={newProductInitialCategory}
          onCreated={(created) => {
            setAddedProducts((prev) => [...prev, created]);
            setNotice(`Produto "${created.name}" adicionado ao cardápio!`);
          }}
          isDemoMode={isDemoMode}
          onRequireAuth={() => {
            setNotice("Crie sua conta grátis para adicionar produtos.");
            setReserveModalOpen(true);
          }}
        />
      )}

      {upgradeModalOpen && (
        <UpgradePlanModal
          billing={billing}
          isDemoMode={isDemoMode}
          initialCoupon={initialCoupon}
          tenantName={tenant.name}
          onRequireAuth={() => setReserveModalOpen(true)}
          onClose={() => setUpgradeModalOpen(false)}
        />
      )}

      {accountModalOpen && currentUserState && !isDemoMode && (
        <AccountSettingsModal
          user={currentUserState}
          onUpdated={(updatedUser, message) => {
            setCurrentUserState(updatedUser);
            setNotice(message);
          }}
          onClose={() => setAccountModalOpen(false)}
        />
      )}
    </div>
  );
}
