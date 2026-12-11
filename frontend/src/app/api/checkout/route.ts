import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { prisma } from "@/lib/prisma";
import { checkoutSchema } from "@/lib/validators";
import { getSession } from "@/lib/auth";
import { calculateShipping } from "@/lib/format";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

function generateOrderNumber(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `YSS-${datePart}-${rand}`;
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`checkout:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many checkout attempts. Please wait." }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || "Invalid checkout details.";
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const data = parsed.data;
    const session = await getSession();

    // Check COD setting if COD selected
    if (data.paymentMethod === "COD") {
      const codSetting = await prisma.siteSetting.findUnique({ where: { key: "cod_enabled" } });
      if (codSetting && codSetting.value === "false") {
        return NextResponse.json(
          { error: "Cash on Delivery is currently disabled." },
          { status: 400 }
        );
      }
    }

    // Fetch products from DB & calculate authoritative totals
    const productIds = [...new Set(data.items.map((i) => i.productId))];
    const dbProducts = await prisma.product.findMany({
      where: { id: { in: productIds }, isActive: true },
      include: { variants: true },
    });

    const productMap = new Map(dbProducts.map((p) => [p.id, p]));
    let subtotal = 0;

    const orderItemsPayload: {
      productId: string;
      productTitle: string;
      productSlug: string;
      variantLabel: string | null;
      quantity: number;
      unitPrice: number;
      totalPrice: number;
    }[] = [];

    for (const item of data.items) {
      const prod = productMap.get(item.productId);
      if (!prod) {
        return NextResponse.json(
          { error: "One or more products in your bag are no longer available." },
          { status: 400 }
        );
      }

      let unitPrice = prod.price;
      let availableStock = prod.stock;
      let variantLabel: string | null = null;

      if (item.variantId) {
        const variant = prod.variants.find((v) => v.id === item.variantId);
        if (!variant) {
          return NextResponse.json({ error: `Invalid option for ${prod.title}.` }, { status: 400 });
        }
        unitPrice += variant.priceDelta;
        availableStock = variant.stock;
        variantLabel = `${variant.name}: ${variant.value}`;
      }

      if (availableStock < item.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for ${prod.title}. Only ${availableStock} left.` },
          { status: 400 }
        );
      }

      const lineTotal = unitPrice * item.quantity;
      subtotal += lineTotal;
      orderItemsPayload.push({
        productId: prod.id,
        productTitle: prod.title,
        productSlug: prod.slug,
        variantLabel,
        quantity: item.quantity,
        unitPrice,
        totalPrice: lineTotal,
      });
    }

    // Re-validate coupon server-side
    let discountAmount = 0;
    let appliedCouponCode: string | null = null;
    if (data.couponCode) {
      const coupon = await prisma.coupon.findUnique({ where: { code: data.couponCode } });
      if (
        coupon &&
        coupon.isActive &&
        (!coupon.expiresAt || coupon.expiresAt >= new Date()) &&
        (coupon.usageLimit === null || coupon.usedCount < coupon.usageLimit) &&
        subtotal >= coupon.minOrderAmount
      ) {
        discountAmount =
          coupon.discountType === "PERCENTAGE"
            ? Math.round((subtotal * coupon.discountValue) / 100)
            : coupon.discountValue;
        if (coupon.maxDiscount !== null) {
          discountAmount = Math.min(discountAmount, coupon.maxDiscount);
        }
        discountAmount = Math.min(discountAmount, subtotal);
        appliedCouponCode = coupon.code;
      }
    }

    const discountedSubtotal = Math.max(0, subtotal - discountAmount);
    const shippingCost = calculateShipping(discountedSubtotal);
    const totalAmount = discountedSubtotal + shippingCost;
    const orderNumber = generateOrderNumber();

    // Handle Razorpay Order Creation
    if (data.paymentMethod === "RAZORPAY") {
      const keyId = process.env.RAZORPAY_KEY_ID;
      const keySecret = process.env.RAZORPAY_KEY_SECRET;

      if (!keyId || !keySecret) {
        return NextResponse.json(
          {
            error:
              "Razorpay credentials are not configured on the server. Please configure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET or select Cash on Delivery.",
          },
          { status: 503 }
        );
      }

      const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
      const rpOrder = await razorpay.orders.create({
        amount: totalAmount * 100,
        currency: "INR",
        receipt: orderNumber,
      });

      const order = await prisma.order.create({
        data: {
          orderNumber,
          userId: session?.userId ?? null,
          customerName: data.customerName,
          customerEmail: data.customerEmail,
          customerPhone: data.customerPhone,
          shippingAddress: data.shippingAddress,
          city: data.city,
          state: data.state,
          pincode: data.pincode,
          subtotal,
          discountAmount,
          shippingCost,
          totalAmount,
          couponCode: appliedCouponCode,
          paymentMethod: "RAZORPAY",
          paymentStatus: "PENDING",
          orderStatus: "PENDING",
          razorpayOrderId: rpOrder.id,
          notes: data.notes || null,
          items: { create: orderItemsPayload },
        },
      });

      return NextResponse.json({
        orderId: order.id,
        orderNumber: order.orderNumber,
        paymentMethod: "RAZORPAY",
        razorpayOrderId: rpOrder.id,
        amount: totalAmount * 100,
        currency: "INR",
        keyId,
      });
    }

    // Handle Cash on Delivery (COD) in atomic transaction
    const order = await prisma.$transaction(async (tx) => {
      for (const item of orderItemsPayload) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }
      if (appliedCouponCode) {
        await tx.coupon.update({
          where: { code: appliedCouponCode },
          data: { usedCount: { increment: 1 } },
        });
      }
      return tx.order.create({
        data: {
          orderNumber,
          userId: session?.userId ?? null,
          customerName: data.customerName,
          customerEmail: data.customerEmail,
          customerPhone: data.customerPhone,
          shippingAddress: data.shippingAddress,
          city: data.city,
          state: data.state,
          pincode: data.pincode,
          subtotal,
          discountAmount,
          shippingCost,
          totalAmount,
          couponCode: appliedCouponCode,
          paymentMethod: "COD",
          paymentStatus: "PENDING",
          orderStatus: "CONFIRMED",
          notes: data.notes || null,
          items: { create: orderItemsPayload },
        },
      });
    });

    return NextResponse.json({
      orderId: order.id,
      orderNumber: order.orderNumber,
      paymentMethod: "COD",
      totalAmount: order.totalAmount,
    });
  } catch (err) {
    console.error("Checkout error:", err);
    return NextResponse.json(
      { error: "Unable to process checkout. Please ensure database is connected." },
      { status: 500 }
    );
  }
}
