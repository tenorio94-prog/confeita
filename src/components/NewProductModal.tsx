"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import { DEFAULT_CATEGORIES } from "@/lib/tenant-config";
import type { ProductDTO } from "@/lib/types";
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

interface NewProductModalProps {
  closeHref: string;
  onClose: () => void;
  categories?: string[];
  initialCategory?: string;
  onCreated?: (product: ProductDTO) => void;
  isDemoMode?: boolean;
  onRequireAuth?: () => void;
}

export function NewProductModal({
  closeHref,
  onClose,
  categories,
  initialCategory,
  onCreated,
  isDemoMode = false,
  onRequireAuth,
}: NewProductModalProps) {
  const productCategories =
    categories && categories.length > 0 ? categories : DEFAULT_CATEGORIES;
  const startCategory =
    initialCategory && productCategories.includes(initialCategory)
      ? initialCategory
      : productCategories[0];
  const [name, setName] = useState("");
  const [category, setCategory] = useState(startCategory);
  const [basePrice, setBasePrice] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState(PHOTO_OPTIONS[0].value);
  const [customizable, setCustomizable] = useState(true);
  const [sizeRows, setSizeRows] = useState([{ label: "", finalPrice: "" }]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleCategoryChange(nextCat: string) {
    setCategory(nextCat);
    const isCakeOrKit =
      nextCat === "Bolos Decorados" || nextCat === "Kits Festa";
    setCustomizable(isCakeOrKit);
    if (nextCat === "Docinhos") setImageUrl("/images/brigadeiros-gourmet.jpg");
    else if (nextCat === "Sobremesas") setImageUrl("/images/torta-banoffee.jpg");
    else if (nextCat === "Kits Festa") setImageUrl("/images/kit-festa.jpg");
    else setImageUrl("/images/bolo-artesanal.jpg");
  }

  const sizePlaceholder =
    category === "Docinhos"
      ? "Ex.: 100 unidades (Cento)"
      : category === "Sobremesas"
      ? "Ex.: Travessa 1 kg"
      : category === "Kits Festa"
      ? "Ex.: Kit P (15 pessoas)"
      : "Ex.: 1,5 kg (15 fatias)";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isDemoMode) {
      onClose();
      onRequireAuth?.();
      return;
    }

    const parsedSinglePrice = Number(basePrice);
    const validMultiRows = sizeRows
      .map((r) => ({
        label: r.label.trim(),
        finalPrice: Number(r.finalPrice),
      }))
      .filter(
        (r) =>
          r.label.length > 0 &&
          Number.isFinite(r.finalPrice) &&
          r.finalPrice > 0
      );

    const computedBase =
      sizeRows.length > 1
        ? validMultiRows.length > 0
          ? Math.min(...validMultiRows.map((r) => r.finalPrice))
          : NaN
        : parsedSinglePrice;

    if (!name.trim() || !Number.isFinite(computedBase) || computedBase <= 0) {
      setError("Informe o nome e um preço válido para o produto.");
      return;
    }

    const sizes =
      sizeRows.length > 1 && validMultiRows.length > 0
        ? validMultiRows.map((r) => ({
            label: r.label,
            delta: Math.round((r.finalPrice - computedBase) * 100) / 100,
          }))
        : [
            {
              label: sizeRows[0]?.label.trim() || "Padrão",
              delta: 0,
            },
          ];

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          category,
          description: description.trim(),
          imageUrl,
          basePrice: computedBase,
          customizable,
          sizes,
        }),
      });
      const data = (await res.json()) as { product?: ProductDTO; error?: string };
      if (!res.ok) {
        setError(data.error || "Não foi possível adicionar o produto.");
        return;
      }
      if (onCreated && data.product) {
        onCreated(data.product);
        onClose();
        return;
      }
      window.location.href = "/painel?tab=menu&notice=Produto+adicionado+ao+card%C3%A1pio!";
    } catch {
      setError("Falha de conexão ao salvar produto.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <BottomSheetModal
      title="Novo produto"
      subtitle="Cadastre um novo doce para aparecer no seu cardápio online."
      closeHref={closeHref}
      onClose={onClose}
      maxWidth="lg"
      footer={
        <div className="flex justify-end gap-2">
          <Link
            href={closeHref}
            onClick={onClose}
            className="btn-ghost px-4 min-h-[44px] rounded-[10px] text-xs font-bold cursor-pointer inline-flex items-center"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            form="new-product-form"
            disabled={submitting}
            className="btn-brand px-5 min-h-[44px] rounded-[10px] text-xs font-bold cursor-pointer disabled:opacity-60"
          >
            {submitting ? "Salvando..." : "Adicionar ao cardápio"}
          </button>
        </div>
      }
    >
      <form id="new-product-form" onSubmit={handleSubmit} className="space-y-3.5">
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
              placeholder="Ex.: Bolo Red Velvet"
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
              onChange={handleCategoryChange}
              ariaLabel="Categoria do produto"
              options={productCategories.map((c) => ({ value: c, label: c }))}
            />
          </div>
        </div>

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
              placeholder="Ex.: 145"
              className="input-field w-full px-3.5 min-h-[44px] rounded-xl text-xs sm:text-sm font-bold tabular-nums"
            />
          </div>
        )}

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
                setSizeRows((prev) =>
                  prev.length === 1
                    ? [
                        { label: prev[0].label, finalPrice: basePrice || "" },
                        { label: "", finalPrice: "" },
                      ]
                    : [...prev, { label: "", finalPrice: "" }]
                )
              }
              className="text-xs font-bold text-[var(--brand)] inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Adicionar outro tamanho</span>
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
                  placeholder={sizePlaceholder}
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
                      placeholder="140"
                      aria-label={`Preço final da opção ${idx + 1}`}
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

        <ImageUploadField
          label="Foto do produto"
          value={imageUrl}
          onChange={setImageUrl}
          isDemoMode={isDemoMode}
          onRequireAuth={() => {
            onClose();
            onRequireAuth?.();
          }}
          presetOptions={PHOTO_OPTIONS}
          maxDimension={1200}
        />

        <div>
          <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
            Descrição para a cliente
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Massa, recheios e detalhes de acabamento..."
            className="input-field w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm"
          />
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
