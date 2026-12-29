"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function NewsletterBox() {
  const { config, showToast } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [interest, setInterest] = useState("bebe");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    showToast("Cadastro realizado! Cupom BEMVINDO10 liberado para você.", "success");
  };

  return (
    <section className="mx-auto max-w-[1400px] px-4 lg:px-6 mt-14">
      {/* 3-Zone Rounded Warm Cream Newsletter Bar */}
      <div className="rounded-2xl bg-[#FBF8EE] border border-amber-200/70 p-6 lg:p-8">
        {submitted ? (
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 py-4 text-center sm:text-left">
            <CheckCircle2 className="h-8 w-8 text-emerald-600 shrink-0" />
            <div>
              <h3 className="text-lg font-extrabold text-zinc-900">
                Bem-vindo(a) ao Clube {config.name}!
              </h3>
              <p className="text-sm text-zinc-600">
                Use o cupom <strong className="text-zinc-900">BEMVINDO10</strong> no carrinho para ganhar 10% OFF.
              </p>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
          >
            {/* Left Zone: Headline */}
            <div className="lg:col-span-4">
              <span
                className="inline-block rounded px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider mb-2"
                style={{
                  backgroundColor: "var(--color-brand)",
                  color: "var(--color-brand-ink)",
                }}
              >
                Clube de Ofertas
              </span>
              <h3 className="text-xl lg:text-2xl font-extrabold tracking-tight text-zinc-900 leading-tight">
                Receba ofertas e descontos exclusivos
              </h3>
              <p className="mt-1.5 text-xs text-zinc-600">
                Ganhe 10% OFF na 1ª compra e fique por dentro dos lançamentos de moda bebê, infantil e brinquedos.
              </p>
            </div>

            {/* Center Zone: Stacked Inputs + Preference Radios */}
            <div className="lg:col-span-5 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Seu nome"
                  className="h-11 rounded-lg border border-zinc-300 bg-white px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Seu melhor e-mail"
                  className="h-11 rounded-lg border border-zinc-300 bg-white px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none"
                />
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-zinc-700">
                <span className="text-zinc-500 font-normal">Interesse principal:</span>
                {[
                  { id: "bebe", label: "Roupas de Bebê" },
                  { id: "infantil", label: "Moda Infantil" },
                  { id: "brinquedos", label: "Brinquedos" },
                ].map((opt) => (
                  <label key={opt.id} className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="newsletter_interest"
                      checked={interest === opt.id}
                      onChange={() => setInterest(opt.id)}
                      className="accent-amber-600"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Right Zone: Brand CTA + LGPD */}
            <div className="lg:col-span-3 space-y-2">
              <button
                type="submit"
                className="h-11 w-full rounded-lg text-sm font-extrabold shadow-sm hover:opacity-95 transition-opacity"
                style={{
                  backgroundColor: "var(--color-brand)",
                  color: "var(--color-brand-ink)",
                }}
              >
                Aceitar e Cadastrar
              </button>
              <p className="text-[11px] leading-snug text-zinc-500">
                Ao se cadastrar, você concorda com nossa Política de Privacidade (LGPD) e pode sair quando quiser.
              </p>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
