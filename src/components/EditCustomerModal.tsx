"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { formatBrPhoneInput } from "@/lib/format";
import type { CustomerDTO } from "@/lib/types";
import { BottomSheetModal } from "./ui/BottomSheetModal";
import { PtBrDateField } from "./ui/PtBrDateTimeFields";

interface EditCustomerModalProps {
  customer: CustomerDTO;
  orderCount: number;
  isDemoMode?: boolean;
  onSaved: (updated: CustomerDTO) => void;
  onDeleted: (customerId: string, deletedOrderCount: number) => void;
  onRequireAuth?: () => void;
  onClose: () => void;
}

export function EditCustomerModal({
  customer,
  orderCount,
  isDemoMode = false,
  onSaved,
  onDeleted,
  onRequireAuth,
  onClose,
}: EditCustomerModalProps) {
  const [name, setName] = useState(customer.name);
  const [phone, setPhone] = useState(formatBrPhoneInput(customer.phone) || customer.phone);
  const [address, setAddress] = useState(customer.address || "");
  const [birthday, setBirthday] = useState(customer.birthday || "");
  const [tagsText, setTagsText] = useState((customer.tags || []).join(", "));
  const [notes, setNotes] = useState(customer.notes || "");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (isDemoMode) {
      onRequireAuth?.();
      return;
    }
    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    if (cleanName.length < 2 || cleanPhone.replace(/\D/g, "").length < 8) {
      setError("Informe nome e WhatsApp válidos.");
      return;
    }

    setError(null);
    setSaving(true);
    try {
      const tags = tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 15);
      const res = await fetch(`/api/customers/${customer.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cleanName,
          phone: cleanPhone,
          address: address.trim(),
          birthday: birthday.trim(),
          tags,
          notes: notes.trim(),
        }),
      });
      const data = (await res.json()) as { customer?: CustomerDTO; error?: string };
      if (!res.ok || !data.customer) {
        setError(data.error || "Não foi possível atualizar a cliente.");
        return;
      }
      onSaved(data.customer);
      onClose();
    } catch {
      setError("Falha de conexão ao salvar.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (isDemoMode) {
      onRequireAuth?.();
      return;
    }
    setError(null);
    setDeleting(true);
    try {
      const url = `/api/customers/${customer.id}${orderCount > 0 ? "?force=1" : ""}`;
      const res = await fetch(url, { method: "DELETE" });
      const data = (await res.json()) as {
        deleted?: boolean;
        deletedOrderCount?: number;
        error?: string;
      };
      if (!res.ok || !data.deleted) {
        setError(data.error || "Não foi possível excluir a cliente.");
        return;
      }
      onDeleted(customer.id, data.deletedOrderCount ?? 0);
      onClose();
    } catch {
      setError("Falha de conexão ao excluir.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <BottomSheetModal
      title="Editar cliente"
      subtitle="Atualize contato, endereço, aniversário ou alergias."
      onClose={onClose}
      maxWidth="lg"
      formProps={{
        id: "edit-customer-form",
        onSubmit: handleSave,
      }}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          {isDemoMode ? (
            <span className="text-[11px] text-[var(--ink-muted)]">
              Cliente de exemplo
            </span>
          ) : confirmingDelete ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="px-3.5 min-h-[44px] rounded-xl text-xs font-bold bg-[var(--danger)] text-white hover:opacity-90 cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-60"
              >
                {deleting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                <span>
                  {orderCount > 0
                    ? `Apagar cliente e ${orderCount} pedido(s)`
                    : "Confirmar exclusão"}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                className="btn-ghost px-3 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              className="px-3.5 min-h-[44px] rounded-xl text-xs font-bold text-[var(--danger)] border border-[var(--danger)]/35 hover:bg-[var(--danger-soft)] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Excluir</span>
            </button>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-ghost px-4 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer"
            >
              Fechar
            </button>
            <button
              type="submit"
              form="edit-customer-form"
              disabled={saving}
              className="btn-brand px-5 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Salvando...</span>
                </>
              ) : (
                <span>Salvar alterações</span>
              )}
            </button>
          </div>
        </div>
      }
    >
      {confirmingDelete && orderCount > 0 && (
        <div className="rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] text-[#991B1B] px-3.5 py-2.5 text-xs font-semibold">
          Atenção: esta cliente possui {orderCount}{" "}
          {orderCount === 1 ? "pedido no histórico" : "pedidos no histórico"}.
          Excluir a cliente apagará também esses pedidos.
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] text-[#991B1B] px-3.5 py-2.5 text-xs font-semibold">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
            Nome completo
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
            WhatsApp
          </label>
          <input
            type="tel"
            inputMode="tel"
            required
            value={phone}
            onChange={(e) => setPhone(formatBrPhoneInput(e.target.value))}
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
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Rua, número e bairro"
            className="input-field w-full px-3.5 min-h-[44px] rounded-xl text-xs sm:text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
            Aniversário (opcional)
          </label>
          <PtBrDateField
            name="birthday"
            value={birthday}
            onChangeISO={setBirthday}
            placeholder="DD/MM/AAAA"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
          Tags (separadas por vírgula)
        </label>
        <input
          type="text"
          value={tagsText}
          onChange={(e) => setTagsText(e.target.value)}
          placeholder="VIP, Sem Lactose, Corporativo"
          className="input-field w-full px-3.5 min-h-[44px] rounded-xl text-xs sm:text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
          Preferências, alergias e observações
        </label>
        <textarea
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Sabor favorito, alergias, melhor horário..."
          className="input-field w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm"
        />
      </div>
    </BottomSheetModal>
  );
}
