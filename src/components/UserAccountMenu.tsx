"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ChevronsUpDown,
  Crown,
  LogIn,
  LogOut,
  MessageCircle,
  SlidersHorizontal,
  User,
  UserCog,
  UserPlus,
} from "lucide-react";
import { formatTrialEndShortBR } from "@/lib/promo-coupons";
import { buildSupportWhatsAppUrl } from "@/lib/site";
import { getStoreInitials } from "@/lib/tenant-config";
import type { AuthUserDTO, BillingSummaryDTO, TenantDTO } from "@/lib/types";
import { BottomSheetModal } from "./ui/BottomSheetModal";

interface UserAccountMenuProps {
  variant: "sidebar" | "mobile-avatar";
  user: AuthUserDTO | null;
  tenant: TenantDTO;
  billing: BillingSummaryDTO;
  isDemoMode: boolean;
  onOpenPlan: () => void;
  onOpenAccount: () => void;
  onOpenStoreSettings: () => void;
  onOpenAuth?: () => void;
  onLogout: () => void;
}

function getUserInitials(name: string | undefined, fallbackName: string): string {
  const clean = (name || "").trim();
  if (!clean) return getStoreInitials(fallbackName);
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ""}${parts[parts.length - 1][0] || ""}`.toUpperCase();
}

export function UserAccountMenu({
  variant,
  user,
  tenant,
  billing,
  isDemoMode,
  onOpenPlan,
  onOpenAccount,
  onOpenStoreSettings,
  onOpenAuth,
  onLogout,
}: UserAccountMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const trialEndShort = formatTrialEndShortBR(billing.trialEndsAt);
  const isPaidActive =
    !isDemoMode && billing.isUnlimited && billing.planStatus !== "trialing";
  const isPromoTrial =
    !isDemoMode && billing.isUnlimited && billing.planStatus === "trialing";

  const planBadgeText = isDemoMode
    ? "Modo demonstração"
    : isPromoTrial
    ? trialEndShort
      ? `Pro grátis até ${trialEndShort}`
      : "Pro grátis"
    : isPaidActive
    ? "Plano Profissional"
    : `Plano Grátis · ${billing.monthlyOrderCount}/${billing.monthlyOrderLimit}`;

  const planSubText = isDemoMode
    ? "Seus testes ficam apenas neste aparelho."
    : isPromoTrial
    ? "Pedidos ilimitados liberados — sem cobrança automática."
    : isPaidActive
    ? "Pedidos ilimitados e cardápio personalizado ativos."
    : billing.isAtLimit
    ? "Limite mensal atingido — assine para liberar novos pedidos."
    : `${billing.monthlyOrderCount} de ${billing.monthlyOrderLimit} pedidos em ${billing.monthLabel}.`;

  const initials = getUserInitials(user?.name, tenant.name);

  useEffect(() => {
    if (!open || variant !== "sidebar") return;
    function handleOutside(e: MouseEvent | TouchEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [open, variant]);

  function runAndClose(fn: () => void) {
    setOpen(false);
    fn();
  }

  const menuContent = (
    <div className="space-y-1">
      {/* Resumo da conta / plano */}
      <div className="rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-warm)] px-3 py-2.5 space-y-1 mb-1.5">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
              isDemoMode
                ? "bg-[var(--surface)] text-[var(--ink-soft)] border border-[var(--border-warm)]"
                : billing.isUnlimited
                ? "bg-[#E6F3EC] text-[#1F5B40]"
                : "bg-[var(--brand-soft)] text-[var(--brand)]"
            }`}
          >
            <Crown className="w-3 h-3" />
            <span>{planBadgeText}</span>
          </span>
        </div>
        <p className="text-[11px] text-[var(--ink-soft)] leading-snug">
          {planSubText}
        </p>
      </div>

      {/* Ações principais */}
      <button
        type="button"
        onClick={() => runAndClose(onOpenPlan)}
        className="w-full min-h-[44px] px-3 rounded-xl flex items-center justify-between gap-2 text-[13px] lg:text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer"
      >
        <span className="inline-flex items-center gap-2.5 min-w-0">
          <Crown className="w-4 h-4 text-[var(--brand)] shrink-0" />
          <span className="truncate">Meu plano e assinatura</span>
        </span>
        <span
          className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
            isPaidActive
              ? "bg-[#E6F3EC] text-[#1F5B40]"
              : "bg-[var(--brand-soft)] text-[var(--brand)]"
          }`}
        >
          {isPaidActive ? "Ativo" : "Assinar"}
        </span>
      </button>

      {!isDemoMode && user && (
        <button
          type="button"
          onClick={() => runAndClose(onOpenAccount)}
          className="w-full min-h-[44px] px-3 rounded-xl flex items-center gap-2.5 text-[13px] lg:text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer"
        >
          <UserCog className="w-4 h-4 text-[var(--ink-soft)] shrink-0" />
          <span className="truncate">Minha conta e senha</span>
        </button>
      )}

      <button
        type="button"
        onClick={() => runAndClose(onOpenStoreSettings)}
        className="w-full min-h-[44px] px-3 rounded-xl flex items-center justify-between gap-2 text-[13px] lg:text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer"
      >
        <span className="inline-flex items-center gap-2.5 min-w-0">
          <SlidersHorizontal className="w-4 h-4 text-[var(--ink-soft)] shrink-0" />
          <span className="truncate">Configurações da loja</span>
        </span>
        <span className="text-[10px] text-[var(--ink-muted)] shrink-0">
          Pix · Zap
        </span>
      </button>

      {isDemoMode && (
        <>
          <button
            type="button"
            onClick={() => runAndClose(() => onOpenAuth?.())}
            className="w-full min-h-[44px] px-3 rounded-xl flex items-center gap-2.5 text-[13px] lg:text-xs font-bold text-[var(--brand)] hover:bg-[var(--brand-soft)]/60 transition-colors cursor-pointer"
          >
            <UserPlus className="w-4 h-4 shrink-0" />
            <span>Criar conta grátis</span>
          </button>
          <Link
            href="/entrar?mode=login"
            onClick={() => setOpen(false)}
            className="w-full min-h-[44px] px-3 rounded-xl flex items-center gap-2.5 text-[13px] lg:text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-subtle)] transition-colors"
          >
            <LogIn className="w-4 h-4 text-[var(--ink-soft)] shrink-0" />
            <span>Já tenho conta</span>
          </Link>
        </>
      )}

      <div className="h-px bg-[var(--border-warm)] my-1" />

      <a
        href={buildSupportWhatsAppUrl(tenant.name)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => setOpen(false)}
        className="w-full min-h-[44px] px-3 rounded-xl flex items-center gap-2.5 text-[13px] lg:text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-subtle)] transition-colors"
      >
        <MessageCircle className="w-4 h-4 text-[#1F5B40] shrink-0" />
        <span>Ajuda e suporte</span>
      </a>

      <div className="px-3 py-1.5 flex items-center gap-3 text-[11px] font-medium text-[var(--ink-muted)]">
        <Link
          href="/termos"
          onClick={() => setOpen(false)}
          className="hover:text-[var(--ink)] transition-colors"
        >
          Termos
        </Link>
        <span aria-hidden="true">·</span>
        <Link
          href="/privacidade"
          onClick={() => setOpen(false)}
          className="hover:text-[var(--ink)] transition-colors"
        >
          Privacidade
        </Link>
      </div>

      {!isDemoMode && user && (
        <>
          <div className="h-px bg-[var(--border-warm)] my-1" />
          <button
            type="button"
            onClick={() => runAndClose(onLogout)}
            className="w-full min-h-[44px] px-3 rounded-xl flex items-center gap-2.5 text-[13px] lg:text-xs font-bold text-[var(--danger)] hover:bg-[var(--danger-soft)] transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Sair da conta</span>
          </button>
        </>
      )}
    </div>
  );

  if (variant === "mobile-avatar") {
    return (
      <>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Abrir menu da conta"
          className="min-w-[40px] min-h-[44px] w-10 h-11 rounded-xl border border-[var(--border-warm)] bg-[var(--surface)] hover:bg-[var(--surface-subtle)] flex items-center justify-center relative cursor-pointer shrink-0 transition-colors"
        >
          {isDemoMode || !user ? (
            <User className="w-4 h-4 text-[var(--ink)]" />
          ) : (
            <span className="font-display text-xs font-bold text-[var(--brand)]">
              {initials}
            </span>
          )}
          {billing.isUnlimited && !isDemoMode && (
            <span
              aria-hidden="true"
              className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#1F5B40] ring-2 ring-[var(--bg-page)]"
            />
          )}
        </button>

        {open && (
          <BottomSheetModal
            portal
            title={isDemoMode ? "Sua conta" : user?.name || tenant.name}
            subtitle={isDemoMode ? "Modo demonstração" : user?.email || ""}
            onClose={() => setOpen(false)}
            maxWidth="sm"
          >
            {menuContent}
          </BottomSheetModal>
        )}
      </>
    );
  }

  return (
    <div ref={rootRef} className="relative pt-2 border-t border-[var(--border-warm)]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="w-full flex items-center justify-between gap-2 rounded-xl px-2 py-1.5 -mx-2 hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer text-left"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-full bg-[var(--tint-porcelain)] text-[var(--brand)] border border-[var(--border-warm)] text-xs font-bold flex items-center justify-center shrink-0">
            {isDemoMode || !user ? (
              <User className="w-3.5 h-3.5" />
            ) : (
              initials
            )}
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-[var(--ink)] truncate">
              {isDemoMode ? "Conta de teste" : user?.name || tenant.name}
            </p>
            <p className="text-[10px] text-[var(--ink-muted)] truncate">
              {isDemoMode ? "Criar ou entrar na conta" : user?.email}
            </p>
          </div>
        </div>
        <ChevronsUpDown className="w-4 h-4 text-[var(--ink-muted)] shrink-0" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute bottom-full left-0 right-0 mb-2 z-50 popover-enter bg-[var(--surface)] border border-[var(--border-warm)] rounded-2xl shadow-xl p-2"
        >
          {menuContent}
        </div>
      )}
    </div>
  );
}
