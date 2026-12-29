"use client";

import React, { useState } from "react";
import { X, MapPin, Truck, Store, Loader2, CheckCircle2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatCep, formatBRL } from "@/lib/format";

export function CepModal() {
  const { cepModalOpen, setCepModalOpen, location, setLocation, cartSubtotal, showToast } =
    useStore();
  const [cep, setCep] = useState(location?.cep || "");
  const [mode, setMode] = useState<"casa" | "retirada">(location?.mode || "casa");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<{
    address: { cep: string; street: string; neighborhood: string; city: string; state: string };
    options: { id: string; label: string; price: number; estimatedDays: string }[];
  } | null>(null);

  if (!cepModalOpen) return null;

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const digits = cep.replace(/\D/g, "");
    if (digits.length !== 8) {
      setError("Digite um CEP completo com 8 números (ex: 01310-100).");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/shipping", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cep: digits, subtotal: cartSubtotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "CEP não encontrado.");
      } else {
        setPreview(data);
        setLocation({
          cep: data.address.cep,
          city: data.address.city,
          state: data.address.state,
          street: data.address.street,
          neighborhood: data.address.neighborhood,
          mode,
        });
        showToast(`Localização definida: ${data.address.city} - ${data.address.state}`, "success");
      }
    } catch {
      setError("Erro ao consultar CEP.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50" onClick={() => setCepModalOpen(false)} />
      <div className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5" style={{ color: "var(--color-brand)" }} />
            <h3 className="text-lg font-extrabold text-zinc-900">Onde você quer receber?</h3>
          </div>
          <button
            type="button"
            onClick={() => setCepModalOpen(false)}
            className="rounded-full p-1 text-zinc-500 hover:bg-zinc-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="text-xs text-zinc-600 mb-4">
          Informe seu CEP para vermos os melhores prazos, frete grátis e opções de retirada perto de você.
        </p>

        {/* Centauro-style dual delivery toggle cards */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <button
            type="button"
            onClick={() => setMode("casa")}
            className={`flex flex-col items-center gap-1.5 rounded-xl border-2 p-3.5 text-center transition-all ${
              mode === "casa"
                ? "border-[#0F766E] bg-[#F0FDFA] text-zinc-900"
                : "border-zinc-200 hover:border-zinc-300 text-zinc-600"
            }`}
          >
            <Truck className={`h-5 w-5 ${mode === "casa" ? "text-[#0F766E]" : "text-zinc-500"}`} />
            <span className="text-xs font-bold">Receba em Casa</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("retirada")}
            className={`flex flex-col items-center gap-1.5 rounded-xl border-2 p-3.5 text-center transition-all ${
              mode === "retirada"
                ? "border-[#0F766E] bg-[#F0FDFA] text-zinc-900"
                : "border-zinc-200 hover:border-zinc-300 text-zinc-600"
            }`}
          >
            <Store
              className={`h-5 w-5 ${mode === "retirada" ? "text-[#0F766E]" : "text-zinc-500"}`}
            />
            <span className="text-xs font-bold">Retire na Loja (Grátis)</span>
          </button>
        </div>

        <form onSubmit={handleLookup} className="flex gap-2">
          <input
            type="text"
            value={cep}
            onChange={(e) => setCep(formatCep(e.target.value))}
            placeholder="Digite o CEP (ex: 01310-100)"
            className="flex-1 rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm font-medium focus:border-zinc-900 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg px-4 py-2.5 text-sm font-extrabold flex items-center gap-1.5 disabled:opacity-50"
            style={{
              backgroundColor: "var(--color-brand)",
              color: "var(--color-brand-ink)",
            }}
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Calcular"}
          </button>
        </form>

        {error && <p className="mt-2 text-xs font-medium text-red-600">{error}</p>}

        {preview && (
          <div className="mt-4 rounded-xl bg-[#F4F4F5] p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {preview.address.street ? `${preview.address.street}, ` : ""}
                {preview.address.city} - {preview.address.state}
              </span>
            </div>
            <div className="space-y-1.5">
              {preview.options.map((opt) => (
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
            <button
              type="button"
              onClick={() => setCepModalOpen(false)}
              className="w-full rounded-lg bg-zinc-900 py-2 text-xs font-bold text-white hover:bg-zinc-800"
            >
              Continuar comprando
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
