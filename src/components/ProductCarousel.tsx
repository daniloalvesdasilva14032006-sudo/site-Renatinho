"use client";

import React, { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Product } from "@/lib/catalog";
import { ProductCard } from "./ProductCard";

interface ProductCarouselProps {
  title: string;
  subtitle?: string;
  products: Product[];
  tabs?: { key: string; label: string }[];
}

export function ProductCarousel({ title, subtitle, products, tabs }: ProductCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState(tabs?.[0]?.key || "todos");

  const filtered =
    !tabs || activeTab === "todos"
      ? products
      : products.filter((p) => p.department === activeTab || p.categories.includes(activeTab));

  const scrollByAmount = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const width = scrollRef.current.clientWidth;
    scrollRef.current.scrollBy({
      left: direction === "left" ? -width * 0.8 : width * 0.8,
      behavior: "smooth",
    });
  };

  return (
    <section className="mx-auto max-w-[1400px] px-4 lg:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
        <div>
          <h2 className="text-[22px] lg:text-[26px] font-extrabold tracking-tight text-zinc-900">
            {title}
          </h2>
          {subtitle && <p className="text-sm text-zinc-500 mt-0.5">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-3">
          {tabs && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all whitespace-nowrap ${
                    activeTab === tab.key
                      ? "bg-zinc-900 text-white"
                      : "bg-[#F4F4F5] text-zinc-700 hover:bg-zinc-200"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          {/* Centauro-style square < > carousel arrows */}
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollByAmount("left")}
              aria-label="Anterior"
              className="flex h-9 w-9 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-700 hover:border-zinc-900 hover:text-zinc-900 transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount("right")}
              aria-label="Próximo"
              className="flex h-9 w-9 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-700 hover:border-zinc-900 hover:text-zinc-900 transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 5-Column Horizontal Shelf */}
      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2"
      >
        {filtered.map((product) => (
          <div
            key={product.id}
            className="w-[220px] sm:w-[244px] lg:w-[calc((100%-64px)/5)] shrink-0 snap-start"
          >
            <ProductCard product={product} variant="carousel" />
          </div>
        ))}
      </div>
    </section>
  );
}
