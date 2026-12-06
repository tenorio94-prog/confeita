"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2, Plus, Trash2, Users } from "lucide-react";
import {
  addDaysISO,
  formatBRL,
  formatBrPhoneInput,
} from "@/lib/format";
import { DEFAULT_MASSAS, DEFAULT_RECHEIOS } from "@/lib/tenant-config";
import type { CustomerDTO, OrderDTO, ProductDTO } from "@/lib/types";
import { BottomSheetModal } from "./ui/BottomSheetModal";
import { CustomSelect } from "./ui/CustomSelect";
import { PtBrDateField, PtBrTimeField } from "./ui/PtBrDateTimeFields";

interface DraftItem {
  productId: string | null;
  itemName: string;
  sizeLabel: string;
  quantity: number;
  unitPrice: number;
  customization: {
    massa?: string;
    recheio?: string;
  };
}

interface NewOrderModalProps {
  customers: CustomerDTO[];
  products: ProductDTO[];
  batters?: string[];
  fillings?: string[];
  offersDelivery?: boolean;
  deliveryFee?: number;
  initialToday: string;
  preselectedCustomerId?: string | null;
  closeHref: string;
  onClose: () => void;
  isDemoMode?: boolean;
  onCreated?: (order: OrderDTO, createdCustomer?: CustomerDTO) => void;
  onUpgradeRequired?: () => void;
  onRequireAuth?: () => void;
}

