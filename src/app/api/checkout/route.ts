import { NextRequest, NextResponse } from "next/server";
import { STORE_CONFIG, type CouponCode } from "@/lib/store-config";
import { getDynamicProducts, getStoreConfig } from "@/lib/store-db";
import { validateCpf } from "@/lib/format";
import { saveOrder, type OrderItem, type OrderRecord, type PaymentMethod } from "@/lib/orders-db";
import { processPayment } from "@/lib/payments";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { customer, shipping, items, paymentMethod, couponCode, card } = body;
    const [catalogProducts, storeConfig] = await Promise.all([
      getDynamicProducts(),
      getStoreConfig(),
    ]);

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Seu carrinho está vazio." }, { status: 400 });
    }

    if (!customer?.name || !customer?.email || !customer?.cpf) {
      return NextResponse.json(
        { error: "Preencha nome completo, e-mail e CPF." },
        { status: 400 }
      );
    }

    if (!validateCpf(String(customer.cpf))) {
      return NextResponse.json(
        { error: "CPF inválido. Informe um CPF válido para emissão da nota fiscal." },
        { status: 400 }
      );
    }

    if (!shipping?.cep || !shipping?.city || !shipping?.state) {
      return NextResponse.json(
        { error: "Informe o endereço de entrega ou retirada." },
        { status: 400 }
      );
    }

    // Recomputa preços sempre no servidor usando o catálogo oficial (segurança anti-adulteração!)
    const verifiedItems: OrderItem[] = [];
    let subtotal = 0;
    let hasFreeShippingItem = false;

    for (const rawItem of items) {
      const product = catalogProducts.find((p) => p.id === rawItem.productId);
      if (!product) continue;
      const qty = Math.max(1, Math.min(20, Number(rawItem.quantity) || 1));
      subtotal += product.price * qty;
      if (product.freeShipping) hasFreeShippingItem = true;
      verifiedItems.push({
        productId: product.id,
        slug: product.slug,
        name: product.name,
        image: product.image,
        color: String(rawItem.color || product.colors[0]?.name || "Padrão"),
        size: String(rawItem.size || product.sizes[0]?.label || "Único"),
        quantity: qty,
        unitPrice: product.price,
      });
    }

    if (verifiedItems.length === 0) {
      return NextResponse.json({ error: "Nenhum item válido encontrado." }, { status: 400 });
    }

    subtotal = Math.round(subtotal * 100) / 100;

    // Validação de cupom no servidor
    let couponDiscount = 0;
    let freeShippingByCoupon = false;
    const normalizedCoupon = couponCode ? String(couponCode).trim().toUpperCase() : "";
    const matchedCoupon = STORE_CONFIG.coupons[normalizedCoupon as CouponCode];
    if (matchedCoupon && subtotal >= matchedCoupon.minSubtotal) {
      if (matchedCoupon.type === "percent") {
        couponDiscount = Math.round(subtotal * (matchedCoupon.value / 100) * 100) / 100;
      } else if (matchedCoupon.type === "shipping") {
        freeShippingByCoupon = true;
      }
    }

    // Frete
    let shippingPrice = Math.max(0, Number(shipping.price || 0));
    if (
      shipping.method === "retirada" ||
      freeShippingByCoupon ||
      (shipping.method === "economica" &&
        (hasFreeShippingItem || subtotal >= storeConfig.freeShippingThreshold))
    ) {
      shippingPrice = 0;
    }

    const subtotalAfterCoupon = Math.max(0, subtotal - couponDiscount);
    const method: PaymentMethod =
      paymentMethod === "credit_card" || paymentMethod === "boleto" ? paymentMethod : "pix";

    // Desconto por forma de pagamento (Pix / Boleto configurável)
    let paymentDiscount = 0;
    if (method === "pix") {
      paymentDiscount =
        Math.round(subtotalAfterCoupon * (storeConfig.pixDiscountPercent / 100) * 100) / 100;
    } else if (method === "boleto") {
      paymentDiscount =
        Math.round(subtotalAfterCoupon * (storeConfig.boletoDiscountPercent / 100) * 100) / 100;
    }

    const total = Math.max(
      1,
      Math.round((subtotalAfterCoupon - paymentDiscount + shippingPrice) * 100) / 100
    );

    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const orderId = `CIR-${new Date().getFullYear()}-${randomNum}`;

    const paymentResult = await processPayment({
      orderId,
      amount: total,
      method,
      pixKey: storeConfig.pixKey,
      merchantName: storeConfig.name,
      customer: {
        name: String(customer.name),
        email: String(customer.email),
        cpf: String(customer.cpf),
      },
      card,
    });

    if (paymentResult.error) {
      return NextResponse.json({ error: paymentResult.error }, { status: 400 });
    }

    const now = new Date().toISOString();
    const order: OrderRecord = {
      id: orderId,
      createdAt: now,
      updatedAt: now,
      status: paymentResult.status,
      provider: paymentResult.provider,
      paymentMethod: method,
      customer: {
        name: String(customer.name).trim(),
        email: String(customer.email).trim(),
        cpf: String(customer.cpf).trim(),
        phone: String(customer.phone || "").trim(),
      },
      shipping: {
        method: String(shipping.method || "economica"),
        label: String(shipping.label || "Entrega Econômica"),
        price: shippingPrice,
        estimatedDays: String(shipping.estimatedDays || "3 a 5 dias úteis"),
        cep: String(shipping.cep),
        street: String(shipping.street || ""),
        number: String(shipping.number || "S/N"),
        complement: shipping.complement ? String(shipping.complement) : undefined,
        neighborhood: String(shipping.neighborhood || ""),
        city: String(shipping.city),
        state: String(shipping.state),
      },
      items: verifiedItems,
      pricing: {
        subtotal,
        couponCode: matchedCoupon ? matchedCoupon.code : undefined,
        couponDiscount,
        paymentDiscount,
        shippingPrice,
        total,
      },
      paymentDetails: paymentResult.details,
    };

    await saveOrder(order);

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    console.error("Checkout error:", err);
    return NextResponse.json(
      { error: "Erro interno ao processar o pagamento. Tente novamente." },
      { status: 500 }
    );
  }
}
