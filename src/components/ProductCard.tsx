"use client";

import React from "react";
import Link from "next/link";
import { Heart, Star, ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/catalog";
import { formatBRL, getBestInstallments, getDiscountPercent, getPixPrice } from "@/lib/format";
import { useStore } from "@/context/StoreContext";

interface ProductCardProps {
  product: Product;
  variant?: "carousel" | "plp";
}

export function ProductCard({ product, variant = "carousel" }: ProductCardProps) {
  const { config, toggleWishlist, isWishlisted, addToCart } = useStore();
  const pixPrice =
    Math.round(product.price * (1 - config.pixDiscountPercent / 100) * 100) / 100;
  const discountPct = getDiscountPercent(product.originalPrice, pixPrice);
  const installments = getBestInstallments(product.price);
  const wished = isWishlisted(product.id);

  return (
    <article className="group flex flex-col bg-white transition-all">
      {/* 1:1 Sharp Square Neutral Light-Gray Image Tile — Exact Centauro Card Style */}
      <div className="relative aspect-square w-full overflow-hidden bg-[#F4F4F5]">
        <Link href={`/produto/${product.slug}`} className="block h-full w-full">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        </Link>

        {/* Top-left Mint Green Discount Pill (Centauro bg_background.feedback.success.3) */}
        {discountPct > 0 && (
          <span className="absolute left-2.5 top-2.5 inline-flex h-[22px] items-center rounded bg-[#DCFCE7] px-2 text-[11px] font-bold text-[#15803D] tabular-nums">
            -{discountPct}%
          </span>
        )}

        {/* Top-right Wishlist Heart (subtle on hover or when active) */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product.id);
          }}
          aria-label={wished ? "Remover dos favoritos" : "Favoritar"}
          className={`absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow-sm transition-all ${
            wished
              ? "opacity-100 text-[var(--color-brand)]"
              : "opacity-0 group-hover:opacity-100 text-zinc-500 hover:text-[var(--color-brand)]"
          }`}
        >
          <Heart className={`h-4 w-4 ${wished ? "fill-current" : ""}`} />
        </button>

        {/* Quick add button on hover (PLP) */}
        {variant === "plp" && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              addToCart(product);
            }}
            className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-center gap-1.5 rounded-md bg-white/95 py-2 text-xs font-bold text-zinc-900 shadow-md opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all hover:bg-zinc-900 hover:text-white"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Adicionar rápido
          </button>
        )}
      </div>

      {/* Product Metadata */}
      <div className="flex flex-1 flex-col pt-3">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-zinc-400">
          {product.brand}
        </span>

        <Link
          href={`/produto/${product.slug}`}
          className="mt-0.5 line-clamp-2 min-h-[2.5rem] text-[14px] font-semibold leading-[1.28] text-zinc-900 group-hover:text-[var(--color-brand)] transition-colors"
        >
          {product.name}
        </Link>

        {/* PLP Variant adds description snippet + gold 5-star rating (exact Centauro PLP anatomy) */}
        {variant === "plp" && (
          <>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-500">
              {product.shortDescription}
            </p>
            <div className="mt-2 flex items-center gap-1">
              <div className="flex items-center text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-3.5 w-3.5 ${
                      i < Math.round(product.rating) ? "fill-amber-400" : "text-zinc-300"
                    }`}
                  />
                ))}
              </div>
              <span className="text-[11px] font-semibold text-zinc-600 tabular-nums">
                {product.rating.toFixed(1).replace(".", ",")} ({product.reviewCount})
              </span>
            </div>
          </>
        )}

        {/* Centauro Pix-First Pricing Hierarchy */}
        <div className="mt-2.5 space-y-0.5">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-[16px] font-extrabold text-zinc-950 tabular-nums">
              {formatBRL(pixPrice)}{" "}
              <span className="text-[12px] font-semibold text-zinc-700">no Pix</span>
            </span>
            {product.originalPrice > product.price && (
              <span className="text-xs text-zinc-400 line-through tabular-nums">
                {formatBRL(product.originalPrice)}
              </span>
            )}
          </div>
          <p className="text-[12px] text-zinc-500 tabular-nums">
            ou {formatBRL(product.price)} em até {installments.count}x de{" "}
            {formatBRL(installments.value)} sem juros
          </p>
        </div>

        {/* Teal Merchandising Tag (exact Centauro bottom tag pattern) */}
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
          {product.highlightTag && (
            <span className="text-[11px] font-bold text-[#0F766E]">
              {product.highlightTag}
            </span>
          )}
          {product.department === "brinquedos" && (
            <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 border border-amber-200/80">
              Brinquedo • INMETRO
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
