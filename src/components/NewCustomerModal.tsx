"use client";

import Link from "next/link";
import { BottomSheetModal } from "./ui/BottomSheetModal";
import { PtBrDateField } from "./ui/PtBrDateTimeFields";

interface NewCustomerModalProps {
  closeHref: string;
  onClose: () => void;
}

export function NewCustomerModal({
  closeHref,
  onClose,
}: NewCustomerModalProps) {
  return (
    <BottomSheetModal
      title="Novo cliente"
      subtitle="Salve preferências, alergias e datas comemorativas."
      closeHref={closeHref}
      onClose={onClose}
      maxWidth="lg"
      formProps={{
        action: "/api/actions",
        method: "POST",
        hiddenInputs: {
          intent: "create_customer",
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
            Cadastrar cliente
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
            Nome completo
          </label>
          <input
            type="text"
            name="name"
            required
            placeholder="Ex.: Beatriz Almeida"
            className="input-field w-full px-3.5 min-h-[44px] rounded-xl text-xs sm:text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
            WhatsApp
          </label>
          <input
            type="text"
            name="phone"
            required
            placeholder="(11) 99999-9999"
            className="input-field w-full px-3.5 min-h-[44px] rounded-xl text-xs sm:text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
            Endereço padrão
          </label>
          <input
            type="text"
            name="address"
            placeholder="Rua, número e bairro"
            className="input-field w-full px-3.5 min-h-[44px] rounded-xl text-xs sm:text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
            Aniversário (opcional)
          </label>
          <PtBrDateField name="birthday" placeholder="DD/MM/AAAA" />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
          Tags (separadas por vírgula)
        </label>
        <input
          type="text"
          name="tags"
          placeholder="VIP, Sem Lactose, Corporativo"
          className="input-field w-full px-3.5 min-h-[44px] rounded-xl text-xs sm:text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
          Preferências e observações
        </label>
        <textarea
          name="notes"
          rows={2}
          placeholder="Sabor favorito, alergias, melhor horário..."
          className="input-field w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm"
        />
      </div>
    </BottomSheetModal>
  );
}
