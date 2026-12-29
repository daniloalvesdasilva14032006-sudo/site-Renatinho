"use client";

import React from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/ProductCard";

export default function FavoritosPage() {
  const { products, wishlist } = useStore();
  const favProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="mx-auto max-w-[1400px] px-4 lg:px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-black text-zinc-950">
          Meus Favoritos ({favProducts.length})
        </h1>
        <p className="text-sm text-zinc-500 mt-1">
          Peças e brinquedos que você salvou para acompanhar ou comprar depois.
        </p>
      </div>

      {favProducts.length === 0 ? (
        <div className="rounded-2xl bg-[#F4F4F5] p-12 text-center">
          <Heart className="mx-auto h-10 w-10 text-zinc-400 mb-3" />
          <h2 className="text-lg font-extrabold text-zinc-900">Sua lista de favoritos está vazia</h2>
          <p className="mt-1 text-sm text-zinc-600">
            Clique no coração em qualquer roupa ou brinquedo para salvar aqui.
          </p>
          <Link
            href="/produtos"
            className="mt-5 inline-block rounded-lg px-5 py-2.5 text-xs font-extrabold"
            style={{
              backgroundColor: "var(--color-brand)",
              color: "var(--color-brand-ink)",
            }}
          >
            Explorar Catálogo
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {favProducts.map((p) => (
            <ProductCard key={p.id} product={p} variant="plp" />
          ))}
        </div>
      )}
    </div>
  );
}
