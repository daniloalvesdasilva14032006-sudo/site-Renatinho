import { NextRequest, NextResponse } from "next/server";
import { updateOrderStatus } from "@/lib/orders-db";

/**
 * Endpoint pronto para receber notificações reais (Webhooks) do Mercado Pago ou Stripe.
 * Em produção, configure a URL https://seudominio.com.br/api/webhooks/payment no painel do gateway.
 */
export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();
    const externalRef =
      payload?.data?.external_reference ||
      payload?.data?.object?.metadata?.orderId ||
      payload?.orderId;

    const approved =
      payload?.action === "payment.updated" ||
      payload?.type === "payment_intent.succeeded" ||
      payload?.status === "approved";

    if (externalRef && approved) {
      await updateOrderStatus(String(externalRef), "pago");
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ received: false }, { status: 400 });
  }
}
