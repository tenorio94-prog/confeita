"use client";

import { useState } from "react";
import Link from "next/link";
import { CATEGORIES } from "@/lib/format";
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
}

export function NewProductModal({
  closeHref,
  onClose,
}: NewProductModalProps) {
  const [imageUrl, setImageUrl] = useState(PHOTO_OPTIONS[0].value);
  const productCategories = CATEGORIES.filter((c) => c !== "Todos");

  return (
    <BottomSheetModal
      title="Novo produto"
      subtitle="Cadastre um novo doce para aparecer na vitrine online."
      closeHref={closeHref}
      onClose={onClose}
      maxWidth="lg"
      formProps={{
        action: "/api/actions",
        method: "POST",
        hiddenInputs: {
          intent: "create_product",
          returnTo: closeHref,
        },
      }}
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
            className="btn-brand px-5 min-h-[44px] rounded-[10px] text-xs font-bold cursor-pointer"
          >
            Adicionar ao cardápio
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
            Nome do produto
          </label>
          <input
            type="text"
            name="name"
            required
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
            defaultValue={productCategories[0]}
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
            name="basePrice"
            min="1"
            step="1"
            defaultValue={145}
            required
            className="input-field w-full px-3.5 min-h-[44px] rounded-xl text-xs sm:text-sm font-bold tabular-nums"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
            Tamanho ou porção padrão
          </label>
          <input
            type="text"
            name="sizeLabel"
            defaultValue="1,5 kg (15 fatias)"
            className="input-field w-full px-3.5 min-h-[44px] rounded-xl text-xs sm:text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
          Foto ilustrativa
        </label>
        <div className="flex items-center gap-3">
          <img
            src={imageUrl}
            alt="Prévia do produto"
            className="w-12 h-12 rounded-xl object-cover ring-1 ring-black/5 shrink-0"
          />
          <CustomSelect
            name="imageUrl"
            value={imageUrl}
            onChange={setImageUrl}
            ariaLabel="Foto ilustrativa"
            options={PHOTO_OPTIONS}
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
          Descrição para a cliente
        </label>
        <textarea
          name="description"
          rows={2}
          placeholder="Massa, recheios e detalhes de acabamento..."
          className="input-field w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm"
        />
      </div>

      <label className="flex items-center gap-2.5 min-h-[44px] px-3.5 rounded-xl surface-subtle cursor-pointer text-xs sm:text-sm font-medium text-[var(--ink)]">
        <input
          type="checkbox"
          name="customizable"
          defaultChecked
          className="w-4 h-4 accent-[var(--brand)]"
        />
        <span>Permitir que a cliente escolha massa e recheio</span>
      </label>
    </BottomSheetModal>
  );
}
