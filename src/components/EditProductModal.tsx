"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { DEFAULT_CATEGORIES } from "@/lib/tenant-config";
import type { ProductDTO, ProductSizeOption } from "@/lib/types";
import { ImageUploadField } from "./ImageUploadField";
import { BottomSheetModal } from "./ui/BottomSheetModal";
import { CustomSelect } from "./ui/CustomSelect";

const PHOTO_OPTIONS = [
  { value: "/images/bolo-artesanal.jpg", label: "Bolo Artesanal Decorado" },
  { value: "/images/bento-cake.jpg", label: "Bento Cake Personalizado" },
  { value: "/images/brigadeiros-gourmet.jpg", label: "Brigadeiros Gourmet" },
  { value: "/images/caixa-brigadeiros.jpg", label: "Caixa Presente 12 Brigadeiros" },
  { value: "/images/kit-festa.jpg", label: "Kit Festa Afetiva" },
  { value: "/images/torta-banoffee.jpg", label: "Torta Banoffee na Travessa" },
];

interface EditProductModalProps {
  product: ProductDTO;
  categories?: string[];
  isDemoMode: boolean;
  onClose: () => void;
  onSaved: (updated: ProductDTO) => void;
  onDeleted: (productId: string) => void;
  onRequireAuth: () => void;
}

interface SizePriceRow {
  label: string;
  finalPrice: string;
}

