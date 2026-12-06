"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  Clock,
  ExternalLink,
  Loader2,
  MapPin,
  Plus,
  Truck,
  X,
} from "lucide-react";
import { ATELIER_PALETTES, PALETTE_LIST, paletteFromHex } from "@/lib/atelier-sandbox";
import { formatBrPhoneInput, formatBRL } from "@/lib/format";
import { APP_DOMAIN } from "@/lib/site";
import {
  DEFAULT_MASSAS,
  DEFAULT_RECHEIOS,
  getDepositBadgeText,
  getStoreInitials,
  hasCustomAvatar,
} from "@/lib/tenant-config";
import type { TenantDTO } from "@/lib/types";
import { ImageUploadField } from "./ImageUploadField";

interface StoreSettingsPanelProps {
  tenant: TenantDTO;
  isDemoMode: boolean;
  storefrontHref: string;
  onTenantUpdated: (updated: TenantDTO) => void;
  onNotice: (msg: string) => void;
  onRequireAuth: (reason?: string) => void;
}

const DEPOSIT_OPTIONS = [
  { value: 50, label: "50% de sinal" },
  { value: 30, label: "30% de sinal" },
  { value: 100, label: "100% no Pix" },
  { value: 0, label: "Combinar no WhatsApp" },
];

export function StoreSettingsPanel({
  tenant,
  isDemoMode,
  storefrontHref,
  onTenantUpdated,
  onNotice,
  onRequireAuth,
}: StoreSettingsPanelProps) {
  const [name, setName] = useState(tenant.name);
  const [slug, setSlug] = useState(tenant.slug);
  const [primaryColor, setPrimaryColor] = useState(tenant.primaryColor);
  const [bio, setBio] = useState(tenant.bio);
  const [avatarUrl, setAvatarUrl] = useState(() =>
    hasCustomAvatar(tenant.avatarUrl, isDemoMode) ? tenant.avatarUrl || "" : ""
  );
  const [coverUrl, setCoverUrl] = useState(tenant.coverUrl || "/images/hero-atelie.jpg");

  const [pickupNeighborhood, setPickupNeighborhood] = useState(
    tenant.pickupNeighborhood || ""
  );
  const [offersDelivery, setOffersDelivery] = useState(
    tenant.offersDelivery !== false
  );
  const [deliveryFee, setDeliveryFee] = useState(String(tenant.deliveryFee));
  const [depositPercent, setDepositPercent] = useState(
    typeof tenant.depositPercent === "number" ? tenant.depositPercent : 50
  );
  const [dailyOrderLimit, setDailyOrderLimit] = useState(
    String(tenant.dailyOrderLimit)
  );
  const [minLeadHours, setMinLeadHours] = useState(String(tenant.minLeadHours));
  const [whatsapp, setWhatsapp] = useState(tenant.whatsapp || "");
  const [pixKey, setPixKey] = useState(tenant.pixKey || "");

  const [batters, setBatters] = useState<string[]>(
    tenant.batters?.length ? tenant.batters : DEFAULT_MASSAS
  );
  const [fillings, setFillings] = useState<string[]>(
    tenant.fillings?.length ? tenant.fillings : DEFAULT_RECHEIOS
  );
  const [newBatter, setNewBatter] = useState("");
  const [newFilling, setNewFilling] = useState("");

  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const livePaletteKey = paletteFromHex(primaryColor);
  const livePalette = ATELIER_PALETTES[livePaletteKey];
  const parsedFee = Math.max(0, Number(deliveryFee) || 0);
  const parsedLead = Math.max(1, Math.min(336, Math.round(Number(minLeadHours) || 48)));
  const parsedLimit = Math.max(1, Math.min(100, Math.round(Number(dailyOrderLimit) || 5)));

  function addBatter() {
    const clean = newBatter.trim();
    if (!clean) return;
    if (batters.some((b) => b.toLowerCase() === clean.toLowerCase())) {
      setNewBatter("");
      return;
    }
    setBatters((prev) => [...prev, clean]);
    setNewBatter("");
  }

  function addFilling() {
    const clean = newFilling.trim();
    if (!clean) return;
    if (fillings.some((f) => f.toLowerCase() === clean.toLowerCase())) {
      setNewFilling("");
      return;
    }
    setFillings((prev) => [...prev, clean]);
    setNewFilling("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isDemoMode) {
      onRequireAuth("Crie sua conta grátis para salvar as regras da sua loja!");
      return;
    }

    setSaving(true);
    setSavedOk(false);
    setError(null);
    try {
      const res = await fetch("/api/tenant", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          slug: slug.trim(),
          primaryColor,
          bio: bio.trim(),
          avatarUrl,
          coverUrl,
          pickupNeighborhood: pickupNeighborhood.trim(),
          offersDelivery,
          deliveryFee: parsedFee,
          depositPercent,
          dailyOrderLimit: parsedLimit,
          minLeadHours: parsedLead,
          whatsapp: whatsapp.trim(),
          pixKey: pixKey.trim(),
          batters: batters.length > 0 ? batters : DEFAULT_MASSAS,
          fillings: fillings.length > 0 ? fillings : DEFAULT_RECHEIOS,
        }),
      });
      const data = (await res.json()) as { tenant?: TenantDTO; error?: string };
      if (!res.ok || !data.tenant) {
        setError(data.error || "Não foi possível salvar as configurações.");
        return;
      }
      onTenantUpdated(data.tenant);
      setSavedOk(true);
      onNotice("Configurações da sua loja salvas!");
    } catch {
      setError("Falha de conexão ao salvar configurações.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Prévia ao vivo do topo da loja (sticky à direita no desktop) */}
      <div className="order-1 lg:order-2 lg:col-span-5 lg:sticky lg:top-6 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] uppercase tracking-[0.12em] font-bold text-[var(--ink-muted)]">
            Prévia ao vivo da sua loja
          </span>
          <Link
            href={storefrontHref}
            className="text-xs font-bold text-[var(--brand)] inline-flex items-center gap-1 hover:underline"
          >
            <span>Abrir página inteira</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>

        <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--bg-page)] overflow-hidden shadow-xs">
          <div className="relative h-24 w-full overflow-hidden bg-[#EFE7DC]">
            <img
              src={coverUrl || "/images/hero-atelie.jpg"}
              alt={name || "Capa da loja"}
              width={1200}
              height={670}
              className="w-full h-full object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
          </div>
          <div className="px-4 pb-4">
            <div className="flex items-end gap-3">
              {hasCustomAvatar(avatarUrl, isDemoMode) ? (
                <img
                  src={avatarUrl}
                  alt={name}
                  width={48}
                  height={48}
                  className="w-12 h-12 rounded-xl object-cover object-top border-2 border-[var(--surface)] shadow-sm shrink-0 -mt-6 relative z-10 bg-[#EFE7DC]"
                />
              ) : (
                <div
                  style={{ backgroundColor: livePalette.accent }}
                  className="w-12 h-12 rounded-xl border-2 border-[var(--surface)] shadow-sm shrink-0 -mt-6 relative z-10 flex items-center justify-center font-display text-base font-bold text-white"
                >
                  {getStoreInitials(name || "Confeita")}
                </div>
              )}
              <div className="min-w-0 pt-1.5 flex-1">
                <p
                  style={{ color: livePalette.accent }}
                  className="text-[10px] uppercase tracking-[0.12em] font-bold truncate"
                >
                  {APP_DOMAIN}/{slug || tenant.slug}
                </p>
                <p className="font-display text-lg font-bold text-[var(--ink)] leading-tight truncate">
                  {name || "Sua Confeitaria"}
                </p>
              </div>
            </div>
            {bio && (
              <p className="text-xs text-[var(--ink-soft)] mt-2 line-clamp-2">
                {bio}
              </p>
            )}
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--ink-soft)]">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--surface)] border border-[var(--border-warm)] font-semibold">
                <Clock className="w-3 h-3" style={{ color: livePalette.accent }} />
                {parsedLead}h antes
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--surface)] border border-[var(--border-warm)]">
                <Truck className="w-3 h-3" style={{ color: livePalette.accent }} />
                {offersDelivery
                  ? `Entrega ${formatBRL(parsedFee)} ou retirada`
                  : `Só retirada`}
                {pickupNeighborhood ? ` · ${pickupNeighborhood}` : ""}
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[var(--surface)] border border-[var(--border-warm)]">
                {getDepositBadgeText(depositPercent)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Coluna esquerda do formulário */}
      <div className="order-2 lg:order-1 lg:col-span-7 space-y-5">
      {/* Bloco 1: Visual da sua loja */}
      <div className="space-y-3">
        <h3 className="font-display text-base font-bold text-[var(--ink)]">
          1. Visual da sua loja
        </h3>

        <div>
          <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
            Nome da confeitaria
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input-field w-full px-3 min-h-[42px] rounded-xl text-xs sm:text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[var(--ink-soft)] mb-1">
            Link do seu cardápio
          </label>
          <div className="flex items-center input-field rounded-xl overflow-hidden min-h-[42px]">
            <span className="px-3 text-xs font-bold text-[var(--ink-muted)] bg-[var(--surface-subtle)] py-2.5 border-r border-[var(--border-warm)] shrink-0">
              {APP_DOMAIN}/
            </span>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="bg-transparent px-3 py-2 min-h-[42px] text-xs sm:text-sm w-full focus:outline-none font-medium"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-1.5">
            Cor principal da sua loja
          </label>
          <div className="flex flex-wrap items-center gap-2">
            {PALETTE_LIST.map((c) => {
              const selected = livePaletteKey === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setPrimaryColor(c.accent)}
                  className={`px-2.5 min-h-[40px] rounded-xl text-xs cursor-pointer flex items-center gap-2 border transition-colors ${
                    selected
                      ? "border-[var(--ink)] bg-[var(--surface-subtle)] font-semibold"
                      : "border-[var(--border-warm)] bg-[var(--surface)] font-medium"
                  }`}
                >
                  <span className="flex w-6 h-3.5 rounded overflow-hidden ring-1 ring-black/10 shrink-0">
                    <span className="flex-1" style={{ backgroundColor: c.soft }} />
                    <span className="flex-1" style={{ backgroundColor: c.accent }} />
                    <span className="flex-1" style={{ backgroundColor: c.accentHover }} />
                  </span>
                  <span>{c.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-1">
            Frase de apresentação (aparece abaixo do nome)
          </label>
          <textarea
            rows={2}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Ex.: Bolos caseiros e docinhos feitos com carinho em Campinas."
            className="input-field w-full px-3 py-2 rounded-xl text-xs sm:text-sm"
          />
        </div>

        <div className="space-y-3 pt-1">
          <div>
            <ImageUploadField
              label="Sua foto ou logo (opcional)"
              value={avatarUrl}
              onChange={setAvatarUrl}
              isDemoMode={isDemoMode}
              onRequireAuth={() =>
                onRequireAuth("Crie sua conta grátis para personalizar sua foto.")
              }
              aspect="square"
              maxDimension={600}
              helperText="Se não enviar foto, mostramos as iniciais da sua loja."
            />
            {avatarUrl && (
              <button
                type="button"
                onClick={() => setAvatarUrl("")}
                className="mt-1.5 text-[11px] font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)] underline cursor-pointer"
              >
                Usar iniciais ({getStoreInitials(name || "Confeita")}) em vez de foto
              </button>
            )}
          </div>

          <ImageUploadField
            label="Foto de capa do cardápio"
            value={coverUrl}
            onChange={setCoverUrl}
            isDemoMode={isDemoMode}
            onRequireAuth={() =>
              onRequireAuth("Crie sua conta grátis para personalizar sua capa.")
            }
            aspect="wide"
            maxDimension={1200}
            helperText="Aparece no topo da loja e ao enviar o link no WhatsApp."
          />
        </div>
      </div>

      {/* Bloco 2: Entrega, retirada e pagamento */}
      <div className="space-y-3 pt-4 border-t border-[var(--border-warm)]">
        <h3 className="font-display text-base font-bold text-[var(--ink)]">
          2. Entrega, retirada e pagamento
        </h3>

        <div>
          <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-1">
            Como você entrega seus pedidos?
          </label>
          <div className="grid grid-cols-2 p-1 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-warm)]">
            <button
              type="button"
              onClick={() => setOffersDelivery(true)}
              className={`min-h-[38px] rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                offersDelivery
                  ? "bg-white text-[var(--ink)] shadow-xs"
                  : "text-[var(--ink-muted)]"
              }`}
            >
              Entrega e retirada
            </button>
            <button
              type="button"
              onClick={() => setOffersDelivery(false)}
              className={`min-h-[38px] rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                !offersDelivery
                  ? "bg-white text-[var(--ink)] shadow-xs"
                  : "text-[var(--ink-muted)]"
              }`}
            >
              Só retirada
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-1">
              Bairro / cidade para retirada
            </label>
            <div className="relative">
              <MapPin className="w-3.5 h-3.5 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={pickupNeighborhood}
                onChange={(e) => setPickupNeighborhood(e.target.value)}
                placeholder="Ex.: Centro · Campinas"
                maxLength={80}
                className="input-field w-full pl-8 pr-3 min-h-[42px] rounded-xl text-xs sm:text-sm"
              />
            </div>
          </div>

          {offersDelivery && (
            <div>
              <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-1">
                Taxa de entrega (R$)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={deliveryFee}
                onChange={(e) => setDeliveryFee(e.target.value)}
                className="input-field w-full px-3 min-h-[42px] rounded-xl text-xs sm:text-sm tabular-nums"
              />
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-1.5">
            Como funciona o pagamento / sinal?
          </label>
          <div className="grid grid-cols-2 gap-2">
            {DEPOSIT_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setDepositPercent(opt.value)}
                className={`min-h-[40px] px-3 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                  depositPercent === opt.value
                    ? "border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--ink)]"
                    : "border-[var(--border-warm)] bg-[var(--surface)] text-[var(--ink-soft)]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-1">
              Limite por dia
            </label>
            <input
              type="number"
              min="1"
              max="100"
              value={dailyOrderLimit}
              onChange={(e) => setDailyOrderLimit(e.target.value)}
              className="input-field w-full px-3 min-h-[42px] rounded-xl text-xs sm:text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-1">
              Antecedência (horas)
            </label>
            <input
              type="number"
              min="1"
              max="336"
              value={minLeadHours}
              onChange={(e) => setMinLeadHours(e.target.value)}
              className="input-field w-full px-3 min-h-[42px] rounded-xl text-xs sm:text-sm tabular-nums"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-1">
            WhatsApp para receber pedidos
          </label>
          <input
            type="tel"
            inputMode="tel"
            value={whatsapp}
            onChange={(e) => setWhatsapp(formatBrPhoneInput(e.target.value))}
            placeholder="(11) 99999-9999"
            className="input-field w-full px-3 min-h-[42px] rounded-xl text-xs sm:text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-1">
            Chave Pix (opcional — enviada ao cobrar o sinal)
          </label>
          <input
            type="text"
            value={pixKey}
            onChange={(e) => setPixKey(e.target.value)}
            placeholder="CPF, celular, e-mail ou chave aleatória"
            className="input-field w-full px-3 min-h-[42px] rounded-xl text-xs sm:text-sm"
          />
        </div>
      </div>

      {/* Bloco 3: Sabores do cardápio (Massas & Recheios) */}
      <div className="space-y-3 pt-4 border-t border-[var(--border-warm)]">
        <div>
          <h3 className="font-display text-base font-bold text-[var(--ink)]">
            3. Massas e recheios que você faz
          </h3>
          <p className="text-[11px] text-[var(--ink-muted)]">
            A cliente só vê estas opções nos produtos marcados como personalizáveis.
          </p>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-[var(--ink-soft)]">
            Massas disponíveis
          </label>
          <div className="flex flex-wrap gap-1.5">
            {batters.map((b) => (
              <span
                key={b}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--bg-page)] border border-[var(--border-warm)] text-xs font-medium text-[var(--ink)]"
              >
                <span>{b}</span>
                {batters.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setBatters((prev) => prev.filter((item) => item !== b))
                    }
                    aria-label={`Remover massa ${b}`}
                    className="text-[var(--ink-muted)] hover:text-[#991B1B] cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newBatter}
              onChange={(e) => setNewBatter(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addBatter();
                }
              }}
              placeholder="Adicionar massa (ex.: Cenoura)"
              maxLength={50}
              className="input-field flex-1 px-3 min-h-[38px] rounded-xl text-xs"
            />
            <button
              type="button"
              onClick={addBatter}
              className="btn-ghost px-3 min-h-[38px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Adicionar</span>
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-[var(--ink-soft)]">
            Recheios disponíveis
          </label>
          <div className="flex flex-wrap gap-1.5">
            {fillings.map((f) => (
              <span
                key={f}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--bg-page)] border border-[var(--border-warm)] text-xs font-medium text-[var(--ink)]"
              >
                <span>{f}</span>
                {fillings.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setFillings((prev) => prev.filter((item) => item !== f))
                    }
                    aria-label={`Remover recheio ${f}`}
                    className="text-[var(--ink-muted)] hover:text-[#991B1B] cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newFilling}
              onChange={(e) => setNewFilling(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addFilling();
                }
              }}
              placeholder="Adicionar recheio (ex.: Prestígio)"
              maxLength={50}
              className="input-field flex-1 px-3 min-h-[38px] rounded-xl text-xs"
            />
            <button
              type="button"
              onClick={addFilling}
              className="btn-ghost px-3 min-h-[38px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Adicionar</span>
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] text-[#991B1B] px-3.5 py-2.5 text-xs font-semibold">
          {error}
        </div>
      )}

      {savedOk && (
        <div className="rounded-xl bg-[#E6F3EC] border border-[#9ECAB2] text-[#1F5B40] px-3.5 py-2.5 text-xs font-semibold flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5">
            <Check className="w-4 h-4 shrink-0" />
            Alterações salvas na sua loja!
          </span>
          <Link href={storefrontHref} className="underline font-bold shrink-0">
            Ver loja →
          </Link>
        </div>
      )}

      <button
        type="submit"
        disabled={saving}
        className="btn-brand w-full min-h-[46px] rounded-xl text-xs sm:text-sm font-bold cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-60"
      >
        {saving ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Salvando loja...</span>
          </>
        ) : (
          <span>Salvar configurações da loja</span>
        )}
      </button>
      </div>
    </form>
  );
}
