"use client";

import React, { useState } from "react";
import { Check, ExternalLink, Pause, Play, Plus, Store, X } from "lucide-react";
import { formatBRL, ProductDTO, TenantDTO } from "@/lib/format";

interface CardapioTabProps {
  tenant: TenantDTO;
  products: ProductDTO[];
  onProductUpdated: (product: ProductDTO) => void;
  onProductCreated: (product: ProductDTO) => void;
  onTenantUpdated: (tenant: TenantDTO) => void;
}

const COLOR_SWATCHES = [
  { label: "Framboesa", hex: "#8E2A48" },
  { label: "Cacau", hex: "#4E342E" },
  { label: "Sálvia", hex: "#3D6B52" },
  { label: "Terracota", hex: "#A84C32" },
  { label: "Ameixa", hex: "#5C2D50" },
];

export function CardapioTab({
  tenant,
  products,
  onProductUpdated,
  onProductCreated,
  onTenantUpdated,
}: CardapioTabProps) {
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [priceDraft, setPriceDraft] = useState("");
  const [showNewProduct, setShowNewProduct] = useState(false);

  // Novo produto
  const [pName, setPName] = useState("");
  const [pCategory, setPCategory] = useState("Bolos");
  const [pPrice, setPPrice] = useState("150");
  const [pDesc, setPDesc] = useState("");
  const [pImage, setPImage] = useState("/images/bolo-morangos.png");
  const [creatingProduct, setCreatingProduct] = useState(false);

  // Config da loja
  const [storeName, setStoreName] = useState(tenant.name);
  const [slug, setSlug] = useState(tenant.slug);
  const [primaryColor, setPrimaryColor] = useState(tenant.primaryColor);
  const [dailyOrderLimit, setDailyOrderLimit] = useState(tenant.dailyOrderLimit);
  const [minLeadHours, setMinLeadHours] = useState(tenant.minLeadHours);
  const [deliveryFee, setDeliveryFee] = useState(tenant.deliveryFee);
  const [whatsapp, setWhatsapp] = useState(tenant.whatsapp);
  const [pixKey, setPixKey] = useState(tenant.pixKey);
  const [bio, setBio] = useState(tenant.bio);
  const [savingTenant, setSavingTenant] = useState(false);
  const [tenantFeedback, setTenantFeedback] = useState("");

  async function toggleActive(product: ProductDTO) {
    const res = await fetch(`/api/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !product.active }),
    });
    if (res.ok) {
      const data = await res.json();
      onProductUpdated(data.product);
    }
  }

  async function savePrice(product: ProductDTO) {
    const numeric = Number(priceDraft.replace(",", "."));
    if (Number.isNaN(numeric) || numeric < 0) return;
    const res = await fetch(`/api/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ basePrice: numeric }),
    });
    if (res.ok) {
      const data = await res.json();
      onProductUpdated(data.product);
      setEditingPriceId(null);
    }
  }

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    setCreatingProduct(true);
    try {
      const numericPrice = Number(pPrice.replace(",", ".")) || 100;
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenantId: tenant.id,
          name: pName,
          category: pCategory,
          description: pDesc,
          basePrice: numericPrice,
          imageUrl: pImage,
          customizable: true,
          sizesJson: JSON.stringify([
            { label: "Padrão", serves: "12 fatias", price: numericPrice },
          ]),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        onProductCreated(data.product);
        setShowNewProduct(false);
        setPName("");
        setPDesc("");
      }
    } finally {
      setCreatingProduct(false);
    }
  }

  async function handleSaveTenant(e: React.FormEvent) {
    e.preventDefault();
    setSavingTenant(true);
    setTenantFeedback("");
    try {
      const res = await fetch("/api/tenant", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: tenant.id,
          name: storeName,
          slug: slug.trim().toLowerCase(),
          primaryColor,
          dailyOrderLimit: Number(dailyOrderLimit),
          minLeadHours: Number(minLeadHours),
          deliveryFee: Number(deliveryFee),
          whatsapp,
          pixKey,
          bio,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setTenantFeedback(data.error || "Erro ao salvar alterações.");
        return;
      }
      onTenantUpdated(data.tenant);
      setTenantFeedback("Configurações da vitrine salvas!");
      setTimeout(() => setTenantFeedback(""), 2500);
    } finally {
      setSavingTenant(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--brand)]">
            Vitrine & Operação
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-[var(--ink)] sm:text-3xl">
            Cardápio & Loja
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setShowNewProduct(true)}
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand)] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[var(--brand-dark)]"
        >
          <Plus className="h-4 w-4" />
          Novo Produto
        </button>
      </div>

      {/* Lista de Produtos */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => {
          const isEditing = editingPriceId === product.id;

          return (
            <div
              key={product.id}
              className={`overflow-hidden rounded-3xl border bg-white transition-opacity ${
                product.active
                  ? "border-[var(--border-warm)]"
                  : "border-[var(--border-warm)] opacity-65"
              }`}
            >
              <div className="relative h-36 w-full overflow-hidden bg-[var(--surface-warm)]">
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
                <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ink)]">
                  {product.category}
                </span>
              </div>

              <div className="p-4 space-y-3">
                <div>
                  <h3 className="font-serif text-base font-semibold text-[var(--ink)] line-clamp-1">
                    {product.name}
                  </h3>
                  <p className="mt-1 text-xs text-[var(--ink-muted)] line-clamp-2">
                    {product.description}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-[var(--border-warm)] pt-3">
                  {isEditing ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        step="0.5"
                        value={priceDraft}
                        onChange={(e) => setPriceDraft(e.target.value)}
                        className="w-24 rounded-lg border border-[var(--brand)] px-2 py-1 font-mono text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => savePrice(product)}
                        className="rounded-lg bg-[var(--sage)] p-1.5 text-white"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPriceId(product.id);
                        setPriceDraft(String(product.basePrice));
                      }}
                      className="text-left group"
                      title="Clique para editar preço base"
                    >
                      <span className="block text-[10px] text-[var(--ink-muted)]">
                        A partir de (editar)
                      </span>
                      <span className="font-mono text-sm font-semibold text-[var(--ink)] group-hover:text-[var(--brand)]">
                        {formatBRL(product.basePrice)}
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => toggleActive(product)}
                    className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                      product.active
                        ? "border-[var(--border-warm)] bg-[var(--bg-linen)] text-[var(--ink)] hover:border-amber-400"
                        : "border-emerald-300 bg-emerald-50 text-emerald-900"
                    }`}
                  >
                    {product.active ? (
                      <>
                        <Pause className="h-3 w-3" />
                        Pausar
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3" />
                        Ativar
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Personalização da Vitrine & Regras */}
      <form
        onSubmit={handleSaveTenant}
        className="rounded-3xl border border-[var(--border-warm)] bg-white p-5 sm:p-7 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-warm)] pb-4">
          <div className="flex items-center gap-2.5">
            <Store className="h-5 w-5 text-[var(--brand)]" />
            <div>
              <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
                Configurações da Loja & Catálogo
              </h2>
              <p className="text-xs text-[var(--ink-muted)]">
                Personalize a cor da vitrine, link público, chave Pix e regras de agenda.
              </p>
            </div>
          </div>

          <a
            href={`/${slug}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-warm)] bg-[var(--bg-linen)] px-4 py-2 text-xs font-semibold text-[var(--ink)] hover:border-[var(--brand)]"
          >
            Abrir /{slug}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Nome da Confeitaria
            </label>
            <input
              required
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] px-3.5 py-2.5 text-sm focus:border-[var(--brand)] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Slug do Catálogo (URL)
            </label>
            <div className="mt-1.5 flex items-center rounded-xl border border-[var(--border-warm)] px-3.5 py-2.5 text-sm">
              <span className="text-[var(--ink-muted)]">confeita.app/</span>
              <input
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full font-mono text-sm focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              WhatsApp da Confeitaria
            </label>
            <input
              required
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] px-3.5 py-2.5 font-mono text-sm focus:border-[var(--brand)] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Chave Pix (para mensagens de sinal)
            </label>
            <input
              value={pixKey}
              onChange={(e) => setPixKey(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] px-3.5 py-2.5 font-mono text-sm focus:border-[var(--brand)] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Limite diário (pedidos)
            </label>
            <input
              type="number"
              min={1}
              max={50}
              value={dailyOrderLimit}
              onChange={(e) => setDailyOrderLimit(Number(e.target.value))}
              className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] px-3.5 py-2.5 font-mono text-sm focus:border-[var(--brand)] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Antecedência mínima (horas)
            </label>
            <input
              type="number"
              min={0}
              value={minLeadHours}
              onChange={(e) => setMinLeadHours(Number(e.target.value))}
              className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] px-3.5 py-2.5 font-mono text-sm focus:border-[var(--brand)] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Taxa de entrega padrão (R$)
            </label>
            <input
              type="number"
              min={0}
              step="0.5"
              value={deliveryFee}
              onChange={(e) => setDeliveryFee(Number(e.target.value))}
              className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] px-3.5 py-2.5 font-mono text-sm focus:border-[var(--brand)] focus:outline-none"
            />
          </div>
        </div>

        {/* Cor principal da vitrine */}
        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            Cor Principal da Vitrine
          </label>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            {COLOR_SWATCHES.map((sw) => (
              <button
                key={sw.hex}
                type="button"
                onClick={() => setPrimaryColor(sw.hex)}
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
                  primaryColor.toLowerCase() === sw.hex.toLowerCase()
                    ? "border-[var(--ink)] bg-[var(--bg-linen)]"
                    : "border-[var(--border-warm)] bg-white"
                }`}
              >
                <span
                  className="h-4 w-4 rounded-full"
                  style={{ backgroundColor: sw.hex }}
                />
                {sw.label}
              </button>
            ))}
            <input
              type="color"
              value={primaryColor}
              onChange={(e) => setPrimaryColor(e.target.value)}
              className="h-8 w-10 cursor-pointer rounded-lg border border-[var(--border-warm)] bg-white p-0.5"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            Bio do Ateliê
          </label>
          <textarea
            rows={2}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] px-3.5 py-2 text-sm focus:border-[var(--brand)] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <span className="text-xs font-semibold text-[var(--sage)]">
            {tenantFeedback}
          </span>
          <button
            type="submit"
            disabled={savingTenant}
            className="rounded-full bg-[var(--brand)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-dark)] disabled:opacity-60"
          >
            {savingTenant ? "Salvando..." : "Salvar Configurações"}
          </button>
        </div>
      </form>

      {/* Modal Novo Produto */}
      {showNewProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#24191C]/50 p-4 backdrop-blur-xs"
          onClick={() => setShowNewProduct(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-[var(--border-warm)] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-[var(--border-warm)]">
              <h2 className="font-serif text-xl font-semibold">Novo Produto</h2>
              <button
                type="button"
                onClick={() => setShowNewProduct(false)}
                className="rounded-full p-1.5 text-[var(--ink-muted)] hover:bg-[var(--surface-warm)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateProduct} className="mt-4 space-y-3">
              <input
                required
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                placeholder="Nome do produto *"
                className="w-full rounded-xl border border-[var(--border-warm)] px-3.5 py-2 text-sm focus:border-[var(--brand)] focus:outline-none"
              />
              <div className="grid gap-3 grid-cols-2">
                <select
                  value={pCategory}
                  onChange={(e) => setPCategory(e.target.value)}
                  className="rounded-xl border border-[var(--border-warm)] bg-white px-3 py-2 text-sm focus:border-[var(--brand)] focus:outline-none"
                >
                  <option value="Bolos">Bolos</option>
                  <option value="Bento Cakes">Bento Cakes</option>
                  <option value="Doces">Doces</option>
                  <option value="Kits Festa">Kits Festa</option>
                  <option value="Tortas">Tortas</option>
                </select>
                <input
                  required
                  type="number"
                  step="0.5"
                  value={pPrice}
                  onChange={(e) => setPPrice(e.target.value)}
                  placeholder="Preço base (R$)"
                  className="rounded-xl border border-[var(--border-warm)] px-3.5 py-2 font-mono text-sm focus:border-[var(--brand)] focus:outline-none"
                />
              </div>
              <select
                value={pImage}
                onChange={(e) => setPImage(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-warm)] bg-white px-3.5 py-2 text-sm focus:border-[var(--brand)] focus:outline-none"
              >
                <option value="/images/bolo-morangos.png">Foto: Bolo com Morangos</option>
                <option value="/images/bento-cake.png">Foto: Bento Cake</option>
                <option value="/images/brigadeiros-gourmet.png">Foto: Brigadeiros Gourmet</option>
                <option value="/images/kit-festa.png">Foto: Kit Festa</option>
                <option value="/images/torta-banoffee.png">Foto: Torta</option>
              </select>
              <textarea
                rows={3}
                value={pDesc}
                onChange={(e) => setPDesc(e.target.value)}
                placeholder="Descrição dos ingredientes e sabores..."
                className="w-full rounded-xl border border-[var(--border-warm)] px-3.5 py-2 text-sm focus:border-[var(--brand)] focus:outline-none"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewProduct(false)}
                  className="rounded-full border border-[var(--border-warm)] px-4 py-2 text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={creatingProduct}
                  className="rounded-full bg-[var(--brand)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--brand-dark)]"
                >
                  {creatingProduct ? "Criando..." : "Adicionar ao Cardápio"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
