"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Settings,
  Package,
  ShoppingBag,
  CreditCard,
  Plus,
  Trash2,
  Upload,
  Save,
  ExternalLink,
  CheckCircle2,
  Loader2,
  Pencil,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import type { Product, Department } from "@/lib/catalog";
import type { OrderRecord, OrderStatus } from "@/lib/orders-db";
import { formatBRL } from "@/lib/format";

type AdminTab = "loja" | "produtos" | "pedidos" | "apis";

const COLOR_PRESETS = [
  { name: "Amarelo Mel Suave (Kiko e Kika)", primary: "#E5AC12", dark: "#C48B00" },
  { name: "Amarelo Mostarda Elegante", primary: "#D99B00", dark: "#B07B00" },
  { name: "Âmbar Dourado Quente", primary: "#E09F1F", dark: "#B87E0E" },
  { name: "Vermelho Centauro", primary: "#e31c25", dark: "#bf141c" },
  { name: "Verde Sálvia Bebê", primary: "#0f766e", dark: "#115e59" },
  { name: "Azul Royal Kids", primary: "#2563eb", dark: "#1d4ed8" },
];

export default function AdminPage() {
  const { config, products, refreshStore, showToast } = useStore();
  const [tab, setTab] = useState<AdminTab>("loja");

  // Store Config State
  const [cfgForm, setCfgForm] = useState(config);
  const [savingCfg, setSavingCfg] = useState(false);

  // Product Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [prodModalOpen, setProdModalOpen] = useState(false);
  const [prodName, setProdName] = useState("");
  const [prodDept, setProdDept] = useState<Department>("bebe");
  const [prodBrand, setProdBrand] = useState("");
  const [prodPrice, setProdPrice] = useState("99.90");
  const [prodOrigPrice, setProdOrigPrice] = useState("139.90");
  const [prodSizesText, setProdSizesText] = useState("RN, P, M, G, GG");
  const [prodShortDesc, setProdShortDesc] = useState("");
  const [prodImage, setProdImage] = useState("/images/prod-body-kit.jpg");
  const [prodFreeShip, setProdFreeShip] = useState(false);
  const [prodHighlight, setProdHighlight] = useState("Lançamento");
  const [uploading, setUploading] = useState(false);
  const [savingProd, setSavingProd] = useState(false);

  // Orders State
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  useEffect(() => {
    setCfgForm(config);
  }, [config]);

  const loadOrders = async () => {
    setLoadingOrders(true);
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      const d = await res.json();
      setOrders(Array.isArray(d.orders) ? d.orders : []);
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    if (tab === "pedidos") loadOrders();
  }, [tab]);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCfg(true);
    try {
      const res = await fetch("/api/admin/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cfgForm),
      });
      if (res.ok) {
        await refreshStore();
        showToast("Configurações da loja salvas e aplicadas ao vivo!", "success");
      } else {
        showToast("Erro ao salvar configurações.", "error");
      }
    } finally {
      setSavingCfg(false);
    }
  };

  const openNewProduct = () => {
    setEditingId(null);
    setProdName("");
    setProdDept("bebe");
    setProdBrand(config.name);
    setProdPrice("89.90");
    setProdOrigPrice("119.90");
    setProdSizesText("RN, P, M, G, GG");
    setProdShortDesc("");
    setProdImage("/images/prod-body-kit.jpg");
    setProdFreeShip(false);
    setProdHighlight("Lançamento");
    setProdModalOpen(true);
  };

  const openEditProduct = (p: Product) => {
    setEditingId(p.id);
    setProdName(p.name);
    setProdDept(p.department);
    setProdBrand(p.brand);
    setProdPrice(String(p.price));
    setProdOrigPrice(String(p.originalPrice));
    setProdSizesText(p.sizes.map((s) => s.label).join(", "));
    setProdShortDesc(p.shortDescription);
    setProdImage(p.image);
    setProdFreeShip(p.freeShipping);
    setProdHighlight(p.highlightTag || "");
    setProdModalOpen(true);
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        setProdImage(data.url);
        showToast("Foto da sua loja enviada com sucesso!", "success");
      } else {
        showToast(data.error || "Erro ao enviar foto.", "error");
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProd(true);
    try {
      const payload = {
        id: editingId || undefined,
        name: prodName,
        department: prodDept,
        brand: prodBrand || config.name,
        price: Number(prodPrice.replace(",", ".")),
        originalPrice: Number(prodOrigPrice.replace(",", ".")),
        sizesText: prodSizesText,
        shortDescription: prodShortDesc,
        image: prodImage,
        freeShipping: prodFreeShip,
        highlightTag: prodHighlight,
      };
      const res = await fetch("/api/admin/products", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        await refreshStore();
        setProdModalOpen(false);
        showToast(editingId ? "Produto atualizado!" : "Produto adicionado à loja!", "success");
      } else {
        showToast("Erro ao salvar produto.", "error");
      }
    } finally {
      setSavingProd(false);
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (!confirm(`Remover "${name}" da loja?`)) return;
    const res = await fetch(`/api/admin/products?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await refreshStore();
      showToast("Produto removido.", "info");
    }
  };

  const handleOrderStatus = async (id: string, status: OrderStatus) => {
    const res = await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      showToast(`Status do pedido ${id} atualizado!`, "success");
      await loadOrders();
    }
  };

  return (
    <div className="bg-[#F7F7F8] min-h-[82vh] py-8">
      <div className="mx-auto max-w-[1300px] px-4 lg:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <span className="inline-block rounded-full bg-zinc-900 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white mb-1.5">
              Painel Editável da Loja
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-zinc-950">
              Gerenciar {config.name}
            </h1>
            <p className="text-sm text-zinc-600">
              Altere nome, cores, chave Pix, descontos, fotos reais da sua loja e produtos em tempo real.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-xs font-extrabold text-zinc-800 hover:bg-zinc-50"
          >
            Ver Loja ao Vivo <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {[
            { id: "loja", label: "Identidade & Parâmetros", icon: Settings },
            { id: "produtos", label: `Produtos & Fotos (${products.length})`, icon: ShoppingBag },
            { id: "pedidos", label: "Pedidos Recebidos", icon: Package },
            { id: "apis", label: "Pagamentos & APIs Grátis", icon: CreditCard },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as AdminTab)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition-all ${
                  tab === t.id
                    ? "bg-zinc-900 text-white shadow-sm"
                    : "bg-white border border-zinc-200 text-zinc-700 hover:border-zinc-400"
                }`}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: CONFIGURAÇÕES DA LOJA */}
        {tab === "loja" && (
          <form
            onSubmit={handleSaveConfig}
            className="rounded-2xl bg-white border border-zinc-200 p-6 space-y-6 shadow-xs"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Logo Preview & Upload */}
              <div className="md:col-span-2 flex flex-wrap items-center gap-4 rounded-xl bg-[#FBF9F2] border border-amber-200/70 p-4">
                {cfgForm.logoUrl && (
                  <img
                    src={cfgForm.logoUrl}
                    alt="Logo da loja"
                    className="h-16 w-auto rounded-lg object-contain bg-white p-1 border border-zinc-200"
                  />
                )}
                <div className="flex-1 min-w-[220px] space-y-1.5">
                  <label className="block text-xs font-extrabold text-zinc-800">
                    Logo da Loja (aparece no topo do site)
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3.5 py-2 text-xs font-bold text-white cursor-pointer hover:bg-zinc-800">
                      <Upload className="h-3.5 w-3.5" />
                      Trocar Logo
                      <input
                        type="file"
                        accept="image/*"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const fd = new FormData();
                          fd.append("file", file);
                          const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
                          const d = await res.json();
                          if (res.ok && d.url) {
                            setCfgForm({ ...cfgForm, logoUrl: d.url });
                            showToast("Logo enviada! Clique em Salvar para aplicar.", "success");
                          }
                        }}
                        className="hidden"
                      />
                    </label>
                    <input
                      type="text"
                      value={cfgForm.logoUrl || ""}
                      onChange={(e) => setCfgForm({ ...cfgForm, logoUrl: e.target.value })}
                      placeholder="/images/logo-kiko-e-kika-wide.png"
                      className="flex-1 min-w-[180px] rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  Nome da Marca (Logo)
                </label>
                <input
                  type="text"
                  value={cfgForm.name}
                  onChange={(e) => setCfgForm({ ...cfgForm, name: e.target.value })}
                  className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  Nome Completo / Título SEO
                </label>
                <input
                  type="text"
                  value={cfgForm.fullName}
                  onChange={(e) => setCfgForm({ ...cfgForm, fullName: e.target.value })}
                  className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">WhatsApp</label>
                <input
                  type="text"
                  value={cfgForm.whatsapp}
                  onChange={(e) => setCfgForm({ ...cfgForm, whatsapp: e.target.value })}
                  className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">E-mail da Loja</label>
                <input
                  type="email"
                  value={cfgForm.email}
                  onChange={(e) => setCfgForm({ ...cfgForm, email: e.target.value })}
                  className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  Chave Pix da Loja (usada no QR Code do Checkout!)
                </label>
                <input
                  type="text"
                  value={cfgForm.pixKey}
                  onChange={(e) => setCfgForm({ ...cfgForm, pixKey: e.target.value })}
                  placeholder="CNPJ, e-mail, celular ou chave aleatória"
                  className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">CNPJ</label>
                <input
                  type="text"
                  value={cfgForm.cnpj}
                  onChange={(e) => setCfgForm({ ...cfgForm, cnpj: e.target.value })}
                  className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  Texto da Faixa Promocional no Topo
                </label>
                <input
                  type="text"
                  value={cfgForm.promoStripText}
                  onChange={(e) => setCfgForm({ ...cfgForm, promoStripText: e.target.value })}
                  className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            {/* Pricing & Shipping Params */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-zinc-100">
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">Desconto Pix (%)</label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={cfgForm.pixDiscountPercent}
                  onChange={(e) =>
                    setCfgForm({ ...cfgForm, pixDiscountPercent: Number(e.target.value) })
                  }
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  Desconto Boleto (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={cfgForm.boletoDiscountPercent}
                  onChange={(e) =>
                    setCfgForm({ ...cfgForm, boletoDiscountPercent: Number(e.target.value) })
                  }
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  Máx. Parcelas sem juros
                </label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={cfgForm.maxInstallments}
                  onChange={(e) =>
                    setCfgForm({ ...cfgForm, maxInstallments: Number(e.target.value) })
                  }
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  Frete Grátis acima de (R$)
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  value={cfgForm.freeShippingThreshold}
                  onChange={(e) =>
                    setCfgForm({ ...cfgForm, freeShippingThreshold: Number(e.target.value) })
                  }
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm font-bold"
                />
              </div>
            </div>

            {/* Color Palette Theme Picker */}
            <div className="pt-4 border-t border-zinc-100">
              <label className="block text-xs font-bold text-zinc-700 mb-2">
                Cor Principal da Marca (atualiza todo o site na hora)
              </label>
              <div className="flex flex-wrap items-center gap-3">
                {COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() =>
                      setCfgForm({
                        ...cfgForm,
                        primaryColor: preset.primary,
                        primaryColorDark: preset.dark,
                      })
                    }
                    className={`flex items-center gap-2 rounded-full border-2 px-3 py-1.5 text-xs font-bold ${
                      cfgForm.primaryColor.toLowerCase() === preset.primary.toLowerCase()
                        ? "border-zinc-900 bg-zinc-50"
                        : "border-zinc-200"
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full"
                      style={{ backgroundColor: preset.primary }}
                    />
                    {preset.name}
                  </button>
                ))}
                <label className="flex items-center gap-2 rounded-full border border-zinc-300 px-3 py-1 text-xs font-bold cursor-pointer">
                  <span>Personalizada:</span>
                  <input
                    type="color"
                    value={cfgForm.primaryColor}
                    onChange={(e) =>
                      setCfgForm({
                        ...cfgForm,
                        primaryColor: e.target.value,
                        primaryColorDark: e.target.value,
                      })
                    }
                    className="h-5 w-6 border-0 bg-transparent cursor-pointer"
                  />
                </label>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={savingCfg}
                className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-extrabold shadow-sm hover:opacity-95"
                style={{
                  backgroundColor: "var(--color-brand)",
                  color: "var(--color-brand-ink)",
                }}
              >
                {savingCfg ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Salvar Configurações da Loja
              </button>
            </div>
          </form>
        )}

        {/* TAB 2: PRODUTOS & FOTOS */}
        {tab === "produtos" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-zinc-600">
                Troque fotos de exemplo pelas fotos reais da sua loja ou cadastre novos produtos.
              </p>
              <button
                type="button"
                onClick={openNewProduct}
                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold"
                style={{
                  backgroundColor: "var(--color-brand)",
                  color: "var(--color-brand-ink)",
                }}
              >
                <Plus className="h-4 w-4" /> Novo Produto
              </button>
            </div>

            <div className="rounded-2xl bg-white border border-zinc-200 overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F4F4F5] text-zinc-600 uppercase font-bold">
                    <tr>
                      <th className="px-4 py-3">Produto</th>
                      <th className="px-4 py-3">Departamento</th>
                      <th className="px-4 py-3">Preço / De</th>
                      <th className="px-4 py-3">Tamanhos</th>
                      <th className="px-4 py-3 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {products.map((p) => (
                      <tr key={p.id} className="hover:bg-zinc-50">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={p.image}
                              alt={p.name}
                              className="h-12 w-12 rounded-lg bg-[#F4F4F5] object-cover shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-bold text-zinc-900 max-w-xs truncate">{p.name}</p>
                              <p className="text-zinc-500">{p.brand}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded-full bg-zinc-100 px-2.5 py-1 font-bold uppercase text-[10px] text-zinc-700">
                            {p.department}
                          </span>
                        </td>
                        <td className="px-4 py-3 tabular-nums">
                          <p className="font-extrabold text-zinc-900">{formatBRL(p.price)}</p>
                          <p className="text-zinc-400 line-through">{formatBRL(p.originalPrice)}</p>
                        </td>
                        <td className="px-4 py-3 text-zinc-600">
                          {p.sizes.map((s) => s.label).join(", ")}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditProduct(p)}
                              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 font-bold text-zinc-700 hover:bg-zinc-900 hover:text-white"
                            >
                              <Pencil className="h-3.5 w-3.5" /> Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(p.id, p.name)}
                              className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-600 hover:text-white"
                              aria-label="Excluir"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PEDIDOS */}
        {tab === "pedidos" && (
          <div className="rounded-2xl bg-white border border-zinc-200 p-6 shadow-xs">
            <h2 className="text-base font-extrabold text-zinc-900 mb-4">
              Pedidos registrados na loja
            </h2>
            {loadingOrders ? (
              <p className="text-sm text-zinc-500 py-8 text-center">Carregando pedidos...</p>
            ) : orders.length === 0 ? (
              <p className="text-sm text-zinc-500 py-8 text-center">
                Nenhum pedido registrado ainda. Faça uma compra de teste no checkout para ver aqui!
              </p>
            ) : (
              <div className="space-y-3">
                {orders.map((o) => (
                  <div
                    key={o.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-200 p-4 text-xs"
                  >
                    <div>
                      <p className="text-sm font-black text-zinc-950">
                        #{o.id} — {o.customer.name}
                      </p>
                      <p className="text-zinc-500">
                        {o.customer.email} • {o.paymentMethod.toUpperCase()} •{" "}
                        <strong className="text-zinc-900">{formatBRL(o.pricing.total)}</strong>
                      </p>
                    </div>
                    <select
                      value={o.status}
                      onChange={(e) => handleOrderStatus(o.id, e.target.value as OrderStatus)}
                      className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs font-bold text-zinc-900"
                    >
                      <option value="aguardando_pagamento">Aguardando Pagamento</option>
                      <option value="pago">Pago</option>
                      <option value="em_separacao">Em Separação</option>
                      <option value="cancelado">Cancelado</option>
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: GUIA GRÁTIS DE PAGAMENTOS & APIS */}
        {tab === "apis" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[
              {
                badge: "R$ 0/MÊS FIXO",
                title: "1. Pagamentos Reais (Pix, Cartão e Boleto)",
                body: "Use Mercado Pago (mais popular no Brasil, Pix ~0,99% por venda, zero mensalidade) ou Stripe Brasil. Basta criar conta gratuita, copiar o Access Token no painel de desenvolvedor e colar no arquivo .env.local em MERCADOPAGO_ACCESS_TOKEN + PAYMENT_PROVIDER=mercadopago.",
              },
              {
                badge: "100% GRÁTIS",
                title: "2. Hospedagem do Site + HTTPS/SSL",
                body: "Suba este projeto Next.js no GitHub (grátis) e conecte na Vercel (plano Hobby gratuito). Você ganha SSL (cadeado seguro), CDN rápida no Brasil e pode ligar seu domínio .com.br sem pagar servidor mensal.",
              },
              {
                badge: "JÁ INTEGRADO + GRÁTIS",
                title: "3. Consulta de CEP e Cálculo de Frete",
                body: "O preenchimento automático de endereço via ViaCEP já está funcionando de graça! Para etiquetas reais dos Correios/Jadlog com desconto, crie conta grátis no Melhor Envio (zero mensalidade, só paga o frete quando gerar a etiqueta).",
              },
              {
                badge: "FREE TIER GENEROSO",
                title: "4. Banco de Dados & Fotos em Produção",
                body: "Localmente tudo já salva em data/store-config.json, data/products.json e public/images/uploads/. Quando colocar na Vercel, conecte o plano gratuito do Supabase (500 MB de banco + 1 GB de storage para fotos) ou Cloudinary.",
              },
            ].map((card) => (
              <div key={card.title} className="rounded-2xl bg-white border border-zinc-200 p-5">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[10px] font-black text-[#15803D]">
                  <CheckCircle2 className="h-3 w-3" /> {card.badge}
                </span>
                <h3 className="mt-2.5 text-base font-extrabold text-zinc-950">{card.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">{card.body}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* PRODUCT CREATE / EDIT MODAL */}
      {prodModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setProdModalOpen(false)}
          />
          <form
            onSubmit={handleSaveProduct}
            className="relative z-10 w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200">
              <h3 className="text-lg font-extrabold text-zinc-900">
                {editingId ? "Editar Produto" : "Adicionar Novo Produto"}
              </h3>
              <button
                type="button"
                onClick={() => setProdModalOpen(false)}
                className="rounded-full p-1 text-zinc-500 hover:bg-zinc-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Image Preview + Upload from Computer */}
            <div className="flex items-center gap-4 rounded-xl bg-[#F4F4F5] p-3.5">
              <img
                src={prodImage}
                alt="Preview"
                className="h-20 w-20 rounded-lg bg-white object-cover border border-zinc-200 shrink-0"
              />
              <div className="flex-1 space-y-2">
                <label className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3.5 py-2 text-xs font-bold text-white cursor-pointer hover:bg-zinc-800">
                  {uploading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Upload className="h-3.5 w-3.5" />
                  )}
                  Enviar Foto do Computador
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUploadImage}
                    className="hidden"
                  />
                </label>
                <input
                  type="text"
                  value={prodImage}
                  onChange={(e) => setProdImage(e.target.value)}
                  placeholder="Ou cole o caminho/URL da foto"
                  className="w-full rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-zinc-700 mb-1">Nome do Produto *</label>
                <input
                  type="text"
                  required
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">Departamento</label>
                <select
                  value={prodDept}
                  onChange={(e) => setProdDept(e.target.value as Department)}
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm font-semibold"
                >
                  <option value="bebe">Roupas de Bebê (0-2 anos)</option>
                  <option value="infantil">Moda Infantil (2-12 anos)</option>
                  <option value="calcados">Calçados</option>
                  <option value="brinquedos">Brinquedos (Aba Brinquedos)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">Marca</label>
                <input
                  type="text"
                  value={prodBrand}
                  onChange={(e) => setProdBrand(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  Preço de Venda (R$) *
                </label>
                <input
                  type="text"
                  required
                  value={prodPrice}
                  onChange={(e) => setProdPrice(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  Preço Original riscado (R$)
                </label>
                <input
                  type="text"
                  value={prodOrigPrice}
                  onChange={(e) => setProdOrigPrice(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  Tamanhos (separados por vírgula)
                </label>
                <input
                  type="text"
                  value={prodSizesText}
                  onChange={(e) => setProdSizesText(e.target.value)}
                  placeholder="RN, P, M, G, GG"
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  Selo / Destaque (ex: Lançamento)
                </label>
                <input
                  type="text"
                  value={prodHighlight}
                  onChange={(e) => setProdHighlight(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-zinc-700 mb-1">Descrição curta</label>
                <textarea
                  rows={2}
                  value={prodShortDesc}
                  onChange={(e) => setProdShortDesc(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                />
              </div>
              <label className="sm:col-span-2 inline-flex items-center gap-2 text-xs font-bold text-zinc-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={prodFreeShip}
                  onChange={(e) => setProdFreeShip(e.target.checked)}
                  className="h-4 w-4 accent-[var(--color-brand)]"
                />
                Oferecer Frete Grátis neste produto
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setProdModalOpen(false)}
                className="rounded-lg border border-zinc-300 px-4 py-2 text-xs font-bold text-zinc-700"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={savingProd}
                className="rounded-lg px-5 py-2 text-xs font-extrabold"
                style={{
                  backgroundColor: "var(--color-brand)",
                  color: "var(--color-brand-ink)",
                }}
              >
                {savingProd ? "Salvando..." : "Salvar Produto"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
