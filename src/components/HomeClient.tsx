"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  QrCode,
  CreditCard,
  RefreshCw,
  Award,
  Puzzle,
  Sparkles,
  ArrowRight,
  Copy,
  Check,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ProductCarousel } from "./ProductCarousel";
import { NewsletterBox } from "./NewsletterBox";

export function HomeClient() {
  const { config, products, setAppliedCoupon, showToast } = useStore();
  const [slideIdx, setSlideIdx] = useState(0);
  const [copiedCoupon, setCopiedCoupon] = useState(false);

  const slides = config.heroSlides;

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [slides.length]);

  const currentSlide = slides[slideIdx] || slides[0];
  const clothingProducts = products.filter((p) => p.department !== "brinquedos");
  const toyProducts = products.filter((p) => p.department === "brinquedos");

  const handleUsePromoCoupon = () => {
    const code = config.promoStripCoupon || "BEMVINDO10";
    setAppliedCoupon(code);
    setCopiedCoupon(true);
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    showToast(`Cupom ${code} copiado e ativado no seu carrinho!`, "success");
    setTimeout(() => setCopiedCoupon(false), 2500);
  };

  return (
    <div className="space-y-10 lg:space-y-14 pb-8">
      {/* 1. HERO FULL-WIDTH CAROUSEL (Tom amarelo mel suave, sem brilho estourado) */}
      <section className="relative w-full overflow-hidden bg-[#F7F4EA]">
        <div className="mx-auto max-w-[1440px] relative">
          <div className="relative h-[420px] sm:h-[460px] lg:h-[500px] w-full overflow-hidden">
            <img
              src={currentSlide.image}
              alt={currentSlide.title}
              className="h-full w-full object-cover object-[28%_center] lg:object-left transition-all duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-[#FBF8EE]/35 lg:to-[#FAF6E8]/95" />

            <div className="absolute inset-0 mx-auto max-w-[1400px] px-5 lg:px-14 flex items-end lg:items-center justify-start lg:justify-end pb-10 lg:pb-0">
              <div className="max-w-lg text-white lg:text-zinc-900">
                <span
                  className="inline-block rounded-full px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider mb-3 shadow-xs"
                  style={{
                    backgroundColor: "var(--color-brand)",
                    color: "var(--color-brand-ink)",
                  }}
                >
                  {currentSlide.eyebrow}
                </span>
                <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-black leading-[1.08] tracking-tight uppercase">
                  {currentSlide.title}
                </h1>
                <p className="mt-3 text-sm sm:text-base text-white/90 lg:text-zinc-700 leading-relaxed">
                  {currentSlide.subtitle}
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    href={currentSlide.ctaHref}
                    className="inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-extrabold shadow-md hover:opacity-95 transition-all"
                    style={{
                      backgroundColor: "var(--color-brand)",
                      color: "var(--color-brand-ink)",
                    }}
                  >
                    {currentSlide.ctaLabel}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href={currentSlide.secondaryHref}
                    className="inline-flex items-center gap-1.5 rounded-lg border-2 border-white/80 lg:border-zinc-900/20 bg-white/15 lg:bg-white px-5 py-2.5 text-sm font-bold text-white lg:text-zinc-900 hover:bg-zinc-50 transition-colors"
                  >
                    {currentSlide.secondaryLabel}
                  </Link>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length)}
              aria-label="Banner anterior"
              className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 h-10 w-10 items-center justify-center rounded-full bg-white/95 text-zinc-900 shadow-md hover:scale-105 transition-transform"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setSlideIdx((prev) => (prev + 1) % slides.length)}
              aria-label="Próximo banner"
              className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 h-10 w-10 items-center justify-center rounded-full bg-white/95 text-zinc-900 shadow-md hover:scale-105 transition-transform"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 flex items-center gap-2">
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSlideIdx(i)}
                  aria-label={`Slide ${i + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    i === slideIdx ? "w-7" : "w-2 bg-zinc-400/70"
                  }`}
                  style={i === slideIdx ? { backgroundColor: "var(--color-brand-dark)" } : undefined}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. FAIXA PROMOCIONAL / CUPOM (Amarelo mel com texto grafite ultra legível) */}
      <section className="mx-auto max-w-[1400px] px-4 lg:px-6 !mt-6">
        <div
          className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl px-5 py-3.5 shadow-xs border border-amber-400/40"
          style={{
            backgroundColor: "var(--color-brand)",
            color: "var(--color-brand-ink)",
          }}
        >
          <div className="flex items-center gap-2.5 text-center sm:text-left">
            <Sparkles className="h-5 w-5 shrink-0 hidden sm:block" />
            <p className="text-xs sm:text-sm font-extrabold tracking-wide uppercase">
              {config.promoStripText}
            </p>
          </div>
          <button
            type="button"
            onClick={handleUsePromoCoupon}
            className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-4 py-2 text-xs font-black uppercase tracking-wide text-white shadow hover:bg-zinc-800 shrink-0 transition-transform active:scale-95"
          >
            {copiedCoupon ? (
              <>
                <Check className="h-3.5 w-3.5 text-amber-300" />
                CUPOM ATIVADO
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                USAR {config.promoStripCoupon}
              </>
            )}
          </button>
        </div>
      </section>

      {/* 3. OS 3 DEPARTAMENTOS PRINCIPAIS */}
      <section className="mx-auto max-w-[1400px] px-4 lg:px-6">
        <h2 className="text-[22px] lg:text-[26px] font-extrabold tracking-tight text-zinc-900 mb-5">
          Escolha por departamento
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              label: "BEBÊS (0–2 ANOS)",
              desc: "Bodies, macacões, pijamas e enxoval 100% algodão",
              href: "/categoria/bebe",
              image: "/images/seg-babies.jpg",
            },
            {
              label: "INFANTIL (2–12 ANOS)",
              desc: "Vestidos, conjuntos confortáveis e calçados",
              href: "/categoria/infantil",
              image: "/images/seg-kids.jpg",
            },
            {
              label: "BRINQUEDOS",
              desc: "Educativos Montessori, pelúcias, blocos e pistas",
              href: "/brinquedos",
              image: "/images/seg-toys.jpg",
            },
          ].map((seg) => (
            <Link
              key={seg.label}
              href={seg.href}
              className="group overflow-hidden rounded-2xl bg-[#F8F6F0] flex flex-col border border-amber-200/50 hover:border-[var(--color-brand-dark)] transition-all"
            >
              <div className="aspect-[4/3.8] w-full overflow-hidden bg-[#F4F4F5]">
                <img
                  src={seg.image}
                  alt={seg.label}
                  className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-5 text-center bg-[#FBF9F3]">
                <span
                  className="inline-block text-lg font-black uppercase tracking-wide border-b-[3px] pb-0.5 text-zinc-900"
                  style={{ borderColor: "var(--color-brand)" }}
                >
                  {seg.label}
                </span>
                <p className="mt-1.5 text-xs text-zinc-600">{seg.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. VITRINE PRINCIPAL — ROUPAS DE BEBÊ & INFANTIL */}
      <ProductCarousel
        title="Roupas de Bebê e Infantil"
        subtitle="Conforto e qualidade para o dia a dia — 10% OFF no Pix e até 10x sem juros"
        products={clothingProducts}
        tabs={[
          { key: "todos", label: "Todas as Roupas" },
          { key: "bebe", label: "Bebê (0–2 anos)" },
          { key: "infantil", label: "Infantil (2–12 anos)" },
          { key: "calcados", label: "Calçados" },
        ]}
      />

      {/* 5. BANNER + VITRINE DA ABA DE BRINQUEDOS */}
      <section className="mx-auto max-w-[1400px] px-4 lg:px-6">
        <div className="relative overflow-hidden rounded-2xl bg-[#FBF7E9] border border-amber-200/80 grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 p-6 sm:p-10">
            <div
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold mb-3"
              style={{
                backgroundColor: "var(--color-brand)",
                color: "var(--color-brand-ink)",
              }}
            >
              <Puzzle className="h-3.5 w-3.5" />
              ABA DE BRINQUEDOS • SELO INMETRO
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900 leading-tight">
              Brinquedos educativos, pelúcias e blocos por faixa etária
            </h2>
            <p className="mt-2.5 text-sm text-zinc-600 max-w-xl">
              Diversão segura e criativa desde o nascimento até os 10 anos, com envio rápido e desconto especial no Pix.
            </p>
            <div className="mt-5">
              <Link
                href="/brinquedos"
                className="inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-extrabold shadow-sm hover:opacity-95"
                style={{
                  backgroundColor: "var(--color-brand)",
                  color: "var(--color-brand-ink)",
                }}
              >
                Ver Todos os Brinquedos
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 h-56 sm:h-64 lg:h-full bg-[#EFECE2]">
            <img
              src="/images/hero-toys-world.jpg"
              alt="Aba de Brinquedos"
              className="h-full w-full object-cover object-left"
            />
          </div>
        </div>
      </section>

      {toyProducts.length > 0 && (
        <ProductCarousel
          title="Destaques em Brinquedos"
          subtitle="Certificados pelo INMETRO com materiais seguros e atóxicos"
          products={toyProducts}
        />
      )}

      {/* 6. FAIXA DE BENEFÍCIOS / CONFIANÇA (4 cards em creme suave) */}
      <section className="mx-auto max-w-[1400px] px-4 lg:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: QrCode,
              title: `PIX COM ${config.pixDiscountPercent}% OFF`,
              desc: "Desconto imediato e liberação rápida no site",
            },
            {
              icon: CreditCard,
              title: `ATÉ ${config.maxInstallments}X SEM JUROS`,
              desc: "Parcelamento direto no cartão de crédito",
            },
            {
              icon: RefreshCw,
              title: "1ª TROCA GRÁTIS",
              desc: "Trocamos sem custo se o tamanho não servir",
            },
            {
              icon: Award,
              title: "SEGURO E CERTIFICADO",
              desc: "Algodão macio e brinquedos com Selo INMETRO",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-center gap-3.5 rounded-xl bg-[#FBF9F2] border border-amber-200/50 p-4"
              >
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg shadow-xs"
                  style={{
                    backgroundColor: "var(--color-brand)",
                    color: "var(--color-brand-ink)",
                  }}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wide text-zinc-900">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-[11px] leading-snug text-zinc-600">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. NEWSLETTER */}
      <NewsletterBox />
    </div>
  );
}
