"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, Lock, Award, MessageCircle, Globe } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function Footer() {
  const { config } = useStore();

  return (
    <footer
      className="bg-[#FFFDF8] border-t-[4px] mt-14 relative overflow-hidden"
      style={{ borderColor: "var(--color-brand)" }}
    >
      <div className="mx-auto max-w-[1400px] px-4 lg:px-6 pt-10 pb-8 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Col 0: Logo Kiko e Kika */}
          <div className="space-y-3">
            <img
              src="/images/logo-kiko-e-kika.png"
              alt={config.name}
              className="h-20 w-20 object-contain drop-shadow-xs"
            />
            <p className="text-xs leading-relaxed text-zinc-600 max-w-[230px]">
              {config.fullName}. Conforto, qualidade e carinho para bebês e crianças.
            </p>
          </div>

          {/* Col 1: Departamentos */}
          <div>
            <h4 className="text-sm font-extrabold text-zinc-900 mb-3.5">Navegação</h4>
            <ul className="space-y-2 text-sm text-zinc-600">
              <li>
                <Link href="/categoria/bebe" className="hover:text-[var(--color-brand-text)] hover:underline">
                  Roupas de Bebê (0 a 2 anos)
                </Link>
              </li>
              <li>
                <Link href="/categoria/infantil" className="hover:text-[var(--color-brand-text)] hover:underline">
                  Roupas Infantis (2 a 12 anos)
                </Link>
              </li>
              <li>
                <Link href="/brinquedos" className="font-semibold text-zinc-900 hover:text-[var(--color-brand-text)] hover:underline">
                  Aba de Brinquedos (INMETRO)
                </Link>
              </li>
              <li>
                <Link href="/categoria/outlet" className="hover:text-[var(--color-brand-text)] hover:underline">
                  Ofertas &amp; Outlet
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 2: Atendimento & Gestão */}
          <div>
            <h4 className="text-sm font-extrabold text-zinc-900 mb-3.5">Atendimento</h4>
            <ul className="space-y-2 text-sm text-zinc-600">
              <li>
                <Link href="/meus-pedidos" className="hover:text-[var(--color-brand-text)] hover:underline">
                  Acompanhar Meus Pedidos
                </Link>
              </li>
              <li>
                <Link href="/favoritos" className="hover:text-[var(--color-brand-text)] hover:underline">
                  Meus Favoritos
                </Link>
              </li>
              <li>
                <Link href="/admin" className="font-semibold text-zinc-900 hover:text-[var(--color-brand-text)] hover:underline">
                  Painel Administrativo (Editar Loja)
                </Link>
              </li>
              <li className="pt-1 text-xs text-zinc-500">
                WhatsApp: <strong className="text-zinc-800">{config.whatsapp}</strong> • {config.email}
              </li>
            </ul>
          </div>

          {/* Col 3: Pagamentos & Selos */}
          <div>
            <h4 className="text-sm font-extrabold text-zinc-900 mb-3.5">Pagamento Seguro</h4>
            <div className="flex flex-wrap gap-1.5 mb-4">
              {[`PIX -${config.pixDiscountPercent}%`, "Visa", "Mastercard", "Elo", "Boleto"].map(
                (badge) => (
                  <span
                    key={badge}
                    className={`rounded border px-2.5 py-1 text-[11px] font-bold ${
                      badge.startsWith("PIX")
                        ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                        : "border-zinc-200 bg-white text-zinc-700"
                    }`}
                  >
                    {badge}
                  </span>
                )
              )}
            </div>
            <div className="space-y-1.5 text-xs text-zinc-600 mb-4">
              <div className="flex items-center gap-2">
                <Lock className="h-3.5 w-3.5 text-emerald-700" />
                <span>Ambiente 100% Seguro (SSL)</span>
              </div>
              <div className="flex items-center gap-2">
                <Award className="h-3.5 w-3.5 text-amber-600" />
                <span>Brinquedos Certificados INMETRO</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 text-[#0F766E]" />
                <span>1ª Troca Grátis em até 30 dias</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <a
                href="#instagram"
                aria-label="Instagram"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-100/70 text-zinc-800 hover:bg-[var(--color-brand)] transition-colors"
              >
                <Globe className="h-4 w-4" />
              </a>
              <a
                href="#whatsapp"
                aria-label="WhatsApp"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-100/70 text-zinc-800 hover:bg-emerald-600 hover:text-white transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-5 border-t border-zinc-200 text-center text-xs text-zinc-500">
          <p>
            © {new Date().getFullYear()} {config.fullName} — CNPJ {config.cnpj}
          </p>
        </div>
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 -right-24 h-56 w-56 rounded-full border-[22px] opacity-[0.14]"
        style={{ borderColor: "var(--color-brand)" }}
      />
    </footer>
  );
}
