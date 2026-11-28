"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Cake,
  MapPin,
  MessageCircle,
  Plus,
  Search,
  X,
} from "lucide-react";
import {
  CustomerDTO,
  formatBRL,
  formatDateBR,
  ORDER_STATUS_META,
  OrderDTO,
} from "@/lib/format";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

interface ClientesTabProps {
  customers: CustomerDTO[];
  orders: OrderDTO[];
  onSelectOrder: (order: OrderDTO) => void;
  onCustomerCreated: (customer: CustomerDTO) => void;
}

export function ClientesTab({
  customers,
  orders,
  onSelectOrder,
  onCustomerCreated,
}: ClientesTabProps) {
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string>(customers[0]?.id ?? "");
  const [showNewModal, setShowNewModal] = useState(false);

  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [tags, setTags] = useState("");
  const [birthday, setBirthday] = useState("");
  const [address, setAddress] = useState("");
  const [allergies, setAllergies] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.whatsapp.includes(q) ||
        c.tags.toLowerCase().includes(q) ||
        c.allergies.toLowerCase().includes(q)
    );
  }, [customers, search]);

  const selectedCustomer = useMemo(
    () =>
      customers.find((c) => c.id === selectedId) ?? filtered[0] ?? null,
    [customers, selectedId, filtered]
  );

  const customerStats = useMemo(() => {
    const map = new Map<
      string,
      { orders: OrderDTO[]; ltv: number; ticket: number }
    >();
    for (const c of customers) {
      const cOrders = orders.filter((o) => o.customerId === c.id);
      const ltv = cOrders.reduce((acc, o) => acc + o.totalAmount, 0);
      const ticket = cOrders.length > 0 ? ltv / cOrders.length : 0;
      map.set(c.id, { orders: cOrders, ltv, ticket });
    }
    return map;
  }, [customers, orders]);

  async function handleCreateCustomer(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          whatsapp,
          email: email || null,
          tags,
          birthday: birthday || null,
          address,
          allergies,
          notes,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        onCustomerCreated(data.customer);
        setSelectedId(data.customer.id);
        setShowNewModal(false);
        setName("");
        setWhatsapp("");
        setEmail("");
        setTags("");
        setBirthday("");
        setAddress("");
        setAllergies("");
        setNotes("");
      }
    } finally {
      setSaving(false);
    }
  }

  const selectedStats = selectedCustomer
    ? customerStats.get(selectedCustomer.id)
    : undefined;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--brand)]">
            Relacionamento & Alergias
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-[var(--ink)] sm:text-3xl">
            Clientes & Histórico
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setShowNewModal(true)}
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand)] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[var(--brand-dark)]"
        >
          <Plus className="h-4 w-4" />
          Novo Cliente
        </button>
      </div>

      {/* Busca */}
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nome, tag, WhatsApp ou alergia..."
          className="w-full rounded-full border border-[var(--border-warm)] bg-white py-2 pr-4 pl-10 text-sm text-[var(--ink)] focus:border-[var(--brand)] focus:outline-none"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Lista de clientes */}
        <div className="space-y-2.5 lg:col-span-5">
          {filtered.map((c) => {
            const st = customerStats.get(c.id);
            const active = selectedCustomer?.id === c.id;

            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedId(c.id)}
                className={`w-full rounded-2xl border p-4 text-left transition-all ${
                  active
                    ? "border-[var(--brand)] bg-white shadow-sm"
                    : "border-[var(--border-warm)] bg-white/75 hover:border-[var(--brand)]/50"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-base font-semibold text-[var(--ink)]">
                      {c.name}
                    </h3>
                    <p className="font-mono text-xs text-[var(--ink-muted)]">
                      {c.whatsapp}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[var(--brand)]">
                    {formatBRL(st?.ltv ?? 0)}
                  </span>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  {c.tags
                    .split(",")
                    .map((t) => t.trim())
                    .filter(Boolean)
                    .map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-[var(--surface-warm)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--ink-muted)]"
                      >
                        {tag}
                      </span>
                    ))}
                  {c.allergies && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                      <AlertTriangle className="h-3 w-3" />
                      {c.allergies}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Perfil detalhado */}
        <div className="lg:col-span-7">
          {selectedCustomer ? (
            <div className="rounded-3xl border border-[var(--border-warm)] bg-white p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-[var(--ink)]">
                    {selectedCustomer.name}
                  </h2>
                  <p className="mt-0.5 font-mono text-xs text-[var(--ink-muted)]">
                    {selectedCustomer.whatsapp}
                    {selectedCustomer.email ? ` • ${selectedCustomer.email}` : ""}
                  </p>
                </div>

                <a
                  href={buildWhatsAppUrl(
                    selectedCustomer.whatsapp,
                    `Olá, ${selectedCustomer.name.split(" ")[0]}! Tudo bem?`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Chamar no WhatsApp
                </a>
              </div>

              {/* LTV & Ticket Médio */}
              <div className="grid grid-cols-3 gap-3 rounded-2xl border border-[var(--border-warm)] bg-[var(--bg-linen)] p-4">
                <div>
                  <p className="text-[11px] text-[var(--ink-muted)]">Total gasto (LTV)</p>
                  <p className="mt-0.5 font-mono text-base font-bold text-[var(--ink)]">
                    {formatBRL(selectedStats?.ltv ?? 0)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[var(--ink-muted)]">Ticket médio</p>
                  <p className="mt-0.5 font-mono text-base font-bold text-[var(--ink)]">
                    {formatBRL(selectedStats?.ticket ?? 0)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[var(--ink-muted)]">Pedidos</p>
                  <p className="mt-0.5 font-mono text-base font-bold text-[var(--ink)]">
                    {selectedStats?.orders.length ?? 0}
                  </p>
                </div>
              </div>

              {/* Alergias e observações */}
              {selectedCustomer.allergies && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-sm text-amber-950">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                  <div>
                    <p className="font-semibold">
                      Restrição alimentar: {selectedCustomer.allergies}
                    </p>
                    {selectedCustomer.notes && (
                      <p className="mt-0.5 text-xs text-amber-900">
                        {selectedCustomer.notes}
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div className="grid gap-3 text-xs text-[var(--ink-muted)] sm:grid-cols-2">
                <div className="flex items-start gap-2 rounded-xl border border-[var(--border-warm)] p-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" />
                  <div>
                    <p className="font-semibold text-[var(--ink)]">Endereço</p>
                    <p className="mt-0.5">
                      {selectedCustomer.address || "Não informado"}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2 rounded-xl border border-[var(--border-warm)] p-3">
                  <Cake className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" />
                  <div>
                    <p className="font-semibold text-[var(--ink)]">Aniversário</p>
                    <p className="mt-0.5">
                      {selectedCustomer.birthday
                        ? formatDateBR(selectedCustomer.birthday)
                        : "Não informado"}
                    </p>
                  </div>
                </div>
              </div>

              {!selectedCustomer.allergies && selectedCustomer.notes && (
                <p className="rounded-xl bg-[var(--surface-warm)]/60 p-3 text-xs text-[var(--ink-muted)]">
                  <strong className="text-[var(--ink)]">Obs:</strong>{" "}
                  {selectedCustomer.notes}
                </p>
              )}

              {/* Histórico clicável */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                  Histórico de Encomendas
                </h3>
                <div className="mt-2 divide-y divide-[var(--border-warm)] rounded-2xl border border-[var(--border-warm)]">
                  {(selectedStats?.orders ?? []).length === 0 ? (
                    <p className="p-4 text-xs text-[var(--ink-muted)]">
                      Nenhuma encomenda registrada ainda.
                    </p>
                  ) : (
                    selectedStats?.orders.map((order) => {
                      const meta = ORDER_STATUS_META[order.status];
                      return (
                        <button
                          key={order.id}
                          type="button"
                          onClick={() => onSelectOrder(order)}
                          className="flex w-full items-center justify-between gap-3 p-3.5 text-left hover:bg-[var(--bg-linen)] transition-colors"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-semibold text-[var(--brand)]">
                                {order.code}
                              </span>
                              <span className="text-xs text-[var(--ink-muted)]">
                                {formatDateBR(order.deliveryDate)}
                              </span>
                            </div>
                            <p className="mt-0.5 text-sm font-medium text-[var(--ink)]">
                              {order.items[0]?.productName}
                            </p>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <span className="font-mono text-xs font-semibold text-[var(--ink)]">
                              {formatBRL(order.totalAmount)}
                            </span>
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${meta.bg} ${meta.text} ${meta.border}`}
                            >
                              {meta.label}
                            </span>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-[var(--border-warm)] p-10 text-center text-sm text-[var(--ink-muted)]">
              Selecione um cliente para ver seu histórico completo.
            </div>
          )}
        </div>
      </div>

      {/* Modal Novo Cliente */}
      {showNewModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#24191C]/50 p-4 backdrop-blur-xs"
          onClick={() => setShowNewModal(false)}
        >
          <div
            className="w-full max-w-lg rounded-3xl border border-[var(--border-warm)] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-[var(--border-warm)]">
              <h2 className="font-serif text-xl font-semibold">Novo Cliente</h2>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="rounded-full p-1.5 text-[var(--ink-muted)] hover:bg-[var(--surface-warm)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCustomer} className="mt-4 space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nome completo *"
                  className="rounded-xl border border-[var(--border-warm)] px-3.5 py-2 text-sm focus:border-[var(--brand)] focus:outline-none"
                />
                <input
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="WhatsApp *"
                  className="rounded-xl border border-[var(--border-warm)] px-3.5 py-2 text-sm focus:border-[var(--brand)] focus:outline-none"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="E-mail (opcional)"
                  className="rounded-xl border border-[var(--border-warm)] px-3.5 py-2 text-sm focus:border-[var(--brand)] focus:outline-none"
                />
                <input
                  type="date"
                  value={birthday}
                  onChange={(e) => setBirthday(e.target.value)}
                  className="rounded-xl border border-[var(--border-warm)] px-3.5 py-2 text-sm focus:border-[var(--brand)] focus:outline-none"
                />
              </div>
              <input
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="Tags (ex: VIP, Recorrente)"
                className="w-full rounded-xl border border-[var(--border-warm)] px-3.5 py-2 text-sm focus:border-[var(--brand)] focus:outline-none"
              />
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Endereço para entregas"
                className="w-full rounded-xl border border-[var(--border-warm)] px-3.5 py-2 text-sm focus:border-[var(--brand)] focus:outline-none"
              />
              <input
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                placeholder="Alergias / restrições (ex: Sem lactose, Sem glúten)"
                className="w-full rounded-xl border border-amber-300 bg-amber-50/40 px-3.5 py-2 text-sm focus:border-[var(--brand)] focus:outline-none"
              />
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Preferências de sabor, horários..."
                className="w-full rounded-xl border border-[var(--border-warm)] px-3.5 py-2 text-sm focus:border-[var(--brand)] focus:outline-none"
              />

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="rounded-full border border-[var(--border-warm)] px-4 py-2 text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-[var(--brand)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--brand-dark)]"
                >
                  {saving ? "Salvando..." : "Cadastrar Cliente"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
