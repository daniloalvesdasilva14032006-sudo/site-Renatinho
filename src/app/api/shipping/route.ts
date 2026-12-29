import { NextRequest, NextResponse } from "next/server";
import { STORE_CONFIG } from "@/lib/store-config";

interface ShippingOption {
  id: "economica" | "expressa" | "retirada";
  label: string;
  carrier: string;
  price: number;
  estimatedDays: string;
  highlight?: string;
}

const REGION_FALLBACK: Record<string, { city: string; state: string; baseCost: number; daysEco: string; daysExp: string }> = {
  "0": { city: "São Paulo", state: "SP", baseCost: 14.9, daysEco: "2 a 3 dias úteis", daysExp: "Amanhã (1 dia útil)" },
  "1": { city: "Campinas", state: "SP", baseCost: 16.9, daysEco: "2 a 4 dias úteis", daysExp: "1 a 2 dias úteis" },
  "2": { city: "Rio de Janeiro", state: "RJ", baseCost: 18.9, daysEco: "3 a 5 dias úteis", daysExp: "1 a 2 dias úteis" },
  "3": { city: "Belo Horizonte", state: "MG", baseCost: 19.9, daysEco: "3 a 5 dias úteis", daysExp: "2 dias úteis" },
  "4": { city: "Salvador", state: "BA", baseCost: 24.9, daysEco: "5 a 7 dias úteis", daysExp: "2 a 3 dias úteis" },
  "5": { city: "Recife", state: "PE", baseCost: 26.9, daysEco: "5 a 8 dias úteis", daysExp: "3 dias úteis" },
  "6": { city: "Fortaleza", state: "CE", baseCost: 27.9, daysEco: "6 a 8 dias úteis", daysExp: "3 dias úteis" },
  "7": { city: "Brasília", state: "DF", baseCost: 21.9, daysEco: "4 a 6 dias úteis", daysExp: "2 dias úteis" },
  "8": { city: "Curitiba", state: "PR", baseCost: 18.9, daysEco: "3 a 5 dias úteis", daysExp: "1 a 2 dias úteis" },
  "9": { city: "Porto Alegre", state: "RS", baseCost: 21.9, daysEco: "4 a 6 dias úteis", daysExp: "2 dias úteis" },
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawCep = String(body?.cep || "").replace(/\D/g, "");
    const subtotal = Number(body?.subtotal || 0);
    const hasFreeShippingItem = Boolean(body?.hasFreeShippingItem);

    if (rawCep.length !== 8) {
      return NextResponse.json(
        { error: "Informe um CEP válido com 8 dígitos." },
        { status: 400 }
      );
    }

    const firstDigit = rawCep[0];
    const region = REGION_FALLBACK[firstDigit] || REGION_FALLBACK["0"];

    let address = {
      cep: `${rawCep.slice(0, 5)}-${rawCep.slice(5)}`,
      street: "",
      neighborhood: "",
      city: region.city,
      state: region.state,
    };

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      const viaCepRes = await fetch(`https://viacep.com.br/ws/${rawCep}/json/`, {
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (viaCepRes.ok) {
        const data = await viaCepRes.json();
        if (!data.erro) {
          address = {
            cep: data.cep || address.cep,
            street: data.logradouro || "",
            neighborhood: data.bairro || "",
            city: data.localidade || region.city,
            state: data.uf || region.state,
          };
        }
      }
    } catch {
      // Usa fallback regional caso ViaCEP esteja indisponível
    }

    const freeEligible =
      hasFreeShippingItem || subtotal >= STORE_CONFIG.freeShippingThreshold;

    const options: ShippingOption[] = [
      {
        id: "economica",
        label: freeEligible ? "Entrega Econômica (Frete Grátis)" : "Entrega Econômica",
        carrier: "Transportadora / Correios PAC",
        price: freeEligible ? 0 : region.baseCost,
        estimatedDays: region.daysEco,
        highlight: freeEligible ? "GRÁTIS" : undefined,
      },
      {
        id: "expressa",
        label: "Entrega Expressa (SEDEX / Aéreo)",
        carrier: "Correios SEDEX / Loggi Express",
        price: Math.round((region.baseCost + 14) * 100) / 100,
        estimatedDays: region.daysExp,
        highlight: "MAIS RÁPIDA",
      },
      {
        id: "retirada",
        label: "Retire na Loja Kiko e Kika",
        carrier: "Retirada Presencial Grátis",
        price: 0,
        estimatedDays: "Pronto em até 2 horas úteis",
        highlight: "GRÁTIS",
      },
    ];

    return NextResponse.json({
      address,
      freeShippingThreshold: STORE_CONFIG.freeShippingThreshold,
      options,
    });
  } catch {
    return NextResponse.json(
      { error: "Não foi possível calcular o frete no momento." },
      { status: 500 }
    );
  }
}
