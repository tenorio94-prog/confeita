"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Clock,
  Copy,
  ExternalLink,
  MessageCircle,
  Truck,
  X,
} from "lucide-react";
import { ConfeitaLogo } from "./BrandMark";
import {
  addDaysISO,
  CATEGORIES,
  formatBRL,
  MASSAS,
  RECHEIOS,
} from "@/lib/format";
import type { ProductDTO, TenantDTO } from "@/lib/types";

interface PublicCatalogProps {
  tenant: TenantDTO;
  products: ProductDTO[];
  occupancy: Record<string, number>;
  initialToday: string;
  initialCategory?: string;
  initialProductId?: string | null;
  initialConfirmation?: {
    orderCode: string;
    orderId: string;
    whatsappMessage: string;
    whatsappUrl: string;
  } | null;
  initialNotice?: string | null;
}

export function PublicCatalog({
  tenant,
  products,
  occupancy,
  initialToday,
  initialCategory = "Todos",
  initialProductId = null,
  initialConfirmation = null,
  initialNotice = null,
}: PublicCatalogProps) {
  const [category, setCategory] = useState(initialCategory);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(
    initialProductId
  );
  const [sizeIdx, setSizeIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [deliveryDate, setDeliveryDate] = useState(addDaysISO(initialToday, 2));
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    setSelectedProductId(initialProductId);
    setSizeIdx(0);
    setQty(1);
  }, [initialProductId]);

  const filteredProducts = useMemo(() => {
    if (category === "Todos") return products;
    return products.filter((p) => p.category === category);
  }, [products, category]);

  const activeProduct =
    products.find((p) => p.id === selectedProductId) || null;

  const dateOccupancy = occupancy[deliveryDate] || 0;
  const isDateFull = dateOccupancy >= tenant.dailyOrderLimit;

  function handleCopyConfirmation() {
    if (!initialConfirmation) return;
    navigator.clipboard?.writeText(initialConfirmation.whatsappMessage).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }

  // Dynamic tenant brand color override on the storefront wrapper
  const tenantThemeVars = {
    "--brand": tenant.primaryColor,
    "--brand-hover": `color-mix(in srgb, ${tenant.primaryColor} 85%, #000000)`,
    "--brand-soft": `color-mix(in srgb, ${tenant.primaryColor} 12%, #FFFFFF)`,
  } as React.CSSProperties;

  const closeProductHref =
    category !== "Todos"
      ? `/${tenant.slug}?cat=${encodeURIComponent(category)}`
      : `/${tenant.slug}`;

  return (
    <div style={tenantThemeVars} className="min-h-screen flex flex-col">
      {/* Clean Top Bar */}
      <header className="sticky top-0 z-30 bg-[var(--surface)]/92 backdrop-blur-md border-b border-[var(--border-warm)]">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <Link
            href="/painel"
            className="btn-ghost px-4 min-h-[38px] rounded-full text-xs font-bold flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Painel da confeiteira</span>
          </Link>

          <span className="text-xs font-medium text-[var(--ink-muted)] truncate">
            /{tenant.slug}
          </span>
        </div>
      </header>

      {/* Main Storefront */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 pt-5 pb-16 space-y-7">
        {initialNotice && (
          <div className="badge-orcamento rounded-2xl px-4 py-3 text-xs font-bold">
            {initialNotice}
          </div>
        )}

        {/* Boutique Editorial Cover Header */}
        <section className="surface-editorial rounded-3xl overflow-hidden">
          <div className="relative h-40 sm:h-56 w-full overflow-hidden">
            <img
              src="/images/hero-atelie.jpg"
              alt={`Ateliê ${tenant.name}`}
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#161D2B]/45 via-[#161D2B]/10 to-transparent" />
          </div>

          <div className="px-5 pb-6 sm:px-8 sm:pb-7">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="flex items-end gap-4">
                <img
                  src="/images/marina-avatar.jpg"
                  alt={tenant.name}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border-4 border-[var(--surface)] shadow-md shrink-0 -mt-10 sm:-mt-12 relative z-10"
                />
                <div className="pt-2 sm:pt-3">
                  <p className="text-xs font-bold text-[var(--brand)]">
                    Confeitaria artesanal
                  </p>
                  <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-[-0.02em] text-[var(--ink)] leading-tight mt-0.5">
                    {tenant.name}
                  </h1>
                </div>
              </div>
              <span className="text-xs font-medium text-[var(--ink-muted)] pb-1">
                /{tenant.slug}
              </span>
            </div>

            <p className="text-sm text-[var(--ink-soft)] mt-4 max-w-2xl leading-relaxed">
              {tenant.bio}
            </p>

            <div className="mt-4 pt-4 border-t border-[var(--border-warm)] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[var(--ink-soft)]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--ink)]">
                <Clock className="w-3.5 h-3.5 text-[var(--brand)]" />
                Encomendas com {tenant.minLeadHours}h de antecedência
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-[var(--brand)]" />
                Entrega ({formatBRL(tenant.deliveryFee)}) ou retirada gratuita
              </span>
            </div>
          </div>
        </section>

        {/* Menu Category Tabs — Real Links */}
        <div className="border-b border-[var(--border-warm)] flex items-center gap-5 overflow-x-auto no-scrollbar">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            const href =
              cat === "Todos"
                ? `/${tenant.slug}`
                : `/${tenant.slug}?cat=${encodeURIComponent(cat)}`;
            return (
              <Link
                key={cat}
                href={href}
                onClick={() => setCategory(cat)}
                className={`pb-3 text-sm cursor-pointer whitespace-nowrap border-b-2 transition-colors ${
                  active
                    ? "border-[var(--brand)] text-[var(--ink)] font-semibold"
                    : "border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {cat}
              </Link>
            );
          })}
        </div>

        {/* Editorial Menu Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
          {filteredProducts.map((p) => {
            const minPrice = Math.min(
              ...p.sizes.map((s) => p.basePrice + s.delta)
            );
            const productHref =
              category !== "Todos"
                ? `/${tenant.slug}?cat=${encodeURIComponent(category)}&product=${p.id}`
                : `/${tenant.slug}?product=${p.id}`;
            return (
              <article
                key={p.id}
                className="surface-card rounded-2xl overflow-hidden flex flex-col hover:border-[var(--brand)]/70 transition-all group"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--surface-subtle)]">
                  <img
                    src={p.imageUrl}
                    alt={p.name}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
                      <span>{p.category}</span>
                      {p.customizable && (
                        <span className="font-medium text-[var(--brand)]">
                          Personalize o sabor
                        </span>
                      )}
                    </div>
                    <h2 className="font-display text-xl font-semibold mt-1">
                      {p.name}
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-1.5 leading-relaxed">
                      {p.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3.5 border-t border-[var(--border-soft)]">
                    <div>
                      <span className="text-xs text-[var(--ink-muted)] block">
                        A partir de
                      </span>
                      <span className="font-display text-xl font-semibold tabular-nums">
                        {formatBRL(minPrice)}
                      </span>
                    </div>
                    <Link
                      href={productHref}
                      onClick={() => setSelectedProductId(p.id)}
                      className="btn-brand px-5 min-h-[42px] rounded-full text-xs font-bold cursor-pointer inline-flex items-center"
                    >
                      {p.customizable ? "Montar pedido" : "Encomendar"}
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Quiet Brand Attribution */}
        <footer className="pt-8 border-t border-[var(--border-soft)] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--ink-muted)]">
          <span>{tenant.name} · Feito artesanalmente sob encomenda</span>
          <Link
            href="/"
            className="inline-flex items-center gap-2 opacity-85 hover:opacity-100"
          >
            <span>Vitrine por</span>
            <ConfeitaLogo size="sm" />
          </Link>
        </footer>
      </main>

      {/* Modal 1: Product Order Builder (100% Native POST Form!) */}
      {activeProduct && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto">
          <form
            method="POST"
            action="/api/actions"
            className="surface-card w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl max-h-[92vh] overflow-y-auto shadow-2xl"
          >
            <input type="hidden" name="intent" value="catalog_direct_order" />
            <input type="hidden" name="slug" value={tenant.slug} />
            <input type="hidden" name="productId" value={activeProduct.id} />

            <div className="relative h-40 w-full overflow-hidden">
              <img
                src={activeProduct.imageUrl}
                alt={activeProduct.name}
                className="w-full h-full object-cover"
              />
              <Link
                href={closeProductHref}
                onClick={() => setSelectedProductId(null)}
                className="absolute top-3 right-3 bg-[var(--surface)]/92 p-2 rounded-xl cursor-pointer shadow inline-flex items-center justify-center"
                aria-label="Fechar"
              >
                <X className="w-4 h-4" />
              </Link>
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              <div>
                <span className="text-xs text-[var(--ink-muted)]">
                  {activeProduct.category}
                </span>
                <h2 className="font-display text-2xl font-semibold">
                  {activeProduct.name}
                </h2>
                <p className="text-xs text-[var(--ink-muted)] mt-1">
                  {activeProduct.description}
                </p>
              </div>

              {/* Size Options */}
              <div>
                <p className="text-xs font-semibold text-[var(--ink-muted)] mb-2">
                  1. Escolha o tamanho
                </p>
                <div className="space-y-2">
                  {activeProduct.sizes.map((s, idx) => (
                    <label
                      key={s.label}
                      className="flex items-center justify-between p-3 rounded-xl border border-[var(--border-warm)] bg-[var(--surface-subtle)]/50 cursor-pointer has-[:checked]:border-[var(--brand)] has-[:checked]:bg-[var(--brand-soft)]/50"
                    >
                      <div className="flex items-center gap-2.5">
                        <input
                          type="radio"
                          name="sizeIdx"
                          value={idx}
                          defaultChecked={idx === 0}
                          onChange={() => setSizeIdx(idx)}
                          className="accent-[var(--brand)]"
                        />
                        <span className="text-xs sm:text-sm font-medium">
                          {s.label}
                        </span>
                      </div>
                      <span className="text-xs sm:text-sm font-bold tabular-nums">
                        {formatBRL(activeProduct.basePrice + s.delta)}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {activeProduct.customizable && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-1">
                      Massa
                    </label>
                    <select
                      name="massa"
                      defaultValue={MASSAS[0]}
                      className="input-field w-full px-3 py-2 rounded-xl text-xs sm:text-sm"
                    >
                      {MASSAS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-1">
                      Recheio
                    </label>
                    <select
                      name="recheio"
                      defaultValue={RECHEIOS[0]}
                      className="input-field w-full px-3 py-2 rounded-xl text-xs sm:text-sm"
                    >
                      {RECHEIOS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-1">
                  {activeProduct.customizable
                    ? "Tema, frase no bolo ou alergias"
                    : "Sabores preferidos ou observações"}
                </label>
                <input
                  type="text"
                  name="tema"
                  placeholder={
                    activeProduct.customizable
                      ? 'Ex.: Tons pastéis, escrever "Parabéns Clara!"'
                      : "Ex.: Metade brigadeiro belga e metade pistache"
                  }
                  className="input-field w-full px-3 py-2 rounded-xl text-xs sm:text-sm"
                />
              </div>

              {/* Contact & Delivery */}
              <div className="pt-3 border-t border-[var(--border-warm)] space-y-3">
                <p className="text-xs font-semibold text-[var(--ink-muted)]">
                  2. Seus dados e data desejada
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    name="customerName"
                    required
                    placeholder="Seu nome"
                    className="input-field w-full px-3 py-2 rounded-xl text-xs sm:text-sm"
                  />
                  <input
                    type="text"
                    name="phone"
                    required
                    placeholder="Seu WhatsApp (11) 99999-9999"
                    className="input-field w-full px-3 py-2 rounded-xl text-xs sm:text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  <input
                    type="date"
                    name="deliveryDate"
                    required
                    min={initialToday}
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    className="input-field w-full px-2.5 py-2 rounded-xl text-xs sm:text-sm"
                  />
                  <input
                    type="time"
                    name="deliveryTime"
                    required
                    defaultValue="15:00"
                    className="input-field w-full px-2.5 py-2 rounded-xl text-xs sm:text-sm"
                  />
                  <select
                    name="deliveryType"
                    defaultValue="retirada"
                    className="col-span-2 sm:col-span-1 input-field w-full px-2.5 py-2 rounded-xl text-xs sm:text-sm"
                  >
                    <option value="retirada">Retirada (Grátis)</option>
                    <option value="entrega">
                      Entrega (+ {formatBRL(tenant.deliveryFee)})
                    </option>
                  </select>
                </div>

                {isDateFull && (
                  <div className="badge-orcamento rounded-xl p-2.5 text-xs">
                    Atenção: a agenda desta data está cheia ({dateOccupancy}/
                    {tenant.dailyOrderLimit}). Você pode enviar para consultar
                    encaixe!
                  </div>
                )}

                <input
                  type="text"
                  name="address"
                  placeholder="Endereço (se escolher entrega)"
                  className="input-field w-full px-3 py-2 rounded-xl text-xs sm:text-sm"
                />
              </div>

              <div className="flex items-center justify-between gap-3 pt-3 border-t border-[var(--border-warm)]">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[var(--ink-muted)]">Qtd:</span>
                  <input
                    type="number"
                    name="qty"
                    min="1"
                    max="20"
                    value={qty}
                    onChange={(e) =>
                      setQty(Math.max(1, Number(e.target.value || 1)))
                    }
                    className="input-field w-16 px-2.5 py-2 rounded-xl text-xs sm:text-sm font-bold text-center tabular-nums"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-brand px-5 min-h-[44px] rounded-full text-xs sm:text-sm font-bold cursor-pointer tabular-nums"
                >
                  Enviar pedido ·{" "}
                  {formatBRL(
                    (activeProduct.basePrice +
                      (activeProduct.sizes[sizeIdx]?.delta ?? 0)) *
                      qty
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Modal 2: SSR Order Confirmation */}
      {initialConfirmation && (
        <div className="fixed inset-0 z-50 bg-[#161D2B]/45 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto">
          <div className="surface-card w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 badge-pronto">
                <Check className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold">
                  Pedido {initialConfirmation.orderCode} registrado!
                </h2>
                <p className="text-xs text-[var(--ink-soft)]">
                  Salvo em <strong>Orçamento</strong> da {tenant.name} e pronto
                  para enviar no WhatsApp.
                </p>
              </div>
            </div>

            <pre className="text-xs whitespace-pre-wrap font-sans p-3.5 rounded-2xl surface-subtle max-h-52 overflow-y-auto leading-relaxed">
              {initialConfirmation.whatsappMessage}
            </pre>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyConfirmation}
                  className="btn-ghost px-3.5 min-h-[40px] rounded-full text-xs font-bold cursor-pointer flex items-center gap-1.5"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copiar
                    </>
                  )}
                </button>
                <a
                  href={initialConfirmation.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-zap px-4 min-h-[40px] rounded-full text-xs font-bold flex items-center gap-1.5"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <Link
                href={`/painel?tab=orders&order=${initialConfirmation.orderId}`}
                className="btn-brand px-4 min-h-[40px] rounded-full text-xs font-bold inline-flex items-center"
              >
                Ver no painel
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
