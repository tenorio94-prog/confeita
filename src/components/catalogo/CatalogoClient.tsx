"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  ShoppingBag,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import {
  addDaysISO,
  formatBRL,
  formatDateBR,
  parseSizes,
  ProductDTO,
  TenantDTO,
} from "@/lib/format";

interface CatalogoClientProps {
  tenant: TenantDTO;
  products: ProductDTO[];
  ordersCountByDate: Record<string, number>;
  initialToday: string;
}

const MASSA_OPTIONS = [
  "Baunilha Bourbon",
  "Chocolate Belga 50%",
  "Red Velvet",
  "Limão Siciliano",
];

const RECHEIO_OPTIONS = [
  "Ninho com Morango",
  "Brigadeiro Belga",
  "Doce de Leite com Nozes",
  "Cream Cheese & Frutas Vermelhas",
];

export function CatalogoClient({
  tenant,
  products,
  ordersCountByDate,
  initialToday,
}: CatalogoClientProps) {
  const categories = useMemo(() => {
    const cats = Array.from(new Set(products.map((p) => p.category)));
    return ["Todos", ...cats];
  }, [products]);

  const [selectedCategory, setSelectedCategory] = useState("Todos");
  const [activeProduct, setActiveProduct] = useState<ProductDTO | null>(null);

  // Montador de pedido
  const [sizeIdx, setSizeIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [massa, setMassa] = useState(MASSA_OPTIONS[0]);
  const [recheio, setRecheio] = useState(RECHEIO_OPTIONS[0]);
  const [tema, setTema] = useState("");
  const [deliveryDate, setDeliveryDate] = useState(addDaysISO(initialToday, 2));
  const [deliveryTime, setDeliveryTime] = useState("14:00");
  const [deliveryType, setDeliveryType] = useState<"retirada" | "entrega">(
    "retirada"
  );
  const [customerName, setCustomerName] = useState("");
  const [customerWhatsapp, setCustomerWhatsapp] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [allergies, setAllergies] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successData, setSuccessData] = useState<{
    code: string;
    whatsappUrl: string;
    total: number;
  } | null>(null);

  const filteredProducts = useMemo(() => {
    if (selectedCategory === "Todos") return products;
    return products.filter((p) => p.category === selectedCategory);
  }, [products, selectedCategory]);

  const activeSizes = useMemo(
    () => (activeProduct ? parseSizes(activeProduct.sizesJson) : []),
    [activeProduct]
  );

  const unitPrice = useMemo(() => {
    if (!activeProduct) return 0;
    if (activeSizes.length > 0 && activeSizes[sizeIdx]) {
      return activeSizes[sizeIdx].price;
    }
    return activeProduct.basePrice;
  }, [activeProduct, activeSizes, sizeIdx]);

  const totalAmount =
    unitPrice * quantity + (deliveryType === "entrega" ? tenant.deliveryFee : 0);

  const ordersOnSelectedDate = ordersCountByDate[deliveryDate] ?? 0;
  const isDateFull = ordersOnSelectedDate >= tenant.dailyOrderLimit;

  function openProductModal(product: ProductDTO) {
    setActiveProduct(product);
    setSizeIdx(0);
    setQuantity(1);
    setError("");
    setSuccessData(null);
  }

  async function handleSubmitOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!activeProduct) return;
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch(`/api/public/${tenant.slug}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerWhatsapp,
          customerAddress,
          allergies,
          deliveryDate,
          deliveryTime,
          deliveryType,
          notes,
          items: [
            {
              productId: activeProduct.id,
              quantity,
              unitPrice,
              customization: {
                tamanho: activeSizes[sizeIdx]?.label,
                massa: activeProduct.customizable ? massa : undefined,
                recheio: activeProduct.customizable ? recheio : undefined,
                tema: tema || undefined,
              },
            },
          ],
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Não foi possível enviar o pedido.");
        return;
      }

      setSuccessData({
        code: data.order.code,
        whatsappUrl: data.whatsappUrl,
        total: data.order.totalAmount,
      });
    } catch {
      setError("Erro de conexão ao enviar pedido.");
    } finally {
      setSubmitting(false);
    }
  }

  const brandStyle = {
    "--brand": tenant.primaryColor,
    "--brand-dark": tenant.primaryColor,
    "--brand-soft": `${tenant.primaryColor}18`,
  } as React.CSSProperties;

  return (
    <div style={brandStyle} className="min-h-screen bg-[var(--bg-linen)] pb-16">
      {/* Barra superior discreta */}
      <div className="border-b border-[var(--border-warm)] bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link href="/" className="opacity-85 hover:opacity-100">
            <BrandMark size="sm" color={tenant.primaryColor} />
          </Link>
          <Link
            href="/painel"
            className="text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--brand)]"
          >
            Sou a confeiteira →
          </Link>
        </div>
      </div>

      {/* Capa fotográfica + Retrato da Confeiteira */}
      <div className="mx-auto max-w-5xl px-4 pt-5 sm:px-6">
        <div className="overflow-hidden rounded-3xl border border-[var(--border-warm)] bg-white shadow-sm">
          <div className="relative h-48 sm:h-64 w-full">
            <img
              src={tenant.coverImageUrl}
              alt={tenant.name}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#24191C]/50 via-transparent to-transparent" />
          </div>

          <div className="relative px-5 pb-6 sm:px-8">
            <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-end gap-4">
                <img
                  src={tenant.avatarImageUrl}
                  alt={tenant.name}
                  className="h-24 w-24 rounded-full border-4 border-white object-cover shadow-md sm:h-28 sm:w-28"
                />
                <div className="pb-1">
                  <h1 className="font-serif text-2xl font-semibold text-[var(--ink)] sm:text-3xl">
                    {tenant.name}
                  </h1>
                  <p className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-[var(--ink-muted)]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" style={{ color: tenant.primaryColor }} />
                      Antecedência: {tenant.minLeadHours}h
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" style={{ color: tenant.primaryColor }} />
                      Entrega: {formatBRL(tenant.deliveryFee)} ou retirada grátis
                    </span>
                  </p>
                </div>
              </div>
            </div>

            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--ink-muted)]">
              {tenant.bio}
            </p>
          </div>
        </div>

        {/* Filtro por categoria */}
        <div className="mt-6 flex gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                style={
                  active
                    ? { backgroundColor: tenant.primaryColor, borderColor: tenant.primaryColor }
                    : undefined
                }
                className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? "text-white"
                    : "border-[var(--border-warm)] bg-white text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Grade de Produtos */}
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="group flex flex-col overflow-hidden rounded-3xl border border-[var(--border-warm)] bg-white transition-all hover:shadow-md"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--surface-warm)]">
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-103"
                />
                <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ink)]">
                  {product.category}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h2 className="font-serif text-lg font-semibold text-[var(--ink)]">
                    {product.name}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-muted)] line-clamp-3">
                    {product.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--border-warm)] pt-3.5">
                  <div>
                    <span className="block text-[10px] text-[var(--ink-muted)]">
                      A partir de
                    </span>
                    <span className="font-mono text-base font-semibold text-[var(--ink)]">
                      {formatBRL(product.basePrice)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => openProductModal(product)}
                    style={{ backgroundColor: tenant.primaryColor }}
                    className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    Encomendar
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal Montador de Pedido */}
      {activeProduct && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#24191C]/55 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => setActiveProduct(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl border border-[var(--border-warm)] bg-white shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--border-warm)] bg-white px-5 py-4">
              <div>
                <span
                  className="font-mono text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: tenant.primaryColor }}
                >
                  {activeProduct.category}
                </span>
                <h2 className="font-serif text-lg font-semibold text-[var(--ink)]">
                  {activeProduct.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveProduct(null)}
                className="rounded-full p-2 text-[var(--ink-muted)] hover:bg-[var(--surface-warm)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {successData ? (
              <div className="space-y-4 p-6 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-[var(--sage)]">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <div>
                  <span className="font-mono text-sm font-semibold text-[var(--brand)]">
                    Pedido {successData.code}
                  </span>
                  <h3 className="mt-1 font-serif text-2xl font-semibold text-[var(--ink)]">
                    Recebemos seu orçamento!
                  </h3>
                  <p className="mt-2 text-sm text-[var(--ink-muted)]">
                    Seu pedido foi registrado na agenda da{" "}
                    <strong>{tenant.name}</strong> para{" "}
                    <strong>{formatDateBR(deliveryDate)}</strong> (Total:{" "}
                    <strong>{formatBRL(successData.total)}</strong>). Agora envie no
                    WhatsApp para confirmar a disponibilidade e o sinal.
                  </p>
                </div>

                <a
                  href={successData.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:opacity-90"
                >
                  <MessageCircle className="h-4 w-4" />
                  Enviar pedido no WhatsApp
                </a>

                <button
                  type="button"
                  onClick={() => setActiveProduct(null)}
                  className="text-xs font-semibold text-[var(--ink-muted)] hover:underline"
                >
                  Voltar ao catálogo
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitOrder} className="space-y-4 p-5 sm:p-6">
                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-800">
                    {error}
                  </div>
                )}

                {/* Tamanhos */}
                {activeSizes.length > 0 && (
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                      Escolha o tamanho
                    </label>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      {activeSizes.map((sz, idx) => {
                        const selected = sizeIdx === idx;
                        return (
                          <button
                            key={sz.label}
                            type="button"
                            onClick={() => setSizeIdx(idx)}
                            style={
                              selected
                                ? {
                                    borderColor: tenant.primaryColor,
                                    backgroundColor: `${tenant.primaryColor}12`,
                                  }
                                : undefined
                            }
                            className="flex items-center justify-between rounded-xl border border-[var(--border-warm)] px-3.5 py-2.5 text-left text-xs"
                          >
                            <span className="font-semibold text-[var(--ink)]">
                              {sz.label}
                            </span>
                            <span className="font-mono font-semibold text-[var(--ink)]">
                              {formatBRL(sz.price)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Customização de sabores */}
                {activeProduct.customizable && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                        Massa
                      </label>
                      <select
                        value={massa}
                        onChange={(e) => setMassa(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[var(--border-warm)] bg-white px-3 py-2 text-sm"
                      >
                        {MASSA_OPTIONS.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                        Recheio
                      </label>
                      <select
                        value={recheio}
                        onChange={(e) => setRecheio(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[var(--border-warm)] bg-white px-3 py-2 text-sm"
                      >
                        {RECHEIO_OPTIONS.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                      Tema / Frase (opcional)
                    </label>
                    <input
                      value={tema}
                      onChange={(e) => setTema(e.target.value)}
                      placeholder="Ex: Minimalista com cerejas"
                      className="mt-1 w-full rounded-xl border border-[var(--border-warm)] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                      Quantidade
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={quantity}
                      onChange={(e) =>
                        setQuantity(Math.max(1, Number(e.target.value)))
                      }
                      className="mt-1 w-full rounded-xl border border-[var(--border-warm)] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                {/* Data, horário e modalidade */}
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                      Data desejada
                    </label>
                    <input
                      type="date"
                      required
                      min={initialToday}
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[var(--border-warm)] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                      Horário
                    </label>
                    <input
                      type="time"
                      required
                      value={deliveryTime}
                      onChange={(e) => setDeliveryTime(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[var(--border-warm)] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                      Recebimento
                    </label>
                    <select
                      value={deliveryType}
                      onChange={(e) =>
                        setDeliveryType(e.target.value as "retirada" | "entrega")
                      }
                      className="mt-1 w-full rounded-xl border border-[var(--border-warm)] bg-white px-3 py-2 text-sm"
                    >
                      <option value="retirada">Retirar no ateliê</option>
                      <option value="entrega">
                        Entrega (+{formatBRL(tenant.deliveryFee)})
                      </option>
                    </select>
                  </div>
                </div>

                {/* Alerta de lotação da agenda */}
                {isDateFull && (
                  <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                    <span>
                      A agenda de <strong>{formatDateBR(deliveryDate)}</strong> já
                      atingiu o limite diário ({ordersOnSelectedDate}/
                      {tenant.dailyOrderLimit}). Você ainda pode enviar o orçamento
                      para a confeiteira avaliar encaixe.
                    </span>
                  </div>
                )}

                {/* Dados do cliente */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Seu nome completo *"
                    className="rounded-xl border border-[var(--border-warm)] px-3.5 py-2.5 text-sm"
                  />
                  <input
                    required
                    value={customerWhatsapp}
                    onChange={(e) => setCustomerWhatsapp(e.target.value)}
                    placeholder="Seu WhatsApp *"
                    className="rounded-xl border border-[var(--border-warm)] px-3.5 py-2.5 text-sm"
                  />
                </div>

                {deliveryType === "entrega" && (
                  <input
                    required
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    placeholder="Endereço completo para entrega *"
                    className="w-full rounded-xl border border-[var(--border-warm)] px-3.5 py-2.5 text-sm"
                  />
                )}

                <input
                  value={allergies}
                  onChange={(e) => setAllergies(e.target.value)}
                  placeholder="Alguma alergia ou restrição? (ex: Sem lactose, Sem glúten)"
                  className="w-full rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2 text-sm"
                />

                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Observações extras..."
                  className="w-full rounded-xl border border-[var(--border-warm)] px-3.5 py-2 text-sm"
                />

                <div className="flex items-center justify-between border-t border-[var(--border-warm)] pt-4">
                  <div>
                    <span className="block text-[11px] text-[var(--ink-muted)]">
                      Total estimado
                    </span>
                    <span className="font-mono text-lg font-bold text-[var(--ink)]">
                      {formatBRL(totalAmount)}
                    </span>
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    style={{ backgroundColor: tenant.primaryColor }}
                    className="rounded-full px-6 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
                  >
                    {submitting ? "Enviando..." : "Enviar Pedido"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