export function EditProductModal({
  product,
  categories,
  isDemoMode,
  onClose,
  onSaved,
  onDeleted,
  onRequireAuth,
}: EditProductModalProps) {
  const baseCats =
    categories && categories.length > 0 ? categories : DEFAULT_CATEGORIES;
  const productCategories = baseCats.includes(product.category)
    ? baseCats
    : [...baseCats, product.category];
  const [name, setName] = useState(product.name);
  const [category, setCategory] = useState(product.category);
  const [basePrice, setBasePrice] = useState(String(product.basePrice));
  const [description, setDescription] = useState(product.description);
  const [imageUrl, setImageUrl] = useState(product.imageUrl);
  const [customizable, setCustomizable] = useState(product.customizable);
  const [sizeRows, setSizeRows] = useState<SizePriceRow[]>(() => {
    const rows =
      product.sizes.length > 0
        ? product.sizes
        : [{ label: "Padrão", delta: 0 }];
    return rows.map((s) => ({
      label: s.label,
      finalPrice: String(Math.max(1, Math.round((product.basePrice + s.delta) * 100) / 100)),
    }));
  });
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (isDemoMode) {
      onClose();
      onRequireAuth();
      return;
    }

    const parsedBase = Number(basePrice);
    const validRows = sizeRows
      .map((r) => ({
        label: r.label.trim(),
        finalPrice: Number(r.finalPrice),
      }))
      .filter((r) => r.label.length > 0 && Number.isFinite(r.finalPrice) && r.finalPrice > 0);

    const computedBase =
      validRows.length > 1
        ? Math.min(...validRows.map((r) => r.finalPrice))
        : validRows.length === 1 && sizeRows.length === 1
        ? parsedBase
        : parsedBase;

    if (!name.trim() || !Number.isFinite(computedBase) || computedBase <= 0) {
      setError("Informe nome e preço válido.");
      return;
    }

    const normalizedSizes: ProductSizeOption[] =
      validRows.length > 1
        ? validRows.map((r) => ({
            label: r.label,
            delta: Math.round((r.finalPrice - computedBase) * 100) / 100,
          }))
        : [
            {
              label: sizeRows[0]?.label.trim() || "Padrão",
              delta: 0,
            },
          ];

    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          category,
          basePrice: computedBase,
          description: description.trim(),
          imageUrl,
          customizable,
          sizes: normalizedSizes,
        }),
      });
      const data = (await res.json()) as { product?: ProductDTO; error?: string };
      if (!res.ok || !data.product) {
        setError(data.error || "Não foi possível salvar o produto.");
        return;
      }
      onSaved(data.product);
      onClose();
    } catch {
      setError("Falha de conexão ao salvar.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (isDemoMode) {
      onClose();
      onRequireAuth();
      return;
    }
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error || "Não foi possível excluir.");
        return;
      }
      onDeleted(product.id);
      onClose();
    } catch {
      setError("Falha de conexão ao excluir.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <BottomSheetModal
      title="Editar produto"
      subtitle="Atualize nome, descrição, foto, tamanhos ou remova do cardápio."
      onClose={onClose}
      maxWidth="lg"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            disabled={deleting}
            onClick={handleDelete}
            className={`px-3.5 min-h-[44px] rounded-[10px] text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 transition-colors ${
              confirmDelete
                ? "bg-[var(--danger)] text-white"
                : "text-[var(--danger)] border border-[var(--danger)]/35 hover:bg-[var(--danger-soft)]"
            }`}
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>
              {deleting
                ? "Excluindo..."
                : confirmDelete
                ? "Confirmar exclusão"
                : "Excluir produto"}
            </span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-ghost px-4 min-h-[44px] rounded-[10px] text-xs font-bold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="btn-brand px-5 min-h-[44px] rounded-[10px] text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              {saving ? "Salvando..." : "Salvar alterações"}
            </button>
          </div>
        </div>
      }
    >
      <form onSubmit={handleSave} className="space-y-3.5">
        {error && (
          <div className="rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] text-[#991B1B] px-3.5 py-2 text-xs font-semibold">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
              Nome do produto
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field w-full px-3.5 min-h-[44px] rounded-xl text-xs sm:text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
              Categoria
            </label>
            <CustomSelect
              name="category"
              value={category}
              onChange={setCategory}
              ariaLabel="Categoria do produto"
              options={productCategories.map((c) => ({ value: c, label: c }))}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {sizeRows.length <= 1 && (
            <div>
              <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
                Preço (R$)
              </label>
              <input
                type="number"
                min="1"
                step="0.5"
                required
                value={basePrice}
                onChange={(e) => setBasePrice(e.target.value)}
                className="input-field w-full px-3.5 min-h-[44px] rounded-xl text-xs sm:text-sm font-bold tabular-nums"
              />
            </div>
          )}
          <div className={sizeRows.length > 1 ? "sm:col-span-2" : ""}>
            <ImageUploadField
              label="Foto do produto"
              value={imageUrl}
              onChange={setImageUrl}
              isDemoMode={isDemoMode}
              onRequireAuth={() => {
                onClose();
                onRequireAuth();
              }}
              presetOptions={PHOTO_OPTIONS}
              maxDimension={1200}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
            Descrição para a cliente
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="input-field w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label className="block text-xs font-bold text-[var(--ink-soft)]">
              {sizeRows.length > 1
                ? "Tamanhos e preço final de cada opção"
                : "Tamanho ou porção"}
            </label>
            <button
              type="button"
              onClick={() =>
                setSizeRows((prev) => [
                  ...prev,
                  {
                    label: "",
                    finalPrice: prev[prev.length - 1]?.finalPrice || basePrice || "100",
                  },
                ])
              }
              className="text-xs font-bold text-[var(--brand)] inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Adicionar tamanho</span>
            </button>
          </div>
          {sizeRows.length > 1 && (
            <div className="flex items-center gap-2 text-[11px] font-semibold text-[var(--ink-muted)] px-0.5">
              <span className="flex-1">Tamanho / Porção</span>
              <span className="w-28">Preço final</span>
              <span className="w-7" />
            </div>
          )}
          <div className="space-y-2">
            {sizeRows.map((s, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={s.label}
                  onChange={(e) =>
                    setSizeRows((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, label: e.target.value } : item
                      )
                    )
                  }
                  placeholder="Ex.: 2 kg (20 fatias)"
                  className="input-field flex-1 min-w-0 px-3 min-h-[42px] rounded-xl text-xs"
                />
                {sizeRows.length > 1 && (
                  <div className="flex items-center input-field w-28 rounded-xl overflow-hidden min-h-[42px] shrink-0">
                    <span className="px-2 text-[11px] font-bold text-[var(--ink-muted)] bg-[var(--surface-subtle)] py-2.5 border-r border-[var(--border-warm)]">
                      R$
                    </span>
                    <input
                      type="number"
                      min="1"
                      step="0.5"
                      value={s.finalPrice}
                      onChange={(e) =>
                        setSizeRows((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, finalPrice: e.target.value } : item
                          )
                        )
                      }
                      aria-label={`Preço final de ${s.label || `opção ${idx + 1}`}`}
                      className="bg-transparent px-2 py-2 min-h-[40px] text-xs font-bold tabular-nums w-full focus:outline-none"
                    />
                  </div>
                )}
                {sizeRows.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setSizeRows((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="p-2 text-[var(--ink-muted)] hover:text-[var(--danger)] cursor-pointer shrink-0"
                    aria-label="Remover tamanho"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2.5 min-h-[44px] px-3.5 rounded-xl surface-subtle cursor-pointer text-xs sm:text-sm font-medium text-[var(--ink)]">
          <input
            type="checkbox"
            checked={customizable}
            onChange={(e) => setCustomizable(e.target.checked)}
            className="w-4 h-4 accent-[var(--brand)]"
          />
          <span>Permitir que a cliente escolha massa e recheio</span>
        </label>
      </form>
    </BottomSheetModal>
  );
}
