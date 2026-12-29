import fs from "fs/promises";
import os from "os";
import path from "path";

export type PaymentMethod = "pix" | "credit_card" | "boleto";
export type OrderStatus = "aguardando_pagamento" | "pago" | "em_separacao" | "cancelado";

export interface OrderItem {
  productId: string;
  slug: string;
  name: string;
  image: string;
  color: string;
  size: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  updatedAt: string;
  status: OrderStatus;
  provider: "sandbox" | "mercadopago" | "stripe";
  paymentMethod: PaymentMethod;
  customer: {
    name: string;
    email: string;
    cpf: string;
    phone: string;
  };
  shipping: {
    method: string;
    label: string;
    price: number;
    estimatedDays: string;
    cep: string;
    street: string;
    number: string;
    complement?: string;
    neighborhood: string;
    city: string;
    state: string;
  };
  items: OrderItem[];
  pricing: {
    subtotal: number;
    couponCode?: string;
    couponDiscount: number;
    paymentDiscount: number;
    shippingPrice: number;
    total: number;
  };
  paymentDetails: {
    pixBrCode?: string;
    pixQrCodeDataUrl?: string;
    pixExpiresAt?: string;
    cardBrand?: string;
    cardLast4?: string;
    installments?: number;
    installmentValue?: number;
    boletoLine?: string;
    boletoDueDate?: string;
    externalPaymentId?: string;
  };
}

const IS_VERCEL = Boolean(process.env.VERCEL);
const DATA_DIR = IS_VERCEL
  ? path.join(os.tmpdir(), "kikoekika-data")
  : path.join(process.cwd(), "data");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");

let memoryFallbackOrders: OrderRecord[] = [];

async function ensureStoreFile(): Promise<boolean> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    try {
      await fs.access(ORDERS_FILE);
    } catch {
      await fs.writeFile(ORDERS_FILE, "[]", "utf-8");
    }
    return true;
  } catch {
    return false;
  }
}

export async function listOrders(): Promise<OrderRecord[]> {
  const ok = await ensureStoreFile();
  if (!ok) return memoryFallbackOrders;
  try {
    const raw = await fs.readFile(ORDERS_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return memoryFallbackOrders;
  }
}

export async function getOrderById(id: string): Promise<OrderRecord | undefined> {
  const orders = await listOrders();
  return orders.find((o) => o.id === id);
}

export async function saveOrder(order: OrderRecord): Promise<OrderRecord> {
  const orders = await listOrders();
  const idx = orders.findIndex((o) => o.id === order.id);
  if (idx >= 0) {
    orders[idx] = order;
  } else {
    orders.unshift(order);
  }
  memoryFallbackOrders = orders;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(ORDERS_FILE, JSON.stringify(orders, null, 2), "utf-8");
  } catch {
    // Mantém em memória caso filesystem esteja restrito
  }
  return order;
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus
): Promise<OrderRecord | null> {
  const orders = await listOrders();
  const order = orders.find((o) => o.id === id);
  if (!order) return null;
  order.status = status;
  order.updatedAt = new Date().toISOString();
  memoryFallbackOrders = orders;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(ORDERS_FILE, JSON.stringify(orders, null, 2), "utf-8");
  } catch {
    // Mantém em memória
  }
  return order;
}
