"use client";

import React, { useState } from "react";
import { X, Ruler } from "lucide-react";

interface SizeGuideModalProps {
  open: boolean;
  onClose: () => void;
  defaultTab?: "bebe" | "infantil" | "calcados";
}

export function SizeGuideModal({ open, onClose, defaultTab = "bebe" }: SizeGuideModalProps) {
  const [tab, setTab] = useState<"bebe" | "infantil" | "calcados">(defaultTab);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative z-10 w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl max-h-[88vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-200">
          <div className="flex items-center gap-2">
            <Ruler className="h-5 w-5 text-[#0F766E]" />
            <h3 className="text-lg font-extrabold text-zinc-900">
              Tabela de Medidas &amp; Guia de Idade
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-zinc-500 hover:bg-zinc-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex gap-2">
          {[
            { id: "bebe", label: "Bebê (RN a 2 anos)" },
            { id: "infantil", label: "Infantil (2 a 12 anos)" },
            { id: "calcados", label: "Calçados (18 a 34)" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as "bebe" | "infantil" | "calcados")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                tab === t.id
                  ? "bg-zinc-900 text-white"
                  : "bg-[#F4F4F5] text-zinc-700 hover:bg-zinc-200"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="mt-4 overflow-hidden rounded-xl border border-zinc-200">
          {tab === "bebe" && (
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F4F4F5] text-zinc-700 font-bold">
                <tr>
                  <th className="px-4 py-2.5">Tamanho</th>
                  <th className="px-4 py-2.5">Idade Aprox.</th>
                  <th className="px-4 py-2.5">Altura (cm)</th>
                  <th className="px-4 py-2.5">Peso (kg)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 text-zinc-700">
                {[
                  ["RN", "0 a 1 mês", "48 – 54 cm", "3 – 4,5 kg"],
                  ["P", "1 a 3 meses", "55 – 62 cm", "4,5 – 6 kg"],
                  ["M", "3 a 6 meses", "63 – 68 cm", "6 – 8 kg"],
                  ["G", "6 a 9 meses", "69 – 74 cm", "8 – 9,5 kg"],
                  ["GG", "9 a 12 meses", "75 – 80 cm", "9,5 – 11 kg"],
                  ["1 ano", "12 a 18 meses", "81 – 86 cm", "11 – 12,5 kg"],
                  ["2 anos", "18 a 24 meses", "87 – 92 cm", "12,5 – 14 kg"],
                ].map((row) => (
                  <tr key={row[0]}>
                    <td className="px-4 py-2.5 font-extrabold text-zinc-900">{row[0]}</td>
                    <td className="px-4 py-2.5">{row[1]}</td>
                    <td className="px-4 py-2.5 tabular-nums">{row[2]}</td>
                    <td className="px-4 py-2.5 tabular-nums">{row[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === "infantil" && (
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F4F4F5] text-zinc-700 font-bold">
                <tr>
                  <th className="px-4 py-2.5">Tamanho</th>
                  <th className="px-4 py-2.5">Idade Aprox.</th>
                  <th className="px-4 py-2.5">Altura (cm)</th>
                  <th className="px-4 py-2.5">Tórax / Cintura</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 text-zinc-700">
                {[
                  ["2", "2 anos", "88 – 94 cm", "53 / 51 cm"],
                  ["4", "3 a 4 anos", "98 – 106 cm", "56 / 54 cm"],
                  ["6", "5 a 6 anos", "110 – 118 cm", "61 / 57 cm"],
                  ["8", "7 a 8 anos", "122 – 130 cm", "66 / 60 cm"],
                  ["10", "9 a 10 anos", "134 – 142 cm", "71 / 63 cm"],
                  ["12", "11 a 12 anos", "146 – 152 cm", "76 / 66 cm"],
                ].map((row) => (
                  <tr key={row[0]}>
                    <td className="px-4 py-2.5 font-extrabold text-zinc-900">{row[0]}</td>
                    <td className="px-4 py-2.5">{row[1]}</td>
                    <td className="px-4 py-2.5 tabular-nums">{row[2]}</td>
                    <td className="px-4 py-2.5 tabular-nums">{row[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === "calcados" && (
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F4F4F5] text-zinc-700 font-bold">
                <tr>
                  <th className="px-4 py-2.5">Numeração BR</th>
                  <th className="px-4 py-2.5">Comprimento do Pé</th>
                  <th className="px-4 py-2.5">Idade Aprox.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 text-zinc-700">
                {[
                  ["18 – 20", "11,5 – 13,0 cm", "9 a 18 meses"],
                  ["21 – 23", "13,5 – 15,0 cm", "1,5 a 2,5 anos"],
                  ["24 – 26", "15,5 – 17,0 cm", "3 a 4 anos"],
                  ["27 – 29", "17,5 – 19,0 cm", "4,5 a 6 anos"],
                  ["30 – 32", "19,5 – 21,0 cm", "6,5 a 8 anos"],
                  ["33 – 34", "21,5 – 22,5 cm", "9 a 10 anos"],
                ].map((row) => (
                  <tr key={row[0]}>
                    <td className="px-4 py-2.5 font-extrabold text-zinc-900">{row[0]}</td>
                    <td className="px-4 py-2.5 tabular-nums">{row[1]}</td>
                    <td className="px-4 py-2.5">{row[2]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <p className="mt-3 text-[11px] text-zinc-500">
          Dica: na dúvida entre dois tamanhos para bebês e crianças em crescimento, escolha o tamanho maior. Lembre-se: a <strong>1ª troca é 100% grátis!</strong>
        </p>
      </div>
    </div>
  );
}
