"use client";

import { useState } from "react";
import { AlertTriangle, Eye, EyeOff, Loader2, ShieldCheck, Trash2 } from "lucide-react";
import type { AuthUserDTO } from "@/lib/types";
import { BottomSheetModal } from "./ui/BottomSheetModal";

interface AccountSettingsModalProps {
  user: AuthUserDTO;
  onUpdated: (updated: AuthUserDTO, message: string) => void;
  onClose: () => void;
}

export function AccountSettingsModal({
  user,
  onUpdated,
  onClose,
}: AccountSettingsModalProps) {
  const [name, setName] = useState(user.name || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dangerOpen, setDangerOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function handleDeleteAccount() {
    setDeleteError(null);
    if (user.hasPassword && !deletePassword) {
      setDeleteError("Informe sua senha atual para excluir a conta.");
      return;
    }
    if (!user.hasPassword && deleteConfirmText.trim().toUpperCase() !== "EXCLUIR") {
      setDeleteError('Digite "EXCLUIR" para confirmar a exclusão.');
      return;
    }
    setDeleting(true);
    try {
      const res = await fetch("/api/auth/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          user.hasPassword
            ? { currentPassword: deletePassword }
            : { confirmation: deleteConfirmText.trim() }
        ),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setDeleteError(data.error || "Não foi possível excluir sua conta agora.");
        return;
      }
      window.location.assign("/?notice=Conta+excluida+com+sucesso");
    } catch {
      setDeleteError("Falha de conexão ao excluir conta.");
    } finally {
      setDeleting(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      setError("Informe seu nome (mínimo 2 letras).");
      return;
    }
    if (newPassword && newPassword.length < 6) {
      setError("A nova senha deve ter pelo menos 6 caracteres.");
      return;
    }
    if (newPassword && user.hasPassword && !currentPassword) {
      setError("Informe sua senha atual para definir uma nova senha.");
      return;
    }

    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/auth/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          ...(newPassword
            ? {
                ...(user.hasPassword ? { currentPassword } : {}),
                newPassword,
              }
            : {}),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        user?: AuthUserDTO;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.user) {
        setError(data.error || "Não foi possível salvar agora.");
        return;
      }
      onUpdated(data.user, data.message || "Dados da conta atualizados!");
      onClose();
    } catch {
      setError("Falha de conexão. Tente novamente.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <BottomSheetModal
      title="Minha conta"
      subtitle="Atualize seu nome de acesso ou sua senha."
      onClose={onClose}
      maxWidth="md"
      formProps={{
        id: "account-settings-form",
        onSubmit: handleSubmit,
      }}
      footer={
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="btn-ghost px-4 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            form="account-settings-form"
            disabled={saving}
            className="btn-brand px-5 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-2 disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Salvando...</span>
              </>
            ) : (
              <span>Salvar alterações</span>
            )}
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        {/* E-mail e tipo de acesso */}
        <div className="rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border-warm)] p-3.5 space-y-1.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--ink-muted)]">
              E-mail da conta
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--surface)] border border-[var(--border-warm)] text-[10px] font-semibold text-[var(--ink-soft)]">
              <ShieldCheck className="w-3 h-3 text-[#1F5B40]" />
              {user.hasPassword
                ? "Acesso por e-mail e senha"
                : "Conta Google · sem senha definida"}
            </span>
          </div>
          <p className="text-sm font-semibold text-[var(--ink)] break-all">
            {user.email}
          </p>
        </div>

        {/* Nome */}
        <div>
          <label
            htmlFor="account-name-input"
            className="block text-xs font-bold text-[var(--ink-soft)] mb-1"
          >
            Seu nome
          </label>
          <input
            id="account-name-input"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex.: Marina Oliveira"
            className="input-field w-full px-3.5 min-h-[44px] rounded-xl text-sm"
          />
        </div>

        {/* Senha opcional */}
        <div className="pt-2 border-t border-[var(--border-warm)] space-y-3">
          <div className="space-y-1">
            <p className="text-xs font-bold text-[var(--ink)]">
              {user.hasPassword
                ? "Alterar senha (opcional)"
                : "Definir uma senha (opcional)"}
            </p>
            {!user.hasPassword && (
              <p className="text-[11px] text-[var(--ink-muted)] leading-relaxed">
                Você entrou com Google. Defina uma senha abaixo se quiser também
                entrar usando seu e-mail.
              </p>
            )}
          </div>

          {user.hasPassword && (
            <div>
              <label
                htmlFor="account-current-pw"
                className="block text-xs font-bold text-[var(--ink-soft)] mb-1"
              >
                Senha atual
              </label>
              <div className="relative">
                <input
                  id="account-current-pw"
                  type={showCurrent ? "text" : "password"}
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••"
                  className="input-field w-full pl-3.5 pr-12 min-h-[44px] rounded-xl text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent((v) => !v)}
                  aria-label={showCurrent ? "Esconder senha" : "Mostrar senha"}
                  className="absolute right-1 top-1/2 -translate-y-1/2 w-11 h-11 rounded-lg flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  {showCurrent ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="account-new-pw"
              className="block text-xs font-bold text-[var(--ink-soft)] mb-1"
            >
              Nova senha (mínimo 6 caracteres)
            </label>
            <div className="relative">
              <input
                id="account-new-pw"
                type={showNew ? "text" : "password"}
                autoComplete="new-password"
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Deixe em branco para manter"
                className="input-field w-full pl-3.5 pr-12 min-h-[44px] rounded-xl text-sm"
              />
              <button
                type="button"
                onClick={() => setShowNew((v) => !v)}
                aria-label={showNew ? "Esconder senha" : "Mostrar senha"}
                className="absolute right-1 top-1/2 -translate-y-1/2 w-11 h-11 rounded-lg flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                {showNew ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] text-[#991B1B] px-3.5 py-2.5 text-xs font-semibold">
            {error}
          </div>
        )}

        {/* Zona de perigo (LGPD Art. 18) */}
        <div className="pt-3 border-t border-[var(--border-warm)] space-y-2.5">
          <button
            type="button"
            onClick={() => {
              setDangerOpen((v) => !v);
              setDeleteError(null);
            }}
            className="text-xs font-bold text-[#991B1B] hover:underline cursor-pointer inline-flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>
              {dangerOpen ? "Ocultar exclusão de conta" : "Excluir minha conta (LGPD)"}
            </span>
          </button>

          {dangerOpen && (
            <div className="rounded-2xl bg-[#FEE2E2]/60 border border-[#FCA5A5] p-3.5 space-y-3">
              <div className="flex items-start gap-2 text-xs text-[#991B1B]">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong>Ação irreversível:</strong> apaga sua confeitaria,
                  cardápio, clientes, fotos e pedidos cadastrados.
                </p>
              </div>
              {user.hasPassword ? (
                <input
                  type="password"
                  value={deletePassword}
                  onChange={(e) => setDeletePassword(e.target.value)}
                  placeholder="Digite sua senha atual para confirmar"
                  className="input-field w-full px-3 min-h-[40px] rounded-xl text-xs bg-white"
                />
              ) : (
                <input
                  type="text"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  placeholder='Digite "EXCLUIR" para confirmar'
                  className="input-field w-full px-3 min-h-[40px] rounded-xl text-xs bg-white"
                />
              )}
              {deleteError && (
                <p className="text-xs font-semibold text-[#991B1B]">{deleteError}</p>
              )}
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteAccount}
                className="w-full min-h-[40px] rounded-xl bg-[#991B1B] text-white text-xs font-bold hover:opacity-90 cursor-pointer inline-flex items-center justify-center gap-1.5 disabled:opacity-60"
              >
                {deleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Excluindo conta...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Excluir minha conta definitivamente</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </BottomSheetModal>
  );
}
