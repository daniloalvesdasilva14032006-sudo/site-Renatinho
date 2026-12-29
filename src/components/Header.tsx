"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  MapPin,
  UserCircle2,
  Heart,
  ShoppingCart,
  Menu,
  X,
  Puzzle,
  Settings,
  ChevronRight,
  Package,
} from "lucide-react";
import { NAV_ITEMS, type NavItem } from "@/lib/catalog";
import { useStore } from "@/context/StoreContext";
import { formatBRL, getPixPrice } from "@/lib/format";

export function Header() {
  const router = useRouter();
  const {
    config,
    products,
    cartCount,
    setCartOpen,
    wishlist,
    location,
    setCepModalOpen,
  } = useStore();

  const [query, setQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [activeMega, setActiveMega] = useState<NavItem | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);
  const megaTimeout = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const searchResults =
    query.trim().length >= 2
      ? products
          .filter(
            (p) =>
              p.name.toLowerCase().includes(query.toLowerCase()) ||
              p.brand.toLowerCase().includes(query.toLowerCase()) ||
              p.categories.some((c) => c.includes(query.toLowerCase()))
          )
          .slice(0, 5)
      : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchFocused(false);
    router.push(`/produtos?q=${encodeURIComponent(query.trim())}`);
  };

  const handleNavEnter = (item: NavItem) => {
    if (megaTimeout.current) clearTimeout(megaTimeout.current);
    setActiveMega(item.megaMenu ? item : null);
  };

  const handleNavLeave = () => {
    megaTimeout.current = setTimeout(() => setActiveMega(null), 160);
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-zinc-200 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
      {/* Subtle warm golden accent bar at very top */}
      <div className="h-[4px] w-full" style={{ backgroundColor: "var(--color-brand)" }} />

      {/* Main Bar */}
      <div className="mx-auto max-w-[1400px] px-4 lg:px-6">
        <div className="flex h-[74px] lg:h-[86px] items-center justify-between gap-3 lg:gap-6">
          {/* Mobile menu trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Abrir menu"
            className="lg:hidden p-2 -ml-2 text-zinc-800"
          >
            <Menu className="h-6 w-6" />
          </button>

          {/* Brand Logo — Kiko e Kika real uploaded logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            {config.logoUrl ? (
              <img
                src={config.logoUrl}
                alt={config.name}
                className="h-[52px] lg:h-[60px] w-auto object-contain rounded-xl shadow-[0_1px_4px_rgba(0,0,0,0.08)] ring-1 ring-amber-300/60 transition-transform group-hover:scale-[1.02]"
              />
            ) : (
              <span
                className="text-[22px] lg:text-[26px] font-black italic tracking-tight uppercase"
                style={{ color: "var(--color-brand-text)" }}
              >
                {config.name}
              </span>
            )}
          </Link>

          {/* Pill Search Bar */}
          <div ref={searchRef} className="relative hidden md:block flex-1 max-w-[540px]">
            <form
              onSubmit={handleSearchSubmit}
              className="flex h-[44px] w-full items-center rounded-full bg-[#F5F4F0] px-4 focus-within:ring-2 focus-within:ring-[var(--color-brand)]/40 focus-within:bg-white border border-zinc-200/70 focus-within:border-[var(--color-brand-dark)] transition-all"
            >
              <input
                type="text"
                value={query}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="O que você procura? Ex: body bebê, vestido, brinquedos..."
                className="w-full bg-transparent text-sm text-zinc-800 placeholder:text-zinc-500 focus:outline-none"
              />
              <span className="h-5 w-px bg-zinc-300 mx-3" />
              <button
                type="submit"
                aria-label="Buscar"
                className="p-1 transition-transform hover:scale-110"
                style={{ color: "var(--color-brand-text)" }}
              >
                <Search className="h-5 w-5" />
              </button>
            </form>

            {/* Instant Search Dropdown */}
            {searchFocused && (
              <div className="absolute left-0 right-0 top-[50px] z-50 rounded-xl border border-zinc-200 bg-white shadow-2xl overflow-hidden">
                {query.trim().length < 2 ? (
                  <div className="p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-2.5">
                      Termos mais buscados
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {[
                        "Body bebê",
                        "Saída de maternidade",
                        "Brinquedos Montessori",
                        "Pelúcia",
                        "Tênis velcro",
                        "Vestido linho",
                        "Pijama zíper",
                      ].map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => {
                            setQuery(term);
                            setSearchFocused(false);
                            router.push(`/produtos?q=${encodeURIComponent(term)}`);
                          }}
                          className="rounded-full bg-[#FEF8E2] hover:bg-amber-100 px-3 py-1.5 text-xs font-semibold text-zinc-800 transition-colors"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : searchResults.length > 0 ? (
                  <div className="divide-y divide-zinc-100">
                    {searchResults.map((p) => (
                      <Link
                        key={p.id}
                        href={`/produto/${p.slug}`}
                        onClick={() => setSearchFocused(false)}
                        className="flex items-center gap-3 p-3 hover:bg-zinc-50 transition-colors"
                      >
                        <img
                          src={p.image}
                          alt={p.name}
                          className="h-12 w-12 rounded bg-[#F4F4F5] object-cover shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-zinc-900">{p.name}</p>
                          <p className="text-xs font-bold text-zinc-900 tabular-nums">
                            {formatBRL(getPixPrice(p.price))}{" "}
                            <span className="font-normal text-zinc-500">no Pix</span>
                          </p>
                        </div>
                        <ChevronRight className="h-4 w-4 text-zinc-400" />
                      </Link>
                    ))}
                    <button
                      type="button"
                      onClick={handleSearchSubmit}
                      className="w-full py-2.5 text-center text-xs font-bold uppercase tracking-wide hover:bg-zinc-50"
                      style={{ color: "var(--color-brand-text)" }}
                    >
                      Ver todos os resultados para &ldquo;{query}&rdquo;
                    </button>
                  </div>
                ) : (
                  <div className="p-4 text-center text-sm text-zinc-500">
                    Nenhum produto encontrado para &ldquo;{query}&rdquo;.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Utilities */}
          <div className="flex items-center gap-2 sm:gap-4 lg:gap-5 shrink-0">
            <button
              type="button"
              onClick={() => setCepModalOpen(true)}
              className="hidden xl:flex items-center gap-2 text-left group"
            >
              <MapPin
                className="h-5 w-5 shrink-0 transition-transform group-hover:scale-110"
                style={{ color: "var(--color-brand-text)" }}
              />
              <div className="leading-tight">
                <p className="text-[11px] text-zinc-500">
                  {location
                    ? location.mode === "retirada"
                      ? "Retirar perto de:"
                      : "Entregar em:"
                    : "Entrega ou retirada?"}
                </p>
                <p className="text-xs font-bold text-zinc-900 group-hover:underline">
                  {location ? `${location.city} - ${location.state}` : "Informe seu CEP"}
                </p>
              </div>
            </button>

            <div ref={accountRef} className="relative">
              <button
                type="button"
                onClick={() => setAccountOpen((o) => !o)}
                className="hidden sm:flex items-center gap-2 text-left group"
              >
                <UserCircle2
                  className="h-5 w-5 shrink-0 transition-transform group-hover:scale-110"
                  style={{ color: "var(--color-brand-text)" }}
                />
                <div className="leading-tight">
                  <p className="text-[11px] text-zinc-500">Minha conta &amp; loja</p>
                  <p className="text-xs font-bold text-zinc-900 group-hover:underline">
                    Pedidos e Painel
                  </p>
                </div>
              </button>

              {accountOpen && (
                <div className="absolute right-0 top-[46px] w-60 rounded-xl border border-zinc-200 bg-white p-2 shadow-xl z-50">
                  <Link
                    href="/meus-pedidos"
                    onClick={() => setAccountOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-800 hover:bg-zinc-50"
                  >
                    <Package className="h-4 w-4" style={{ color: "var(--color-brand-text)" }} />
                    Acompanhar Meus Pedidos
                  </Link>
                  <Link
                    href="/favoritos"
                    onClick={() => setAccountOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-800 hover:bg-zinc-50"
                  >
                    <Heart className="h-4 w-4" style={{ color: "var(--color-brand-text)" }} />
                    Meus Favoritos ({wishlist.length})
                  </Link>
                  <div className="my-1 border-t border-zinc-100" />
                  <Link
                    href="/admin"
                    onClick={() => setAccountOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-bold text-zinc-900 bg-[#FEF8E2] hover:bg-amber-100"
                  >
                    <Settings className="h-4 w-4" style={{ color: "var(--color-brand-text)" }} />
                    Painel da Loja (Editar Tudo)
                  </Link>
                </div>
              )}
            </div>

            <Link
              href="/favoritos"
              aria-label="Favoritos"
              className="relative p-1.5 hover:scale-110 transition-transform"
              style={{ color: "var(--color-brand-text)" }}
            >
              <Heart className="h-5 w-5" />
              {wishlist.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-zinc-900 px-1 text-[10px] font-bold text-white">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Abrir carrinho"
              className="relative flex items-center gap-1.5 rounded-full p-1.5 hover:scale-105 transition-transform"
              style={{ color: "var(--color-brand-text)" }}
            >
              <ShoppingCart className="h-5 w-5" />
              <span
                className="flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[11px] font-extrabold tabular-nums shadow-xs"
                style={{
                  backgroundColor: "var(--color-brand)",
                  color: "var(--color-brand-ink)",
                }}
              >
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile CEP bar */}
      <button
        type="button"
        onClick={() => setCepModalOpen(true)}
        className="flex lg:hidden w-full items-center justify-center gap-2 py-2 px-4 text-xs font-bold"
        style={{
          backgroundColor: "var(--color-brand)",
          color: "var(--color-brand-ink)",
        }}
      >
        <MapPin className="h-3.5 w-3.5" />
        <span>
          {location
            ? `Entregar em ${location.city} - ${location.state} (alterar)`
            : "Entrega ou retirada? Informe o seu CEP"}
        </span>
      </button>

      {/* Clean Focused Category Nav Bar (5 abas essenciais + Editar Loja) */}
      <div
        className="hidden lg:block border-t border-zinc-100 bg-[#FFFDF7] relative"
        onMouseLeave={handleNavLeave}
      >
        <nav className="mx-auto max-w-[1400px] px-6 flex h-[48px] items-center justify-center gap-8 text-[14px] font-semibold text-zinc-800">
          {NAV_ITEMS.map((item) => (
            <div
              key={item.label}
              onMouseEnter={() => handleNavEnter(item)}
              className="h-full flex items-center"
            >
              <Link
                href={item.href}
                onClick={() => setActiveMega(null)}
                className={`relative flex items-center gap-1.5 py-2 transition-colors whitespace-nowrap ${
                  item.isHighlight
                    ? "font-extrabold"
                    : item.isToysTab
                      ? "rounded-full bg-[#FEF8E2] border border-amber-300 px-3.5 py-1 text-zinc-900 hover:bg-amber-100 font-bold"
                      : "hover:text-[var(--color-brand-text)]"
                }`}
                style={item.isHighlight ? { color: "var(--color-brand-text)" } : undefined}
              >
                {item.isToysTab && <Puzzle className="h-3.5 w-3.5 text-amber-700" />}
                <span>{item.label}</span>
              </Link>
            </div>
          ))}
          <Link
            href="/admin"
            className="flex items-center gap-1.5 text-xs font-bold text-zinc-500 hover:text-zinc-900 border-l border-zinc-200 pl-6"
            title="Editar loja, produtos, preços e fotos"
          >
            <Settings className="h-3.5 w-3.5" />
            <span>Editar Loja</span>
          </Link>
        </nav>

        {/* Clean Compact Hover Mega-Menu */}
        {activeMega?.megaMenu && (
          <div
            onMouseEnter={() => {
              if (megaTimeout.current) clearTimeout(megaTimeout.current);
            }}
            onMouseLeave={handleNavLeave}
            className="absolute left-0 right-0 top-full z-50 border-t border-zinc-200 bg-white shadow-xl"
          >
            <div className="mx-auto max-w-[960px] px-6 py-6 grid grid-cols-12 gap-8 items-center">
              <div className="col-span-6">
                {activeMega.megaMenu.columns.map((col) => (
                  <div key={col.title}>
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-zinc-900 mb-3">
                      {col.title}
                    </h4>
                    <ul className="space-y-2.5">
                      {col.links.map((lnk) => (
                        <li key={lnk.label}>
                          <Link
                            href={lnk.href}
                            onClick={() => setActiveMega(null)}
                            className="text-sm font-medium text-zinc-600 hover:text-[var(--color-brand-text)] hover:underline transition-colors"
                          >
                            {lnk.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <Link
                href={activeMega.megaMenu.featured.href}
                onClick={() => setActiveMega(null)}
                className="col-span-6 group flex items-center gap-4 rounded-xl bg-[#FBF9F2] border border-amber-200/60 p-4 hover:bg-[#FEF8E2] transition-colors"
              >
                <img
                  src={activeMega.megaMenu.featured.image}
                  alt={activeMega.megaMenu.featured.title}
                  className="h-24 w-24 rounded-lg object-cover bg-white shrink-0"
                />
                <div>
                  <span
                    className="inline-block rounded px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider"
                    style={{
                      backgroundColor: "var(--color-brand)",
                      color: "var(--color-brand-ink)",
                    }}
                  >
                    {activeMega.megaMenu.featured.badge}
                  </span>
                  <h5 className="mt-1.5 text-sm font-bold text-zinc-900 group-hover:underline">
                    {activeMega.megaMenu.featured.title}
                  </h5>
                  <p className="mt-0.5 text-xs text-zinc-600">
                    {activeMega.megaMenu.featured.subtitle}
                  </p>
                </div>
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-[84%] max-w-xs bg-white h-full overflow-y-auto shadow-2xl flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-zinc-200">
              {config.logoUrl ? (
                <img
                  src={config.logoUrl}
                  alt={config.name}
                  className="h-11 w-auto object-contain rounded-lg"
                />
              ) : (
                <span className="text-xl font-black uppercase text-zinc-900">{config.name}</span>
              )}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 text-zinc-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                handleSearchSubmit(e);
                setMobileMenuOpen(false);
              }}
              className="p-4 border-b border-zinc-100"
            >
              <div className="flex items-center rounded-full bg-[#F5F4F0] px-3.5 h-10">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar roupas ou brinquedos..."
                  className="w-full bg-transparent text-sm focus:outline-none"
                />
                <Search className="h-4 w-4" style={{ color: "var(--color-brand-text)" }} />
              </div>
            </form>
            <div className="flex-1 divide-y divide-zinc-100 px-2 py-2">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between rounded-lg px-3 py-3 text-sm font-semibold ${
                    item.isToysTab
                      ? "bg-[#FEF8E2] text-zinc-900"
                      : "text-zinc-800"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {item.isToysTab && <Puzzle className="h-4 w-4 text-amber-700" />}
                    {item.label}
                  </span>
                  <ChevronRight className="h-4 w-4 text-zinc-400" />
                </Link>
              ))}
              <Link
                href="/meus-pedidos"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between rounded-lg px-3 py-3 text-sm font-semibold text-zinc-700"
              >
                <span>Acompanhar Pedidos</span>
                <ChevronRight className="h-4 w-4 text-zinc-400" />
              </Link>
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between rounded-lg px-3 py-3 text-sm font-bold text-zinc-900 bg-[#FEF8E2] mt-2"
              >
                <span className="flex items-center gap-2">
                  <Settings className="h-4 w-4" style={{ color: "var(--color-brand-text)" }} />
                  Painel Admin (Editar Loja)
                </span>
                <ChevronRight className="h-4 w-4 text-zinc-400" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
