"use client";

import { useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { addDaysISO, formatBRL, MASSAS, RECHEIOS } from "@/lib/format";
import type { CustomerDTO, DeliveryType, ProductDTO } from "@/lib/types";

interface NewOrderModalProps {
  customers: CustomerDTO[];
  products: ProductDTO[];
  initialToday: string;
  preselectedCustomerId?: string | null;
  closeHref: string;
  onClose: () => void;
}

export function NewOrderModal({
  customers,
  products,
  initialToday,
  preselectedCustomerId,
  closeHref,
  onClose,
}: NewOrderModalProps) {
  const defaultProduct = products[0];
  const [productId, setProductId] = useState(defaultProduct?.id || "");
  const [sizeIdx, setSizeIdx] = useState(0);
  const [totalAmount, setTotalAmount] = useState(
    defaultProduct ? defaultProduct.basePrice : 155
  );

  const activeProduct = products.find((p) => p.id === productId) ?? products[0];
  const activeSizeLabel =
    activeProduct?.sizes[sizeIdx]?.label ||
    activeProduct?.sizes[0]?.label ||
    "Padrão";

  function handleProductChange(newProdId: string) {
    setProductId(newProdId);
    setSizeIdx(0);
    const p = products.find((x) => x.id === newProdId);
    if (p) {
      const firstSize = p.sizes[0] ?? { label: "Padrão", delta: 0 };
      setTotalAmount(p.basePrice + firstSize.delta);
    }
  }

  function handleSizeChange(idx: number) {
    setSizeIdx(idx);
    if (activeProduct) {
      const s = activeProduct.sizes[idx] ?? { label: "Padrão", delta: 0 };
      setTotalAmount(activeProduct.basePrice + s.delta);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#161D2B]/45 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto">
      <form
        method="POST"
        action="/api/actions"
        className="surface-card w-full sm:max-w-xl rounded-t-3xl sm:rounded-3xl max-h-[92vh] overflow-y-auto p-5 sm:p-6 space-y-4 shadow-2xl"
      >
        <input type="hidden" name="intent" value="create_order" />
        <input type="hidden" name="returnTo" value={closeHref} />
        <input type="hidden" name="sizeLabel" value={activeSizeLabel} />

        <div className="flex items-center justify-between pb-3 border-b border-[var(--border-warm)]">
          <div>
            <h2 className="font-display text-2xl font-bold">
              Nova encomenda
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Lançamento rápido direto na agenda da confeitaria.
            </p>
          </div>
          <Link
            href={closeHref}
            onClick={onClose}
            className="btn-ghost w-10 h-10 rounded-full cursor-pointer inline-flex items-center justify-center"
            aria-label="Fechar"
          >
            <X className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
              Cliente
            </label>
            <select
              name="customerId"
              defaultValue={preselectedCustomerId || customers[0]?.id || ""}
              className="input-field w-full px-3 min-h-[44px] rounded-xl text-xs sm:text-sm"
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.phone})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
              Produto
            </label>
            <select
              name="productId"
              value={productId}
              onChange={(e) => handleProductChange(e.target.value)}
              className="input-field w-full px-3 min-h-[44px] rounded-xl text-xs sm:text-sm"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({formatBRL(p.basePrice)})
                </option>
              ))}
            </select>
          </div>
        </div>

        {activeProduct && activeProduct.sizes.length > 0 && (
          <div>
            <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
              Tamanho / Porção
            </label>
            <select
              value={sizeIdx}
              onChange={(e) => handleSizeChange(Number(e.target.value))}
              className="input-field w-full px-3 min-h-[44px] rounded-xl text-xs sm:text-sm"
            >
              {activeProduct.sizes.map((s, idx) => (
                <option key={s.label} value={idx}>
                  {s.label} — {formatBRL(activeProduct.basePrice + s.delta)}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
              Massa
            </label>
            <select
              name="massa"
              defaultValue={MASSAS[0]}
              className="input-field w-full px-3 min-h-[44px] rounded-xl text-xs sm:text-sm"
            >
              {MASSAS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
              Recheio
            </label>
            <select
              name="recheio"
              defaultValue={RECHEIOS[0]}
              className="input-field w-full px-3 min-h-[44px] rounded-xl text-xs sm:text-sm"
            >
              {RECHEIOS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
              Data
            </label>
            <input
              type="date"
              name="deliveryDate"
              defaultValue={addDaysISO(initialToday, 2)}
              required
              className="input-field w-full px-3 min-h-[44px] rounded-xl text-xs sm:text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
              Horário
            </label>
            <input
              type="time"
              name="deliveryTime"
              defaultValue="15:00"
              required
              className="input-field w-full px-3 min-h-[44px] rounded-xl text-xs sm:text-sm"
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
              Modalidade
            </label>
            <select
              name="deliveryType"
              defaultValue={"retirada" as DeliveryType}
              className="input-field w-full px-3 min-h-[44px] rounded-xl text-xs sm:text-sm"
            >
              <option value="retirada">Retirada</option>
              <option value="entrega">Entrega</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
              Valor total (R$)
            </label>
            <input
              type="number"
              name="totalAmount"
              min="1"
              step="0.01"
              value={totalAmount}
              onChange={(e) => setTotalAmount(Number(e.target.value))}
              required
              className="input-field w-full px-3 min-h-[44px] rounded-xl text-xs sm:text-sm font-bold tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
              Sinal já pago (R$)
            </label>
            <input
              type="number"
              name="depositPaid"
              min="0"
              step="0.01"
              defaultValue={0}
              className="input-field w-full px-3 min-h-[44px] rounded-xl text-xs sm:text-sm tabular-nums"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
            Tema, frase no bolo ou alergias
          </label>
          <textarea
            name="notes"
            rows={2}
            placeholder="Ex.: Chantininho off-white com framboesas frescas, escrever Parabéns Clara!"
            className="input-field w-full px-3 py-2.5 rounded-xl text-xs sm:text-sm"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Link
            href={closeHref}
            onClick={onClose}
            className="btn-ghost px-4 min-h-[44px] rounded-full text-xs font-bold cursor-pointer inline-flex items-center"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            className="btn-brand px-5 min-h-[44px] rounded-full text-xs font-bold cursor-pointer"
          >
            Salvar encomenda
          </button>
        </div>
      </form>
    </div>
  );
}
