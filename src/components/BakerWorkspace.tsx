"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  Check,
  ClipboardList,
  Copy,
  ExternalLink,
  LayoutGrid,
  List,
  MapPin,
  Plus,
  Search,
  Settings2,
  Smartphone,
  Store,
  Users,
} from "lucide-react";
import { ConfeitaLogo } from "./BrandMark";
import { OrderDetailModal } from "./OrderDetailModal";
import { NewOrderModal } from "./NewOrderModal";
import { NewCustomerModal } from "./NewCustomerModal";
import {
  addDaysISO,
  cleanPhone,
  formatBRL,
  formatDateBR,
  formatShortDateBR,
  getNextStatus,
  getOrderBalance,
  getStatusMeta,
  getWeekdayShort,
  relativeDayLabel,
  STATUSES,
} from "@/lib/format";
import type {
  BootstrapPayload,
  CustomerDTO,
  OrderDTO,
  ProductDTO,
  TenantDTO,
} from "@/lib/types";

type BakerTab = "agenda" | "orders" | "customers" | "menu";
type AgendaFilter = "all" | "today" | "pending" | "entrega" | "retirada";

const PRESET_COLORS = [
  { name: "Framboesa", hex: "#8E2A48" },
  { name: "Cacau", hex: "#5C3A2E" },
  { name: "Terracota", hex: "#A84A32" },
  { name: "Pistache", hex: "#3F6B4E" },
  { name: "Ameixa", hex: "#5C2E52" },
];

function hasAllergyWarning(text: string): boolean {
  const lower = (text || "").toLowerCase();
  return (
    lower.includes("lactose") ||
    lower.includes("alerg") ||
    lower.includes("glúten") ||
    lower.includes("gluten") ||
    lower.includes("amendoim") ||
    lower.includes("atenção")
  );
}

