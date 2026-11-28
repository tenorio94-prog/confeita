"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  MapPin,
  MessageCircle,
  Wallet,
} from "lucide-react";
import {
  addDaysISO,
  formatBRL,
  formatShortDateBR,
  formatWeekdayShort,
  ORDER_STATUS_META,
  OrderDTO,
  parseCustomization,
  TenantDTO,
} from "@/lib/format";
import { buildStageWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

interface AgendaTabProps {
  tenant: TenantDTO;
  orders: OrderDTO[];
  initialToday: string;
  onSelectOrder: (order: OrderDTO) => void;
  onQuickAdvance: (order: OrderDTO) => void;
}

export function AgendaTab({
  tenant,
  orders,
  initialToday,
  onSelectOrder,
  onQuickAdvance,
}: AgendaTabProps) {
  const [selectedDay, setSelectedDay] = useState(initialToday);

  const next7Days = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const iso = addDaysISO(initialToday, i);
      const dayOrders = orders.filter((o) => o.deliveryDate === iso);
      return {
        iso,
        weekday: i === 0 ? "Hoje" : formatWeekdayShort(iso),
        shortDate: formatShortDateBR(iso),
        count: dayOrders.length,
        orders: dayOrders,
      };
    });
  }, [orders, initialToday]);

  const dayOrders = useMemo(
    () =>
      orders
        .filter((o) => o.deliveryDate === selectedDay)
        .sort((a, b) => a.deliveryTime.localeCompare(b.deliveryTime)),
    [orders, selectedDay]
  );

  // Card spotlight "Próxima Saída": prioriza pedido pronto ou em produção/confirmado de hoje em diante
  const nextExitOrder = useMemo(() => {
    const upcoming = orders
      .filter(
        (o) =>
          o.deliveryDate >= initialToday &&
          o.status !== "entregue" &&
          o.status !== "orcamento"
      )
      .sort((a, b) => {
        if (a.status === "pronto" && b.status !== "pronto") return -1;
        if (b.status === "pronto" && a.status !== "pronto") return 1;
        return `${a.deliveryDate}T${a.deliveryTime}`.localeCompare(
          `${b.deliveryDate}T${b.deliveryTime}`
        );
      });
    return upcoming[0] ?? null;
  }, [orders, initialToday]);

  // Caixa da Semana: pedidos entre hoje e +6 dias
  const weekFinance = useMemo(() => {
    const weekEnd = addDaysISO(initialToday, 6);
    const weekOrders = orders.filter(
      (o) => o.deliveryDate >= initialToday && o.deliveryDate <= weekEnd
    );
    const total = weekOrders.reduce((acc, o) => acc + o.totalAmount, 0);
    const paid = weekOrders.reduce((acc, o) => acc + o.depositPaid, 0);
    const pending = Math.max(0, total - paid);
    return { count: weekOrders.length, total, paid, pending };
  }, [orders, initialToday]);

  return (
    <div className="space-y-6">
      {/* Cabeçalho da seção */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--brand)]">
            Hoje na Cozinha
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-[var(--ink)] sm:text-3xl">
            Agenda & Ritmo de Produção
          </h1>
        </div>
        <span className="rounded-full border border-[var(--border-warm)] bg-white px-3.5 py-1.5 text-xs font-medium text-[var(--ink-muted)]">
          Limite diário: <strong className="text-[var(--ink)]">{tenant.dailyOrderLimit}</strong>{" "}
          encomendas/dia
        </span>
      </div>

      {/* Ritmo dos próximos 7 dias */}
      <div className="rounded-3xl border border-[var(--border-warm)] bg-white p-4 sm:p-5">
        <div className="flex items-center justify-between pb-3">
          <h2 className="font-serif text-base font-semibold text-[var(--ink)]">
            Próximos 7 dias
          </h2>
          <span className="text-xs text-[var(--ink-muted)]">
            Toque em um dia para filtrar a fila
          </span>
        </div>

        <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5">
          {next7Days.map((day) => {
            const isSelected = day.iso === selectedDay;
            const ratio = Math.min(
              100,
              Math.round((day.count / Math.max(1, tenant.dailyOrderLimit)) * 100)
            );
            const isFull = day.count >= tenant.dailyOrderLimit;

            return (
              <button
                key={day.iso}
                type="button"
                onClick={() => setSelectedDay(day.iso)}
                className={`flex flex-col items-center rounded-2xl border p-2 text-center transition-all sm:p-3 ${
                  isSelected
                    ? "border-[var(--brand)] bg-[var(--brand-soft)] shadow-xs"
                    : "border-[var(--border-warm)] bg-[var(--bg-linen)]/60 hover:border-[var(--brand)]/50"
                }`}
              >
                <span
                  className={`text-[11px] font-semibold ${
                    isSelected ? "text-[var(--brand)]" : "text-[var(--ink-muted)]"
                  }`}
                >
                  {day.weekday}
                </span>
                <span className="mt-0.5 font-mono text-xs font-semibold text-[var(--ink)]">
                  {day.shortDate}
                </span>

                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--border-warm)]">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isFull ? "bg-amber-600" : "bg-[var(--brand)]"
                    }`}
                    style={{ width: `${ratio}%` }}
                  />
                </div>

                <span className="mt-1.5 font-mono text-[11px] font-medium text-[var(--ink-muted)]">
                  {day.count}/{tenant.dailyOrderLimit}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid assimétrico: Timeline do dia + Spotlight escuro + Caixa da Semana */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Timeline do dia selecionado */}
        <div className="space-y-3 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-semibold text-[var(--ink)]">
              {selectedDay === initialToday
                ? "Entregas & Retiradas de Hoje"
                : `Agenda de ${formatShortDateBR(selectedDay)} (${formatWeekdayShort(
                    selectedDay
                  )})`}
            </h2>
            <span className="font-mono text-xs text-[var(--ink-muted)]">
              {dayOrders.length} {dayOrders.length === 1 ? "pedido" : "pedidos"}
            </span>
          </div>

          {dayOrders.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[var(--border-warm)] bg-white/70 p-8 text-center">
              <p className="font-serif text-base font-medium text-[var(--ink)]">
                Nenhuma encomenda marcada para este dia
              </p>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">
                Agenda livre para produção antecipada ou novos pedidos pelo catálogo.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {dayOrders.map((order) => {
                const meta = ORDER_STATUS_META[order.status];
                const firstItem = order.items[0];
                const custom = firstItem
                  ? parseCustomization(firstItem.customizationJson)
                  : {};
                const remaining = Math.max(0, order.totalAmount - order.depositPaid);

                return (
                  <div
                    key={order.id}
                    onClick={() => onSelectOrder(order)}
                    className="group cursor-pointer rounded-2xl border border-[var(--border-warm)] bg-white p-4 transition-all hover:border-[var(--brand)]/60 hover:shadow-sm"
                  >
                    <div className="flex items-start gap-3.5">
                      <img
                        src={
                          firstItem?.product?.imageUrl || "/images/bolo-morangos.png"
                        }
                        alt={firstItem?.productName || "Produto"}
                        className="h-14 w-14 shrink-0 rounded-xl border border-[var(--border-warm)] object-cover"
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[var(--ink)]">
                              <Clock className="h-3.5 w-3.5 text-[var(--brand)]" />
                              {order.deliveryTime}
                            </span>
                            <span className="font-mono text-xs text-[var(--ink-muted)]">
                              {order.code}
                            </span>
                          </div>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.bg} ${meta.text} ${meta.border}`}
                          >
                            {meta.label}
                          </span>
                        </div>

                        <h3 className="mt-1 font-serif text-base font-semibold text-[var(--ink)]">
                          {order.customer.name}
                        </h3>

                        <p className="text-xs text-[var(--ink-muted)]">
                          {firstItem?.quantity}x {firstItem?.productName}
                          {custom.tamanho ? ` • ${custom.tamanho}` : ""}
                        </p>

                        {order.customer.allergies && (
                          <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-900">
                            <AlertTriangle className="h-3.5 w-3.5 text-amber-700" />
                            Atenção: {order.customer.allergies}
                          </div>
                        )}

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-warm)] pt-2.5 text-xs">
                          <span className="inline-flex items-center gap-1 text-[var(--ink-muted)]">
                            <MapPin className="h-3.5 w-3.5" />
                            {order.deliveryType === "entrega"
                              ? "Entrega"
                              : "Retirada no ateliê"}
                          </span>

                          <div className="flex items-center gap-3">
                            <span className="font-mono font-medium text-[var(--ink)]">
                              {remaining > 0.01
                                ? `Falta ${formatBRL(remaining)}`
                                : "Quitado"}
                            </span>
                            {meta.next && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onQuickAdvance(order);
                                }}
                                className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-warm)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ink)] hover:bg-[var(--brand)] hover:text-white transition-colors"
                              >
                                {meta.nextLabel}
                                <ArrowRight className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Coluna lateral: Spotlight escuro Próxima Saída + Caixa da Semana */}
        <div className="space-y-4 lg:col-span-5">
          {/* Card Spotlight Escuro */}
          <div className="rounded-3xl bg-[#24191C] p-5 text-[#FAF6F1] shadow-lg">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#E9B8C6]">
                Próxima Saída
              </span>
              {nextExitOrder && (
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold">
                  {nextExitOrder.code}
                </span>
              )}
            </div>

            {nextExitOrder ? (
              <>
                <h3 className="mt-2 font-serif text-xl font-semibold">
                  {nextExitOrder.customer.name}
                </h3>
                <p className="mt-1 text-xs text-[#D5C9CC]">
                  {formatShortDateBR(nextExitOrder.deliveryDate)} às{" "}
                  {nextExitOrder.deliveryTime} •{" "}
                  {nextExitOrder.deliveryType === "entrega"
                    ? "Entrega no endereço"
                    : "Retirada no ateliê"}
                </p>

                <div className="mt-4 rounded-2xl bg-white/8 p-3 text-xs text-[#F4EDE4]">
                  {nextExitOrder.items.map((it) => (
                    <p key={it.id}>
                      {it.quantity}x {it.productName}
                    </p>
                  ))}
                  {nextExitOrder.notes && (
                    <p className="mt-1.5 text-[11px] text-[#E9B8C6]">
                      Nota: {nextExitOrder.notes}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectOrder(nextExitOrder)}
                    className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#24191C] hover:bg-[#FAF6F1]"
                  >
                    Abrir ficha
                  </button>
                  <a
                    href={buildWhatsAppUrl(
                      nextExitOrder.customer.whatsapp,
                      buildStageWhatsAppMessage(nextExitOrder, tenant)
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Avisar cliente
                  </a>
                </div>
              </>
            ) : (
              <p className="mt-3 text-sm text-[#D5C9CC]">
                Nenhuma saída pendente nos próximos dias.
              </p>
            )}
          </div>

          {/* Extrato Caixa da Semana */}
          <div className="rounded-3xl border border-[var(--border-warm)] bg-white p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-[var(--brand)]" />
                <h3 className="font-serif text-lg font-semibold text-[var(--ink)]">
                  Caixa da Semana
                </h3>
              </div>
              <span className="font-mono text-xs text-[var(--ink-muted)]">
                {weekFinance.count} encomendas
              </span>
            </div>

            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[var(--ink-muted)]">Sinais já recebidos</span>
                <span className="font-mono font-semibold text-[var(--sage)]">
                  {formatBRL(weekFinance.paid)}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[var(--ink-muted)]">Saldo a receber</span>
                <span className="font-mono font-semibold text-[var(--amber)]">
                  {formatBRL(weekFinance.pending)}
                </span>
              </div>
              <div className="border-t border-[var(--border-warm)] pt-3 flex items-center justify-between">
                <span className="text-sm font-semibold text-[var(--ink)]">
                  Previsão da semana
                </span>
                <span className="font-mono text-base font-bold text-[var(--ink)]">
                  {formatBRL(weekFinance.total)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
