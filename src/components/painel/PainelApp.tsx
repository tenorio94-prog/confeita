"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CalendarClock,
  Check,
  ClipboardList,
  Copy,
  ExternalLink,
  Smartphone,
  Store,
  Users,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import {
  CustomerDTO,
  ORDER_STATUS_META,
  OrderDTO,
  ProductDTO,
  TenantDTO,
} from "@/lib/format";
import { AgendaTab } from "./AgendaTab";
import { PedidosTab } from "./PedidosTab";
import { ClientesTab } from "./ClientesTab";
import { CardapioTab } from "./CardapioTab";
import { OrderDetailModal } from "./OrderDetailModal";
import { NewOrderModal } from "./NewOrderModal";

export type PainelTab = "agenda" | "pedidos" | "clientes" | "cardapio";

interface PainelAppProps {
  initialTenant: TenantDTO;
  initialProducts: ProductDTO[];
  initialCustomers: CustomerDTO[];
  initialOrders: OrderDTO[];
  initialToday: string;
  initialTab?: PainelTab;
}

export function PainelApp({
  initialTenant,
  initialProducts,
  initialCustomers,
  initialOrders,
  initialToday,
  initialTab = "agenda",
}: PainelAppProps) {
  const [tab, setTab] = useState<PainelTab>(initialTab);
  const [tenant, setTenant] = useState<TenantDTO>(initialTenant);
  const [products, setProducts] = useState<ProductDTO[]>(initialProducts);
  const [customers, setCustomers] = useState<CustomerDTO[]>(initialCustomers);
  const [orders, setOrders] = useState<OrderDTO[]>(initialOrders);

  const [selectedOrder, setSelectedOrder] = useState<OrderDTO | null>(null);
  const [showNewOrder, setShowNewOrder] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  async function handleQuickAdvance(order: OrderDTO) {
    const nextStatus = ORDER_STATUS_META[order.status].next;
    if (!nextStatus) return;

    const res = await fetch(`/api/orders/${order.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      const data = await res.json();
      setOrders((prev) =>
        prev.map((o) => (o.id === data.order.id ? data.order : o))
      );
      if (selectedOrder?.id === data.order.id) {
        setSelectedOrder(data.order);
      }
    }
  }

  function handleOrderUpdated(updated: OrderDTO) {
    setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
    setSelectedOrder(updated);
  }

  function handleOrderDeleted(orderId: string) {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    setSelectedOrder(null);
  }

  function handleOrderCreated(created: OrderDTO) {
    setOrders((prev) => [created, ...prev]);
    setCustomers((prev) => {
      if (prev.some((c) => c.id === created.customer.id)) return prev;
      return [...prev, created.customer].sort((a, b) =>
        a.name.localeCompare(b.name)
      );
    });
  }

  async function copyCatalogLink() {
    const url = `${window.location.origin}/${tenant.slug}`;
    await navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1800);
  }

  const navItems: {
    id: PainelTab;
    label: string;
    mobileLabel: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: "agenda",
      label: "Hoje na Cozinha",
      mobileLabel: "Agenda",
      icon: CalendarClock,
    },
    {
      id: "pedidos",
      label: "Encomendas",
      mobileLabel: "Pedidos",
      icon: ClipboardList,
    },
    {
      id: "clientes",
      label: "Clientes & Histórico",
      mobileLabel: "Clientes",
      icon: Users,
    },
    {
      id: "cardapio",
      label: "Cardápio & Loja",
      mobileLabel: "Cardápio",
      icon: Store,
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-linen)] pb-20 lg:pb-0">
      <div className="mx-auto flex max-w-7xl">
        {/* Sidebar Desktop */}
        <aside className="sticky top-0 hidden h-screen w-68 shrink-0 flex-col justify-between border-r border-[var(--border-warm)] bg-white p-5 lg:flex">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <Link href="/">
                <BrandMark size="md" />
              </Link>
            </div>

            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                      active
                        ? "bg-[var(--brand-soft)] text-[var(--brand)]"
                        : "text-[var(--ink-muted)] hover:bg-[var(--bg-linen)] hover:text-[var(--ink)]"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Cartão da Loja + Atalho Mobile */}
          <div className="space-y-3">
            <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--bg-linen)] p-4">
              <div className="flex items-center gap-2.5">
                <img
                  src={tenant.avatarImageUrl}
                  alt={tenant.name}
                  className="h-10 w-10 rounded-full border border-[var(--border-warm)] object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate font-serif text-sm font-semibold text-[var(--ink)]">
                    {tenant.name}
                  </p>
                  <p className="truncate font-mono text-[11px] text-[var(--ink-muted)]">
                    /{tenant.slug}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={copyCatalogLink}
                  className="flex flex-1 items-center justify-center gap-1 rounded-full border border-[var(--border-warm)] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[var(--ink)] hover:border-[var(--brand)]"
                >
                  {copiedLink ? (
                    <>
                      <Check className="h-3 w-3 text-[var(--sage)]" />
                      Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      Copiar link
                    </>
                  )}
                </button>
                <Link
                  href={`/${tenant.slug}`}
                  target="_blank"
                  className="flex items-center justify-center gap-1 rounded-full bg-[var(--ink)] px-3 py-1.5 text-[11px] font-semibold text-white hover:opacity-90"
                >
                  Abrir
                  <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
            </div>

            <Link
              href="/mobile"
              className="flex items-center justify-center gap-2 rounded-full border border-[var(--border-warm)] bg-white px-4 py-2 text-xs font-semibold text-[var(--ink-muted)] hover:border-[var(--brand)] hover:text-[var(--brand)]"
            >
              <Smartphone className="h-3.5 w-3.5" />
              Simulador Mobile
            </Link>
          </div>
        </aside>

        {/* Conteúdo Principal */}
        <div className="min-w-0 flex-1">
          {/* Header Mobile */}
          <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[var(--border-warm)] bg-white/95 px-4 py-3 backdrop-blur-md lg:hidden">
            <Link href="/">
              <BrandMark size="sm" />
            </Link>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={copyCatalogLink}
                className="rounded-full border border-[var(--border-warm)] bg-[var(--bg-linen)] px-3 py-1 text-[11px] font-semibold text-[var(--ink)]"
              >
                {copiedLink ? "Link copiado!" : "Copiar catálogo"}
              </button>
              <Link
                href={`/${tenant.slug}`}
                className="rounded-full bg-[var(--brand)] px-3 py-1 text-[11px] font-semibold text-white"
              >
                Vitrine
              </Link>
            </div>
          </header>

          <main className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">
            {tab === "agenda" && (
              <AgendaTab
                tenant={tenant}
                orders={orders}
                initialToday={initialToday}
                onSelectOrder={setSelectedOrder}
                onQuickAdvance={handleQuickAdvance}
              />
            )}

            {tab === "pedidos" && (
              <PedidosTab
                orders={orders}
                onSelectOrder={setSelectedOrder}
                onQuickAdvance={handleQuickAdvance}
                onOpenNewOrder={() => setShowNewOrder(true)}
              />
            )}

            {tab === "clientes" && (
              <ClientesTab
                customers={customers}
                orders={orders}
                onSelectOrder={setSelectedOrder}
                onCustomerCreated={(c) =>
                  setCustomers((prev) =>
                    [...prev, c].sort((a, b) => a.name.localeCompare(b.name))
                  )
                }
              />
            )}

            {tab === "cardapio" && (
              <CardapioTab
                tenant={tenant}
                products={products}
                onProductUpdated={(p) =>
                  setProducts((prev) =>
                    prev.map((item) => (item.id === p.id ? p : item))
                  )
                }
                onProductCreated={(p) => setProducts((prev) => [...prev, p])}
                onTenantUpdated={setTenant}
              />
            )}
          </main>
        </div>
      </div>

      {/* Barra Inferior Fixa Mobile */}
      <nav className="fixed right-0 bottom-0 left-0 z-30 grid grid-cols-4 border-t border-[var(--border-warm)] bg-white/95 backdrop-blur-md lg:hidden">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-semibold ${
                active ? "text-[var(--brand)]" : "text-[var(--ink-muted)]"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.mobileLabel}
            </button>
          );
        })}
      </nav>

      {/* Modais */}
      {selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          tenant={tenant}
          onClose={() => setSelectedOrder(null)}
          onUpdated={handleOrderUpdated}
          onDeleted={handleOrderDeleted}
        />
      )}

      {showNewOrder && (
        <NewOrderModal
          tenant={tenant}
          customers={customers}
          products={products}
          initialToday={initialToday}
          onClose={() => setShowNewOrder(false)}
          onCreated={handleOrderCreated}
        />
      )}
    </div>
  );
}