function buildPainelHref(params: {
  tab: BakerTab;
  view?: "kanban" | "list";
  status?: string;
  filter?: AgendaFilter;
  date?: string | null;
  customer?: string | null;
  order?: string | null;
  modal?: "new-order" | "new-customer" | null;
  q?: string;
}): string {
  const q = new URLSearchParams();
  if (params.tab !== "agenda") q.set("tab", params.tab);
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
  initialOrdersView = "kanban",
  initialStatusFilter = "all",
  initialAgendaFilter = "all",
  initialAgendaDate = null,
  initialCustomerId = null,
  initialOrderId = null,
  initialModal = null,
  initialSearch = "",
  initialNotice = null,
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
  initialModal?: "new-order" | "new-customer" | null;
  initialSearch?: string;
  initialNotice?: string | null;
}) {
  const tenant: TenantDTO = initialData.tenant;
  const products: ProductDTO[] = initialData.products;
  const customers: CustomerDTO[] = initialData.customers;
  const orders: OrderDTO[] = initialData.orders;

  const [activeTab, setActiveTab] = useState<BakerTab>(initialTab);
  const [agendaFilter, setAgendaFilter] =
    useState<AgendaFilter>(initialAgendaFilter);
  const [selectedAgendaDate, setSelectedAgendaDate] = useState<string | null>(
    initialAgendaDate
  );
  const [ordersView, setOrdersView] = useState<"kanban" | "list">(
    initialOrdersView
  );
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
  const [activeOrderId, setActiveOrderId] = useState<string | null>(
    initialOrderId || null
  );
  const [activeModal, setActiveModal] = useState<
    "new-order" | "new-customer" | null
  >(initialModal);
  const [copiedSlug, setCopiedSlug] = useState(false);
  const [notice, setNotice] = useState<string | null>(initialNotice);

  // Sync SSR props on soft <Link> transitions
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);
  useEffect(() => {
    setOrdersView(initialOrdersView);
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
    setActiveModal(initialModal);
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
    return (
      customerMap.get(id) || {
        id,
        tenantId: tenant.id,
        name: "Cliente",
        phone: "",
        address: "",
        birthday: "",
        tags: [],
        notes: "",
        createdAt: "",
      }
    );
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
      if (!map[o.deliveryDate]) map[o.deliveryDate] = [];
      map[o.deliveryDate].push(o);
    }
    for (const key of Object.keys(map)) {
      map[key].sort((a, b) => a.deliveryTime.localeCompare(b.deliveryTime));
    }
    return map;
  }, [orders]);

  // Metrics & Spotlight
  const weekOrders = orders.filter((o) => next7Days.includes(o.deliveryDate));
  const todayOrders = orders.filter((o) => o.deliveryDate === tISO);
  const pendingQuotes = orders.filter((o) => o.status === "orcamento");
  const activeOrdersCount = orders.filter((o) => o.status !== "entregue").length;

  const confirmedWeek = weekOrders.filter((o) => o.status !== "orcamento");
  const weekTotal = confirmedWeek.reduce((s, o) => s + o.totalAmount, 0);
  const weekPaid = confirmedWeek.reduce((s, o) => s + o.depositPaid, 0);
  const weekPending = Math.max(0, weekTotal - weekPaid);
  const paidPct =
    weekTotal > 0 ? Math.min(100, Math.round((weekPaid / weekTotal) * 100)) : 0;

  const nextUpcomingOrder = useMemo(() => {
    const upcoming = orders
      .filter((o) => o.status !== "entregue" && o.deliveryDate >= tISO)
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
        ? `${window.location.origin}/${tenant.slug}`
        : `https://confeita.app/${tenant.slug}`;
    navigator.clipboard?.writeText(url).then(() => {
      setCopiedSlug(true);
      setNotice("Link do catálogo copiado!");
      setTimeout(() => setCopiedSlug(false), 1800);
    });
  }

  // Filtered lists
  const agendaFilteredOrders = useMemo(() => {
    let list = orders.filter((o) => {
      if (selectedAgendaDate) return o.deliveryDate === selectedAgendaDate;
      return o.deliveryDate >= tISO || o.status !== "entregue";
    });
    if (agendaFilter === "today")
      list = list.filter((o) => o.deliveryDate === tISO);
    if (agendaFilter === "pending")
      list = list.filter(
        (o) => o.status === "orcamento" || getOrderBalance(o) > 0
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
  }, [orders, selectedAgendaDate, agendaFilter, tISO]);

  const ordersFiltered = useMemo(() => {
    const q = ordersSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (ordersStatusFilter !== "all" && o.status !== ordersStatusFilter)
        return false;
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

  const navItems: {
    id: BakerTab;
    label: string;
    shortLabel: string;
    icon: typeof CalendarDays;
    badge?: number;
  }[] = [
    {
      id: "agenda",
      label: "Hoje & Agenda",
      shortLabel: "Agenda",
      icon: CalendarDays,
    },
    {
      id: "orders",
      label: "Encomendas",
      shortLabel: "Pedidos",
      icon: ClipboardList,
      badge: activeOrdersCount,
    },
    {
      id: "customers",
      label: "Clientes & Histórico",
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
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm cursor-pointer transition-all ${
                    isActive
                      ? "bg-[var(--surface)] text-[var(--brand)] font-semibold shadow-xs border border-[var(--border-warm)]"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface)]/60 font-medium border border-transparent"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs tabular-nums ${
                        isActive
                          ? "badge-confirmado font-semibold"
                          : "bg-[var(--border-warm)]/60 text-[var(--ink-muted)]"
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
              className="block w-full text-left rounded-2xl p-3.5 badge-orcamento cursor-pointer transition-opacity hover:opacity-90"
            >
              <div className="text-xs font-bold">
                {pendingQuotes.length} orçamento(s) aguardando
              </div>
              <p className="text-xs opacity-85 mt-0.5">
                Clique para revisar e enviar o Pix de 50%.
              </p>
            </Link>
          )}
        </div>

        {/* Storefront Business Card */}
        <div className="space-y-2.5">
          <Link
            href="/mobile"
            className="btn-ghost w-full py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
          >
            <Smartphone className="w-3.5 h-3.5 text-[var(--brand)]" />
            <span>Ver no modo Mobile</span>
          </Link>

          <div className="surface-card rounded-2xl p-3.5 space-y-3">
            <div className="flex items-center gap-2.5">
              <img
                src="/images/marina-avatar.jpg"
                alt={tenant.name}
                className="w-9 h-9 rounded-full object-cover border border-[var(--border-warm)] shrink-0"
              />
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">{tenant.name}</div>
                <div className="flex items-center gap-1.5 text-xs text-[var(--ink-muted)] truncate">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: tenant.primaryColor }}
                  />
                  <span className="font-mono truncate">/{tenant.slug}</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={handleCopyStorefrontLink}
                className="btn-ghost py-1.5 px-2 rounded-lg text-xs font-semibold cursor-pointer flex items-center justify-center gap-1"
              >
                {copiedSlug ? (
                  <>
                    <Check className="w-3 h-3" /> Copiado
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" /> Link
                  </>
                )}
              </button>
              <Link
                href={`/${tenant.slug}`}
                className="btn-brand py-1.5 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1"
              >
                <span>Vitrine</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>
      </aside>

      {/* ==================== MOBILE TOP BAR ==================== */}
      <header className="lg:hidden sticky top-0 z-30 bg-[var(--surface)]/95 backdrop-blur border-b border-[var(--border-warm)] px-4 py-3 flex items-center justify-between gap-2">
        <Link href="/">
          <ConfeitaLogo size="sm" />
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href={`/${tenant.slug}`}
            className="btn-ghost px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1"
          >
            <Store className="w-3.5 h-3.5" style={{ color: "var(--brand)" }} />
            <span>Vitrine</span>
          </Link>
          <Link
            href={newOrderHref}
            onClick={() => setActiveModal("new-order")}
            className="btn-brand px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Encomenda</span>
          </Link>
        </div>
      </header>

      {/* ==================== MAIN WORKSPACE ==================== */}
      <main className="flex-1 min-w-0 max-w-6xl w-full mx-auto px-4 sm:px-8 py-5 sm:py-8 pb-24 lg:pb-10">
        {/* Feedback Notice Banner (from 303 action redirects) */}
        {notice && (
          <div className="mb-5 surface-card rounded-2xl px-4 py-3 border border-[var(--success)]/30 bg-[var(--success-soft)]/70 flex items-center justify-between gap-3 text-xs font-semibold text-[var(--success)]">
            <span className="flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0" />
              <span>{notice}</span>
            </span>
            <Link
              href={currentBaseHref}
              onClick={() => setNotice(null)}
              className="text-xs underline opacity-80 hover:opacity-100"
            >
              OK
            </Link>
          </div>
        )}

        {/* Contextual Workspace Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 pb-5 mb-6 border-b border-[var(--border-warm)]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--brand)]">
              {activeTab === "agenda" && `${tenant.name} · Cozinha & Agenda`}
              {activeTab === "orders" && `${tenant.name} · Fluxo de Produção`}
              {activeTab === "customers" && `${tenant.name} · Relacionamento`}
              {activeTab === "menu" && `${tenant.name} · Vitrine Pública`}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em] mt-1">
              {activeTab === "agenda" && "Hoje na Cozinha"}
              {activeTab === "orders" && "Encomendas"}
              {activeTab === "customers" && "Clientes & Histórico"}
              {activeTab === "menu" && "Cardápio & Identidade"}
            </h1>
            {activeTab === "agenda" && (
              <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-1 tabular-nums">
                {todayOrders.length} entrega(s) hoje · {weekOrders.length} nos
                próximos 7 dias · {formatBRL(weekPending)} de saldo a receber
              </p>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            {activeTab === "customers" ? (
              <Link
                href={newCustomerHref}
                onClick={() => setActiveModal("new-customer")}
                className="btn-brand px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Novo Cliente</span>
              </Link>
            ) : (
              <Link
                href={newOrderHref}
                onClick={() => setActiveModal("new-order")}
                className="hidden lg:inline-flex btn-brand px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Nova Encomenda</span>
              </Link>
            )}
          </div>
        </div>

        {/* ======================== TAB 1: HOJE & AGENDA ======================== */}
        {activeTab === "agenda" && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* Left Main Column (8 cols) */}
            <div className="xl:col-span-8 space-y-6">
              {/* 7-Day Editorial Rhythm Strip */}
              <section className="surface-card rounded-2xl p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div>
                    <h2 className="font-display text-lg font-semibold">
                      Ritmo dos Próximos 7 Dias
                    </h2>
                    <p className="text-xs text-[var(--ink-muted)]">
                      Limite: {tenant.dailyOrderLimit}/dia — toque em um dia
                      para filtrar.
                    </p>
                  </div>
                  {selectedAgendaDate && (
                    <Link
                      href={buildPainelHref({
                        tab: "agenda",
                        filter: agendaFilter,
                      })}
                      onClick={() => setSelectedAgendaDate(null)}
                      className="btn-ghost px-3 py-1 rounded-xl text-xs font-semibold cursor-pointer"
                    >
                      Semana toda
                    </Link>
                  )}
                </div>

                <div className="grid grid-cols-7 gap-1 sm:gap-2">
                  {next7Days.map((iso) => {
                    const dayOrders = ordersByDate[iso] || [];
                    const isSel = selectedAgendaDate === iso;
                    const isToday = iso === tISO;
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
                        className={`block rounded-xl p-1.5 sm:p-3 text-center sm:text-left transition-all cursor-pointer border ${
                          isSel
                            ? "border-[var(--brand)] bg-[var(--brand-soft)]/70"
                            : "border-transparent bg-[var(--bg-page)] hover:border-[var(--border-warm)]"
                        }`}
                      >
                        <div className="text-[11px] sm:text-xs font-semibold truncate text-[var(--ink-muted)]">
                          {isToday ? (
                            <span className="text-[var(--brand)]">Hoje</span>
                          ) : (
                            getWeekdayShort(iso)
                          )}
                        </div>
                        <div className="text-[11px] sm:text-xs font-mono text-[var(--ink-muted)] tabular-nums">
                          {formatShortDateBR(iso)}
                        </div>
                        <div className="mt-1.5 sm:mt-2 font-display text-lg sm:text-2xl font-semibold tabular-nums">
                          {dayOrders.length}
                        </div>
                        <div className="mt-1.5 w-full h-1.5 rounded-full overflow-hidden bg-[var(--border-warm)]/70">
                          <div
                            className="h-full rounded-full"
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
              </section>

              {/* Kitchen Timeline */}
              <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-xl font-semibold">
                    {selectedAgendaDate
                      ? `Programação de ${relativeDayLabel(
                          selectedAgendaDate,
                          tISO
                        )} (${formatDateBR(selectedAgendaDate)})`
                      : "Programação de Entregas & Retiradas"}
                  </h2>
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full">
                    {(
                      [
                        { id: "all", label: "Todas" },
                        { id: "today", label: "Hoje" },
                        { id: "pending", label: "Com saldo/sinal" },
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
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap ${
                          agendaFilter === f.id ? "btn-brand" : "btn-ghost"
                        }`}
                      >
                        {f.label}
                      </Link>
                    ))}
                  </div>
                </div>

                {agendaFilteredOrders.length === 0 ? (
                  <div className="surface-card rounded-2xl py-10 px-6 text-center space-y-3">
                    <p className="text-sm font-medium">
                      Nenhuma encomenda encontrada para este filtro.
                    </p>
                    <Link
                      href="/painel"
                      onClick={() => {
                        setAgendaFilter("all");
                        setSelectedAgendaDate(null);
                      }}
                      className="inline-block btn-ghost px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                    >
                      Limpar filtros
                    </Link>
                  </div>
                ) : (
                  <div className="surface-card rounded-2xl divide-y divide-[var(--border-soft)]">
                    {agendaFilteredOrders.map((order) => {
                      const cust = getCustomer(order.customerId);
                      const st = getStatusMeta(order.status);
                      const nextSt = getNextStatus(order.status);
                      const bal = getOrderBalance(order);
                      const first = order.items[0];
                      const allergy = hasAllergyWarning(
                        `${order.notes} ${cust.notes}`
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
                          className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 hover:bg-[var(--bg-page)]/50 transition-colors"
                        >
                          <Link
                            href={orderHref}
                            onClick={() => setActiveOrderId(order.id)}
                            className="flex items-start gap-3.5 min-w-0 flex-1 cursor-pointer"
                          >
                            <img
                              src={getOrderThumb(order)}
                              alt={first?.itemName || "Encomenda"}
                              className="w-14 h-14 rounded-xl object-cover border border-[var(--border-warm)] shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-bold tabular-nums text-[var(--brand)]">
                                  {relativeDayLabel(order.deliveryDate, tISO)} ·{" "}
                                  {order.deliveryTime}
                                </span>
                                <span className="font-mono text-xs text-[var(--ink-muted)]">
                                  {order.code}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-xs font-semibold ${st.badgeClass}`}
                                >
                                  {st.label}
                                </span>
                                {allergy && (
                                  <span className="px-2 py-0.5 rounded-full text-xs font-semibold badge-danger inline-flex items-center gap-1">
                                    <AlertTriangle className="w-3 h-3" />
                                    Restrição
                                  </span>
                                )}
                              </div>
                              <p className="text-sm font-bold mt-1 truncate">
                                {cust.name}{" "}
                                <span className="font-normal text-[var(--ink-muted)]">
                                  —{" "}
                                  {first
                                    ? `${first.quantity}x ${first.itemName} (${first.sizeLabel})`
                                    : ""}
                                  {order.items.length > 1
                                    ? ` +${order.items.length - 1}`
                                    : ""}
                                </span>
                              </p>
                              <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-[var(--ink-muted)]">
                                {first?.customization?.recheio && (
                                  <span>{first.customization.recheio}</span>
                                )}
                                <span>
                                  {order.deliveryType === "entrega"
                                    ? "Entrega"
                                    : "Retirada"}
                                </span>
                                <span className="tabular-nums font-semibold text-[var(--ink)]">
                                  {formatBRL(order.totalAmount)}
                                </span>
                                {bal > 0 ? (
                                  <span
                                    className="tabular-nums"
                                    style={{ color: "var(--warning)" }}
                                  >
                                    Falta {formatBRL(bal)}
                                  </span>
                                ) : (
                                  <span style={{ color: "var(--success)" }}>
                                    Quitado
                                  </span>
                                )}
                              </div>
                            </div>
                          </Link>

                          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                            <Link
                              href={orderHref}
                              onClick={() => setActiveOrderId(order.id)}
                              className="btn-ghost px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
                            >
                              Ficha
                            </Link>
                            {nextSt && (
                              <form method="POST" action="/api/actions">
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
                                  className="btn-brand px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
                                >
                                  <span>{nextSt.shortLabel}</span>
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                              </form>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>

            {/* Right Asymmetric Editorial Column (4 cols) */}
            <aside className="xl:col-span-4 space-y-5">
              {/* Spotlight Next Delivery */}
              {nextUpcomingOrder && (
                <section className="surface-spotlight rounded-3xl p-5 sm:p-6 space-y-4 shadow-lg">
                  <div className="flex items-center justify-between text-xs text-[#F3D6DE]">
                    <span className="font-semibold uppercase tracking-[0.12em]">
                      Próxima saída
                    </span>
                    <span className="font-mono">{nextUpcomingOrder.code}</span>
                  </div>

                  <div>
                    <div className="font-display text-2xl font-semibold text-[#FAF6F1]">
                      {relativeDayLabel(nextUpcomingOrder.deliveryDate, tISO)}{" "}
                      às {nextUpcomingOrder.deliveryTime}
                    </div>
                    <p className="text-sm font-medium text-[#F3D6DE] mt-1">
                      {getCustomer(nextUpcomingOrder.customerId).name}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5 space-y-1 text-xs text-[#FAF6F1]/90">
                    <p className="font-semibold">
                      {nextUpcomingOrder.items[0]?.quantity}x{" "}
                      {nextUpcomingOrder.items[0]?.itemName} (
                      {nextUpcomingOrder.items[0]?.sizeLabel})
                    </p>
                    {nextUpcomingOrder.items[0]?.customization?.recheio && (
                      <p className="text-[#E7D8DD]">
                        {nextUpcomingOrder.items[0].customization.massa} ·{" "}
                        {nextUpcomingOrder.items[0].customization.recheio}
                      </p>
                    )}
                    <p className="text-[#E7D8DD] flex items-center gap-1 pt-1">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">
                        {nextUpcomingOrder.address || "Retirada no Ateliê"}
                      </span>
                    </p>
                  </div>

                  <Link
                    href={buildPainelHref({
                      tab: "agenda",
                      order: nextUpcomingOrder.id,
                    })}
                    onClick={() => setActiveOrderId(nextUpcomingOrder.id)}
                    className="block text-center w-full py-2.5 rounded-xl text-xs font-semibold bg-[#FAF6F1] text-[#24191C] hover:bg-white transition-colors cursor-pointer"
                  >
                    Abrir ficha & avisar no WhatsApp
                  </Link>
                </section>
              )}

              {/* Financial Ledger */}
              <section className="surface-card rounded-2xl p-5 space-y-4">
                <div className="flex items-baseline justify-between">
                  <h2 className="font-display text-lg font-semibold">
                    Caixa da Semana
                  </h2>
                  <span
                    className="text-xs font-semibold tabular-nums"
                    style={{ color: "var(--success)" }}
                  >
                    {paidPct}% recebido
                  </span>
                </div>

                <div className="w-full h-2 rounded-full overflow-hidden bg-[var(--surface-subtle)]">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${paidPct}%`,
                      backgroundColor: "var(--success)",
                    }}
                  />
                </div>

                <dl className="divide-y divide-[var(--border-soft)] text-sm">
                  <div className="py-2.5 flex items-center justify-between">
                    <dt className="text-xs text-[var(--ink-muted)]">
                      Confirmado (7 dias)
                    </dt>
                    <dd className="font-display text-lg font-semibold tabular-nums">
                      {formatBRL(weekTotal)}
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between">
                    <dt className="text-xs text-[var(--ink-muted)]">
                      Sinais recebidos
                    </dt>
                    <dd
                      className="font-semibold tabular-nums text-xs sm:text-sm"
                      style={{ color: "var(--success)" }}
                    >
                      {formatBRL(weekPaid)}
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between">
                    <dt className="text-xs text-[var(--ink-muted)]">
                      Saldo na entrega/retirada
                    </dt>
                    <dd
                      className="font-semibold tabular-nums text-xs sm:text-sm"
                      style={{ color: "var(--warning)" }}
                    >
                      {formatBRL(weekPending)}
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
                        className="text-xs font-semibold text-[var(--brand)] hover:underline cursor-pointer tabular-nums"
                      >
                        {pendingQuotes.length} pedido(s) →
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
                    <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      name="q"
                      value={ordersSearch}
                      onChange={(e) => setOrdersSearch(e.target.value)}
                      placeholder="Buscar por código, cliente, recheio..."
                      className="input-field w-full pl-9 pr-3 py-2 rounded-xl text-xs sm:text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn-ghost px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Buscar
                  </button>
                </form>

                <div className="flex items-center p-1 rounded-xl surface-subtle">
                  <Link
                    href={buildPainelHref({
                      tab: "orders",
                      view: "kanban",
                      status: ordersStatusFilter,
                      q: ordersSearch,
                    })}
                    onClick={() => setOrdersView("kanban")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer flex items-center gap-1.5 ${
                      ordersView === "kanban"
                        ? "btn-brand"
                        : "text-[var(--ink-muted)]"
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>Kanban</span>
                  </Link>
                  <Link
                    href={buildPainelHref({
                      tab: "orders",
                      view: "list",
                      status: ordersStatusFilter,
                      q: ordersSearch,
                    })}
                    onClick={() => setOrdersView("list")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer flex items-center gap-1.5 ${
                      ordersView === "list"
                        ? "btn-brand"
                        : "text-[var(--ink-muted)]"
                    }`}
                  >
                    <List className="w-3.5 h-3.5" />
                    <span>Lista</span>
                  </Link>
                </div>
              </div>

              {/* Mobile-first Horizontal Status Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
                <Link
                  href={buildPainelHref({
                    tab: "orders",
                    view: ordersView,
                    status: "all",
                    q: ordersSearch,
                  })}
                  onClick={() => setOrdersStatusFilter("all")}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer ${
                    ordersStatusFilter === "all" ? "btn-brand" : "btn-ghost"
                  }`}
                >
                  Todos ({orders.length})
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
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer tabular-nums ${
                        active ? "btn-brand" : "btn-ghost"
                      }`}
                    >
                      {s.shortLabel} ({cnt})
                    </Link>
                  );
                })}
              </div>
            </div>

            {ordersView === "kanban" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3.5 items-start">
                {(ordersStatusFilter === "all"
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
                      className="rounded-2xl p-3 space-y-2.5 min-w-0 bg-[var(--surface-sidebar)]/80 border border-[var(--border-soft)]"
                    >
                      <div className="flex items-center justify-between pb-2 border-b border-[var(--border-warm)]">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${col.badgeClass}`}
                        >
                          {col.label}
                        </span>
                        <span className="text-xs font-bold text-[var(--ink-muted)] tabular-nums">
                          {colOrders.length}
                        </span>
                      </div>

                      {colOrders.length === 0 ? (
                        <div className="py-8 text-center text-xs text-[var(--ink-muted)] opacity-70">
                          Sem pedidos
                        </div>
                      ) : (
                        colOrders.map((order) => {
                          const cust = getCustomer(order.customerId);
                          const bal = getOrderBalance(order);
                          const nextSt = getNextStatus(order.status);
                          const first = order.items[0];
                          const allergy = hasAllergyWarning(
                            `${order.notes} ${cust.notes}`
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
                              className="surface-card rounded-xl p-3.5 space-y-2.5 hover:border-[var(--brand)] transition-colors"
                            >
                              <Link
                                href={orderHref}
                                onClick={() => setActiveOrderId(order.id)}
                                className="block cursor-pointer space-y-1.5"
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <span className="font-mono text-xs font-semibold text-[var(--ink-muted)]">
                                    {order.code}
                                  </span>
                                  <span className="text-xs font-semibold tabular-nums text-[var(--brand)]">
                                    {relativeDayLabel(order.deliveryDate, tISO)}{" "}
                                    · {order.deliveryTime}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <img
                                    src={getOrderThumb(order)}
                                    alt={first?.itemName || "Produto"}
                                    className="w-9 h-9 rounded-lg object-cover border border-[var(--border-warm)] shrink-0"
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
                                  <p className="text-xs font-medium truncate text-[var(--ink)]">
                                    {first.customization.recheio}
                                  </p>
                                )}
                                {allergy && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold badge-danger">
                                    <AlertTriangle className="w-3 h-3" />
                                    Restrição alimentar
                                  </span>
                                )}
                              </Link>
                              <div className="flex items-center justify-between pt-2.5 border-t border-[var(--border-soft)] text-xs">
                                <div>
                                  <div className="font-bold tabular-nums">
                                    {formatBRL(order.totalAmount)}
                                  </div>
                                  <div
                                    className="tabular-nums font-medium"
                                    style={{
                                      color:
                                        bal > 0
                                          ? "var(--warning)"
                                          : "var(--success)",
                                    }}
                                  >
                                    {order.depositPaid === 0
                                      ? "Sem sinal"
                                      : bal > 0
                                      ? `Falta ${formatBRL(bal)}`
                                      : "Quitado"}
                                  </div>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <Link
                                    href={orderHref}
                                    onClick={() => setActiveOrderId(order.id)}
                                    className="btn-ghost px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                                  >
                                    Abrir
                                  </Link>
                                  {nextSt && (
                                    <form method="POST" action="/api/actions">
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
                                        title={`Mover para ${nextSt.label}`}
                                        aria-label={`Mover ${cust.name} para ${nextSt.label}`}
                                        className="btn-brand p-1.5 rounded-lg cursor-pointer inline-flex items-center justify-center"
                                      >
                                        <ArrowRight className="w-3.5 h-3.5" />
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
            ) : (
              <div className="surface-card rounded-2xl overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[700px]">
                  <thead>
                    <tr className="border-b border-[var(--border-warm)] text-xs text-[var(--ink-muted)]">
                      <th className="py-3 px-4 font-semibold">Código</th>
                      <th className="py-3 px-4 font-semibold">Cliente</th>
                      <th className="py-3 px-4 font-semibold">Itens</th>
                      <th className="py-3 px-4 font-semibold">Data / Hora</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                      <th className="py-3 px-4 font-semibold text-right">
                        Total / Saldo
                      </th>
                      <th className="py-3 px-4 font-semibold text-right">
                        Ação
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-soft)] text-xs sm:text-sm">
                    {ordersFiltered.map((o) => {
                      const c = getCustomer(o.customerId);
                      const st = getStatusMeta(o.status);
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
                          className="hover:bg-[var(--bg-page)]/60 transition-colors"
                        >
                          <td className="py-3 px-4 font-mono text-xs font-semibold">
                            {o.code}
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-semibold">{c.name}</div>
                            <div className="text-xs text-[var(--ink-muted)]">
                              {c.phone}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-xs max-w-[240px] truncate">
                            {o.items
                              .map((i) => `${i.quantity}x ${i.itemName}`)
                              .join(", ")}
                          </td>
                          <td className="py-3 px-4 text-xs tabular-nums">
                            <div className="font-semibold">
                              {formatDateBR(o.deliveryDate)} · {o.deliveryTime}
                            </div>
                            <div className="text-[var(--ink-muted)]">
                              {o.deliveryType === "entrega"
                                ? "Entrega"
                                : "Retirada"}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${st.badgeClass}`}
                            >
                              {st.label}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right tabular-nums">
                            <div className="font-bold">
                              {formatBRL(o.totalAmount)}
                            </div>
                            <div
                              className="text-xs font-medium"
                              style={{
                                color:
                                  bal > 0
                                    ? "var(--warning)"
                                    : "var(--success)",
                              }}
                            >
                              {bal > 0 ? `Saldo ${formatBRL(bal)}` : "Quitado"}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <Link
                              href={orderHref}
                              onClick={() => setActiveOrderId(o.id)}
                              className="btn-ghost px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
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
            )}
          </div>
        )}

        {/* ======================== TAB 3: CLIENTES ======================== */}
        {activeTab === "customers" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <section className="lg:col-span-5 surface-card rounded-2xl p-4 space-y-3">
              <form
                method="GET"
                action="/painel"
                className="flex items-center gap-2"
              >
                <input type="hidden" name="tab" value="customers" />
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    name="q"
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    placeholder="Buscar por nome, telefone ou tag..."
                    className="input-field w-full pl-9 pr-3 py-2 rounded-xl text-xs sm:text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-ghost px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Ir
                </button>
              </form>

              <div className="divide-y divide-[var(--border-soft)]">
                {customersFiltered.map((c) => {
                  const custOrders = orders.filter(
                    (o) => o.customerId === c.id
                  );
                  const ltv = custOrders.reduce(
                    (s, o) => s + o.totalAmount,
                    0
                  );
                  const isSel = selectedCustomer?.id === c.id;
                  return (
                    <Link
                      key={c.id}
                      href={buildPainelHref({
                        tab: "customers",
                        customer: c.id,
                      })}
                      onClick={() => setSelectedCustomerId(c.id)}
                      className={`w-full text-left py-3 px-3 rounded-xl transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                        isSel
                          ? "bg-[var(--brand-soft)]/70"
                          : "hover:bg-[var(--bg-page)]"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold truncate">
                            {c.name}
                          </span>
                          {c.tags.slice(0, 1).map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 rounded-full text-xs surface-subtle text-[var(--ink-muted)]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                        <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                          {c.phone} · {custOrders.length} pedido(s)
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-xs font-bold tabular-nums">
                          {formatBRL(ltv)}
                        </div>
                        <div className="text-xs text-[var(--ink-muted)]">
                          total gasto
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>

            <section className="lg:col-span-7 surface-card rounded-2xl p-5 sm:p-6">
              {!selectedCustomer ? (
                <div className="py-12 text-center text-xs text-[var(--ink-muted)]">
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
                  const ltv = custOrders.reduce((s, o) => s + o.totalAmount, 0);
                  const avg = custOrders.length ? ltv / custOrders.length : 0;
                  return (
                    <div className="space-y-5">
                      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[var(--border-warm)]">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="font-display text-2xl font-semibold">
                              {c.name}
                            </h2>
                            {c.tags.map((t) => (
                              <span
                                key={t}
                                className="px-2.5 py-0.5 rounded-full text-xs font-semibold badge-confirmado"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                          <p className="text-xs text-[var(--ink-muted)] mt-1">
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
                        <div className="flex items-center gap-2">
                          <a
                            href={`https://wa.me/${cleanPhone(c.phone)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-ghost px-3 py-1.5 rounded-xl text-xs font-semibold"
                          >
                            WhatsApp
                          </a>
                          <Link
                            href={buildPainelHref({
                              tab: "customers",
                              customer: c.id,
                              modal: "new-order",
                            })}
                            onClick={() => setActiveModal("new-order")}
                            className="btn-brand px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
                          >
                            + Nova Encomenda
                          </Link>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4 py-1">
                        <div>
                          <div className="text-xs text-[var(--ink-muted)]">
                            Encomendas
                          </div>
                          <div className="font-display text-2xl font-semibold mt-0.5 tabular-nums">
                            {custOrders.length}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-[var(--ink-muted)]">
                            Total Gasto
                          </div>
                          <div className="font-display text-xl sm:text-2xl font-semibold mt-0.5 tabular-nums">
                            {formatBRL(ltv)}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-[var(--ink-muted)]">
                            Ticket Médio
                          </div>
                          <div className="font-display text-xl sm:text-2xl font-semibold mt-0.5 tabular-nums">
                            {formatBRL(avg)}
                          </div>
                        </div>
                      </div>

                      <div className="surface-subtle rounded-xl p-4">
                        <div className="text-xs font-semibold text-[var(--ink-muted)] mb-1">
                          Preferências, alergias e anotações
                        </div>
                        <p className="text-xs sm:text-sm">
                          {c.notes || "Sem observações cadastradas."}
                        </p>
                      </div>

                      <div>
                        <h3 className="font-display text-base font-semibold mb-2.5">
                          Histórico de Encomendas
                        </h3>
                        {custOrders.length === 0 ? (
                          <p className="text-xs text-[var(--ink-muted)] py-4">
                            Este cliente ainda não possui encomendas.
                          </p>
                        ) : (
                          <div className="space-y-2.5">
                            {custOrders.map((o) => {
                              const st = getStatusMeta(o.status);
                              const orderHref = buildPainelHref({
                                tab: "customers",
                                customer: c.id,
                                order: o.id,
                              });
                              return (
                                <Link
                                  key={o.id}
                                  href={orderHref}
                                  onClick={() => setActiveOrderId(o.id)}
                                  className="surface-subtle rounded-xl p-3.5 cursor-pointer hover:border-[var(--brand)] transition-colors flex flex-wrap items-center justify-between gap-2"
                                >
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                      <span className="font-mono text-xs font-semibold text-[var(--ink-muted)]">
                                        {o.code}
                                      </span>
                                      <span
                                        className={`px-2 py-0.5 rounded-full text-xs font-semibold ${st.badgeClass}`}
                                      >
                                        {st.label}
                                      </span>
                                      <span className="text-xs text-[var(--ink-muted)] tabular-nums">
                                        {formatDateBR(o.deliveryDate)}
                                      </span>
                                    </div>
                                    <p className="text-xs sm:text-sm font-semibold mt-1 truncate">
                                      {o.items
                                        .map(
                                          (i) =>
                                            `${i.quantity}x ${i.itemName} (${i.sizeLabel})`
                                        )
                                        .join(" · ")}
                                    </p>
                                    {o.items[0]?.customization?.recheio && (
                                      <p className="text-xs text-[var(--ink-muted)] truncate">
                                        Recheio:{" "}
                                        {o.items[0].customization.recheio}
                                      </p>
                                    )}
                                  </div>
                                  <div className="text-right shrink-0">
                                    <div className="text-sm font-bold tabular-nums">
                                      {formatBRL(o.totalAmount)}
                                    </div>
                                    <div className="text-xs font-semibold text-[var(--brand)]">
                                      Abrir ficha →
                                    </div>
                                  </div>
                                </Link>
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
        )}

        {/* ======================== TAB 4: CARDÁPIO & LOJA ======================== */}
        {activeTab === "menu" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <section className="lg:col-span-7 surface-card rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-semibold">
                    Produtos do Catálogo Online
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Alterações de preço e disponibilidade atualizam{" "}
                    <span className="font-mono">/{tenant.slug}</span> na hora.
                  </p>
                </div>
                <Link
                  href={`/${tenant.slug}`}
                  className="btn-ghost px-3 py-1.5 rounded-xl text-xs font-semibold"
                >
                  Ver Catálogo →
                </Link>
              </div>

              <div className="divide-y divide-[var(--border-soft)]">
                {products.map((p) => (
                  <div
                    key={p.id}
                    className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        className="w-16 h-12 rounded-xl object-cover border border-[var(--border-warm)] shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold truncate">
                            {p.name}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-xs surface-subtle text-[var(--ink-muted)]">
                            {p.category}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--ink-muted)] truncate mt-0.5">
                          {p.description}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <form
                        method="POST"
                        action="/api/actions"
                        className="flex items-center gap-1"
                      >
                        <input
                          type="hidden"
                          name="intent"
                          value="update_product_price"
                        />
                        <input type="hidden" name="productId" value={p.id} />
                        <input
                          type="hidden"
                          name="returnTo"
                          value="/painel?tab=menu"
                        />
                        <span className="text-xs text-[var(--ink-muted)]">
                          R$
                        </span>
                        <input
                          type="number"
                          name="basePrice"
                          min="1"
                          step="1"
                          defaultValue={p.basePrice}
                          className="input-field w-18 px-2 py-1 rounded-lg text-xs font-semibold tabular-nums"
                        />
                        <button
                          type="submit"
                          className="btn-ghost px-2 py-1 rounded-lg text-xs font-semibold cursor-pointer"
                        >
                          OK
                        </button>
                      </form>
                      <form method="POST" action="/api/actions">
                        <input
                          type="hidden"
                          name="intent"
                          value="toggle_product"
                        />
                        <input type="hidden" name="productId" value={p.id} />
                        <input
                          type="hidden"
                          name="returnTo"
                          value="/painel?tab=menu"
                        />
                        <button
                          type="submit"
                          className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                            p.active ? "badge-pronto" : "badge-entregue"
                          }`}
                        >
                          {p.active ? "Ativo" : "Pausado"}
                        </button>
                      </form>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Tenant Settings — Native POST form */}
            <section className="lg:col-span-5 surface-card rounded-2xl p-5 space-y-4">
              <div>
                <h2 className="font-display text-lg font-semibold">
                  Identidade & Regras da Confeitaria
                </h2>
                <p className="text-xs text-[var(--ink-muted)]">
                  Personalize cor da vitrine, link público e limite diário de
                  produção.
                </p>
              </div>

              <form
                method="POST"
                action="/api/actions"
                className="space-y-3.5"
              >
                <input type="hidden" name="intent" value="update_tenant" />
                <input
                  type="hidden"
                  name="returnTo"
                  value="/painel?tab=menu"
                />

                <div>
                  <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-1">
                    Nome da Confeitaria
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    defaultValue={tenant.name}
                    className="input-field w-full px-3 py-2 rounded-xl text-xs sm:text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-1">
                    Link público do Catálogo (slug)
                  </label>
                  <div className="flex items-center input-field rounded-xl overflow-hidden">
                    <span className="px-3 text-xs text-[var(--ink-muted)] bg-[var(--surface-subtle)] py-2 border-r border-[var(--border-warm)]">
                      confeita.app/
                    </span>
                    <input
                      type="text"
                      name="slug"
                      required
                      defaultValue={tenant.slug}
                      className="bg-transparent px-3 py-2 text-xs sm:text-sm w-full focus:outline-none font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-1.5">
                    Cor principal da Vitrine Pública
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    {PRESET_COLORS.map((c) => {
                      const checked =
                        tenant.primaryColor.toUpperCase() ===
                        c.hex.toUpperCase();
                      return (
                        <label
                          key={c.hex}
                          className="px-2.5 py-1.5 rounded-xl text-xs font-medium cursor-pointer flex items-center gap-1.5 border border-[var(--border-warm)] bg-[var(--surface)] has-[:checked]:border-[var(--ink)] has-[:checked]:bg-[var(--surface-subtle)] has-[:checked]:font-semibold"
                        >
                          <input
                            type="radio"
                            name="primaryColor"
                            value={c.hex}
                            defaultChecked={checked}
                            className="sr-only"
                          />
                          <span
                            className="w-3.5 h-3.5 rounded-full"
                            style={{ backgroundColor: c.hex }}
                          />
                          <span>{c.name}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-1">
                      Limite diário
                    </label>
                    <input
                      type="number"
                      name="dailyOrderLimit"
                      min="1"
                      max="100"
                      defaultValue={tenant.dailyOrderLimit}
                      className="input-field w-full px-3 py-2 rounded-xl text-xs sm:text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-1">
                      Taxa de entrega (R$)
                    </label>
                    <input
                      type="number"
                      name="deliveryFee"
                      min="0"
                      defaultValue={tenant.deliveryFee}
                      className="input-field w-full px-3 py-2 rounded-xl text-xs sm:text-sm tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-1">
                    WhatsApp para receber pedidos
                  </label>
                  <input
                    type="text"
                    name="whatsapp"
                    required
                    defaultValue={tenant.whatsapp}
                    className="input-field w-full px-3 py-2 rounded-xl text-xs sm:text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-1">
                    Chave Pix (usada na mensagem de sinal)
                  </label>
                  <input
                    type="text"
                    name="pixKey"
                    required
                    defaultValue={tenant.pixKey}
                    className="input-field w-full px-3 py-2 rounded-xl text-xs sm:text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-1">
                    Bio do Catálogo
                  </label>
                  <textarea
                    name="bio"
                    rows={2}
                    defaultValue={tenant.bio}
                    className="input-field w-full px-3 py-2 rounded-xl text-xs sm:text-sm"
                  />
                </div>

                <button
                  type="submit"
                  className="btn-brand w-full py-2.5 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  Salvar Configurações
                </button>
              </form>
            </section>
          </div>
        )}
      </main>

      {/* ==================== MOBILE BOTTOM NAV ==================== */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--surface)]/95 backdrop-blur border-t border-[var(--border-warm)] px-2 py-1.5 grid grid-cols-4 gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <Link
              key={item.id}
              href={buildPainelHref({ tab: item.id })}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-xs cursor-pointer ${
                isActive
                  ? "text-[var(--brand)] font-semibold bg-[var(--brand-soft)]/60"
                  : "text-[var(--ink-muted)]"
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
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
          onClose={() => setActiveOrderId(null)}
        />
      )}

      {activeModal === "new-order" && (
        <NewOrderModal
          customers={customers}
          products={products}
          initialToday={tISO}
          preselectedCustomerId={
            activeTab === "customers" ? selectedCustomer?.id || null : null
          }
          closeHref={currentBaseHref}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === "new-customer" && (
        <NewCustomerModal
          closeHref={buildPainelHref({ tab: "customers" })}
          onClose={() => setActiveModal(null)}
        />
      )}
    </div>
  );
}
