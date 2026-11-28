"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Columns3,
  List,
  Plus,
  Search,
} from "lucide-react";
import {
  formatBRL,
  formatShortDateBR,
  ORDER_STATUS_LIST,
  ORDER_STATUS_META,
  OrderDTO,
  OrderStatus,
} from "@/lib/format";

interface PedidosTabProps {
  orders: OrderDTO[];
  onSelectOrder: (order: OrderDTO) => void;
  onQuickAdvance: (order: OrderDTO) => void;
  onOpenNewOrder: () => void;
}

export function PedidosTab({
  orders,
  onSelectOrder,
  onQuickAdvance,
  onOpenNewOrder,
}: PedidosTabProps) {
  const [viewMode, setViewMode] = useState<"kanban" | "lista">("kanban");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "todos">("todos");
  const [search, setSearch] = useState("");

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "todos" && o.status !== statusFilter) return false;
      if (!q) return true;
      const itemMatch = o.items.some((it) =>
        it.productName.toLowerCase().includes(q)
      );
      return (
        o.code.toLowerCase().includes(q) ||
        o.customer.name.toLowerCase().includes(q) ||
        itemMatch
      );
    });
  }, [orders, statusFilter, search]);

  const countsByStatus = useMemo(() => {
    const map: Record<OrderStatus, number> = {
      orcamento: 0,
      confirmado: 0,
      producao: 0,
      pronto: 0,
      entregue: 0,
    };
    for (const o of orders) {
      map[o.status] = (map[o.status] || 0) + 1;
    }
    return map;
  }, [orders]);

  return (
    <div className="space-y-5">
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--brand)]">
            Fluxo de Produção
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-[var(--ink)] sm:text-3xl">
            Encomendas
          </h1>
        </div>

        <button
          type="button"
          onClick={onOpenNewOrder}
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand)] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[var(--brand-dark)] transition-colors"
        >
          <Plus className="h-4 w-4" />
          Nova Encomenda
        </button>
      </div>

      {/* Busca + Toggle Kanban/Lista */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative min-w-[220px] flex-1 max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por código #CF, cliente ou bolo..."
            className="w-full rounded-full border border-[var(--border-warm)] bg-white py-2 pr-4 pl-10 text-sm text-[var(--ink)] focus:border-[var(--brand)] focus:outline-none"
          />
        </div>

        <div className="inline-flex rounded-full border border-[var(--border-warm)] bg-white p-1">
          <button
            type="button"
            onClick={() => setViewMode("kanban")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              viewMode === "kanban"
                ? "bg-[var(--ink)] text-white"
                : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
            }`}
          >
            <Columns3 className="h-3.5 w-3.5" />
            Kanban
          </button>
          <button
            type="button"
            onClick={() => setViewMode("lista")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              viewMode === "lista"
                ? "bg-[var(--ink)] text-white"
                : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
            }`}
          >
            <List className="h-3.5 w-3.5" />
            Lista
          </button>
        </div>
      </div>

      {/* Pílulas rápidas de status (especialmente útil no mobile e na lista) */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setStatusFilter("todos")}
          className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            statusFilter === "todos"
              ? "border-[var(--ink)] bg-[var(--ink)] text-white"
              : "border-[var(--border-warm)] bg-white text-[var(--ink-muted)]"
          }`}
        >
          Todos ({orders.length})
        </button>
        {ORDER_STATUS_LIST.map((st) => {
          const meta = ORDER_STATUS_META[st];
          const active = statusFilter === st;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? "border-[var(--brand)] bg-[var(--brand)] text-white"
                  : `${meta.bg} ${meta.text} ${meta.border}`
              }`}
            >
              {meta.shortLabel} ({countsByStatus[st]})
            </button>
          );
        })}
      </div>

      {/* Visão Kanban */}
      {viewMode === "kanban" ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {ORDER_STATUS_LIST.filter(
            (st) => statusFilter === "todos" || statusFilter === st
          ).map((st) => {
            const meta = ORDER_STATUS_META[st];
            const colOrders = filteredOrders.filter((o) => o.status === st);

            return (
              <div
                key={st}
                className="flex flex-col rounded-3xl border border-[var(--border-warm)] bg-[var(--surface-warm)]/60 p-3"
              >
                <div className="flex items-center justify-between px-1.5 pb-2.5">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.bg} ${meta.text} ${meta.border}`}
                  >
                    {meta.label}
                  </span>
                  <span className="font-mono text-xs font-semibold text-[var(--ink-muted)]">
                    {colOrders.length}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {colOrders.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[var(--border-warm)] bg-white/50 p-4 text-center text-xs text-[var(--ink-muted)]">
                      Vazio
                    </div>
                  ) : (
                    colOrders.map((order) => {
                      const firstItem = order.items[0];
                      const remaining = Math.max(
                        0,
                        order.totalAmount - order.depositPaid
                      );

                      return (
                        <div
                          key={order.id}
                          onClick={() => onSelectOrder(order)}
                          className="cursor-pointer rounded-2xl border border-[var(--border-warm)] bg-white p-3.5 shadow-2xs transition-all hover:border-[var(--brand)]/60"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[11px] font-semibold text-[var(--brand)]">
                              {order.code}
                            </span>
                            <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                              {formatShortDateBR(order.deliveryDate)} •{" "}
                              {order.deliveryTime}
                            </span>
                          </div>

                          <h3 className="mt-1 font-serif text-sm font-semibold text-[var(--ink)]">
                            {order.customer.name}
                          </h3>
                          <p className="mt-0.5 line-clamp-1 text-xs text-[var(--ink-muted)]">
                            {firstItem?.quantity}x {firstItem?.productName}
                          </p>

                          {order.customer.allergies && (
                            <div className="mt-2 inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-900 border border-amber-200">
                              <AlertTriangle className="h-3 w-3 text-amber-700" />
                              {order.customer.allergies}
                            </div>
                          )}

                          <div className="mt-3 flex items-center justify-between border-t border-[var(--border-warm)] pt-2">
                            <div>
                              <span className="font-mono text-xs font-semibold text-[var(--ink)]">
                                {formatBRL(order.totalAmount)}
                              </span>
                              {remaining <= 0.01 ? (
                                <span className="ml-1.5 text-[10px] font-semibold text-[var(--sage)]">
                                  Quitado
                                </span>
                              ) : order.depositPaid > 0 ? (
                                <span className="ml-1.5 text-[10px] font-medium text-[var(--amber)]">
                                  50%
                                </span>
                              ) : null}
                            </div>

                            {meta.next && (
                              <button
                                type="button"
                                title={`Avançar para ${ORDER_STATUS_META[meta.next].label}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onQuickAdvance(order);
                                }}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--surface-warm)] text-[var(--ink)] hover:bg-[var(--brand)] hover:text-white transition-colors"
                              >
                                <ArrowRight className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Visão Lista */
        <div className="overflow-hidden rounded-3xl border border-[var(--border-warm)] bg-white">
          <div className="divide-y divide-[var(--border-warm)]">
            {filteredOrders.length === 0 ? (
              <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
                Nenhuma encomenda encontrada com os filtros atuais.
              </div>
            ) : (
              filteredOrders.map((order) => {
                const meta = ORDER_STATUS_META[order.status];
                const firstItem = order.items[0];
                return (
                  <div
                    key={order.id}
                    onClick={() => onSelectOrder(order)}
                    className="flex cursor-pointer flex-wrap items-center justify-between gap-3 p-4 hover:bg-[var(--bg-linen)]/60 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={
                          firstItem?.product?.imageUrl || "/images/bolo-morangos.png"
                        }
                        alt={firstItem?.productName || "Produto"}
                        className="h-11 w-11 shrink-0 rounded-xl border border-[var(--border-warm)] object-cover"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-[var(--brand)]">
                            {order.code}
                          </span>
                          <span className="font-serif text-sm font-semibold text-[var(--ink)] truncate">
                            {order.customer.name}
                          </span>
                          {order.customer.allergies && (
                            <span className="hidden sm:inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-900 border border-amber-200">
                              <AlertTriangle className="h-3 w-3" />
                              {order.customer.allergies}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[var(--ink-muted)] truncate">
                          {firstItem?.quantity}x {firstItem?.productName} •{" "}
                          {formatShortDateBR(order.deliveryDate)} às{" "}
                          {order.deliveryTime}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono text-sm font-semibold text-[var(--ink)]">
                        {formatBRL(order.totalAmount)}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.bg} ${meta.text} ${meta.border}`}
                      >
                        {meta.label}
                      </span>
                      {meta.next && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onQuickAdvance(order);
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--surface-warm)] text-[var(--ink)] hover:bg-[var(--brand)] hover:text-white"
                          title={`Avançar para ${ORDER_STATUS_META[meta.next].label}`}
                        >
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
