"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronRight,
  Heart,
  Star,
  Share2,
  Link2,
  Ruler,
  Truck,
  Store,
  ShieldCheck,
  RefreshCw,
  Award,
  Check,
  Maximize2,
  X,
  Loader2,
  ShoppingCart,
} from "lucide-react";
import type { Product } from "@/lib/catalog";
import { useStore } from "@/context/StoreContext";
import { formatBRL, formatCep, getBestInstallments, getDiscountPercent } from "@/lib/format";
import { SizeGuideModal } from "./SizeGuideModal";
import { ProductCarousel } from "./ProductCarousel";

export function ProductDetailClient({ product }: { product: Product }) {
  const router = useRouter();
  const { config, products, addToCart, toggleWishlist, isWishlisted, location, showToast } =
    useStore();

  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name || "Padrão");
  const [selectedSize, setSelectedSize] = useState(
    product.sizes.find((s) => s.inStock)?.label || product.sizes[0]?.label || "Único"
  );
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);
  const [shippingMode, setShippingMode] = useState<"casa" | "retirada">("casa");
  const [cep, setCep] = useState(location?.cep || "");
  const [shippingLoading, setShippingLoading] = useState(false);
  const [shippingResult, setShippingResult] = useState<{
    address: { city: string; state: string; street: string };
    options: { id: string; label: string; price: number; estimatedDays: string; highlight?: string }[];
  } | null>(null);
  const [shippingError, setShippingError] = useState("");
  const [activeReviewTag, setActiveReviewTag] = useState("");
  const [localReviews, setLocalReviews] = useState(product.reviews);
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [reviewAuthor, setReviewAuthor] = useState("");
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewRating, setReviewRating] = useState(5);

  const pixPrice =
    Math.round(product.price * (1 - config.pixDiscountPercent / 100) * 100) / 100;
  const discountPct = getDiscountPercent(product.originalPrice, pixPrice);
  const installments = getBestInstallments(product.price);
  const wished = isWishlisted(product.id);

  const similarProducts = products
    .filter((p) => p.id !== product.id && p.department === product.department)
    .concat(products.filter((p) => p.id !== product.id && p.department !== product.department))
    .slice(0, 6);

  // 4 distinct studio framing tiles for Centauro's signature 2x2 high-visibility gallery
  const galleryViews = [
    { label: "Vista Principal", className: "object-cover object-center scale-100" },
    { label: "Detalhe do Acabamento", className: "object-cover object-top scale-[1.28]" },
    { label: "Zoom de Textura", className: "object-cover object-center scale-[1.45]" },
    { label: "Ângulo Completo", className: "object-cover object-bottom scale-[1.18]" },
  ];

  const handleBuyNow = () => {
    addToCart(product, {
      color: selectedColor,
      size: selectedSize,
      quantity: 1,
      openDrawer: false,
    });
    router.push("/checkout");
  };

  const handleAddToCart = () => {
    addToCart(product, {
      color: selectedColor,
      size: selectedSize,
      quantity: 1,
      openDrawer: true,
    });
  };

  const handleCalcShipping = async (e: React.FormEvent) => {
    e.preventDefault();
    setShippingError("");
    const digits = cep.replace(/\D/g, "");
    if (digits.length !== 8) {
      setShippingError("Informe um CEP válido com 8 dígitos.");
      return;
    }
    setShippingLoading(true);
    try {
      const res = await fetch("/api/shipping", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cep: digits,
          subtotal: product.price,
          hasFreeShippingItem: product.freeShipping,
        }),
      });
      const data = await res.json();
      if (!res.ok) setShippingError(data.error || "Erro ao calcular frete.");
      else setShippingResult(data);
    } catch {
      setShippingError("Não foi possível consultar o CEP.");
    } finally {
      setShippingLoading(false);
    }
  };

  const handleCopyLink = () => {
    if (typeof window !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
      showToast("Link do produto copiado!", "info");
    }
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewAuthor.trim() || !reviewComment.trim()) return;
    setLocalReviews((prev) => [
      {
        id: `rev-${Date.now()}`,
        author: reviewAuthor.trim(),
        city: location ? `${location.city}, ${location.state}` : "Brasil",
        rating: reviewRating,
        date: new Date().toLocaleDateString("pt-BR"),
        verified: true,
        title: reviewTitle.trim() || "Excelente produto!",
        comment: reviewComment.trim(),
        tags: ["Compra verificada"],
      },
      ...prev,
    ]);
    setReviewAuthor("");
    setReviewTitle("");
    setReviewComment("");
    setReviewFormOpen(false);
    showToast("Avaliação enviada com sucesso! Obrigado.", "success");
  };

  const allReviewTags = Array.from(new Set(localReviews.flatMap((r) => r.tags)));
  const visibleReviews = activeReviewTag
    ? localReviews.filter((r) => r.tags.includes(activeReviewTag))
    : localReviews;

  const deptLabelMap: Record<string, string> = {
    bebe: "Bebê (0-2 anos)",
    infantil: "Moda Infantil",
    calcados: "Calçados",
    brinquedos: "Brinquedos",
  };

  const deptHref = product.department === "brinquedos" ? "/brinquedos" : `/categoria/${product.department}`;

  return (
    <div className="mx-auto max-w-[1400px] px-4 lg:px-6 py-6">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-500 mb-5">
        <Link href="/" className="hover:text-zinc-900 hover:underline">
          Início
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href={deptHref} className="hover:text-zinc-900 hover:underline">
          {deptLabelMap[product.department] || product.department}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-zinc-900 truncate max-w-[260px]">{product.name}</span>
      </nav>

      {/* CENTAURO 2-COLUMN PDP: Left ~60% 2x2 Photo Grid / Right ~40% Sticky Buybox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* LEFT: 2x2 High-Visibility Studio Gallery */}
        <div className="lg:col-span-7">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {galleryViews.map((view, idx) => (
              <button
                key={view.label}
                type="button"
                onClick={() => setLightboxOpen(true)}
                className={`group relative aspect-square w-full overflow-hidden bg-[#F4F4F5] ${
                  idx > 0 ? "hidden sm:block" : ""
                }`}
              >
                <img
                  src={product.image}
                  alt={`${product.name} — ${view.label}`}
                  className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${view.className}`}
                />
                {idx === 0 && discountPct > 0 && (
                  <span className="absolute left-3 top-3 rounded bg-[#DCFCE7] px-2.5 py-1 text-xs font-extrabold text-[#15803D]">
                    -{discountPct}%
                  </span>
                )}
                <span className="absolute bottom-2.5 left-2.5 rounded bg-white/85 px-2 py-0.5 text-[10px] font-bold text-zinc-600 opacity-0 group-hover:opacity-100 transition-opacity">
                  {view.label}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-white px-5 py-2 text-xs font-bold text-zinc-800 shadow-xs hover:border-zinc-900 transition-colors"
            >
              <span>Mais imagens &amp; zoom</span>
              <Maximize2 className="h-3.5 w-3.5 text-[#0F766E]" />
            </button>
          </div>
        </div>

        {/* RIGHT: Centauro Buybox */}
        <div className="lg:col-span-5 lg:sticky lg:top-[146px] space-y-5">
          {/* Title + Wishlist Heart */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-xs font-extrabold uppercase tracking-wider text-zinc-400">
                {product.brand} • REF: {product.sku}
              </span>
              <div className="flex items-center gap-1.5">
                {product.badges.slice(0, 2).map((b) => (
                  <span
                    key={b}
                    className="rounded bg-[#F0FDFA] border border-[#0F766E]/20 px-2 py-0.5 text-[10px] font-bold text-[#0F766E]"
                  >
                    {b}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-start justify-between gap-3">
              <h1 className="text-xl sm:text-2xl font-extrabold leading-snug text-zinc-950">
                {product.name}
              </h1>
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Salvar nos favoritos"
                className="mt-1 shrink-0 rounded-full p-2 hover:bg-zinc-100 transition-colors"
                style={{ color: "var(--color-brand)" }}
              >
                <Heart className={`h-6 w-6 ${wished ? "fill-current" : ""}`} />
              </button>
            </div>

            {/* Rating + Share Row */}
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <a href="#avaliacoes" className="flex items-center gap-1.5 hover:underline">
                <div className="flex items-center text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400" />
                  ))}
                </div>
                <span className="font-bold text-zinc-900">
                  {product.rating.toFixed(1).replace(".", ",")}
                </span>
                <span className="text-zinc-500">({localReviews.length + product.reviewCount} avaliações)</span>
              </a>

              <div className="flex items-center gap-3 text-zinc-600">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1 hover:text-zinc-900 font-semibold"
                >
                  <Link2 className="h-3.5 w-3.5" /> Copiar link
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`Olha esse produto na ${config.name}: ${product.name}`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-emerald-700 font-semibold"
                >
                  <Share2 className="h-3.5 w-3.5" /> Compartilhar
                </a>
              </div>
            </div>
          </div>

          {/* Pix-First Price Block (Centauro Exact Visual Hierarchy) */}
          <div className="rounded-xl bg-[#F4F4F5]/70 border border-zinc-200/80 p-4 space-y-1">
            {product.originalPrice > product.price && (
              <p className="text-xs text-zinc-400 line-through tabular-nums">
                De {formatBRL(product.originalPrice)}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-2xl sm:text-[28px] font-black text-zinc-950 tabular-nums">
                {formatBRL(pixPrice)}{" "}
                <span className="text-sm font-bold text-zinc-700">no Pix</span>
              </span>
              {discountPct > 0 && (
                <span className="rounded bg-[#DCFCE7] px-2 py-0.5 text-xs font-extrabold text-[#15803D]">
                  -{discountPct}%
                </span>
              )}
            </div>
            <p className="text-sm text-zinc-600 tabular-nums">
              ou <strong className="text-zinc-900">{formatBRL(product.price)}</strong> em até{" "}
              <strong className="text-zinc-900">
                {installments.count}x de {formatBRL(installments.value)}
              </strong>{" "}
              sem juros
            </p>
          </div>

          {/* Color Selector */}
          <div>
            <p className="text-xs font-bold text-zinc-700 mb-2">
              Cor / Versão: <span className="font-extrabold text-zinc-950">{selectedColor}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {product.colors.map((c) => {
                const active = selectedColor === c.name;
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c.name)}
                    className={`flex items-center gap-2 rounded-lg border-2 px-3 py-2 text-xs font-semibold transition-all ${
                      active
                        ? "border-zinc-900 bg-zinc-50 text-zinc-950"
                        : "border-zinc-200 hover:border-zinc-400 text-zinc-700"
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: c.hex }}
                    />
                    <span>{c.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size / Age Selector + Tabela de Medidas (Centauro pills) */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-bold text-zinc-700">
                {product.department === "brinquedos" ? "Versão / Faixa Etária:" : "Selecione o tamanho:"}
              </p>
              {product.department !== "brinquedos" && (
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-bold text-zinc-800 hover:border-[#0F766E] hover:text-[#0F766E] transition-colors"
                >
                  <Ruler className="h-3.5 w-3.5 text-[#0F766E]" />
                  Tabela de medidas
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {product.sizes.map((sz) => {
                const active = selectedSize === sz.label;
                return (
                  <button
                    key={sz.label}
                    type="button"
                    disabled={!sz.inStock}
                    onClick={() => setSelectedSize(sz.label)}
                    className={`min-w-[56px] rounded-lg border px-3 py-2 text-center transition-all ${
                      !sz.inStock
                        ? "border-zinc-200 bg-zinc-100 text-zinc-400 line-through cursor-not-allowed"
                        : active
                          ? "border-zinc-950 bg-zinc-950 text-white shadow-xs"
                          : "border-zinc-300 bg-white text-zinc-900 hover:border-zinc-900"
                    }`}
                  >
                    <span className="block text-xs font-extrabold">{sz.label}</span>
                    {sz.sublabel && (
                      <span
                        className={`block text-[10px] ${
                          active ? "text-zinc-300" : "text-zinc-500"
                        }`}
                      >
                        {sz.sublabel}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stacked Full-Width CTAs (Warm Golden "Comprar agora" + Outlined "Adicionar ao carrinho") */}
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={handleBuyNow}
              className="w-full rounded-lg py-3.5 text-sm font-extrabold shadow-sm hover:opacity-95 transition-opacity"
              style={{
                backgroundColor: "var(--color-brand)",
                color: "var(--color-brand-ink)",
              }}
            >
              Comprar agora
            </button>
            <button
              type="button"
              onClick={handleAddToCart}
              className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-zinc-900 bg-white py-3 text-sm font-extrabold text-zinc-900 hover:bg-[#FEF8E2] transition-colors"
            >
              <ShoppingCart className="h-4 w-4" />
              Adicionar ao carrinho
            </button>
          </div>

          {/* Centauro Shipping Calculator ("Consulte o frete" + Receba em Casa / Retire em Loja cards) */}
          <div className="pt-2 border-t border-zinc-200 space-y-3">
            <p className="text-sm font-extrabold text-zinc-900">Consulte o frete e prazo</p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setShippingMode("casa")}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 p-3.5 transition-all ${
                  shippingMode === "casa"
                    ? "border-[#0F766E] bg-[#F0FDFA]/60 text-zinc-950"
                    : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300"
                }`}
              >
                <Truck className="h-5 w-5 text-zinc-800" />
                <span className="text-xs font-bold">Receba em Casa</span>
              </button>
              <button
                type="button"
                onClick={() => setShippingMode("retirada")}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 p-3.5 transition-all ${
                  shippingMode === "retirada"
                    ? "border-[#0F766E] bg-[#F0FDFA]/60 text-zinc-950"
                    : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300"
                }`}
              >
                <Store className="h-5 w-5 text-zinc-800" />
                <span className="text-xs font-bold">Retire na Loja</span>
              </button>
            </div>

            <form onSubmit={handleCalcShipping} className="flex gap-2">
              <input
                type="text"
                value={cep}
                onChange={(e) => setCep(formatCep(e.target.value))}
                placeholder="Digite o CEP (ex: 01310-100)"
                className="flex-1 rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:outline-none"
              />
              <button
                type="submit"
                disabled={shippingLoading}
                className="rounded-lg bg-zinc-200 hover:bg-zinc-900 hover:text-white px-5 py-2.5 text-xs font-extrabold text-zinc-800 transition-colors disabled:opacity-50"
              >
                {shippingLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Calcular"}
              </button>
            </form>
            {shippingError && <p className="text-xs text-red-600">{shippingError}</p>}

            {shippingResult && (
              <div className="rounded-xl bg-[#F4F4F5] p-3.5 space-y-2">
                <p className="text-xs font-bold text-zinc-700">
                  Opções para{" "}
                  <span className="text-zinc-950">
                    {shippingResult.address.city} - {shippingResult.address.state}
                  </span>
                </p>
                {shippingResult.options
                  .filter((o) =>
                    shippingMode === "retirada" ? o.id === "retirada" : o.id !== "retirada"
                  )
                  .map((opt) => (
                    <div
                      key={opt.id}
                      className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-xs"
                    >
                      <div>
                        <p className="font-bold text-zinc-900">{opt.label}</p>
                        <p className="text-zinc-500">{opt.estimatedDays}</p>
                      </div>
                      <span
                        className={`font-extrabold tabular-nums ${
                          opt.price === 0 ? "text-[#0F766E]" : "text-zinc-900"
                        }`}
                      >
                        {opt.price === 0 ? "Grátis" : formatBRL(opt.price)}
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>

          {/* Trust Rows */}
          <div className="space-y-2 pt-2 border-t border-zinc-200 text-xs text-zinc-700">
            <div className="flex items-center gap-2">
              <RefreshCw className="h-4 w-4 text-[#0F766E]" />
              <span>
                <strong>1ª Troca Grátis</strong> em até 30 dias após o recebimento
              </span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#0F766E]" />
              <span>Pagamento protegido e entrega garantida pela {config.name}</span>
            </div>
            {product.inmetroCode && (
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-amber-600" />
                <span>
                  Brinquedo Certificado <strong>INMETRO {product.inmetroCode}</strong>
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* LOWER PDP SECTIONS: Description + Spec Table + Reviews */}
      <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 border-t border-zinc-200 pt-10">
        <div className="lg:col-span-7 space-y-8">
          {/* Informações do Produto */}
          <section>
            <h2 className="text-xl font-extrabold text-zinc-900 mb-3">Informações do Produto</h2>
            <p className={`text-sm leading-relaxed text-zinc-700 ${!descExpanded ? "line-clamp-4" : ""}`}>
              {product.description}
            </p>
            <button
              type="button"
              onClick={() => setDescExpanded((v) => !v)}
              className="mt-2 text-xs font-bold hover:underline"
              style={{ color: "var(--color-brand)" }}
            >
              {descExpanded ? "Ler menos" : "Ler mais"}
            </button>
          </section>

          {/* Principais Características (Centauro Key-Value Spec Table) */}
          <section>
            <h2 className="text-xl font-extrabold text-zinc-900 mb-4">
              Principais Características
            </h2>
            <div className="overflow-hidden rounded-xl border border-zinc-200 divide-y divide-zinc-100">
              {product.specs.map((spec, idx) => (
                <div
                  key={spec.label}
                  className={`grid grid-cols-1 sm:grid-cols-3 gap-1 px-4 py-3 text-sm ${
                    idx % 2 === 0 ? "bg-[#F4F4F5]/60" : "bg-white"
                  }`}
                >
                  <span className="font-bold text-zinc-900">{spec.label}</span>
                  <span className="sm:col-span-2 text-zinc-700">{spec.value}</span>
                </div>
              ))}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 px-4 py-3 text-sm bg-[#F4F4F5]/60">
                <span className="font-bold text-zinc-900">Faixa Etária</span>
                <span className="sm:col-span-2 text-zinc-700">{product.ageRanges.join(", ")}</span>
              </div>
            </div>
          </section>
        </div>

        {/* Avaliações (Centauro sentiment filter chips + verified badge) */}
        <section id="avaliacoes" className="lg:col-span-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-extrabold text-zinc-900">Avaliações dos clientes</h2>
            <button
              type="button"
              onClick={() => setReviewFormOpen((v) => !v)}
              className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-bold text-zinc-800 hover:bg-zinc-900 hover:text-white transition-colors"
            >
              Avaliar produto
            </button>
          </div>

          <div className="rounded-xl bg-[#F4F4F5] p-4 flex items-center gap-4 mb-4">
            <div className="text-center pr-4 border-r border-zinc-300">
              <p className="text-3xl font-black text-zinc-950 tabular-nums">
                {product.rating.toFixed(1).replace(".", ",")}
              </p>
              <div className="flex items-center text-amber-400 justify-center mt-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-amber-400" />
                ))}
              </div>
              <p className="text-[11px] text-zinc-500 mt-0.5">
                {localReviews.length + product.reviewCount} notas
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {allReviewTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setActiveReviewTag(activeReviewTag === tag ? "" : tag)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                    activeReviewTag === tag
                      ? "bg-zinc-900 text-white"
                      : "bg-white text-zinc-700 hover:bg-zinc-200"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {reviewFormOpen && (
            <form
              onSubmit={handleAddReview}
              className="mb-5 rounded-xl border border-zinc-200 p-4 space-y-3 bg-white"
            >
              <div className="flex items-center gap-1">
                <span className="text-xs font-bold text-zinc-700 mr-2">Sua nota:</span>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setReviewRating(n)}
                    className="p-0.5"
                  >
                    <Star
                      className={`h-5 w-5 ${
                        n <= reviewRating ? "fill-amber-400 text-amber-400" : "text-zinc-300"
                      }`}
                    />
                  </button>
                ))}
              </div>
              <input
                type="text"
                required
                value={reviewAuthor}
                onChange={(e) => setReviewAuthor(e.target.value)}
                placeholder="Seu nome"
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="Título da avaliação (opcional)"
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-xs"
              />
              <textarea
                required
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Conte o que achou do tecido, tamanho ou brinquedo..."
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="rounded-lg px-4 py-2 text-xs font-extrabold"
                style={{
                  backgroundColor: "var(--color-brand)",
                  color: "var(--color-brand-ink)",
                }}
              >
                Publicar avaliação
              </button>
            </form>
          )}

          <div className="space-y-3">
            {visibleReviews.map((rev) => (
              <div key={rev.id} className="rounded-xl border border-zinc-200 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${
                          i < rev.rating ? "fill-amber-400" : "text-zinc-300"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] text-zinc-400">{rev.date}</span>
                </div>
                <h4 className="mt-1.5 text-sm font-bold text-zinc-900">{rev.title}</h4>
                <p className="mt-1 text-xs leading-relaxed text-zinc-600">{rev.comment}</p>
                <div className="mt-2.5 flex items-center justify-between text-[11px] text-zinc-500">
                  <span>
                    <strong className="text-zinc-800">{rev.author}</strong> — {rev.city}
                  </span>
                  {rev.verified && (
                    <span className="inline-flex items-center gap-1 font-bold text-[#0F766E]">
                      <Check className="h-3 w-3" /> Compra verificada
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Similar Products Shelf */}
      <div className="mt-16">
        <ProductCarousel
          title="Produtos similares que você também vai amar"
          products={similarProducts}
        />
      </div>

      {/* Size Guide Modal */}
      <SizeGuideModal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        defaultTab={
          product.department === "calcados"
            ? "calcados"
            : product.department === "infantil"
              ? "infantil"
              : "bebe"
        }
      />

      {/* Zoom Lightbox Modal */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute right-5 top-5 rounded-full bg-white p-2 text-zinc-900 shadow-lg"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={product.image}
            alt={product.name}
            className="max-h-[85vh] max-w-[90vw] rounded-2xl bg-[#F4F4F5] object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}
