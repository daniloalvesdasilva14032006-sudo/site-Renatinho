import { NextRequest, NextResponse } from "next/server";
import { STORE_CONFIG, type CouponCode } from "@/lib/store-config";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawCode = String(body?.code || "").trim().toUpperCase();
    const subtotal = Number(body?.subtotal || 0);

    if (!rawCode) {
      return NextResponse.json({ error: "Digite um código de cupom." }, { status: 400 });
    }

    const coupon = STORE_CONFIG.coupons[rawCode as CouponCode];
    if (!coupon) {
      return NextResponse.json(
        {
          error:
            "Cupom inválido. Experimente BEMVINDO10, PRESENTE10, BRINCA15 ou FRETEGRATIS.",
        },
        { status: 404 }
      );
    }

    if (subtotal < coupon.minSubtotal) {
      return NextResponse.json(
        {
          error: `O cupom ${coupon.code} é válido para compras a partir de R$ ${coupon.minSubtotal.toFixed(2).replace(".", ",")}.`,
        },
        { status: 400 }
      );
    }

    const discountAmount =
      coupon.type === "percent"
        ? Math.round(subtotal * (coupon.value / 100) * 100) / 100
        : 0;

    return NextResponse.json({
      valid: true,
      coupon,
      discountAmount,
    });
  } catch {
    return NextResponse.json({ error: "Erro ao validar cupom." }, { status: 500 });
  }
}