export function NewOrderModal({
  customers,
  products,
  batters,
  fillings,
  offersDelivery = true,
  deliveryFee = 0,
  initialToday,
  preselectedCustomerId,
  closeHref,
  onClose,
  isDemoMode = false,
  onCreated,
  onUpgradeRequired,
  onRequireAuth,
}: NewOrderModalProps) {
  const effectiveBatters = batters && batters.length > 0 ? batters : DEFAULT_MASSAS;
  const effectiveFillings = fillings && fillings.length > 0 ? fillings : DEFAULT_RECHEIOS;

  const [addingNewCustomer, setAddingNewCustomer] = useState(
    customers.length === 0
  );
  const [customerId, setCustomerId] = useState(
    preselectedCustomerId || customers[0]?.id || ""
  );
  const [newCustomerName, setNewCustomerName] = useState("");
  const [newCustomerPhone, setNewCustomerPhone] = useState("");

  const hasCatalog = products.length > 0;
  const defaultProduct = products[0];
  const [customMode, setCustomMode] = useState(!hasCatalog);
  const [productId, setProductId] = useState(defaultProduct?.id || "");
  const [sizeIdx, setSizeIdx] = useState(0);
  const [customItemName, setCustomItemName] = useState("");
  const [customItemPrice, setCustomItemPrice] = useState("100");
  const [itemQty, setItemQty] = useState(1);
  const [massa, setMassa] = useState(effectiveBatters[0]);
  const [recheio, setRecheio] = useState(effectiveFillings[0]);
  const [draftItems, setDraftItems] = useState<DraftItem[]>([]);

  const [deliveryDate, setDeliveryDate] = useState(addDaysISO(initialToday, 2));
  const [deliveryTime, setDeliveryTime] = useState("15:00");
  const [deliveryType, setDeliveryType] = useState<"retirada" | "entrega">("retirada");
  const [address, setAddress] = useState(
    customers.find((c) => c.id === (preselectedCustomerId || customers[0]?.id))?.address || ""
  );

  const initialPrice = defaultProduct
    ? defaultProduct.basePrice + (defaultProduct.sizes[0]?.delta ?? 0)
    : 100;
  const [totalAmount, setTotalAmount] = useState(String(initialPrice));
  const [totalEditedManually, setTotalEditedManually] = useState(false);
  const [depositPaid, setDepositPaid] = useState("0");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeProduct = products.find((p) => p.id === productId) ?? products[0];
  const activeSize = activeProduct?.sizes[sizeIdx] ?? activeProduct?.sizes[0] ?? {
    label: "Padrão",
    delta: 0,
  };

  function getComposerItem(): DraftItem | null {
    const qty = Math.max(1, Math.min(50, Math.round(itemQty || 1)));
    if (customMode || !activeProduct) {
      const cleanName = customItemName.trim();
      const unit = Number(String(customItemPrice).replace(",", "."));
      if (!cleanName || !Number.isFinite(unit) || unit <= 0) return null;
      return {
        productId: null,
        itemName: cleanName,
        sizeLabel: "Padrão",
        quantity: qty,
        unitPrice: Number(unit.toFixed(2)),
        customization: {},
      };
    }
    const unit = Math.max(0.01, activeProduct.basePrice + activeSize.delta);
    return {
      productId: activeProduct.id,
      itemName: activeProduct.name,
      sizeLabel: activeSize.label,
      quantity: qty,
      unitPrice: Number(unit.toFixed(2)),
      customization: activeProduct.customizable ? { massa, recheio } : {},
    };
  }

  function recalcTotal(
    nextDrafts: DraftItem[],
    nextDeliveryType: "retirada" | "entrega",
    includeCurrentComposer = true
  ) {
    if (totalEditedManually) return;
    const composer = includeCurrentComposer ? getComposerItem() : null;
    const list = composer ? [...nextDrafts, composer] : nextDrafts;
    const itemsSum = list.reduce((s, it) => s + it.unitPrice * it.quantity, 0);
    const fee = offersDelivery && nextDeliveryType === "entrega" ? deliveryFee : 0;
    setTotalAmount(String(Number((itemsSum + fee).toFixed(2))));
  }

  function handleProductChange(newProdId: string) {
    setProductId(newProdId);
    setSizeIdx(0);
    const p = products.find((x) => x.id === newProdId);
    if (p && !totalEditedManually) {
      const firstSize = p.sizes[0] ?? { label: "Padrão", delta: 0 };
      const unit = p.basePrice + firstSize.delta;
      const draftsSum = draftItems.reduce((s, it) => s + it.unitPrice * it.quantity, 0);
      const fee = offersDelivery && deliveryType === "entrega" ? deliveryFee : 0;
      setTotalAmount(String(Number((draftsSum + unit * itemQty + fee).toFixed(2))));
    }
  }

  function handleSizeChange(idx: number) {
    setSizeIdx(idx);
    if (activeProduct && !totalEditedManually) {
      const s = activeProduct.sizes[idx] ?? { label: "Padrão", delta: 0 };
      const unit = activeProduct.basePrice + s.delta;
      const draftsSum = draftItems.reduce((s, it) => s + it.unitPrice * it.quantity, 0);
      const fee = offersDelivery && deliveryType === "entrega" ? deliveryFee : 0;
      setTotalAmount(String(Number((draftsSum + unit * itemQty + fee).toFixed(2))));
    }
  }

  function handleAddAnotherItem() {
    const item = getComposerItem();
    if (!item) {
      setError("Preencha o nome e preço válido do item para adicionar.");
      return;
    }
    setError(null);
    const next = [...draftItems, item];
    setDraftItems(next);
    setItemQty(1);
    if (customMode) {
      setCustomItemName("");
    }
    if (!totalEditedManually) {
      const sum = next.reduce((s, it) => s + it.unitPrice * it.quantity, 0);
      const fee = offersDelivery && deliveryType === "entrega" ? deliveryFee : 0;
      setTotalAmount(String(Number(sum + fee).toFixed(2)));
    }
  }

  function handleRemoveDraftItem(idx: number) {
    const next = draftItems.filter((_, i) => i !== idx);
    setDraftItems(next);
    recalcTotal(next, deliveryType, true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isDemoMode) {
      onRequireAuth?.();
      return;
    }

    const composer = getComposerItem();
    const itemsToSend =
      draftItems.length === 0
        ? composer
          ? [composer]
          : []
        : composer && !customMode
        ? draftItems
        : composer && customMode && customItemName.trim()
        ? [...draftItems, composer]
        : draftItems;

    if (itemsToSend.length === 0) {
      setError("Adicione pelo menos 1 item válido ao pedido.");
      return;
    }

    if (addingNewCustomer) {
      if (newCustomerName.trim().length < 2 || newCustomerPhone.replace(/\D/g, "").length < 8) {
        setError("Informe nome e WhatsApp válidos da cliente.");
        return;
      }
    } else if (!customerId) {
      setError("Selecione uma cliente ou cadastre uma nova.");
      return;
    }

    const parsedTotal = Number(String(totalAmount).replace(",", "."));
    const parsedDeposit = Number(String(depositPaid || "0").replace(",", "."));
    if (!Number.isFinite(parsedTotal) || parsedTotal <= 0) {
      setError("Informe um valor total maior que zero.");
      return;
    }
    if (!Number.isFinite(parsedDeposit) || parsedDeposit < 0 || parsedDeposit > parsedTotal) {
      setError("O sinal já pago deve estar entre R$ 0 e o total.");
      return;
    }

    const effectiveType = offersDelivery ? deliveryType : "retirada";

    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(addingNewCustomer
            ? {
                newCustomer: {
                  name: newCustomerName.trim(),
                  phone: newCustomerPhone.trim(),
                },
              }
            : { customerId }),
          deliveryDate,
          deliveryTime,
          deliveryType: effectiveType,
          address: effectiveType === "entrega" ? address.trim() : "Retirada no local",
          totalAmount: Number(parsedTotal.toFixed(2)),
          depositPaid: Number(parsedDeposit.toFixed(2)),
          notes: notes.trim(),
          source: "painel",
          items: itemsToSend,
        }),
      });
      const data = (await res.json()) as {
        order?: OrderDTO;
        customer?: CustomerDTO;
        error?: string;
        upgradeRequired?: boolean;
      };
      if (res.status === 402 || data.upgradeRequired) {
        onClose();
        onUpgradeRequired?.();
        return;
      }
      if (!res.ok || !data.order) {
        setError(data.error || "Não foi possível salvar a encomenda.");
        return;
      }
      onCreated?.(data.order, data.customer);
      onClose();
    } catch {
      setError("Falha de conexão ao salvar encomenda.");
    } finally {
      setSaving(false);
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
        id: "new-order-form",
        onSubmit: handleSubmit,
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
            form="new-order-form"
            disabled={saving}
            className="btn-brand px-5 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Salvando...</span>
              </>
            ) : (
              <span>Salvar encomenda</span>
            )}
          </button>
        </div>
      }
    >
      {error && (
        <div className="rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] text-[#991B1B] px-3.5 py-2.5 text-xs font-semibold">
          {error}
        </div>
      )}

      {/* Cliente */}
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
              required
              value={newCustomerName}
              onChange={(e) => setNewCustomerName(e.target.value)}
              placeholder="Nome da cliente"
              className="input-field w-full px-3 min-h-[42px] rounded-xl text-xs sm:text-sm"
            />
            <input
              type="tel"
              inputMode="tel"
              required
              value={newCustomerPhone}
              onChange={(e) => setNewCustomerPhone(formatBrPhoneInput(e.target.value))}
              placeholder="WhatsApp (11) 99999-9999"
              className="input-field w-full px-3 min-h-[42px] rounded-xl text-xs sm:text-sm"
            />
          </div>
        ) : (
          <CustomSelect
            value={customerId}
            onChange={(val) => {
              setCustomerId(val);
              const found = customers.find((c) => c.id === val);
              if (found?.address && !address.trim()) {
                setAddress(found.address);
              }
            }}
            ariaLabel="Cliente"
            options={customers.map((c) => ({
              value: c.id,
              label: `${c.name} · ${c.phone}`,
            }))}
          />
        )}
      </div>

      {/* Itens adicionados */}
      {draftItems.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs font-bold text-[var(--ink-soft)]">
            Itens adicionados ({draftItems.length})
          </p>
          <div className="space-y-1.5">
            {draftItems.map((it, idx) => (
              <div
                key={`${it.itemName}-${idx}`}
                className="flex items-center justify-between gap-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-warm)] px-3 py-2 text-xs"
              >
                <div className="min-w-0">
                  <span className="font-bold text-[var(--ink)]">
                    {it.quantity}x {it.itemName}
                  </span>{" "}
                  <span className="text-[var(--ink-muted)]">· {it.sizeLabel}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-bold tabular-nums">
                    {formatBRL(it.unitPrice * it.quantity)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveDraftItem(idx)}
                    aria-label="Remover item"
                    className="text-[var(--ink-muted)] hover:text-[var(--danger)] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Compositor de item */}
      <div className="rounded-2xl bg-[var(--bg-page)] border border-[var(--border-warm)] p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-[var(--ink)]">
            {draftItems.length > 0 ? "Adicionar mais um item" : "Item da encomenda"}
          </span>
          {hasCatalog && (
            <button
              type="button"
              onClick={() => {
                setCustomMode((v) => !v);
                setSizeIdx(0);
              }}
              className="text-[11px] font-bold text-[var(--brand)] hover:underline cursor-pointer"
            >
              {customMode ? "Escolher do cardápio" : "Lançar item avulso"}
            </button>
          )}
        </div>

        {customMode || !hasCatalog ? (
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <div className="sm:col-span-6">
              <label className="block text-[11px] font-bold text-[var(--ink-soft)] mb-1">
                Nome do item avulso
              </label>
              <input
                type="text"
                value={customItemName}
                onChange={(e) => setCustomItemName(e.target.value)}
                placeholder="Ex.: Bolo temático personalizado"
                className="input-field w-full px-3 min-h-[42px] rounded-xl text-xs sm:text-sm"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="block text-[11px] font-bold text-[var(--ink-soft)] mb-1">
                Preço unitário (R$)
              </label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={customItemPrice}
                onChange={(e) => setCustomItemPrice(e.target.value)}
                className="input-field w-full px-3 min-h-[42px] rounded-xl text-xs sm:text-sm tabular-nums"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-[var(--ink-soft)] mb-1">
                Qtd
              </label>
              <input
                type="number"
                min="1"
                max="50"
                value={itemQty}
                onChange={(e) => setItemQty(Math.max(1, Number(e.target.value) || 1))}
                className="input-field w-full px-3 min-h-[42px] rounded-xl text-xs sm:text-sm tabular-nums"
              />
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <div className={activeProduct && activeProduct.sizes.length > 0 ? "sm:col-span-6" : "sm:col-span-10"}>
                <label className="block text-[11px] font-bold text-[var(--ink-soft)] mb-1">
                  Produto
                </label>
                <CustomSelect
                  value={productId}
                  onChange={handleProductChange}
                  ariaLabel="Produto"
                  options={products.map((p) => ({
                    value: p.id,
                    label: `${p.name} (${formatBRL(p.basePrice)})`,
                  }))}
                />
              </div>
              {activeProduct && activeProduct.sizes.length > 0 && (
                <div className="sm:col-span-4">
                  <label className="block text-[11px] font-bold text-[var(--ink-soft)] mb-1">
                    Tamanho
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
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-[var(--ink-soft)] mb-1">
                  Qtd
                </label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={itemQty}
                  onChange={(e) => {
                    const nextQty = Math.max(1, Math.min(50, Number(e.target.value) || 1));
                    setItemQty(nextQty);
                    if (!totalEditedManually && activeProduct) {
                      const unit = activeProduct.basePrice + activeSize.delta;
                      const draftsSum = draftItems.reduce(
                        (s, it) => s + it.unitPrice * it.quantity,
                        0
                      );
                      const fee =
                        offersDelivery && deliveryType === "entrega" ? deliveryFee : 0;
                      setTotalAmount(
                        String(Number((draftsSum + unit * nextQty + fee).toFixed(2)))
                      );
                    }
                  }}
                  className="input-field w-full px-3 min-h-[42px] rounded-xl text-xs sm:text-sm tabular-nums"
                />
              </div>
            </div>

            {activeProduct?.customizable && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-[var(--ink-soft)] mb-1">
                    Massa
                  </label>
                  <CustomSelect
                    value={massa}
                    onChange={setMassa}
                    ariaLabel="Massa"
                    options={effectiveBatters.map((m) => ({ value: m, label: m }))}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[var(--ink-soft)] mb-1">
                    Recheio
                  </label>
                  <CustomSelect
                    value={recheio}
                    onChange={setRecheio}
                    ariaLabel="Recheio"
                    options={effectiveFillings.map((r) => ({ value: r, label: r }))}
                  />
                </div>
              </div>
            )}
          </>
        )}

        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleAddAnotherItem}
            className="btn-ghost px-3 min-h-[36px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5 text-[var(--brand)]" />
            <span>Adicionar à lista do pedido</span>
          </button>
        </div>
      </div>

      {/* Data, hora e modalidade */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-5">
          <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
            Dia da entrega
          </label>
          <PtBrDateField
            name="deliveryDate"
            value={deliveryDate}
            onChangeISO={(iso) => iso && setDeliveryDate(iso)}
            todayISO={initialToday}
            required
            showQuickChips
          />
        </div>
        <div className="sm:col-span-3">
          <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
            Horário
          </label>
          <PtBrTimeField
            name="deliveryTime"
            value={deliveryTime}
            onChange={setDeliveryTime}
          />
        </div>
        <div className="sm:col-span-4">
          <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
            Modalidade
          </label>
          {offersDelivery ? (
            <CustomSelect
              value={deliveryType}
              onChange={(val) => {
                const nextType = val === "entrega" ? "entrega" : "retirada";
                setDeliveryType(nextType);
                recalcTotal(draftItems, nextType, true);
              }}
              ariaLabel="Modalidade"
              options={[
                { value: "retirada", label: "Retirada" },
                {
                  value: "entrega",
                  label:
                    deliveryFee > 0
                      ? `Entrega (+ ${formatBRL(deliveryFee)})`
                      : "Entrega grátis",
                },
              ]}
            />
          ) : (
            <div className="input-field w-full px-3 min-h-[44px] rounded-xl text-xs font-semibold flex items-center text-[var(--ink)] bg-[var(--surface-subtle)]">
              Somente retirada
            </div>
          )}
        </div>
      </div>

      {offersDelivery && deliveryType === "entrega" && (
        <div>
          <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
            Endereço para entrega
          </label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Rua, número, complemento e bairro"
            className="input-field w-full px-3.5 min-h-[44px] rounded-xl text-xs sm:text-sm"
          />
        </div>
      )}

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
              min="0.01"
              step="0.01"
              value={totalAmount}
              onChange={(e) => {
                setTotalEditedManually(true);
                setTotalAmount(e.target.value);
              }}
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
              min="0"
              step="0.01"
              value={depositPaid}
              onChange={(e) => setDepositPaid(e.target.value)}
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
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Ex.: Chantininho off-white com framboesas frescas, escrever Parabéns Clara!"
          className="input-field w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm"
        />
      </div>
    </BottomSheetModal>
  );
}
