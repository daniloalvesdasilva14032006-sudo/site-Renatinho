"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Package, CheckCircle2, Clock, Sparkles, Loader2, ShoppingBag } from "lucide-react";
import type { OrderRecord } from "@/lib/orders-db";
import { formatBRL } from "@/lib/format";
import { useStore } from "@/context/StoreContext";

export default function MeusPedidosPage() {
  const { showToast } = useStore();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmingId, setConfirmingId] = useState("");

  const fetchOrders = async () => {
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      const data = await res.json();
      setOrders(Array.isArray(data.orders) ? data.orders : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleConfirmPix = async (orderId: string) => {
    setConfirmingId(orderId);
    try {
      const res = await fetch("/api/checkout/confirm-pix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      });
      if (res.ok) {
        showToast(`Pix do pedido ${orderId} confirmado!`, "success");
        await fetchOrders();
      }
    } finally {
      setConfirmingId("");
    }
  };

  return (
    <div className="mx-auto max-w-[1100px] px-4 lg:px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-zinc-950">Meus Pedidos</h1>
          <p className="text-sm text-zinc-500 mt-1">
            Acompanhe o status do pagamento e entrega das suas compras.
          </p>
        </div>
        <Link
          href="/produtos"
          className="rounded-lg px-4 py-2.5 text-xs font-extrabold"
          style={{
            backgroundColor: "var(--color-brand)",
            color: "var(--color-brand-ink)",
          }}
        >
          Continuar Comprando
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-zinc-500 gap-2">
          <Loader2 className="h-5 w-5 animate-spin" /> Carregando pedidos...
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl bg-[#F4F4F5] p-12 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-zinc-400 mb-3" />
          <h2 className="text-lg font-extrabold text-zinc-900">Você ainda não realizou pedidos</h2>
          <p className="mt-1 text-sm text-zinc-600">
            Assim que finalizar uma compra no checkout, seu pedido e comprovante aparecerão aqui.
          </p>
          <Link
            href="/"
            className="mt-5 inline-block rounded-lg px-5 py-2.5 text-xs font-extrabold"
            style={{
              backgroundColor: "var(--color-brand)",
              color: "var(--color-brand-ink)",
            }}
          >
            Explorar a Loja
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 shadow-xs space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-zinc-100">
                <div className="flex items-center gap-3">
                  <Package className="h-5 w-5" style={{ color: "var(--color-brand)" }} />
                  <div>
                    <p className="text-sm font-black text-zinc-950">Pedido #{order.id}</p>
                    <p className="text-xs text-zinc-500">
                      Realizado em {new Date(order.createdAt).toLocaleString("pt-BR")} •{" "}
                      {order.customer.name}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold ${
                      order.status === "pago" || order.status === "em_separacao"
                        ? "bg-[#DCFCE7] text-[#15803D]"
                        : order.status === "cancelado"
                          ? "bg-red-100 text-red-700"
                          : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {order.status === "pago" ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <Clock className="h-3.5 w-3.5" />
                    )}
                    {order.status === "pago"
                      ? "Pagamento Aprovado"
                      : order.status === "em_separacao"
                        ? "Em Separação"
                        : order.status === "cancelado"
                          ? "Cancelado"
                          : "Aguardando Pagamento"}
                  </span>
                  <span className="text-base font-black text-zinc-950 tabular-nums">
                    {formatBRL(order.pricing.total)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                <div className="md:col-span-8 space-y-2.5">
                  {order.items.map((item, idx) => (
                    <div key={`${item.productId}-${idx}`} className="flex items-center gap-3">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-12 w-12 rounded-lg bg-[#F4F4F5] object-cover shrink-0"
                      />
                      <div className="text-xs">
                        <Link
                          href={`/produto/${item.slug}`}
                          className="font-bold text-zinc-900 hover:underline"
                        >
                          {item.name}
                        </Link>
                        <p className="text-zinc-500">
                          Tam: {item.size} • Cor: {item.color} • Qtd: {item.quantity} ×{" "}
                          {formatBRL(item.unitPrice)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="md:col-span-4 rounded-xl bg-[#F4F4F5] p-3.5 text-xs space-y-1.5">
                  <p className="font-bold text-zinc-900">
                    Forma:{" "}
                    {order.paymentMethod === "pix"
                      ? "Pix"
                      : order.paymentMethod === "credit_card"
                        ? `Cartão ${order.paymentDetails.cardBrand} •••• ${order.paymentDetails.cardLast4}`
                        : "Boleto Bancário"}
                  </p>
                  <p className="text-zinc-600">
                    {order.shipping.city}/{order.shipping.state} — {order.shipping.estimatedDays}
                  </p>
                  {order.paymentMethod === "pix" && order.status === "aguardando_pagamento" && (
                    <button
                      type="button"
                      onClick={() => handleConfirmPix(order.id)}
                      disabled={confirmingId === order.id}
                      className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0F766E] px-3 py-2 text-xs font-bold text-white hover:bg-teal-800"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {confirmingId === order.id
                        ? "Confirmando..."
                        : "Confirmar Pagamento Pix (Teste)"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
