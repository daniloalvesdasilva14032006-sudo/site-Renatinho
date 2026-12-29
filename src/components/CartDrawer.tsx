"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  X,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  Truck,
  Tag,
  ArrowRight,
  ShieldCheck,
  Check,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatBRL } from "@/lib/format";

export function CartDrawer() {
  const router = useRouter();
  const {
    config,
    cart,
    cartCount,
    cartSubtotal,
    cartOpen,
    setCartOpen,
    updateQuantity,
    removeFromCart,
    appliedCoupon,
    setAppliedCoupon,
    showToast,
  } = useStore();

  const [couponInput, setCouponInput] = useState(appliedCoupon || "");
  const [couponError, setCouponError] = useState("");
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [validating, setValidating] = useState(false);

  if (!cartOpen) return null;

  const freeShippingRemaining = Math.max(0, config.freeShippingThreshold - cartSubtotal);
  const freeShippingProgress = Math.min(100, (cartSubtotal / config.freeShippingThreshold) * 100);
  const hasFreeItem = cart.some((i) => i.freeShipping);
  const freeShippingUnlocked = hasFreeItem || freeShippingRemaining <= 0;

  const subtotalAfterCoupon = Math.max(0, cartSubtotal - couponDiscount);
  const pixTotal =
    Math.round(subtotalAfterCoupon * (1 - config.pixDiscountPercent / 100) * 100) / 100;
  const pixEconomy = Math.round((subtotalAfterCoupon - pixTotal) * 100) / 100;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError("");
    setValidating(true);
    try {
      const res = await fetch("/api/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput, subtotal: cartSubtotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCouponError(data.error || "Cupom inválido.");
        setCouponDiscount(0);
        setAppliedCoupon("");
      } else {
        setAppliedCoupon(data.coupon.code);
        setCouponDiscount(data.discountAmount || 0);
        showToast(`Cupom ${data.coupon.code} aplicado!`, "success");
      }
    } catch {
      setCouponError("Erro ao validar cupom.");
    } finally {
      setValidating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
        onClick={() => setCartOpen(false)}
      />

      <aside className="relative z-10 flex h-full w-full max-w-[440px] flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5" style={{ color: "var(--color-brand)" }} />
            <h2 className="text-base font-extrabold text-zinc-900">
              Meu Carrinho ({cartCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Fechar carrinho"
            className="rounded-full p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        {cart.length > 0 && (
          <div className="bg-[#F4F4F5] px-5 py-3 border-b border-zinc-200">
            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-800">
              <Truck className="h-4 w-4 text-[#0F766E] shrink-0" />
              {freeShippingUnlocked ? (
                <span className="text-[#0F766E]">
                  Parabéns! Você ganhou <strong>Frete Grátis</strong> neste pedido!
                </span>
              ) : (
                <span>
                  Faltam <strong className="tabular-nums">{formatBRL(freeShippingRemaining)}</strong>{" "}
                  para ganhar <strong>Frete Grátis</strong>
                </span>
              )}
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${freeShippingUnlocked ? 100 : freeShippingProgress}%`,
                  backgroundColor: freeShippingUnlocked ? "#0F766E" : "var(--color-brand)",
                }}
              />
            </div>
          </div>
        )}

        {/* Items List */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F4F4F5] text-zinc-400 mb-4">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <h3 className="text-base font-bold text-zinc-900">Seu carrinho está vazio</h3>
              <p className="mt-1 max-w-xs text-sm text-zinc-500">
                Explore roupas 100% algodão para bebês e crianças e nossa aba de brinquedos com selo INMETRO.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                <Link
                  href="/categoria/bebe"
                  onClick={() => setCartOpen(false)}
                  className="rounded-lg px-4 py-2.5 text-xs font-extrabold"
                  style={{
                    backgroundColor: "var(--color-brand)",
                    color: "var(--color-brand-ink)",
                  }}
                >
                  Ver Moda Bebê
                </Link>
                <Link
                  href="/brinquedos"
                  onClick={() => setCartOpen(false)}
                  className="rounded-lg border border-zinc-300 px-4 py-2.5 text-xs font-bold text-zinc-800 hover:bg-zinc-50"
                >
                  Aba de Brinquedos
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.map((item) => (
                <div
                  key={item.key}
                  className="flex gap-3.5 rounded-xl border border-zinc-200 p-3 bg-white"
                >
                  <Link
                    href={`/produto/${item.slug}`}
                    onClick={() => setCartOpen(false)}
                    className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[#F4F4F5]"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/produto/${item.slug}`}
                        onClick={() => setCartOpen(false)}
                        className="line-clamp-2 text-xs font-bold text-zinc-900 hover:text-[var(--color-brand)]"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        aria-label="Remover item"
                        className="text-zinc-400 hover:text-red-600 p-0.5"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <p className="mt-1 text-[11px] text-zinc-500">
                      Cor: <span className="text-zinc-700">{item.color}</span> • Tam:{" "}
                      <span className="font-semibold text-zinc-800">{item.size}</span>
                    </p>

                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="flex items-center rounded-md border border-zinc-200">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity - 1)}
                          className="flex h-7 w-7 items-center justify-center text-zinc-600 hover:bg-zinc-100"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-bold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity + 1)}
                          className="flex h-7 w-7 items-center justify-center text-zinc-600 hover:bg-zinc-100"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="text-right tabular-nums">
                        <p className="text-sm font-extrabold text-zinc-900">
                          {formatBRL(item.price * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {/* Coupon Box */}
              <div className="rounded-xl bg-[#F4F4F5] p-3.5">
                <label className="flex items-center gap-1.5 text-xs font-bold text-zinc-800 mb-2">
                  <Tag className="h-3.5 w-3.5 text-[var(--color-brand)]" />
                  Cupom de desconto
                </label>
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Ex: BEMVINDO10"
                    className="flex-1 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs font-semibold uppercase focus:border-zinc-900 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={validating}
                    className="rounded-lg bg-zinc-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-zinc-800 disabled:opacity-50"
                  >
                    Aplicar
                  </button>
                </form>
                {couponError && <p className="mt-1.5 text-[11px] text-red-600">{couponError}</p>}
                {appliedCoupon && !couponError && (
                  <p className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                    <Check className="h-3.5 w-3.5" /> Cupom {appliedCoupon} ativo!
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer Totals & Checkout CTA */}
        {cart.length > 0 && (
          <div className="border-t border-zinc-200 bg-white p-5 space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-zinc-600">
                <span>Subtotal ({cartCount} {cartCount === 1 ? "item" : "itens"})</span>
                <span className="tabular-nums font-medium">{formatBRL(cartSubtotal)}</span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Cupom ({appliedCoupon})</span>
                  <span className="tabular-nums">-{formatBRL(couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between items-baseline pt-2 border-t border-zinc-100">
                <span className="font-bold text-zinc-900">Total no Pix ({config.pixDiscountPercent}% OFF)</span>
                <span className="text-lg font-black text-zinc-950 tabular-nums">
                  {formatBRL(pixTotal)}
                </span>
              </div>
              <p className="text-right text-[11px] font-semibold text-emerald-700 tabular-nums">
                Você economiza {formatBRL(pixEconomy)} pagando no Pix!
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setCartOpen(false);
                router.push("/checkout");
              }}
              className="flex w-full items-center justify-center gap-2 rounded-lg py-3.5 text-sm font-extrabold shadow-sm hover:opacity-95 transition-opacity"
              style={{
                backgroundColor: "var(--color-brand)",
                color: "var(--color-brand-ink)",
              }}
            >
              <span>Finalizar Compra e Pagar</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-zinc-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
              <span>Pix, Cartão em até {config.maxInstallments}x sem juros ou Boleto</span>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
