"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Lock,
  CheckCircle2,
  QrCode,
  CreditCard,
  Barcode,
  Truck,
  Store,
  Copy,
  Check,
  Loader2,
  ArrowLeft,
  ShieldCheck,
  Printer,
  Sparkles,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import {
  formatBRL,
  formatCardNumber,
  formatCep,
  formatCpf,
  formatExpiry,
  formatPhone,
  detectCardBrand,
} from "@/lib/format";
import type { OrderRecord, PaymentMethod } from "@/lib/orders-db";

interface ShippingOption {
  id: "economica" | "expressa" | "retirada";
  label: string;
  carrier: string;
  price: number;
  estimatedDays: string;
  highlight?: string;
}

export default function CheckoutPage() {
  const { config, cart, cartSubtotal, clearCart, location, appliedCoupon, showToast } = useStore();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  // Customer
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [cpf, setCpf] = useState("");
  const [phone, setPhone] = useState("");
  // Shipping
  const [cep, setCep] = useState(location?.cep || "");
  const [street, setStreet] = useState(location?.street || "");
  const [number, setNumber] = useState("");
  const [complement, setComplement] = useState("");
  const [neighborhood, setNeighborhood] = useState(location?.neighborhood || "");
  const [city, setCity] = useState(location?.city || "");
  const [stateUf, setStateUf] = useState(location?.state || "");
  const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>([
    {
      id: "economica",
      label:
        cartSubtotal >= config.freeShippingThreshold
          ? "Entrega Econômica (Frete Grátis)"
          : "Entrega Econômica",
      carrier: "Transportadora / Correios PAC",
      price: cartSubtotal >= config.freeShippingThreshold ? 0 : 16.9,
      estimatedDays: "3 a 5 dias úteis",
    },
    {
      id: "expressa",
      label: "Entrega Expressa (SEDEX)",
      carrier: "Correios SEDEX",
      price: 29.9,
      estimatedDays: "1 a 2 dias úteis",
    },
    {
      id: "retirada",
      label: "Retire na Loja Ciranda",
      carrier: "Retirada Grátis",
      price: 0,
      estimatedDays: "Pronto em até 2 horas úteis",
      highlight: "GRÁTIS",
    },
  ]);
  const [selectedShipId, setSelectedShipId] = useState<ShippingOption["id"]>("economica");
  const [cepLoading, setCepLoading] = useState(false);

  // Payment
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("pix");
  const [cardNumber, setCardNumber] = useState("");
  const [cardHolder, setCardHolder] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardFlipped, setCardFlipped] = useState(false);
  const [installments, setInstallments] = useState(1);

  // Submission & Order
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [createdOrder, setCreatedOrder] = useState<OrderRecord | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [confirmingPix, setConfirmingPix] = useState(false);

  const selectedShipping =
    shippingOptions.find((o) => o.id === selectedShipId) || shippingOptions[0];

  // Live totals calculation (mirrors server-side checkout API)
  const couponPercent =
    appliedCoupon === "BRINCA15" && cartSubtotal >= 250
      ? 15
      : (appliedCoupon === "BEMVINDO10" && cartSubtotal >= 99) ||
          (appliedCoupon === "PRESENTE10" && cartSubtotal >= 120)
        ? 10
        : 0;
  const couponDiscount = Math.round(cartSubtotal * (couponPercent / 100) * 100) / 100;
  const subtotalAfterCoupon = Math.max(0, cartSubtotal - couponDiscount);
  const shippingPrice = appliedCoupon === "FRETEGRATIS" ? 0 : selectedShipping?.price || 0;
  const paymentDiscountPct =
    paymentMethod === "pix"
      ? config.pixDiscountPercent
      : paymentMethod === "boleto"
        ? config.boletoDiscountPercent
        : 0;
  const paymentDiscount =
    Math.round(subtotalAfterCoupon * (paymentDiscountPct / 100) * 100) / 100;
  const finalTotal = Math.max(
    1,
    Math.round((subtotalAfterCoupon - paymentDiscount + shippingPrice) * 100) / 100
  );

  const maxInst = Math.max(
    1,
    Math.min(config.maxInstallments, Math.floor(finalTotal / config.minInstallmentValue))
  );

  const cardBrand = detectCardBrand(cardNumber);

  // Auto-lookup CEP when 8 digits entered
  useEffect(() => {
    const digits = cep.replace(/\D/g, "");
    if (digits.length !== 8) return;
    let active = true;
    setCepLoading(true);
    fetch("/api/shipping", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cep: digits,
        subtotal: cartSubtotal,
        hasFreeShippingItem: cart.some((i) => i.freeShipping),
      }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (!active || !data?.address) return;
        if (data.address.street) setStreet(data.address.street);
        if (data.address.neighborhood) setNeighborhood(data.address.neighborhood);
        setCity(data.address.city);
        setStateUf(data.address.state);
        if (Array.isArray(data.options)) setShippingOptions(data.options);
      })
      .catch(() => {})
      .finally(() => active && setCepLoading(false));
    return () => {
      active = false;
    };
  }, [cep, cartSubtotal, cart]);

  const fillDemoCustomer = () => {
    setName("Ana Paula Oliveira");
    setEmail("ana.oliveira@exemplo.com.br");
    setCpf("529.982.247-25"); // CPF matematicamente válido para testes
    setPhone("(11) 98765-4321");
    setCep("01310-100");
    setStreet("Avenida Paulista");
    setNumber("1420");
    setNeighborhood("Bela Vista");
    setCity("São Paulo");
    setStateUf("SP");
    showToast("Dados de exemplo preenchidos para teste rápido!", "info");
  };

  const fillDemoCard = () => {
    setCardNumber("4532 1190 8821 4407"); // Luhn-valid Visa test number
    setCardHolder((name || "ANA PAULA OLIVEIRA").toUpperCase());
    setCardExpiry("08/30");
    setCardCvv("842");
    setInstallments(Math.min(6, maxInst));
    showToast("Cartão de teste válido preenchido!", "info");
  };

  const handleGoToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (!name.trim() || !email.trim() || cpf.replace(/\D/g, "").length !== 11) {
      setErrorMsg("Preencha nome completo, e-mail e um CPF válido.");
      return;
    }
    if (cep.replace(/\D/g, "").length !== 8 || !city.trim() || !stateUf.trim()) {
      setErrorMsg("Informe um CEP e endereço de entrega válidos.");
      return;
    }
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFinishCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: { name, email, cpf, phone },
          shipping: {
            method: selectedShipping.id,
            label: selectedShipping.label,
            price: shippingPrice,
            estimatedDays: selectedShipping.estimatedDays,
            cep,
            street: street || "Endereço informado",
            number: number || "S/N",
            complement,
            neighborhood: neighborhood || "Centro",
            city,
            state: stateUf,
          },
          items: cart.map((i) => ({
            productId: i.productId,
            color: i.color,
            size: i.size,
            quantity: i.quantity,
          })),
          paymentMethod,
          couponCode: appliedCoupon || undefined,
          card:
            paymentMethod === "credit_card"
              ? {
                  number: cardNumber,
                  holder: cardHolder,
                  expiry: cardExpiry,
                  cvv: cardCvv,
                  installments,
                }
              : undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Não foi possível concluir o pagamento.");
        return;
      }

      setCreatedOrder(data.order);
      clearCart();
      setStep(3);
      showToast(`Pedido ${data.order.id} gerado com sucesso!`, "success");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setErrorMsg("Erro de comunicação ao processar pagamento.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSimulatePixConfirm = async () => {
    if (!createdOrder) return;
    setConfirmingPix(true);
    try {
      const res = await fetch("/api/checkout/confirm-pix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: createdOrder.id }),
      });
      const data = await res.json();
      if (res.ok && data.order) {
        setCreatedOrder(data.order);
        showToast("Pagamento Pix confirmado com sucesso!", "success");
      }
    } finally {
      setConfirmingPix(false);
    }
  };

  const copyText = (text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
      setCopiedCode(true);
      showToast("Código copiado para a área de transferência!", "success");
      setTimeout(() => setCopiedCode(false), 2500);
    }
  };

  if (cart.length === 0 && step !== 3) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-extrabold text-zinc-900">Seu carrinho está vazio</h1>
        <p className="mt-2 text-sm text-zinc-600">
          Adicione roupas de bebê, infantis ou brinquedos antes de ir para o pagamento.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/produtos"
            className="rounded-lg px-6 py-3 text-sm font-extrabold"
            style={{
              backgroundColor: "var(--color-brand)",
              color: "var(--color-brand-ink)",
            }}
          >
            Ver Catálogo Completo
          </Link>
          <Link
            href="/brinquedos"
            className="rounded-lg border border-zinc-300 px-6 py-3 text-sm font-bold text-zinc-800"
          >
            Aba de Brinquedos
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F7F7F8] min-h-[82vh] py-8">
      <div className="mx-auto max-w-[1200px] px-4 lg:px-6">
        {/* Top Security & Stepper Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-zinc-200">
          <div>
            <Link
              href="/produtos"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-500 hover:text-zinc-900 mb-1"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Continuar comprando
            </Link>
            <h1 className="text-2xl font-black text-zinc-950">Finalizar Compra</h1>
          </div>

          {/* 3-Step Indicator */}
          <div className="flex items-center gap-2 sm:gap-4 text-xs font-bold">
            {[
              { n: 1, label: "1. Dados e Entrega" },
              { n: 2, label: "2. Pagamento" },
              { n: 3, label: "3. Confirmação" },
            ].map((s) => (
              <div
                key={s.n}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 ${
                  step === s.n
                    ? "bg-zinc-900 text-white"
                    : step > s.n
                      ? "bg-[#DCFCE7] text-[#15803D]"
                      : "bg-white border border-zinc-200 text-zinc-400"
                }`}
              >
                {step > s.n && <Check className="h-3.5 w-3.5" />}
                <span>{s.label}</span>
              </div>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-1.5 text-xs font-bold text-emerald-700">
            <Lock className="h-4 w-4" />
            <span>Pagamento 100% Seguro</span>
          </div>
        </div>

        {/* STEP 3: ORDER CONFIRMATION & PIX QR CODE */}
        {step === 3 && createdOrder ? (
          <div className="mx-auto max-w-3xl rounded-2xl bg-white border border-zinc-200 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-zinc-200">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-full ${
                    createdOrder.status === "pago"
                      ? "bg-[#DCFCE7] text-[#15803D]"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                    Pedido #{createdOrder.id}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black text-zinc-950">
                    {createdOrder.status === "pago"
                      ? "Pagamento Aprovado! Pedido Confirmado"
                      : createdOrder.paymentMethod === "pix"
                        ? "Pedido Criado! Pague via Pix para liberar"
                        : "Pedido Criado! Boleto pronto para pagamento"}
                  </h2>
                </div>
              </div>

              <span
                className={`inline-flex items-center rounded-full px-3.5 py-1.5 text-xs font-extrabold uppercase ${
                  createdOrder.status === "pago"
                    ? "bg-[#DCFCE7] text-[#15803D]"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {createdOrder.status === "pago" ? "Pago • Em Separação" : "Aguardando Pagamento"}
              </span>
            </div>

            {/* PIX QR CODE PANEL */}
            {createdOrder.paymentMethod === "pix" && createdOrder.paymentDetails.pixBrCode && (
              <div className="rounded-2xl border-2 border-[#0F766E]/30 bg-[#F0FDFA]/50 p-5 sm:p-6">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div className="md:col-span-5 flex flex-col items-center">
                    {createdOrder.paymentDetails.pixQrCodeDataUrl && (
                      <div className="rounded-xl bg-white p-3 shadow-sm border border-zinc-200">
                        <img
                          src={createdOrder.paymentDetails.pixQrCodeDataUrl}
                          alt="QR Code Pix"
                          className="h-52 w-52"
                        />
                      </div>
                    )}
                    <p className="mt-2 text-xs font-bold text-[#0F766E]">
                      Valor no Pix: {formatBRL(createdOrder.pricing.total)}
                    </p>
                  </div>

                  <div className="md:col-span-7 space-y-3">
                    <h3 className="text-base font-extrabold text-zinc-900">
                      Pague pelo app do seu banco
                    </h3>
                    <ol className="text-xs text-zinc-600 space-y-1.5 list-decimal pl-4">
                      <li>Abra o aplicativo do seu banco e escolha <strong>Pix → Ler QR Code</strong> ou <strong>Pix Copia e Cola</strong>.</li>
                      <li>Confira o recebedor (<strong>{config.name}</strong>) e o valor com {config.pixDiscountPercent}% OFF.</li>
                      <li>A confirmação acontece em poucos segundos!</li>
                    </ol>

                    <div className="rounded-lg bg-white border border-zinc-200 p-2.5">
                      <p className="text-[10px] font-bold uppercase text-zinc-400 mb-1">
                        Código Pix Copia e Cola (EMVCo Oficial)
                      </p>
                      <p className="break-all font-mono text-[11px] text-zinc-700 line-clamp-3">
                        {createdOrder.paymentDetails.pixBrCode}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => copyText(createdOrder.paymentDetails.pixBrCode!)}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#0F766E] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-teal-800"
                      >
                        {copiedCode ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                        {copiedCode ? "Código Copiado!" : "Copiar Código Pix"}
                      </button>

                      {createdOrder.status !== "pago" && (
                        <button
                          type="button"
                          onClick={handleSimulatePixConfirm}
                          disabled={confirmingPix}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-900 bg-white px-4 py-2.5 text-xs font-extrabold text-zinc-900 hover:bg-zinc-900 hover:text-white transition-colors"
                        >
                          {confirmingPix ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Sparkles className="h-3.5 w-3.5" />
                          )}
                          Simular Confirmação Pix (Teste)
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* BOLETO PANEL */}
            {createdOrder.paymentMethod === "boleto" && createdOrder.paymentDetails.boletoLine && (
              <div className="rounded-2xl border border-zinc-200 bg-[#F4F4F5] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold text-zinc-900">
                    Boleto Bancário • Vencimento {createdOrder.paymentDetails.boletoDueDate}
                  </span>
                  <span className="text-sm font-black text-zinc-900 tabular-nums">
                    {formatBRL(createdOrder.pricing.total)}
                  </span>
                </div>
                <div className="rounded-lg bg-white border border-zinc-200 p-3 font-mono text-xs sm:text-sm font-bold text-zinc-800 break-all">
                  {createdOrder.paymentDetails.boletoLine}
                </div>
                <button
                  type="button"
                  onClick={() => copyText(createdOrder.paymentDetails.boletoLine!)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-bold text-white"
                >
                  <Copy className="h-3.5 w-3.5" /> Copiar Linha Digitável
                </button>
              </div>
            )}

            {/* CREDIT CARD CONFIRMATION */}
            {createdOrder.paymentMethod === "credit_card" && (
              <div className="rounded-xl bg-[#DCFCE7]/60 border border-emerald-200 p-4 text-sm text-emerald-950">
                Pagamento aprovado no cartão{" "}
                <strong>
                  {createdOrder.paymentDetails.cardBrand} final {createdOrder.paymentDetails.cardLast4}
                </strong>{" "}
                em{" "}
                <strong>
                  {createdOrder.paymentDetails.installments}x de{" "}
                  {formatBRL(createdOrder.paymentDetails.installmentValue || createdOrder.pricing.total)} sem juros
                </strong>
                .
              </div>
            )}

            {/* Order Items & Delivery Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="rounded-xl bg-[#F4F4F5] p-4 space-y-1">
                <p className="font-extrabold uppercase text-zinc-500">Entrega</p>
                <p className="font-bold text-zinc-900">{createdOrder.customer.name}</p>
                <p className="text-zinc-600">
                  {createdOrder.shipping.street}, {createdOrder.shipping.number}{" "}
                  {createdOrder.shipping.complement || ""}
                </p>
                <p className="text-zinc-600">
                  {createdOrder.shipping.neighborhood} — {createdOrder.shipping.city}/{createdOrder.shipping.state} (CEP {createdOrder.shipping.cep})
                </p>
                <p className="font-semibold text-[#0F766E] pt-1">
                  {createdOrder.shipping.label} • {createdOrder.shipping.estimatedDays}
                </p>
              </div>
              <div className="rounded-xl bg-[#F4F4F5] p-4 space-y-1.5">
                <p className="font-extrabold uppercase text-zinc-500">Resumo Financeiro</p>
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="tabular-nums">{formatBRL(createdOrder.pricing.subtotal)}</span>
                </div>
                {createdOrder.pricing.couponDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Cupom ({createdOrder.pricing.couponCode}):</span>
                    <span className="tabular-nums">-{formatBRL(createdOrder.pricing.couponDiscount)}</span>
                  </div>
                )}
                {createdOrder.pricing.paymentDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Desconto pagamento:</span>
                    <span className="tabular-nums">-{formatBRL(createdOrder.pricing.paymentDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Frete:</span>
                  <span className="tabular-nums">
                    {createdOrder.pricing.shippingPrice === 0
                      ? "Grátis"
                      : formatBRL(createdOrder.pricing.shippingPrice)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-zinc-300 pt-1.5 text-sm font-black text-zinc-950">
                  <span>Total:</span>
                  <span className="tabular-nums">{formatBRL(createdOrder.pricing.total)}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 px-4 py-2.5 text-xs font-bold text-zinc-800 hover:bg-zinc-50"
              >
                <Printer className="h-4 w-4" /> Imprimir Comprovante
              </button>
              <div className="flex gap-2.5">
                <Link
                  href="/meus-pedidos"
                  className="rounded-lg border border-zinc-900 px-5 py-2.5 text-xs font-extrabold text-zinc-900 hover:bg-zinc-900 hover:text-white"
                >
                  Ver Meus Pedidos
                </Link>
                <Link
                  href="/"
                  className="rounded-lg px-5 py-2.5 text-xs font-extrabold"
                  style={{
                    backgroundColor: "var(--color-brand)",
                    color: "var(--color-brand-ink)",
                  }}
                >
                  Voltar para a Loja
                </Link>
              </div>
            </div>
          </div>
        ) : (
          /* STEPS 1 & 2: 2-Column Checkout Layout */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-6">
              {errorMsg && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                  {errorMsg}
                </div>
              )}

              {/* STEP 1: IDENTIFICAÇÃO & ENDEREÇO */}
              {step === 1 && (
                <form
                  onSubmit={handleGoToPayment}
                  className="rounded-2xl bg-white border border-zinc-200 p-6 space-y-6 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-zinc-100">
                    <h2 className="text-lg font-extrabold text-zinc-950">
                      1. Seus dados e endereço de entrega
                    </h2>
                    <button
                      type="button"
                      onClick={fillDemoCustomer}
                      className="rounded-full bg-[#F4F4F5] hover:bg-zinc-200 px-3 py-1.5 text-xs font-bold text-zinc-700"
                    >
                      Preencher dados de teste
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-zinc-700 mb-1">
                        Nome completo *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Como está no documento"
                        className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">CPF *</label>
                      <input
                        type="text"
                        required
                        value={cpf}
                        onChange={(e) => setCpf(formatCpf(e.target.value))}
                        placeholder="000.000.000-00"
                        className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">
                        WhatsApp / Celular *
                      </label>
                      <input
                        type="text"
                        required
                        value={phone}
                        onChange={(e) => setPhone(formatPhone(e.target.value))}
                        placeholder="(11) 99999-9999"
                        className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-zinc-700 mb-1">
                        E-mail para receber o comprovante e rastreio *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="seuemail@exemplo.com"
                        className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Endereço via CEP */}
                  <div className="pt-4 border-t border-zinc-100 space-y-4">
                    <h3 className="text-sm font-extrabold text-zinc-900">Endereço de Entrega</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-6 gap-4">
                      <div className="sm:col-span-2 relative">
                        <label className="block text-xs font-bold text-zinc-700 mb-1">CEP *</label>
                        <input
                          type="text"
                          required
                          value={cep}
                          onChange={(e) => setCep(formatCep(e.target.value))}
                          placeholder="00000-000"
                          className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:outline-none"
                        />
                        {cepLoading && (
                          <Loader2 className="absolute right-3 top-8 h-4 w-4 animate-spin text-zinc-400" />
                        )}
                      </div>
                      <div className="sm:col-span-4">
                        <label className="block text-xs font-bold text-zinc-700 mb-1">
                          Rua / Avenida *
                        </label>
                        <input
                          type="text"
                          required
                          value={street}
                          onChange={(e) => setStreet(e.target.value)}
                          placeholder="Preenche automaticamente pelo CEP"
                          className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-zinc-700 mb-1">
                          Número *
                        </label>
                        <input
                          type="text"
                          required
                          value={number}
                          onChange={(e) => setNumber(e.target.value)}
                          placeholder="123"
                          className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-zinc-700 mb-1">
                          Complemento
                        </label>
                        <input
                          type="text"
                          value={complement}
                          onChange={(e) => setComplement(e.target.value)}
                          placeholder="Apto, bloco..."
                          className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-zinc-700 mb-1">Bairro *</label>
                        <input
                          type="text"
                          required
                          value={neighborhood}
                          onChange={(e) => setNeighborhood(e.target.value)}
                          className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <label className="block text-xs font-bold text-zinc-700 mb-1">Cidade *</label>
                        <input
                          type="text"
                          required
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-zinc-700 mb-1">Estado (UF) *</label>
                        <input
                          type="text"
                          required
                          maxLength={2}
                          value={stateUf}
                          onChange={(e) => setStateUf(e.target.value.toUpperCase())}
                          placeholder="SP"
                          className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm uppercase focus:border-zinc-900 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Opções de Frete */}
                  <div className="pt-4 border-t border-zinc-100 space-y-3">
                    <h3 className="text-sm font-extrabold text-zinc-900">Modalidade de Entrega</h3>
                    <div className="space-y-2.5">
                      {shippingOptions.map((opt) => (
                        <label
                          key={opt.id}
                          className={`flex items-center justify-between gap-3 rounded-xl border-2 p-3.5 cursor-pointer transition-all ${
                            selectedShipId === opt.id
                              ? "border-[#0F766E] bg-[#F0FDFA]/50"
                              : "border-zinc-200 hover:border-zinc-300"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="radio"
                              name="ship_opt"
                              checked={selectedShipId === opt.id}
                              onChange={() => setSelectedShipId(opt.id)}
                              className="accent-[#0F766E]"
                            />
                            {opt.id === "retirada" ? (
                              <Store className="h-5 w-5 text-[#0F766E] shrink-0" />
                            ) : (
                              <Truck className="h-5 w-5 text-zinc-700 shrink-0" />
                            )}
                            <div>
                              <p className="text-sm font-bold text-zinc-900">{opt.label}</p>
                              <p className="text-xs text-zinc-500">
                                {opt.carrier} • {opt.estimatedDays}
                              </p>
                            </div>
                          </div>
                          <span
                            className={`text-sm font-extrabold tabular-nums ${
                              opt.price === 0 ? "text-[#0F766E]" : "text-zinc-900"
                            }`}
                          >
                            {opt.price === 0 ? "Grátis" : formatBRL(opt.price)}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-xl py-3.5 text-sm font-extrabold shadow-sm hover:opacity-95"
                    style={{
                      backgroundColor: "var(--color-brand)",
                      color: "var(--color-brand-ink)",
                    }}
                  >
                    Continuar para o Pagamento
                  </button>
                </form>
              )}

              {/* STEP 2: PAGAMENTO PELO SITE */}
              {step === 2 && (
                <form
                  onSubmit={handleFinishCheckout}
                  className="rounded-2xl bg-white border border-zinc-200 p-6 space-y-6 shadow-xs"
                >
                  <div className="flex items-center justify-between pb-4 border-b border-zinc-100">
                    <h2 className="text-lg font-extrabold text-zinc-950">
                      2. Escolha como deseja pagar
                    </h2>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="text-xs font-bold text-zinc-500 hover:text-zinc-900 underline"
                    >
                      Alterar endereço
                    </button>
                  </div>

                  {/* Method Selector Tabs */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("pix")}
                      className={`relative flex flex-col items-center gap-1.5 rounded-xl border-2 p-4 text-center transition-all ${
                        paymentMethod === "pix"
                          ? "border-[#0F766E] bg-[#F0FDFA]"
                          : "border-zinc-200 hover:border-zinc-300"
                      }`}
                    >
                      <span className="absolute -top-2.5 right-2 rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-black text-[#15803D]">
                        -{config.pixDiscountPercent}% OFF
                      </span>
                      <QrCode className="h-6 w-6 text-[#0F766E]" />
                      <span className="text-sm font-extrabold text-zinc-900">Pix Instantâneo</span>
                      <span className="text-[11px] text-zinc-500">Aprovação imediata</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod("credit_card")}
                      className={`flex flex-col items-center gap-1.5 rounded-xl border-2 p-4 text-center transition-all ${
                        paymentMethod === "credit_card"
                          ? "border-zinc-950 bg-zinc-50"
                          : "border-zinc-200 hover:border-zinc-300"
                      }`}
                    >
                      <CreditCard className="h-6 w-6 text-zinc-900" />
                      <span className="text-sm font-extrabold text-zinc-900">Cartão de Crédito</span>
                      <span className="text-[11px] text-zinc-500">
                        Até {maxInst}x sem juros
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod("boleto")}
                      className={`relative flex flex-col items-center gap-1.5 rounded-xl border-2 p-4 text-center transition-all ${
                        paymentMethod === "boleto"
                          ? "border-zinc-950 bg-zinc-50"
                          : "border-zinc-200 hover:border-zinc-300"
                      }`}
                    >
                      <span className="absolute -top-2.5 right-2 rounded-full bg-zinc-200 px-2 py-0.5 text-[10px] font-extrabold text-zinc-800">
                        -{config.boletoDiscountPercent}% OFF
                      </span>
                      <Barcode className="h-6 w-6 text-zinc-800" />
                      <span className="text-sm font-extrabold text-zinc-900">Boleto Bancário</span>
                      <span className="text-[11px] text-zinc-500">Vence em 3 dias</span>
                    </button>
                  </div>

                  {/* PIX PANEL */}
                  {paymentMethod === "pix" && (
                    <div className="rounded-xl border border-[#0F766E]/25 bg-[#F0FDFA]/70 p-5 space-y-2">
                      <h3 className="text-sm font-extrabold text-zinc-900">
                        Desconto especial de {config.pixDiscountPercent}% aplicado no Pix!
                      </h3>
                      <p className="text-xs text-zinc-600 leading-relaxed">
                        Ao clicar em <strong>Gerar QR Code Pix</strong>, criaremos seu código EMV oficial (QR Code + Copia e Cola) vinculado à chave <strong>{config.pixKey}</strong>. A liberação do pedido é imediata!
                      </p>
                      <p className="text-base font-black text-[#0F766E] pt-1 tabular-nums">
                        Total a pagar no Pix: {formatBRL(finalTotal)}
                      </p>
                    </div>
                  )}

                  {/* CREDIT CARD PANEL (with live 3D Flip Card Preview) */}
                  {paymentMethod === "credit_card" && (
                    <div className="space-y-5">
                      <div className="flex justify-between items-center">
                        <p className="text-xs font-bold text-zinc-600">
                          Aceitamos Visa, Mastercard, Elo, Amex e Hipercard
                        </p>
                        <button
                          type="button"
                          onClick={fillDemoCard}
                          className="rounded-full bg-[#F4F4F5] hover:bg-zinc-200 px-3 py-1 text-xs font-bold text-zinc-700"
                        >
                          Usar cartão de teste
                        </button>
                      </div>

                      {/* 3D Interactive Credit Card */}
                      <div className="card-perspective mx-auto max-w-[340px] h-[196px]">
                        <div
                          className={`card-inner relative h-full w-full ${
                            cardFlipped ? "is-flipped" : ""
                          }`}
                        >
                          {/* Front */}
                          <div className="card-face absolute inset-0 rounded-2xl bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-950 p-5 text-white shadow-xl flex flex-col justify-between">
                            <div className="flex items-center justify-between">
                              <div className="h-8 w-11 rounded-md bg-gradient-to-br from-amber-200 to-amber-400 opacity-90" />
                              <span className="text-xs font-black uppercase tracking-widest text-white/90">
                                {cardBrand}
                              </span>
                            </div>
                            <p className="font-mono text-lg tracking-[0.16em]">
                              {cardNumber || "•••• •••• •••• ••••"}
                            </p>
                            <div className="flex items-end justify-between text-xs">
                              <div>
                                <span className="block text-[9px] uppercase text-zinc-400">
                                  Titular
                                </span>
                                <span className="font-bold uppercase tracking-wide">
                                  {cardHolder || "NOME NO CARTÃO"}
                                </span>
                              </div>
                              <div className="text-right">
                                <span className="block text-[9px] uppercase text-zinc-400">
                                  Validade
                                </span>
                                <span className="font-mono font-bold">
                                  {cardExpiry || "MM/AA"}
                                </span>
                              </div>
                            </div>
                          </div>
                          {/* Back */}
                          <div className="card-face card-face-back absolute inset-0 rounded-2xl bg-zinc-900 text-white shadow-xl overflow-hidden flex flex-col justify-between py-5">
                            <div className="h-10 w-full bg-zinc-950" />
                            <div className="px-5">
                              <span className="block text-[10px] uppercase text-zinc-400 mb-1">
                                Código de Segurança (CVV)
                              </span>
                              <div className="rounded bg-white px-3 py-2 text-right font-mono text-sm font-black text-zinc-900">
                                {cardCvv || "•••"}
                              </div>
                            </div>
                            <p className="px-5 text-[10px] text-zinc-400">
                              Transação criptografada ponta a ponta (SSL 256-bit)
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Card Fields */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-bold text-zinc-700 mb-1">
                            Número do cartão *
                          </label>
                          <input
                            type="text"
                            required
                            value={cardNumber}
                            onFocus={() => setCardFlipped(false)}
                            onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                            placeholder="0000 0000 0000 0000"
                            className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm font-mono focus:border-zinc-900 focus:outline-none"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-bold text-zinc-700 mb-1">
                            Nome impresso no cartão *
                          </label>
                          <input
                            type="text"
                            required
                            value={cardHolder}
                            onFocus={() => setCardFlipped(false)}
                            onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                            placeholder="EX: MARIA S OLIVEIRA"
                            className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm uppercase focus:border-zinc-900 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-zinc-700 mb-1">
                            Validade (MM/AA) *
                          </label>
                          <input
                            type="text"
                            required
                            value={cardExpiry}
                            onFocus={() => setCardFlipped(false)}
                            onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                            placeholder="08/30"
                            className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm font-mono focus:border-zinc-900 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-zinc-700 mb-1">
                            CVV (3 ou 4 dígitos) *
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={4}
                            value={cardCvv}
                            onFocus={() => setCardFlipped(true)}
                            onBlur={() => setCardFlipped(false)}
                            onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                            placeholder="123"
                            className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm font-mono focus:border-zinc-900 focus:outline-none"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-bold text-zinc-700 mb-1">
                            Parcelamento sem juros
                          </label>
                          <select
                            value={installments}
                            onChange={(e) => setInstallments(Number(e.target.value))}
                            className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm font-bold text-zinc-900 focus:border-zinc-900 focus:outline-none"
                          >
                            {Array.from({ length: maxInst }, (_, i) => i + 1).map((n) => (
                              <option key={n} value={n}>
                                {n}x de {formatBRL(finalTotal / n)} sem juros (Total{" "}
                                {formatBRL(finalTotal)})
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* BOLETO PANEL */}
                  {paymentMethod === "boleto" && (
                    <div className="rounded-xl border border-zinc-200 bg-[#F4F4F5] p-5 space-y-1.5">
                      <h3 className="text-sm font-extrabold text-zinc-900">
                        Boleto com {config.boletoDiscountPercent}% de desconto
                      </h3>
                      <p className="text-xs text-zinc-600">
                        O boleto é gerado na hora com vencimento em 3 dias úteis. A compensação ocorre em até 1 dia útil após o pagamento.
                      </p>
                      <p className="text-base font-black text-zinc-950 pt-1 tabular-nums">
                        Total no Boleto: {formatBRL(finalTotal)}
                      </p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl py-4 text-sm font-extrabold shadow-md hover:opacity-95 disabled:opacity-60"
                    style={{
                      backgroundColor: "var(--color-brand)",
                      color: "var(--color-brand-ink)",
                    }}
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Processando pagamento seguro...
                      </>
                    ) : paymentMethod === "pix" ? (
                      `Gerar QR Code Pix — ${formatBRL(finalTotal)}`
                    ) : paymentMethod === "credit_card" ? (
                      `Pagar no Cartão — ${formatBRL(finalTotal)}`
                    ) : (
                      `Gerar Boleto — ${formatBRL(finalTotal)}`
                    )}
                  </button>
                </form>
              )}
            </div>

            {/* RIGHT COLUMN: Sticky Order Summary */}
            <aside className="lg:col-span-4 lg:sticky lg:top-[146px] rounded-2xl bg-white border border-zinc-200 p-5 space-y-4 shadow-xs">
              <h3 className="text-base font-extrabold text-zinc-950 pb-3 border-b border-zinc-100">
                Resumo do Pedido ({cart.reduce((s, i) => s + i.quantity, 0)})
              </h3>

              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div key={item.key} className="flex gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-14 w-14 rounded-lg bg-[#F4F4F5] object-cover shrink-0"
                    />
                    <div className="min-w-0 flex-1 text-xs">
                      <p className="font-bold text-zinc-900 line-clamp-2">{item.name}</p>
                      <p className="text-zinc-500 mt-0.5">
                        Tam: {item.size} • Qtd: {item.quantity}
                      </p>
                      <p className="font-extrabold text-zinc-900 mt-0.5 tabular-nums">
                        {formatBRL(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2 border-t border-zinc-200 pt-3 text-sm">
                <div className="flex justify-between text-zinc-600">
                  <span>Subtotal</span>
                  <span className="tabular-nums font-semibold">{formatBRL(cartSubtotal)}</span>
                </div>
                {couponDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Cupom ({appliedCoupon})</span>
                    <span className="tabular-nums">-{formatBRL(couponDiscount)}</span>
                  </div>
                )}
                {paymentDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>
                      Desconto {paymentMethod === "pix" ? "Pix" : "Boleto"} (-{paymentDiscountPct}%)
                    </span>
                    <span className="tabular-nums">-{formatBRL(paymentDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-zinc-600">
                  <span>Frete ({selectedShipping?.label.split(" ")[0]})</span>
                  <span
                    className={`tabular-nums font-bold ${
                      shippingPrice === 0 ? "text-[#0F766E]" : "text-zinc-900"
                    }`}
                  >
                    {shippingPrice === 0 ? "Grátis" : formatBRL(shippingPrice)}
                  </span>
                </div>
                <div className="flex justify-between items-baseline border-t border-zinc-200 pt-3">
                  <span className="text-base font-extrabold text-zinc-950">Total</span>
                  <span className="text-xl font-black text-zinc-950 tabular-nums">
                    {formatBRL(finalTotal)}
                  </span>
                </div>
              </div>

              <div className="rounded-xl bg-[#F4F4F5] p-3 flex items-center gap-2.5 text-[11px] text-zinc-600">
                <ShieldCheck className="h-5 w-5 text-[#0F766E] shrink-0" />
                <span>
                  Compra garantida: dados protegidos e primeira troca grátis em até 30 dias.
                </span>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
