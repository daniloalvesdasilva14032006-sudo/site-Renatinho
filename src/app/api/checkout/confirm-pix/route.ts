import { NextRequest, NextResponse } from "next/server";
import { updateOrderStatus } from "@/lib/orders-db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const orderId = String(body?.orderId || "").trim();
    if (!orderId) {
      return NextResponse.json({ error: "Pedido não informado." }, { status: 400 });
    }
    const updated = await updateOrderStatus(orderId, "pago");
    if (!updated) {
      return NextResponse.json({ error: "Pedido não encontrado." }, { status: 404 });
    }
    return NextResponse.json({ order: updated });
  } catch {
    return NextResponse.json({ error: "Erro ao confirmar pagamento." }, { status: 500 });
  }
}
