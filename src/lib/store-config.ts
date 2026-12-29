/**
 * Configuração centralizada da loja Kiko e Kika.
 * Tudo também pode ser editado diretamente no painel /admin.
 */
export const STORE_CONFIG = {
  name: "Kiko e Kika",
  fullName: "Kiko e Kika — Roupas Infantis, Bebê & Brinquedos",
  tagline: "Roupas Infantis, Bebê & Brinquedos",
  domain: "kikoekika.com.br",
  email: "atendimento@kikoekika.com.br",
  whatsapp: "(11) 94465-9630",
  cnpj: "48.321.910/0001-74",
  address: "São Paulo - SP",
  pixDiscountPercent: 10,
  boletoDiscountPercent: 5,
  maxInstallments: 10,
  minInstallmentValue: 29.9,
  freeShippingThreshold: 199.9,
  coupons: {
    BEMVINDO10: {
      code: "BEMVINDO10",
      label: "10% OFF na primeira compra",
      type: "percent" as const,
      value: 10,
      minSubtotal: 99,
    },
    PRESENTE10: {
      code: "PRESENTE10",
      label: "10% OFF em presentes infantis e brinquedos",
      type: "percent" as const,
      value: 10,
      minSubtotal: 120,
    },
    BRINCA15: {
      code: "BRINCA15",
      label: "15% OFF em compras acima de R$ 250",
      type: "percent" as const,
      value: 15,
      minSubtotal: 250,
    },
    FRETEGRATIS: {
      code: "FRETEGRATIS",
      label: "Frete Grátis em qualquer pedido",
      type: "shipping" as const,
      value: 100,
      minSubtotal: 0,
    },
  },
} as const;

export type CouponCode = keyof typeof STORE_CONFIG.coupons;
