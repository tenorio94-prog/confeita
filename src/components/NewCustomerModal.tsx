"use client";

import Link from "next/link";
import { X } from "lucide-react";

interface NewCustomerModalProps {
  closeHref: string;
  onClose: () => void;
}

export function NewCustomerModal({
  closeHref,
  onClose,
}: NewCustomerModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto">
      <form
        method="POST"
        action="/api/actions"
        className="surface-card w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl max-h-[92vh] overflow-y-auto p-5 sm:p-6 space-y-4 shadow-2xl"
      >
        <input type="hidden" name="intent" value="create_customer" />
        <input type="hidden" name="returnTo" value={closeHref} />

        <div className="flex items-center justify-between pb-3 border-b border-[var(--border-warm)]">
          <div>
            <h2 className="font-display text-xl font-semibold">Novo Cliente</h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Salve preferências, alergias e datas comemorativas.
            </p>
          </div>
          <Link
            href={closeHref}
            onClick={onClose}
            className="btn-ghost p-2 rounded-xl cursor-pointer inline-flex items-center justify-center"
            aria-label="Fechar"
          >
            <X className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-1">
              Nome completo
            </label>
            <input
              type="text"
              name="name"
              required
              placeholder="Ex.: Beatriz Almeida"
              className="input-field w-full px-3 py-2 rounded-xl text-xs sm:text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-1">
              WhatsApp
            </label>
            <input
              type="text"
              name="phone"
              required
              placeholder="(11) 99999-9999"
              className="input-field w-full px-3 py-2 rounded-xl text-xs sm:text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-1">
              Endereço padrão
            </label>
            <input
              type="text"
              name="address"
              placeholder="Rua, número e bairro"
              className="input-field w-full px-3 py-2 rounded-xl text-xs sm:text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-1">
              Aniversário (opcional)
            </label>
            <input
              type="date"
              name="birthday"
              className="input-field w-full px-3 py-2 rounded-xl text-xs sm:text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-1">
            Tags (separadas por vírgula)
          </label>
          <input
            type="text"
            name="tags"
            placeholder="VIP, Sem Lactose, Corporativo"
            className="input-field w-full px-3 py-2 rounded-xl text-xs sm:text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-1">
            Preferências e observações
          </label>
          <textarea
            name="notes"
            rows={2}
            placeholder="Sabor favorito, alergias, melhor horário..."
            className="input-field w-full px-3 py-2 rounded-xl text-xs sm:text-sm"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Link
            href={closeHref}
            onClick={onClose}
            className="btn-ghost px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            className="btn-brand px-5 py-2 rounded-xl text-xs font-semibold cursor-pointer"
          >
            Cadastrar Cliente
          </button>
        </div>
      </form>
    </div>
  );
}
