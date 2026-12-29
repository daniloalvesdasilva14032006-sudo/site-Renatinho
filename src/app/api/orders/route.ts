import { NextRequest, NextResponse } from "next/server";
import { getOrderById, listOrders, updateOrderStatus, type OrderStatus } from "@/lib/orders-db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (id) {
    const order = await getOrderById(id);
    if (!order) {
      return NextResponse.json({ error: "Pedido não encontrado." }, { status: 404 });
    }
    return NextResponse.json({ order });
  }
  const orders = await listOrders();
  return NextResponse.json({ orders });
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const id = String(body?.id || "");
    const status = body?.status as OrderStatus;
    const valid: OrderStatus[] = ["aguardando_pagamento", "pago", "em_separacao", "cancelado"];
    if (!id || !valid.includes(status)) {
      return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
    }
    const updated = await updateOrderStatus(id, status);
    if (!updated) {
      return NextResponse.json({ error: "Pedido não encontrado." }, { status: 404 });
    }
    return NextResponse.json({ order: updated });
  } catch {
    return NextResponse.json({ error: "Erro ao atualizar status." }, { status: 500 });
  }
}

