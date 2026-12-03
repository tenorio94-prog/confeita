"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { CATEGORIES } from "@/lib/format";
import type { ProductDTO, ProductSizeOption } from "@/lib/types";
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
  isDemoMode: boolean;
  onClose: () => void;
  onSaved: (updated: ProductDTO) => void;
  onDeleted: (productId: string) => void;
  onRequireAuth: () => void;
}

export function EditProductModal({
  product,
  isDemoMode,
  onClose,
  onSaved,
  onDeleted,
  onRequireAuth,
}: EditProductModalProps) {
  const productCategories = CATEGORIES.filter((c) => c !== "Todos");
  const [name, setName] = useState(product.name);
  const [category, setCategory] = useState(product.category);
  const [basePrice, setBasePrice] = useState(String(product.basePrice));
  const [description, setDescription] = useState(product.description);
  const [imageUrl, setImageUrl] = useState(product.imageUrl);
  const [customizable, setCustomizable] = useState(product.customizable);
  const [sizes, setSizes] = useState<ProductSizeOption[]>(
    product.sizes.length > 0 ? product.sizes : [{ label: "Padrão", delta: 0 }]
  );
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

    const parsedPrice = Number(basePrice);
    if (!name.trim() || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setError("Informe nome e preço válido.");
      return;
    }

    const cleanSizes = sizes
      .map((s) => ({
        label: s.label.trim(),
        delta: Number.isFinite(Number(s.delta)) ? Number(s.delta) : 0,
      }))
      .filter((s) => s.label.length > 0);

    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          category,
          basePrice: parsedPrice,
          description: description.trim(),
          imageUrl,
          customizable,
          sizes: cleanSizes.length > 0 ? cleanSizes : [{ label: "Padrão", delta: 0 }],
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
          <div>
            <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
              Preço base (R$)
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
          <div>
            <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
              Foto do produto
            </label>
            <div className="flex items-center gap-2.5">
              <img
                src={imageUrl}
                alt="Prévia"
                className="w-11 h-11 rounded-xl object-cover ring-1 ring-black/5 shrink-0"
              />
              <CustomSelect
                name="imageUrl"
                value={imageUrl}
                onChange={setImageUrl}
                ariaLabel="Foto do produto"
                options={PHOTO_OPTIONS}
              />
            </div>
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
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold text-[var(--ink-soft)]">
              Tamanhos e acréscimos (R$)
            </label>
            <button
              type="button"
              onClick={() =>
                setSizes((prev) => [...prev, { label: "", delta: 0 }])
              }
              className="text-xs font-bold text-[var(--brand)] inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Adicionar tamanho</span>
            </button>
          </div>
          <div className="space-y-2">
            {sizes.map((s, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={s.label}
                  onChange={(e) =>
                    setSizes((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, label: e.target.value } : item
                      )
                    )
                  }
                  placeholder="Ex.: 2 kg (20 fatias)"
                  className="input-field flex-1 px-3 min-h-[40px] rounded-xl text-xs"
                />
                <input
                  type="number"
                  step="1"
                  value={s.delta}
                  onChange={(e) =>
                    setSizes((prev) =>
                      prev.map((item, i) =>
                        i === idx
                          ? { ...item, delta: Number(e.target.value || 0) }
                          : item
                      )
                    )
                  }
                  aria-label="Diferença de preço"
                  className="input-field w-24 px-3 min-h-[40px] rounded-xl text-xs font-bold tabular-nums"
                />
                {sizes.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setSizes((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="p-2 text-[var(--ink-muted)] hover:text-[var(--danger)] cursor-pointer"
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
