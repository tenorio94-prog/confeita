"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Users } from "lucide-react";
import {
  addDaysISO,
  formatBRL,
  formatBrPhoneInput,
} from "@/lib/format";
import { DEFAULT_MASSAS, DEFAULT_RECHEIOS } from "@/lib/tenant-config";
import type { CustomerDTO, ProductDTO } from "@/lib/types";
import { BottomSheetModal } from "./ui/BottomSheetModal";
import { CustomSelect } from "./ui/CustomSelect";
import { PtBrDateField, PtBrTimeField } from "./ui/PtBrDateTimeFields";

interface NewOrderModalProps {
  customers: CustomerDTO[];
  products: ProductDTO[];
  batters?: string[];
  fillings?: string[];
  initialToday: string;
  preselectedCustomerId?: string | null;
  closeHref: string;
  onClose: () => void;
}

export function NewOrderModal({
  customers,
  products,
  batters,
  fillings,
  initialToday,
  preselectedCustomerId,
  closeHref,
  onClose,
}: NewOrderModalProps) {
  const effectiveBatters = batters && batters.length > 0 ? batters : DEFAULT_MASSAS;
  const effectiveFillings = fillings && fillings.length > 0 ? fillings : DEFAULT_RECHEIOS;
  const [addingNewCustomer, setAddingNewCustomer] = useState(
    customers.length === 0
  );
  const [newCustomerName, setNewCustomerName] = useState("");
  const [newCustomerPhone, setNewCustomerPhone] = useState("");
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
    <BottomSheetModal
      title="Nova encomenda"
      subtitle="Lançamento rápido direto na agenda da confeitaria."
      closeHref={closeHref}
      onClose={onClose}
      maxWidth="xl"
      formProps={{
        action: "/api/actions",
        method: "POST",
        hiddenInputs: {
          intent: "create_order",
          returnTo: closeHref,
          sizeLabel: activeSizeLabel,
          customerMode: addingNewCustomer ? "new" : "existing",
        },
      }}
      footer={
        <div className="flex justify-end gap-2">
          <Link
            href={closeHref}
            onClick={onClose}
            className="btn-ghost px-4 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            className="btn-brand px-5 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer"
          >
            Salvar encomenda
          </button>
        </div>
      }
    >
      <div className={addingNewCustomer ? "space-y-3" : "grid grid-cols-1 sm:grid-cols-2 gap-3"}>
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <label className="block text-xs font-bold text-[var(--ink-soft)]">
              Cliente
            </label>
            {customers.length > 0 && (
              <button
                type="button"
                onClick={() => setAddingNewCustomer((v) => !v)}
                className="text-[11px] font-bold text-[var(--brand)] hover:underline cursor-pointer inline-flex items-center gap-1"
              >
                {addingNewCustomer ? (
                  <>
                    <Users className="w-3 h-3" />
                    <span>Escolher cadastrada</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-3 h-3" />
                    <span>Nova cliente</span>
                  </>
                )}
              </button>
            )}
          </div>
          {addingNewCustomer ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                name="newCustomerName"
                required
                value={newCustomerName}
                onChange={(e) => setNewCustomerName(e.target.value)}
                placeholder="Nome da cliente"
                className="input-field w-full px-3 min-h-[42px] rounded-xl text-xs sm:text-sm"
              />
              <input
                type="tel"
                inputMode="tel"
                name="newCustomerPhone"
                required
                value={newCustomerPhone}
                onChange={(e) => setNewCustomerPhone(formatBrPhoneInput(e.target.value))}
                placeholder="WhatsApp (11) 99999-9999"
                className="input-field w-full px-3 min-h-[42px] rounded-xl text-xs sm:text-sm"
              />
            </div>
          ) : (
            <CustomSelect
              name="customerId"
              defaultValue={preselectedCustomerId || customers[0]?.id || ""}
              ariaLabel="Cliente"
              options={customers.map((c) => ({
                value: c.id,
                label: `${c.name} · ${c.phone}`,
              }))}
            />
          )}
        </div>
        <div>
          <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
            Produto
          </label>
          <CustomSelect
            name="productId"
            value={productId}
            onChange={handleProductChange}
            ariaLabel="Produto"
            options={products.map((p) => ({
              value: p.id,
              label: `${p.name} (${formatBRL(p.basePrice)})`,
            }))}
          />
        </div>
      </div>

      {activeProduct && activeProduct.sizes.length > 0 && (
        <div>
          <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
            Tamanho / Porção
          </label>
          <CustomSelect
            value={String(sizeIdx)}
            onChange={(val) => handleSizeChange(Number(val))}
            ariaLabel="Tamanho ou porção"
            options={activeProduct.sizes.map((s, idx) => ({
              value: String(idx),
              label: `${s.label} — ${formatBRL(activeProduct.basePrice + s.delta)}`,
            }))}
          />
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
            Massa
          </label>
          <CustomSelect
            name="massa"
            defaultValue={effectiveBatters[0]}
            ariaLabel="Massa"
            options={effectiveBatters.map((m) => ({ value: m, label: m }))}
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
            Recheio
          </label>
          <CustomSelect
            name="recheio"
            defaultValue={effectiveFillings[0]}
            ariaLabel="Recheio"
            options={effectiveFillings.map((r) => ({ value: r, label: r }))}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-5">
          <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
            Dia da entrega
          </label>
          <PtBrDateField
            name="deliveryDate"
            defaultValue={addDaysISO(initialToday, 2)}
            todayISO={initialToday}
            required
            showQuickChips
          />
        </div>
        <div className="sm:col-span-3">
          <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
            Horário
          </label>
          <PtBrTimeField name="deliveryTime" defaultValue="15:00" />
        </div>
        <div className="sm:col-span-4">
          <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
            Modalidade
          </label>
          <CustomSelect
            name="deliveryType"
            defaultValue="retirada"
            ariaLabel="Modalidade"
            options={[
              { value: "retirada", label: "Retirada" },
              { value: "entrega", label: "Entrega" },
            ]}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
            Valor total (R$)
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[var(--ink-muted)]">
              R$
            </span>
            <input
              type="number"
              name="totalAmount"
              min="1"
              step="0.01"
              value={totalAmount}
              onChange={(e) => setTotalAmount(Number(e.target.value))}
              required
              className="input-field w-full pl-10 pr-3.5 min-h-[44px] rounded-xl text-xs sm:text-sm font-bold tabular-nums"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
            Sinal já pago (R$)
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[var(--ink-muted)]">
              R$
            </span>
            <input
              type="number"
              name="depositPaid"
              min="0"
              step="0.01"
              defaultValue={0}
              className="input-field w-full pl-10 pr-3.5 min-h-[44px] rounded-xl text-xs sm:text-sm tabular-nums"
            />
          </div>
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
          className="input-field w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm"
        />
      </div>
    </BottomSheetModal>
  );
}
