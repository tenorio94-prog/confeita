"use client";

import React, { useMemo, useState } from "react";
import { X } from "lucide-react";
import {
  CustomerDTO,
  formatBRL,
  OrderDTO,
  parseSizes,
  ProductDTO,
  TenantDTO,
} from "@/lib/format";

interface NewOrderModalProps {
  tenant: TenantDTO;
  customers: CustomerDTO[];
  products: ProductDTO[];
  initialToday: string;
  onClose: () => void;
  onCreated: (order: OrderDTO) => void;
}

export function NewOrderModal({
  tenant,
  customers,
  products,
  initialToday,
  onClose,
  onCreated,
}: NewOrderModalProps) {
  const activeProducts = products.filter((p) => p.active);
  const firstProduct = activeProducts[0] ?? products[0];

  const [customerMode, setCustomerMode] = useState<"existing" | "new">(
    customers.length > 0 ? "existing" : "new"
  );
  const [customerId, setCustomerId] = useState(customers[0]?.id ?? "");
  const [newName, setNewName] = useState("");
  const [newWhatsapp, setNewWhatsapp] = useState("");
  const [newAllergies, setNewAllergies] = useState("");
  const [newAddress, setNewAddress] = useState("");

  const [productId, setProductId] = useState(firstProduct?.id ?? "");
  const [sizeIndex, setSizeIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [massa, setMassa] = useState("Baunilha Bourbon");
  const [recheio, setRecheio] = useState("Ninho com Morango");
  const [tema, setTema] = useState("");

  const [deliveryDate, setDeliveryDate] = useState(initialToday);
  const [deliveryTime, setDeliveryTime] = useState("14:00");
  const [deliveryType, setDeliveryType] = useState<"retirada" | "entrega">(
    "retirada"
  );
  const [paidHalf, setPaidHalf] = useState(false);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === productId) ?? firstProduct,
    [products, productId, firstProduct]
  );

  const sizes = useMemo(
    () => (selectedProduct ? parseSizes(selectedProduct.sizesJson) : []),
    [selectedProduct]
  );

  const unitPrice = useMemo(() => {
    if (!selectedProduct) return 0;
    if (sizes.length > 0 && sizes[sizeIndex]) {
      return sizes[sizeIndex].price;
    }
    return selectedProduct.basePrice;
  }, [selectedProduct, sizes, sizeIndex]);

  const totalAmount =
    unitPrice * quantity + (deliveryType === "entrega" ? tenant.deliveryFee : 0);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProduct) return;
    setError("");
    setSubmitting(true);

    try {
      const payload = {
        tenantId: tenant.id,
        customerId: customerMode === "existing" ? customerId : undefined,
        newCustomer:
          customerMode === "new"
            ? {
                name: newName,
                whatsapp: newWhatsapp,
                address: newAddress,
                allergies: newAllergies,
              }
            : undefined,
        status: paidHalf ? "confirmado" : "orcamento",
        deliveryDate,
        deliveryTime,
        deliveryType,
        totalAmount,
        depositPaid: paidHalf ? Number((totalAmount * 0.5).toFixed(2)) : 0,
        notes,
        source: "painel",
        items: [
          {
            productId: selectedProduct.id,
            productName: selectedProduct.name,
            quantity,
            unitPrice,
            customizationJson: JSON.stringify({
              tamanho: sizes[sizeIndex]?.label || undefined,
              massa: selectedProduct.customizable ? massa : undefined,
              recheio: selectedProduct.customizable ? recheio : undefined,
              tema: tema || undefined,
            }),
          },
        ],
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Não foi possível salvar a encomenda.");
        return;
      }

      onCreated(data.order);
      onClose();
    } catch {
      setError("Erro de conexão ao salvar encomenda.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#24191C]/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl border border-[var(--border-warm)] bg-white shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--border-warm)] bg-white px-6 py-4">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            Nova Encomenda
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-[var(--ink-muted)] hover:bg-[var(--surface-warm)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
              {error}
            </div>
          )}

          {/* Cliente */}
          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Cliente
              </label>
              <button
                type="button"
                onClick={() =>
                  setCustomerMode((m) => (m === "existing" ? "new" : "existing"))
                }
                className="text-xs font-semibold text-[var(--brand)] hover:underline"
              >
                {customerMode === "existing"
                  ? "+ Cadastrar novo cliente"
                  : "Selecionar cliente existente"}
              </button>
            </div>

            {customerMode === "existing" ? (
              <select
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] bg-white px-3.5 py-2.5 text-sm focus:border-[var(--brand)] focus:outline-none"
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.whatsapp})
                    {c.allergies ? ` — ⚠ ${c.allergies}` : ""}
                  </option>
                ))}
              </select>
            ) : (
              <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
                <input
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Nome completo"
                  className="rounded-xl border border-[var(--border-warm)] px-3.5 py-2 text-sm focus:border-[var(--brand)] focus:outline-none"
                />
                <input
                  required
                  value={newWhatsapp}
                  onChange={(e) => setNewWhatsapp(e.target.value)}
                  placeholder="WhatsApp (ex: 11999998888)"
                  className="rounded-xl border border-[var(--border-warm)] px-3.5 py-2 text-sm focus:border-[var(--brand)] focus:outline-none"
                />
                <input
                  value={newAllergies}
                  onChange={(e) => setNewAllergies(e.target.value)}
                  placeholder="Alergias / restrições (opcional)"
                  className="rounded-xl border border-[var(--border-warm)] px-3.5 py-2 text-sm focus:border-[var(--brand)] focus:outline-none"
                />
                <input
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  placeholder="Endereço (opcional)"
                  className="rounded-xl border border-[var(--border-warm)] px-3.5 py-2 text-sm focus:border-[var(--brand)] focus:outline-none"
                />
              </div>
            )}
          </div>

          {/* Produto & Tamanho */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Produto
              </label>
              <select
                value={productId}
                onChange={(e) => {
                  setProductId(e.target.value);
                  setSizeIndex(0);
                }}
                className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] bg-white px-3.5 py-2.5 text-sm focus:border-[var(--brand)] focus:outline-none"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                    {!p.active ? " (Pausado)" : ""}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Qtd.
              </label>
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] px-3.5 py-2.5 text-sm focus:border-[var(--brand)] focus:outline-none"
              />
            </div>
          </div>

          {sizes.length > 0 && (
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Tamanho
              </label>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {sizes.map((sz, idx) => (
                  <button
                    key={sz.label}
                    type="button"
                    onClick={() => setSizeIndex(idx)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      sizeIndex === idx
                        ? "border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand)]"
                        : "border-[var(--border-warm)] bg-white text-[var(--ink)]"
                    }`}
                  >
                    {sz.label} • {formatBRL(sz.price)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {selectedProduct?.customizable && (
            <div className="grid gap-2.5 sm:grid-cols-3">
              <input
                value={massa}
                onChange={(e) => setMassa(e.target.value)}
                placeholder="Massa"
                className="rounded-xl border border-[var(--border-warm)] px-3 py-2 text-xs focus:border-[var(--brand)] focus:outline-none"
              />
              <input
                value={recheio}
                onChange={(e) => setRecheio(e.target.value)}
                placeholder="Recheio"
                className="rounded-xl border border-[var(--border-warm)] px-3 py-2 text-xs focus:border-[var(--brand)] focus:outline-none"
              />
              <input
                value={tema}
                onChange={(e) => setTema(e.target.value)}
                placeholder="Tema / frase"
                className="rounded-xl border border-[var(--border-warm)] px-3 py-2 text-xs focus:border-[var(--brand)] focus:outline-none"
              />
            </div>
          )}

          {/* Data, hora, entrega */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Data
              </label>
              <input
                type="date"
                required
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] px-3 py-2 text-sm focus:border-[var(--brand)] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Horário
              </label>
              <input
                type="time"
                required
                value={deliveryTime}
                onChange={(e) => setDeliveryTime(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] px-3 py-2 text-sm focus:border-[var(--brand)] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Modalidade
              </label>
              <select
                value={deliveryType}
                onChange={(e) =>
                  setDeliveryType(e.target.value as "retirada" | "entrega")
                }
                className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] bg-white px-3 py-2 text-sm focus:border-[var(--brand)] focus:outline-none"
              >
                <option value="retirada">Retirada no ateliê</option>
                <option value="entrega">
                  Entrega (+{formatBRL(tenant.deliveryFee)})
                </option>
              </select>
            </div>
          </div>

          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Observações internas ou detalhes de decoração..."
            className="w-full rounded-xl border border-[var(--border-warm)] px-3.5 py-2 text-sm focus:border-[var(--brand)] focus:outline-none"
          />

          <label className="flex items-center gap-2.5 rounded-xl border border-[var(--border-warm)] bg-[var(--bg-linen)] px-3.5 py-2.5 text-xs font-medium text-[var(--ink)]">
            <input
              type="checkbox"
              checked={paidHalf}
              onChange={(e) => setPaidHalf(e.target.checked)}
              className="h-4 w-4 accent-[var(--brand)]"
            />
            Sinal de 50% já pago ({formatBRL(totalAmount * 0.5)}) — criar como
            Confirmado
          </label>

          <div className="flex items-center justify-between border-t border-[var(--border-warm)] pt-4">
            <div>
              <p className="text-xs text-[var(--ink-muted)]">Total da encomenda</p>
              <p className="font-mono text-lg font-semibold text-[var(--ink)]">
                {formatBRL(totalAmount)}
              </p>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-[var(--brand)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-dark)] disabled:opacity-60"
            >
              {submitting ? "Salvando..." : "Salvar Encomenda"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
