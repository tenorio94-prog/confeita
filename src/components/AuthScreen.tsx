"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Mail,
  Ticket,
} from "lucide-react";
import { ConfeitaLogo } from "./BrandMark";
import { useAtelierSandbox } from "@/hooks/useAtelierSandbox";
import {
  ATELIER_PALETTES,
  DEFAULT_ATELIER_NAME,
  PALETTE_LIST,
} from "@/lib/atelier-sandbox";
import { formatBrPhoneInput } from "@/lib/format";
import { validatePromoCoupon } from "@/lib/promo-coupons";
import { APP_DOMAIN } from "@/lib/site";
import { normalizeSlug } from "@/lib/slugs";

interface AuthScreenProps {
  initialMode?: "login" | "register";
  initialError?: string | null;
  initialCoupon?: string;
  googleEnabled?: boolean;
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function AuthScreen({
  initialMode = "register",
  initialError = null,
  initialCoupon = "",
  googleEnabled = false,
}: AuthScreenProps) {
  const sandbox = useAtelierSandbox();
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [error, setError] = useState<string | null>(initialError);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [registerStep, setRegisterStep] = useState<1 | 2>(1);
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [couponCode, setCouponCode] = useState(initialCoupon);
  const [showCouponField, setShowCouponField] = useState(
    Boolean(initialCoupon.trim())
  );

  // Register fields
  const [ownerName, setOwnerName] = useState("");
  const [atelierName, setAtelierName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [primaryColor, setPrimaryColor] = useState(
    ATELIER_PALETTES.framboesa.accent
  );
  const didPrefillRef = useRef(false);
  const [whatsapp, setWhatsapp] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");

  // Slug availability check
  const [slugStatus, setSlugStatus] = useState<{
    checking: boolean;
    available?: boolean;
    reason?: string;
    suggestion?: string;
  }>({ checking: false });

  // Login fields
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showMagicLink, setShowMagicLink] = useState(false);
  const [magicSending, setMagicSending] = useState(false);

  // Pre-fill from sandbox once hydrated (ONLY if user customized away from default example)
  useEffect(() => {
    if (!sandbox.hydrated || didPrefillRef.current) return;
    didPrefillRef.current = true;
    const timer = window.setTimeout(() => {
      const customName = sandbox.atelierName?.trim() || "";
      if (customName && customName !== DEFAULT_ATELIER_NAME) {
        setAtelierName((prev) => prev || customName);
        if (!slugTouched) {
          setSlug((prev) => prev || sandbox.slug || "");
        }
      }
      if (sandbox.palette && ATELIER_PALETTES[sandbox.palette]) {
        setPrimaryColor(ATELIER_PALETTES[sandbox.palette].accent);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [sandbox.hydrated, sandbox.atelierName, sandbox.slug, sandbox.palette, slugTouched]);

  const cleanSlug = normalizeSlug(slug);
  const promoCheck = couponCode.trim()
    ? validatePromoCoupon(couponCode)
    : null;
  const shortSlugError =
    cleanSlug.length > 0 && cleanSlug.length < 3
      ? "Mínimo de 3 letras ou números."
      : undefined;

  // Live slug check
  useEffect(() => {
    if (cleanSlug.length < 3) return;

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setSlugStatus({ checking: true });
      try {
        const res = await fetch(
          `/api/tenants/check-slug?slug=${encodeURIComponent(cleanSlug)}`
        );
        const data = (await res.json()) as {
          available: boolean;
          reason?: string;
          suggestion?: string;
        };
        if (!cancelled) {
          setSlugStatus({
            checking: false,
            available: data.available,
            reason: data.reason,
            suggestion: data.suggestion,
          });
        }
      } catch {
        if (!cancelled) setSlugStatus({ checking: false });
      }
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [cleanSlug]);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/claim-sandbox", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ownerName,
          email: regEmail,
          password: regPassword,
          whatsapp,
          atelierName,
          slug: normalizeSlug(slug),
          primaryColor,
          dailyOrderLimit: sandbox.hydrated ? sandbox.dailyLimit : 5,
          includeStarterMenu: true,
          promoCode: couponCode.trim() || undefined,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        suggestion?: string;
        promoApplied?: boolean;
        promoCode?: string | null;
        promoDays?: number | null;
      };
      if (!res.ok) {
        if (data.suggestion) {
          setSlugStatus({
            checking: false,
            available: false,
            reason: data.error,
            suggestion: data.suggestion,
          });
        }
        setError(data.error || "Não foi possível criar sua conta.");
        return;
      }

      try {
        window.localStorage.removeItem("confeita:atelier-sandbox:v1");
      } catch {
        /* ignore */
      }
      const nextNotice = data.promoApplied
        ? `Confeitaria no ar! Cupom ${data.promoCode || "promocional"} ativo: ${data.promoDays || 30} dias de Plano Profissional por R$ 0.`
        : "Sua confeitaria está no ar!";
      window.location.href = `/painel?notice=${encodeURIComponent(nextNotice)}`;
    } catch {
      setError("Falha de conexão. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginEmail,
          password: loginPassword,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "E-mail ou senha incorretos.");
        return;
      }
      window.location.href = "/painel";
    } catch {
      setError("Falha de conexão. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleMagicLink() {
    if (!loginEmail.trim()) {
      setError("Digite seu e-mail acima para receber o link de acesso.");
      return;
    }
    setError(null);
    setNotice(null);
    setMagicSending(true);
    try {
      const res = await fetch("/api/auth/magic-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail.trim() }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setError(data.error || "Não foi possível enviar o link.");
        return;
      }
      setNotice(data.message || "Enviamos um link de acesso para o seu e-mail!");
    } catch {
      setError("Falha de conexão. Tente novamente.");
    } finally {
      setMagicSending(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col paper-grain bg-[var(--bg-page)]">
      <header className="border-b border-[var(--border-warm)] bg-[var(--surface)]/90 backdrop-blur px-4 sm:px-8 py-3.5">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <Link href="/" className="rounded-xl">
            <ConfeitaLogo size="md" />
          </Link>
          <Link
            href="/painel"
            className="btn-ghost px-3.5 min-h-[40px] rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar para a demonstração</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-md surface-card rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2 text-center">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink)] text-balance">
              {mode === "register"
                ? "Crie sua confeitaria grátis"
                : "Entrar no seu painel"}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--ink-muted)] text-pretty">
              {mode === "register"
                ? "Salve seu link exclusivo, cardápio e encomendas com segurança."
                : "Acesse sua agenda, encomendas e vitrine online."}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[var(--bg-page)] border border-[var(--border-warm)]">
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError(null);
                setNotice(null);
              }}
              className={`min-h-[44px] sm:min-h-[40px] rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                mode === "register"
                  ? "bg-[var(--surface)] text-[var(--ink)] shadow-sm"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              Criar conta grátis
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
                setNotice(null);
              }}
              className={`min-h-[44px] sm:min-h-[40px] rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                mode === "login"
                  ? "bg-[var(--surface)] text-[var(--ink)] shadow-sm"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              Já tenho conta
            </button>
          </div>

          {error && (
            <div className="rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] text-[#991B1B] px-3.5 py-2.5 text-xs font-semibold">
              {error}
            </div>
          )}

          {notice && (
            <div className="rounded-xl bg-[#E6F3EC] border border-[#B6DEC9] text-[#1F5B40] px-3.5 py-2.5 text-xs font-semibold">
              {notice}
            </div>
          )}

          {mode === "register" && (
            <div className="space-y-2">
              {promoCheck?.valid ? (
                <div className="rounded-2xl bg-[#E6F3EC] border border-[#B6DEC9] text-[#1F5B40] p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                      <Ticket className="w-4 h-4 shrink-0" />
                      <span>
                        Cupom {promoCheck.coupon.code} ativo ·{" "}
                        {promoCheck.coupon.label}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowCouponField((v) => !v)}
                      className="text-[11px] font-bold underline cursor-pointer shrink-0"
                    >
                      {showCouponField ? "Fechar" : "Alterar cupom"}
                    </button>
                  </div>
                  <p className="text-[11px] leading-snug opacity-90">
                    Sem Pix e sem cartão — após{" "}
                    {promoCheck.coupon.durationDays} dias, volta para o plano
                    grátis automaticamente.
                  </p>
                </div>
              ) : null}

              {showCouponField ? (
                <div className="space-y-1">
                  <label
                    htmlFor="auth-coupon-input"
                    className="block text-xs font-bold text-[var(--ink-soft)]"
                  >
                    Cupom promocional
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="auth-coupon-input"
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="Ex.: LANCAMENTO"
                      className="input-field flex-1 px-3.5 min-h-[42px] rounded-xl text-xs sm:text-sm uppercase tracking-[0.06em] font-semibold"
                    />
                    {couponCode.trim() && (
                      <button
                        type="button"
                        onClick={() => {
                          setCouponCode("");
                          setShowCouponField(false);
                        }}
                        className="btn-ghost px-3 min-h-[42px] rounded-xl text-xs font-bold cursor-pointer"
                      >
                        Limpar
                      </button>
                    )}
                  </div>
                  {promoCheck && !promoCheck.valid && (
                    <p className="text-[11px] font-semibold text-[var(--danger)]">
                      {promoCheck.message}
                    </p>
                  )}
                </div>
              ) : !promoCheck?.valid ? (
                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => setShowCouponField(true)}
                    className="inline-flex items-center gap-1.5 px-2 min-h-[44px] sm:min-h-[32px] text-xs font-semibold text-[var(--brand)] hover:underline cursor-pointer"
                  >
                    <Ticket className="w-3.5 h-3.5" />
                    <span>Tem um cupom promocional?</span>
                  </button>
                </div>
              ) : null}
            </div>
          )}

