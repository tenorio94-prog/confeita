"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { formatBrPhoneInput } from "@/lib/format";
import type { CustomerDTO } from "@/lib/types";
import { BottomSheetModal } from "./ui/BottomSheetModal";
import { PtBrDateField } from "./ui/PtBrDateTimeFields";

interface NewCustomerModalProps {
  closeHref: string;
  onClose: () => void;
  isDemoMode?: boolean;
  onCreated?: (customer: CustomerDTO) => void;
  onRequireAuth?: () => void;
}

export function NewCustomerModal({
  closeHref,
  onClose,
  isDemoMode = false,
  onCreated,
  onRequireAuth,
}: NewCustomerModalProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [birthday, setBirthday] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isDemoMode) {
      onRequireAuth?.();
      return;
    }
    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    if (cleanName.length < 2 || cleanPhone.replace(/\D/g, "").length < 8) {
      setError("Informe nome e WhatsApp válidos com DDD.");
      return;
    }

    setError(null);
    setSaving(true);
    try {
      const tags = tagsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await fetch("/api/customers", {
        method: "POST",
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
        setError(data.error || "Não foi possível cadastrar a cliente.");
        return;
      }
      onCreated?.(data.customer);
      onClose();
    } catch {
      setError("Falha de conexão ao cadastrar cliente.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <BottomSheetModal
      title="Novo cliente"
      subtitle="Salve preferências, alergias e datas comemorativas."
      closeHref={closeHref}
      onClose={onClose}
      maxWidth="lg"
      formProps={{
        id: "new-customer-form",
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
            form="new-customer-form"
            disabled={saving}
            className="btn-brand px-5 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Salvando...</span>
              </>
            ) : (
              <span>Cadastrar cliente</span>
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
            Nome completo
          </label>
          <input
            type="text"
            name="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex.: Beatriz Almeida"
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
            name="phone"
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
            name="address"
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
          name="tags"
          value={tagsText}
          onChange={(e) => setTagsText(e.target.value)}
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
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Sabor favorito, alergias, melhor horário..."
          className="input-field w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm"
        />
      </div>
    </BottomSheetModal>
  );
}
