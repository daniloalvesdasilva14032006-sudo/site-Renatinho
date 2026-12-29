"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronRight,
  SlidersHorizontal,
  X,
  Search,
  Sparkles,
  Store,
  ChevronDown,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "./ProductCard";

interface CatalogBrowserProps {
  title: string;
  subtitle?: string;
  breadcrumbLabel: string;
  lockedDepartment?: string;
  lockedCategory?: string;
  initialQuery?: string;
  initialBrand?: string;
  initialAge?: string;
  initialMaxPrice?: number;
  initialOutlet?: boolean;
  badgeText?: string;
}

const AGE_OPTIONS = [
  "RN (0-3m)",
  "3-6m",
  "6-12m",
  "1-2 anos",
  "3-5 anos",
  "6-8 anos",
  "9-12 anos",
];

const PRICE_PILLS = [
  { label: "Até R$ 99", max: 99 },
  { label: "Até R$ 149", max: 149 },
  { label: "Até R$ 199", max: 199 },
  { label: "Até R$ 299", max: 299 },
];

export function CatalogBrowser({
  title,
  subtitle,
  breadcrumbLabel,
  lockedDepartment,
  lockedCategory,
  initialQuery = "",
  initialBrand = "",
  initialAge = "",
  initialMaxPrice,
  initialOutlet = false,
  badgeText,
}: CatalogBrowserProps) {
  const { products, config } = useStore();

  const [selectedDept, setSelectedDept] = useState(lockedDepartment || "");
  const [selectedBrand, setSelectedBrand] = useState(initialBrand);
  const [selectedAge, setSelectedAge] = useState(initialAge);
  const [selectedSize, setSelectedSize] = useState("");
  const [maxPrice, setMaxPrice] = useState<number | undefined>(initialMaxPrice);
  const [onlyFreeShipping, setOnlyFreeShipping] = useState(false);
  const [onlyOutlet, setOnlyOutlet] = useState(initialOutlet);
  const [sort, setSort] = useState("relevancia");
  const [brandSearch, setBrandSearch] = useState("");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Base set matching locked route/query
  const baseProducts = useMemo(() => {
    return products.filter((p) => {
      if (initialQuery) {
        const q = initialQuery.toLowerCase();
        const match =
          p.name.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.categories.some((c) => c.toLowerCase().includes(q));
        if (!match) return false;
      }
      if (lockedDepartment && p.department !== lockedDepartment) return false;
      if (
        lockedCategory &&
        lockedCategory !== "todos" &&
        !p.categories.includes(lockedCategory) &&
        p.department !== lockedCategory
      ) {
        return false;
      }
      return true;
    });
  }, [products, initialQuery, lockedDepartment, lockedCategory]);

  // Facets computed from baseProducts
  const allBrands = useMemo(() => {
    const counts = new Map<string, number>();
    baseProducts.forEach((p) => counts.set(p.brand, (counts.get(p.brand) || 0) + 1));
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .filter(([b]) => b.toLowerCase().includes(brandSearch.toLowerCase()));
  }, [baseProducts, brandSearch]);

  const allSizes = useMemo(() => {
    const set = new Set<string>();
    baseProducts.forEach((p) => p.sizes.forEach((s) => s.inStock && set.add(s.label)));
    return Array.from(set);
  }, [baseProducts]);

  // Filtered & sorted list
  const filtered = useMemo(() => {
    let list = baseProducts.filter((p) => {
      if (selectedDept && p.department !== selectedDept) return false;
      if (selectedBrand && p.brand !== selectedBrand) return false;
      if (selectedAge && !p.ageRanges.includes(selectedAge)) return false;
      if (selectedSize && !p.sizes.some((s) => s.label === selectedSize && s.inStock)) return false;
      if (maxPrice && p.price > maxPrice) return false;
      if (onlyFreeShipping && !p.freeShipping) return false;
      if (onlyOutlet && !p.isOutlet) return false;
      return true;
    });

    list = [...list];
    switch (sort) {
      case "menor-preco":
        list.sort((a, b) => a.price - b.price);
        break;
      case "maior-preco":
        list.sort((a, b) => b.price - a.price);
        break;
      case "maior-desconto":
        list.sort(
          (a, b) =>
            (b.originalPrice - b.price) / b.originalPrice -
            (a.originalPrice - a.price) / a.originalPrice
        );
        break;
      case "mais-vendidos":
        list.sort((a, b) => b.soldCount - a.soldCount);
        break;
      case "melhor-avaliados":
        list.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
        break;
      default:
        list.sort((a, b) => b.soldCount - a.soldCount);
    }
    return list;
  }, [
    baseProducts,
    selectedDept,
    selectedBrand,
    selectedAge,
    selectedSize,
    maxPrice,
    onlyFreeShipping,
    onlyOutlet,
    sort,
  ]);

  const activeFilters: { label: string; onRemove: () => void }[] = [];
  if (selectedDept && !lockedDepartment) {
    activeFilters.push({ label: `Depto: ${selectedDept}`, onRemove: () => setSelectedDept("") });
  }
  if (selectedBrand) {
    activeFilters.push({ label: `Marca: ${selectedBrand}`, onRemove: () => setSelectedBrand("") });
  }
  if (selectedAge) {
    activeFilters.push({ label: `Idade: ${selectedAge}`, onRemove: () => setSelectedAge("") });
  }
  if (selectedSize) {
    activeFilters.push({ label: `Tam: ${selectedSize}`, onRemove: () => setSelectedSize("") });
  }
  if (maxPrice) {
    activeFilters.push({ label: `Até R$ ${maxPrice}`, onRemove: () => setMaxPrice(undefined) });
  }
  if (onlyFreeShipping) {
    activeFilters.push({ label: "Frete Grátis", onRemove: () => setOnlyFreeShipping(false) });
  }
  if (onlyOutlet && !initialOutlet) {
    activeFilters.push({ label: "Outlet / Oferta", onRemove: () => setOnlyOutlet(false) });
  }

  const clearAll = () => {
    if (!lockedDepartment) setSelectedDept("");
    setSelectedBrand("");
    setSelectedAge("");
    setSelectedSize("");
    setMaxPrice(undefined);
    setOnlyFreeShipping(false);
    if (!initialOutlet) setOnlyOutlet(false);
  };

  const SidebarContent = (
    <div className="space-y-6">
      {/* Active Filters Chips (Centauro "Filtros selecionados") */}
      {activeFilters.length > 0 && (
        <div className="rounded-xl border border-zinc-200 p-4">
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-900">
              Filtros selecionados
            </h3>
            <button
              type="button"
              onClick={clearAll}
              className="text-xs font-bold hover:underline"
              style={{ color: "var(--color-brand)" }}
            >
              Limpar todos
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {activeFilters.map((f) => (
              <button
                key={f.label}
                type="button"
                onClick={f.onRemove}
                className="inline-flex items-center gap-1 rounded-full bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-zinc-700"
              >
                {f.label} <X className="h-3 w-3" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Centauro-style Pickup / Free Shipping Highlight Card */}
      <div className="rounded-xl border border-[#0F766E]/30 bg-[#F0FDFA] p-4">
        <div className="flex items-start gap-2.5">
          <Store className="h-5 w-5 text-[#0F766E] shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-extrabold text-zinc-900">Retire grátis ou receba rápido</p>
            <p className="mt-0.5 text-[11px] text-zinc-600">
              Frete grátis acima de R$ {config.freeShippingThreshold.toFixed(0)} +{" "}
              <strong>{config.pixDiscountPercent}% OFF no Pix</strong>.
            </p>
          </div>
        </div>
      </div>

      {/* Departamento (only when not locked) */}
      {!lockedDepartment && (
        <div className="border-b border-zinc-200 pb-5">
          <h3 className="text-sm font-extrabold text-zinc-900 mb-3">Departamento</h3>
          <div className="space-y-2">
            {[
              { id: "bebe", label: "Roupas de Bebê (0-2 anos)" },
              { id: "infantil", label: "Moda Infantil (2-12 anos)" },
              { id: "calcados", label: "Calçados Infantis" },
              { id: "brinquedos", label: "Brinquedos (Selo INMETRO)" },
            ].map((d) => (
              <label key={d.id} className="flex items-center gap-2.5 text-sm text-zinc-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedDept === d.id}
                  onChange={() => setSelectedDept(selectedDept === d.id ? "" : d.id)}
                  className="h-4 w-4 rounded border-zinc-300 accent-[var(--color-brand)]"
                />
                <span className="text-xs font-medium">{d.label}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Faixa Etária */}
      <div className="border-b border-zinc-200 pb-5">
        <h3 className="text-sm font-extrabold text-zinc-900 mb-3">Faixa Etária</h3>
        <div className="flex flex-wrap gap-1.5">
          {AGE_OPTIONS.map((age) => (
            <button
              key={age}
              type="button"
              onClick={() => setSelectedAge(selectedAge === age ? "" : age)}
              className={`rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                selectedAge === age
                  ? "border-zinc-900 bg-zinc-900 text-white"
                  : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400"
              }`}
            >
              {age}
            </button>
          ))}
        </div>
      </div>

      {/* Tamanho Pill Grid (exact Centauro PLP style) */}
      {allSizes.length > 0 && (
        <div className="border-b border-zinc-200 pb-5">
          <h3 className="text-sm font-extrabold text-zinc-900 mb-3">Tamanho / Versão</h3>
          <div className="flex flex-wrap gap-1.5">
            {allSizes.map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setSelectedSize(selectedSize === sz ? "" : sz)}
                className={`min-w-[42px] rounded-md border px-2.5 py-1.5 text-xs font-bold transition-colors ${
                  selectedSize === sz
                    ? "border-zinc-900 bg-zinc-900 text-white"
                    : "border-zinc-200 bg-white text-zinc-800 hover:border-zinc-500"
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Marca with inline search box (Centauro "Faça sua busca") */}
      <div className="border-b border-zinc-200 pb-5">
        <h3 className="text-sm font-extrabold text-zinc-900 mb-3">Marca</h3>
        <div className="relative mb-3">
          <input
            type="text"
            value={brandSearch}
            onChange={(e) => setBrandSearch(e.target.value)}
            placeholder="Faça sua busca"
            className="w-full rounded-lg border border-zinc-200 bg-[#F4F4F5] py-1.5 pl-3 pr-8 text-xs focus:border-zinc-900 focus:bg-white focus:outline-none"
          />
          <Search className="absolute right-2.5 top-2 h-3.5 w-3.5 text-zinc-400" />
        </div>
        <div className="space-y-2 max-h-44 overflow-y-auto">
          {allBrands.map(([brand, count]) => (
            <label key={brand} className="flex items-center justify-between text-xs text-zinc-700 cursor-pointer">
              <span className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={selectedBrand === brand}
                  onChange={() => setSelectedBrand(selectedBrand === brand ? "" : brand)}
                  className="h-4 w-4 rounded border-zinc-300 accent-[var(--color-brand)]"
                />
                <span className="font-medium">{brand}</span>
              </span>
              <span className="text-zinc-400 tabular-nums">({count})</span>
            </label>
          ))}
        </div>
      </div>

      {/* Preço */}
      <div className="border-b border-zinc-200 pb-5">
        <h3 className="text-sm font-extrabold text-zinc-900 mb-3">Faixa de Preço</h3>
        <div className="space-y-2">
          {PRICE_PILLS.map((pp) => (
            <label key={pp.max} className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
              <input
                type="radio"
                name="price_range"
                checked={maxPrice === pp.max}
                onChange={() => setMaxPrice(maxPrice === pp.max ? undefined : pp.max)}
                className="accent-[var(--color-brand)]"
              />
              <span className="font-medium">{pp.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Benefícios */}
      <div>
        <h3 className="text-sm font-extrabold text-zinc-900 mb-3">Benefícios</h3>
        <div className="space-y-2.5">
          <label className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyFreeShipping}
              onChange={(e) => setOnlyFreeShipping(e.target.checked)}
              className="h-4 w-4 rounded accent-[var(--color-brand)]"
            />
            <span className="font-medium">Somente com Frete Grátis</span>
          </label>
          <label className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyOutlet}
              onChange={(e) => setOnlyOutlet(e.target.checked)}
              className="h-4 w-4 rounded accent-[var(--color-brand)]"
            />
            <span className="font-medium">Em oferta / Outlet</span>
          </label>
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1400px] px-4 lg:px-6 py-6">
      {/* Breadcrumb (Centauro style) */}
      <nav className="flex items-center gap-1.5 text-xs text-zinc-500 mb-3">
        <Link href="/" className="hover:text-zinc-900 hover:underline">
          {config.domain}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/produtos" className="hover:text-zinc-900 hover:underline">
          todos os produtos
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-zinc-900 lowercase">{breadcrumbLabel}</span>
      </nav>

      {/* Bold Lowercase Centauro H1 */}
      <div className="flex flex-wrap items-center gap-3 mb-2">
        <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-zinc-900 lowercase">
          {title}
        </h1>
        {badgeText && (
          <span className="rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-bold text-[#15803D]">
            {badgeText}
          </span>
        )}
      </div>
      {subtitle && <p className="text-sm text-zinc-600 mb-6">{subtitle}</p>}

      {/* Centauro "Filtros sugeridos pra você" horizontal boxed pill strip */}
      <div className="mb-7 rounded-xl border border-zinc-200 bg-white p-4">
        <div className="flex items-center gap-2 text-xs font-extrabold text-zinc-800 mb-3">
          <Sparkles className="h-4 w-4" style={{ color: "var(--color-brand)" }} />
          <span>Filtros sugeridos pra você</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Box 1: Preço */}
          <div className="rounded-lg bg-[#F4F4F5] p-3">
            <p className="text-[11px] font-bold uppercase text-zinc-500 mb-2">Preço</p>
            <div className="flex flex-wrap gap-1.5">
              {PRICE_PILLS.slice(0, 3).map((pp) => (
                <button
                  key={pp.max}
                  type="button"
                  onClick={() => setMaxPrice(maxPrice === pp.max ? undefined : pp.max)}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                    maxPrice === pp.max
                      ? "bg-zinc-900 text-white"
                      : "bg-white text-zinc-700 hover:bg-zinc-200"
                  }`}
                >
                  {pp.label}
                </button>
              ))}
            </div>
          </div>

          {/* Box 2: Faixa Etária */}
          <div className="rounded-lg bg-[#F4F4F5] p-3">
            <p className="text-[11px] font-bold uppercase text-zinc-500 mb-2">Faixa Etária</p>
            <div className="flex flex-wrap gap-1.5">
              {["RN (0-3m)", "1-2 anos", "3-5 anos", "6-8 anos"].map((age) => (
                <button
                  key={age}
                  type="button"
                  onClick={() => setSelectedAge(selectedAge === age ? "" : age)}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                    selectedAge === age
                      ? "bg-zinc-900 text-white"
                      : "bg-white text-zinc-700 hover:bg-zinc-200"
                  }`}
                >
                  {age}
                </button>
              ))}
            </div>
          </div>

          {/* Box 3: Promoção */}
          <div className="rounded-lg bg-[#F4F4F5] p-3">
            <p className="text-[11px] font-bold uppercase text-zinc-500 mb-2">Promoção</p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setOnlyOutlet((v) => !v)}
                className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                  onlyOutlet
                    ? "bg-[var(--color-brand)] text-white"
                    : "bg-white text-zinc-700 hover:bg-zinc-200"
                }`}
              >
                Ofertas Outlet
              </button>
              <button
                type="button"
                onClick={() => setOnlyFreeShipping((v) => !v)}
                className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                  onlyFreeShipping
                    ? "bg-[#0F766E] text-white"
                    : "bg-white text-zinc-700 hover:bg-zinc-200"
                }`}
              >
                Frete Grátis
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Layout: Left Sidebar (260px) + Right 3-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="hidden lg:block lg:col-span-3">{SidebarContent}</aside>

        <div className="lg:col-span-9">
          {/* Results Counter + Sort Dropdown */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-zinc-200">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 px-3 py-2 text-xs font-bold text-zinc-800"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Filtros {activeFilters.length > 0 && `(${activeFilters.length})`}
              </button>
              <p className="text-sm text-zinc-600">
                Encontramos <strong className="text-zinc-900">{filtered.length}</strong>{" "}
                {filtered.length === 1 ? "produto" : "produtos"}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="sort-select" className="text-xs font-semibold text-zinc-500">
                Ordenar por:
              </label>
              <div className="relative">
                <select
                  id="sort-select"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="appearance-none rounded-lg border border-zinc-300 bg-white py-2 pl-3 pr-8 text-xs font-bold text-zinc-900 focus:border-zinc-900 focus:outline-none"
                >
                  <option value="relevancia">Relevância</option>
                  <option value="menor-preco">Menor preço</option>
                  <option value="maior-preco">Maior preço</option>
                  <option value="maior-desconto">Maior desconto</option>
                  <option value="mais-vendidos">Mais vendidos</option>
                  <option value="melhor-avaliados">Melhor avaliados</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-2.5 h-3.5 w-3.5 text-zinc-500" />
              </div>
            </div>
          </div>

          {/* 3-Column Product Grid */}
          {filtered.length === 0 ? (
            <div className="rounded-2xl bg-[#F4F4F5] p-12 text-center">
              <h3 className="text-base font-bold text-zinc-900">
                Nenhum produto encontrado com esses filtros
              </h3>
              <p className="mt-1 text-sm text-zinc-600">
                Limpe um ou mais filtros para ver todas as opções disponíveis.
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-4 rounded-lg px-5 py-2.5 text-xs font-extrabold"
                style={{
                  backgroundColor: "var(--color-brand)",
                  color: "var(--color-brand-ink)",
                }}
              >
                Limpar todos os filtros
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-5 gap-y-8">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} variant="plp" />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileFiltersOpen(false)} />
          <div className="relative z-10 w-[85%] max-w-sm bg-white h-full overflow-y-auto p-5">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-zinc-200">
              <h3 className="text-base font-extrabold text-zinc-900">Filtros</h3>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1 text-zinc-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {SidebarContent}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 w-full rounded-lg py-3 text-sm font-extrabold"
              style={{
                backgroundColor: "var(--color-brand)",
                color: "var(--color-brand-ink)",
              }}
            >
              Ver {filtered.length} produtos
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