          {googleEnabled && (() => {
            const qs = new URLSearchParams();
            if (mode === "register") {
              if (atelierName.trim()) qs.set("name", atelierName.trim());
              if (cleanSlug) qs.set("slug", cleanSlug);
              if (primaryColor) qs.set("color", primaryColor);
              if (sandbox.hydrated && sandbox.dailyLimit) {
                qs.set("dailyLimit", String(sandbox.dailyLimit));
              }
              if (couponCode.trim()) {
                qs.set(
                  "cupom",
                  promoCheck?.valid ? promoCheck.coupon.code : couponCode.trim()
                );
              }
            }
            const googleHref = qs.toString()
              ? `/api/auth/google?${qs.toString()}`
              : "/api/auth/google";
            return (
              <div className="space-y-3">
                <a
                  href={googleHref}
                  className="w-full min-h-[46px] px-4 rounded-xl border border-[var(--border-input)] bg-white hover:bg-[#FAF6F0] text-sm font-bold text-[var(--ink)] inline-flex items-center justify-center gap-2.5 transition-colors shadow-2xs"
                >
                  <GoogleIcon />
                  <span>Continuar com Google</span>
                </a>
                <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.12em] font-semibold text-[var(--ink-muted)]">
                  <span className="h-px flex-1 bg-[var(--border-warm)]" />
                  <span>ou use seu e-mail</span>
                  <span className="h-px flex-1 bg-[var(--border-warm)]" />
                </div>
              </div>
            );
          })()}

          {mode === "register" ? (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--ink-muted)] pb-1">
                <span>
                  {registerStep === 1
                    ? "Passo 1 de 2 · Sua confeitaria"
                    : "Passo 2 de 2 · Seu acesso"}
                </span>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`h-1.5 w-6 rounded-full ${
                      registerStep === 1 ? "bg-[var(--brand)]" : "bg-[#B6DEC9]"
                    }`}
                  />
                  <span
                    className={`h-1.5 w-6 rounded-full ${
                      registerStep === 2 ? "bg-[var(--brand)]" : "bg-[var(--border-warm)]"
                    }`}
                  />
                </div>
              </div>

              {registerStep === 1 ? (
                <>
                  <div>
                    <label
                      htmlFor="auth-atelier-name"
                      className="block text-xs font-bold text-[var(--ink-soft)] mb-1"
                    >
                      Nome da sua confeitaria ou doceria
                    </label>
                    <input
                      id="auth-atelier-name"
                      type="text"
                      required
                      autoComplete="organization"
                      value={atelierName}
                      onChange={(e) => {
                        const v = e.target.value;
                        setAtelierName(v);
                        if (!slugTouched) setSlug(normalizeSlug(v));
                      }}
                      placeholder="Ex.: Doces da Marina"
                      className="input-field w-full px-3.5 min-h-[44px] rounded-xl text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="auth-owner-name"
                        className="block text-xs font-bold text-[var(--ink-soft)] mb-1"
                      >
                        Seu nome
                      </label>
                      <input
                        id="auth-owner-name"
                        type="text"
                        required
                        autoComplete="name"
                        value={ownerName}
                        onChange={(e) => setOwnerName(e.target.value)}
                        placeholder="Ex.: Marina Oliveira"
                        className="input-field w-full px-3.5 min-h-[44px] rounded-xl text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="auth-whatsapp"
                        className="block text-xs font-bold text-[var(--ink-soft)] mb-1"
                      >
                        Seu WhatsApp
                      </label>
                      <input
                        id="auth-whatsapp"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        required
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(formatBrPhoneInput(e.target.value))}
                        placeholder="(11) 99999-9999"
                        className="input-field w-full px-3.5 min-h-[44px] rounded-xl text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <label
                        htmlFor="auth-slug"
                        className="block text-xs font-bold text-[var(--ink-soft)]"
                      >
                        Link do seu cardápio
                      </label>
                      {slugStatus.checking ? (
                        <span className="text-[11px] text-[var(--ink-muted)] inline-flex items-center gap-1">
                          <Loader2 className="w-3 h-3 animate-spin" />
                          Conferindo...
                        </span>
                      ) : slugStatus.available ? (
                        <span className="text-[11px] font-bold text-[#1F5B40] inline-flex items-center gap-1">
                          <Check className="w-3 h-3" />
                          Disponível
                        </span>
                      ) : null}
                    </div>
                    <div className="flex items-center input-field rounded-xl overflow-hidden min-h-[44px]">
                      <span className="px-3 text-xs font-bold text-[var(--ink-muted)] bg-[var(--surface-subtle)] py-3 border-r border-[var(--border-warm)] max-w-[48%] truncate shrink-0">
                        {APP_DOMAIN}/
                      </span>
                      <input
                        id="auth-slug"
                        type="text"
                        required
                        value={slug}
                        onChange={(e) => {
                          setSlugTouched(true);
                          setSlug(normalizeSlug(e.target.value));
                        }}
                        placeholder="doces-da-marina"
                        className="bg-transparent px-3 py-2 min-h-[44px] text-sm min-w-0 flex-1 focus:outline-none font-medium"
                      />
                    </div>
                    {(shortSlugError || (slugStatus.reason && !slugStatus.available)) && (
                      <p className="text-[11px] text-[var(--danger)] mt-1">
                        {shortSlugError || slugStatus.reason}{" "}
                        {!shortSlugError && slugStatus.suggestion && (
                          <button
                            type="button"
                            onClick={() => {
                              setSlugTouched(true);
                              setSlug(slugStatus.suggestion!);
                            }}
                            className="underline font-bold cursor-pointer text-[var(--brand)]"
                          >
                            Usar {slugStatus.suggestion}
                          </button>
                        )}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1.5">
                      Cor do seu cardápio
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {PALETTE_LIST.map((p) => {
                        const active =
                          primaryColor.toUpperCase() === p.accent.toUpperCase();
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setPrimaryColor(p.accent)}
                            className={`px-2.5 min-h-[44px] sm:min-h-[36px] rounded-xl text-xs font-medium flex items-center gap-1.5 border cursor-pointer ${
                              active
                                ? "border-[var(--ink)] bg-[var(--surface-subtle)] font-bold"
                                : "border-[var(--border-warm)] bg-[var(--surface)]"
                            }`}
                          >
                            <span
                              className="w-3 h-3 rounded-full shrink-0"
                              style={{ backgroundColor: p.accent }}
                            />
                            <span>{p.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={slugStatus.available === false}
                    onClick={() => {
                      if (atelierName.trim().length < 2) {
                        setError("Informe o nome da sua confeitaria.");
                        return;
                      }
                      if (ownerName.trim().length < 2) {
                        setError("Informe seu nome.");
                        return;
                      }
                      if (whatsapp.replace(/\D/g, "").length < 10) {
                        setError("Informe seu WhatsApp com DDD.");
                        return;
                      }
                      if (cleanSlug.length < 3) {
                        setError("Escolha um link com pelo menos 3 letras.");
                        return;
                      }
                      setError(null);
                      setRegisterStep(2);
                    }}
                    className="btn-brand w-full min-h-[48px] rounded-xl text-sm font-bold cursor-pointer disabled:opacity-60"
                  >
                    Continuar →
                  </button>
                </>
              ) : (
                <>
                  <div>
                    <label
                      htmlFor="auth-reg-email"
                      className="block text-xs font-bold text-[var(--ink-soft)] mb-1"
                    >
                      Seu e-mail
                    </label>
                    <input
                      id="auth-reg-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="seuemail@gmail.com"
                      className="input-field w-full px-3.5 min-h-[44px] rounded-xl text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="auth-reg-password"
                      className="block text-xs font-bold text-[var(--ink-soft)] mb-1"
                    >
                      Crie uma senha (mínimo 6 caracteres)
                    </label>
                    <div className="relative">
                      <input
                        id="auth-reg-password"
                        type={showRegPassword ? "text" : "password"}
                        required
                        minLength={6}
                        autoComplete="new-password"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="••••••"
                        className="input-field w-full pl-3.5 pr-12 min-h-[44px] rounded-xl text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPassword((v) => !v)}
                        aria-label={showRegPassword ? "Esconder senha" : "Mostrar senha"}
                        className="absolute right-1 top-1/2 -translate-y-1/2 w-11 h-11 rounded-lg flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                      >
                        {showRegPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setRegisterStep(1);
                      }}
                      className="btn-ghost px-4 min-h-[48px] rounded-xl text-xs font-bold cursor-pointer shrink-0"
                    >
                      ← Voltar
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-brand flex-1 min-h-[48px] rounded-xl text-sm font-bold cursor-pointer disabled:opacity-60"
                    >
                      {submitting
                        ? "Criando seu painel..."
                        : promoCheck?.valid
                        ? "Criar conta com 1 mês grátis"
                        : "Criar minha conta grátis"}
                    </button>
                  </div>
                </>
              )}
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="auth-login-email"
                  className="block text-xs font-bold text-[var(--ink-soft)] mb-1"
                >
                  Seu e-mail
                </label>
                <input
                  id="auth-login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="seuemail@gmail.com"
                  className="input-field w-full px-3.5 min-h-[44px] rounded-xl text-sm"
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label
                    htmlFor="auth-login-password"
                    className="block text-xs font-bold text-[var(--ink-soft)]"
                  >
                    Sua senha
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowMagicLink(true)}
                    className="min-h-[44px] sm:min-h-0 px-1 inline-flex items-center text-xs font-semibold text-[var(--brand)] hover:underline cursor-pointer"
                  >
                    Esqueci minha senha
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="auth-login-password"
                    type={showLoginPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••"
                    className="input-field w-full pl-3.5 pr-12 min-h-[44px] rounded-xl text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword((v) => !v)}
                    aria-label={showLoginPassword ? "Esconder senha" : "Mostrar senha"}
                    className="absolute right-1 top-1/2 -translate-y-1/2 w-11 h-11 rounded-lg flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                  >
                    {showLoginPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-brand w-full min-h-[48px] rounded-xl text-sm font-bold cursor-pointer disabled:opacity-60"
              >
                {submitting ? "Entrando..." : "Entrar no meu painel"}
              </button>

              {showMagicLink && (
                <div className="pt-2 border-t border-[var(--border-warm)] text-center">
                  <button
                    type="button"
                    disabled={magicSending}
                    onClick={handleMagicLink}
                    className="btn-ghost w-full min-h-[44px] rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>
                      {magicSending
                        ? "Enviando link..."
                        : "Enviar link de acesso por e-mail"}
                    </span>
                  </button>
                </div>
              )}
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
