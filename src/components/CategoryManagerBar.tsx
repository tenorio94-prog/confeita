"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  FolderPlus,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import type { ProductDTO, TenantDTO } from "@/lib/types";

interface CategoryManagerBarProps {
  categories: string[];
  products: ProductDTO[];
  isDemoMode: boolean;
  onUpdated: (
    updatedTenant: TenantDTO,
    categoryRename?: { from: string; to: string }
  ) => void;
  onNotice: (msg: string) => void;
  onRequireAuth: () => void;
}

export function CategoryManagerBar({
  categories,
  products,
  isDemoMode,
  onUpdated,
  onNotice,
  onRequireAuth,
}: CategoryManagerBarProps) {
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [editingCat, setEditingCat] = useState<string | null>(null);
  const [renameText, setRenameText] = useState("");
  const [deletingCat, setDeletingCat] = useState<string | null>(null);
  const [moveToCat, setMoveToCat] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  function countProducts(cat: string): number {
    return products.filter((p) => p.category === cat).length;
  }

  async function callApi(
    payload: Record<string, unknown>,
    successNotice: string,
    categoryRename?: { from: string; to: string }
  ) {
    if (isDemoMode) {
      onRequireAuth();
      return false;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        tenant?: TenantDTO;
        error?: string;
      };
      if (!res.ok || !data.tenant) {
        setError(data.error || "Não foi possível atualizar categorias.");
        return false;
      }
      onUpdated(data.tenant, categoryRename);
      onNotice(successNotice);
      return true;
    } catch {
      setError("Falha de conexão ao salvar categoria.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const clean = newName.trim();
    if (clean.length < 2) {
      setError("Digite pelo menos 2 letras para a categoria.");
      return;
    }
    const ok = await callApi(
      { action: "create", name: clean },
      `Categoria "${clean}" criada!`
    );
    if (ok) {
      setNewName("");
      setCreating(false);
    }
  }

  async function handleRename(oldName: string) {
    const clean = renameText.trim();
    if (clean.length < 2) {
      setError("Digite pelo menos 2 letras.");
      return;
    }
    if (clean === oldName) {
      setEditingCat(null);
      return;
    }
    const ok = await callApi(
      { action: "rename", oldName, newName: clean },
      `Categoria renomeada para "${clean}".`,
      { from: oldName, to: clean }
    );
    if (ok) {
      setEditingCat(null);
    }
  }

  async function handleMoveCategory(idx: number, dir: -1 | 1) {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= categories.length) return;
    const reordered = [...categories];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(nextIdx, 0, moved);
    await callApi(
      { action: "reorder", categories: reordered },
      "Ordem das categorias atualizada."
    );
  }

  async function handleDelete(cat: string) {
    const count = countProducts(cat);
    const others = categories.filter((c) => c !== cat);

    if (count > 0 && others.length === 0) {
      setError(
        "Crie outra categoria antes de apagar esta, para não perder seus produtos."
      );
      return;
    }

    if (count > 0 && deletingCat !== cat) {
      setDeletingCat(cat);
      setMoveToCat(others[0] || "");
      setError(null);
      return;
    }

    const targetMove = count > 0 ? moveToCat || others[0] : undefined;
    const ok = await callApi(
      {
        action: "delete",
        name: cat,
        ...(targetMove ? { moveTo: targetMove } : {}),
      },
      targetMove
        ? `Categoria "${cat}" apagada e produtos movidos para "${targetMove}".`
        : `Categoria "${cat}" apagada.`,
      targetMove ? { from: cat, to: targetMove } : undefined
    );
    if (ok) {
      setDeletingCat(null);
    }
  }

  return (
    <div className="rounded-2xl bg-[var(--bg-page)] border border-[var(--border-warm)] p-3.5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold text-[var(--ink)]">
            Categorias do seu cardápio
          </p>
          <p className="text-[11px] text-[var(--ink-muted)]">
            Crie, renomeie, ordene ou apague as abas que aparecem na sua loja.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="sm:hidden btn-ghost px-3 min-h-[38px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1"
          >
            <span>Gerenciar ({categories.length})</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-150 ${
                mobileOpen ? "rotate-180" : ""
              }`}
            />
          </button>
          {!creating && (
            <button
              type="button"
              onClick={() => {
                if (isDemoMode) {
                  onRequireAuth();
                  return;
                }
                setMobileOpen(true);
                setCreating(true);
                setError(null);
              }}
              className="btn-ghost px-3 min-h-[38px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
            >
              <FolderPlus className="w-3.5 h-3.5 text-[var(--brand)]" />
              <span>Nova categoria</span>
            </button>
          )}
        </div>
      </div>

      <div className={mobileOpen ? "space-y-3" : "hidden sm:block space-y-3"}>

      {error && (
        <div className="rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] text-[#991B1B] px-3 py-2 text-xs font-semibold">
          {error}
        </div>
      )}

      {creating && (
        <form onSubmit={handleCreate} className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Ex.: Bolos no Pote, Páscoa, Salgados..."
            maxLength={40}
            autoFocus
            className="input-field flex-1 min-w-[180px] px-3 min-h-[40px] rounded-xl text-xs"
          />
          <button
            type="submit"
            disabled={busy}
            className="btn-brand px-3.5 min-h-[40px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1 disabled:opacity-60"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Criar</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setCreating(false);
              setNewName("");
              setError(null);
            }}
            className="btn-ghost px-3 min-h-[40px] rounded-xl text-xs font-bold cursor-pointer"
          >
            Cancelar
          </button>
        </form>
      )}

      <div className="rounded-xl bg-[var(--surface)] border border-[var(--border-warm)] divide-y divide-[var(--border-warm)]">
        {categories.map((cat, idx) => {
          const count = countProducts(cat);
          const isEditing = editingCat === cat;
          const isDeleting = deletingCat === cat;
          const otherCats = categories.filter((c) => c !== cat);

          return (
            <div
              key={cat}
              className="px-3.5 py-2.5 space-y-2"
            >
              {isEditing ? (
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={renameText}
                    onChange={(e) => setRenameText(e.target.value)}
                    maxLength={40}
                    className="input-field flex-1 min-w-[150px] px-2.5 min-h-[38px] rounded-lg text-xs font-semibold"
                  />
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleRename(cat)}
                    className="btn-brand px-3 min-h-[38px] rounded-lg text-xs font-bold cursor-pointer inline-flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Salvar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingCat(null)}
                    className="btn-ghost px-2.5 min-h-[38px] rounded-lg text-xs cursor-pointer"
                    aria-label="Cancelar renomear"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0 flex items-center gap-2">
                    <span className="text-xs font-bold text-[var(--ink)] truncate">
                      {cat}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--surface-subtle)] text-[var(--ink-muted)] tabular-nums shrink-0">
                      {count} {count === 1 ? "item" : "itens"}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={busy || idx === 0}
                      onClick={() => handleMoveCategory(idx, -1)}
                      aria-label={`Subir ${cat}`}
                      className="w-8 h-8 rounded-lg hover:bg-[var(--surface-subtle)] inline-flex items-center justify-center text-[var(--ink-muted)] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={busy || idx === categories.length - 1}
                      onClick={() => handleMoveCategory(idx, 1)}
                      aria-label={`Descer ${cat}`}
                      className="w-8 h-8 rounded-lg hover:bg-[var(--surface-subtle)] inline-flex items-center justify-center text-[var(--ink-muted)] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        setEditingCat(cat);
                        setRenameText(cat);
                        setDeletingCat(null);
                      }}
                      aria-label={`Renomear ${cat}`}
                      className="w-8 h-8 rounded-lg hover:bg-[var(--surface-subtle)] inline-flex items-center justify-center text-[var(--ink-soft)] cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleDelete(cat)}
                      aria-label={`Apagar ${cat}`}
                      className="w-8 h-8 rounded-lg hover:bg-[#FEE2E2] inline-flex items-center justify-center text-[var(--ink-muted)] hover:text-[#991B1B] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {isDeleting && otherCats.length > 0 && (
                <div className="pt-2 border-t border-[var(--border-warm)] flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-[var(--ink-soft)] font-medium">
                    Mover {count} {count === 1 ? "produto" : "produtos"} para:
                  </span>
                  <select
                    value={moveToCat || otherCats[0]}
                    onChange={(e) => setMoveToCat(e.target.value)}
                    className="input-field px-2.5 min-h-[36px] rounded-lg text-xs font-semibold"
                  >
                    {otherCats.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleDelete(cat)}
                    className="px-3 min-h-[36px] rounded-lg bg-[#991B1B] text-white text-xs font-bold cursor-pointer"
                  >
                    Mover e apagar
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingCat(null)}
                    className="btn-ghost px-2.5 min-h-[36px] rounded-lg text-xs font-bold cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
      </div>
    </div>
  );
}
