"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import Script from "next/script";
import { useSearchParams } from "next/navigation";
import { ShieldCheck, Lock, CheckCircle2, ArrowRight, Tag } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatINR, calculateShipping } from "@/lib/format";
import { apiClient, ApiError } from "@/lib/api-client";

declare global {
  interface Window {
    Cashfree?: (options: { mode: "production" | "sandbox" }) => {
      checkout: (options: {
        paymentSessionId: string;
        redirectTarget?: "_self" | "_blank" | "_top" | "_modal";
      }) => Promise<{
        error?: { message?: string };
        redirect?: boolean;
        paymentDetails?: { paymentMessage?: string };
      }>;
    };
  }
}

function CheckoutFormContent() {
  const { cart, cartSubtotal, clearCart } = useStore();
  const searchParams = useSearchParams();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [pincode, setPincode] = useState("");
  const [notes, setNotes] = useState("");
  const [shippingMethod, setShippingMethod] = useState<"STANDARD" | "QUICK">("STANDARD");
  const [paymentMethod, setPaymentMethod] = useState<"CASHFREE" | "COD">("CASHFREE");
  const [codEnabled, setCodEnabled] = useState(true);

  const [couponCode, setCouponCode] = useState(searchParams.get("coupon") || "");
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponFeedback, setCouponFeedback] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    totalAmount: number;
    paymentMethod: string;
  } | null>(null);

  useEffect(() => {
    fetch("/api/settings/public")
      .then((r) => (r.ok ? r.json() : { codEnabled: true }))
      .then((d) => {
        if (typeof d.codEnabled === "boolean") setCodEnabled(d.codEnabled);
      })
      .catch(() => {});
  }, []);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponFeedback(null);
    try {
      const res = await apiClient.post<{
        valid: boolean;
        discountAmount: number;
      }>("/checkout/validate", {
        customerName: customerName || "Guest Customer",
        customerEmail: customerEmail || "guest@yoursecretsanta.in",
        customerPhone: /^[6-9]\d{9}$/.test(customerPhone) ? customerPhone : "9876543210",
        shippingAddress: {
          line1: shippingAddress || "Pending Street Address",
          city: city || "Mumbai",
          state: stateName || "Maharashtra",
          pincode: /^\d{6}$/.test(pincode) ? pincode : "400001",
        },
        paymentMethod,
        couponCode: couponCode.trim(),
        items: cart.map((i) => ({
          productId: i.productId,
          variantId: i.variantId || undefined,
          quantity: i.quantity,
        })),
      });
      const disc = Number(res.data?.discountAmount || 0);
      setDiscountAmount(disc);
      setCouponFeedback(`Applied ${couponCode.trim().toUpperCase()} (−${formatINR(disc)})`);
    } catch (err) {
      setDiscountAmount(0);
      setCouponFeedback(err instanceof ApiError ? err.message : "Invalid coupon.");
    }
  };

  const discountedSubtotal = Math.max(0, cartSubtotal - discountAmount);
  const shippingCost =
    discountedSubtotal < 999 || shippingMethod === "QUICK" ? 49 : 0;
  const totalAmount = discountedSubtotal + shippingCost;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const orderRes = await apiClient.post<{
        id: string;
        orderNumber: string;
        totalAmount: number;
        paymentMethod: string;
        requiresAccountSetup?: boolean;
      }>("/checkout/create-order", {
        customerName,
        customerPhone,
        customerEmail,
        shippingAddress: {
          line1: shippingAddress,
          city,
          state: stateName,
          pincode,
        },
        paymentMethod,
        shippingMethod,
        couponCode: couponCode.trim() || undefined,
        notes: notes.trim() || undefined,
        idempotencyKey: crypto.randomUUID(),
        items: cart.map((i) => ({
          productId: i.productId,
          variantId: i.variantId || undefined,
          quantity: i.quantity,
        })),
      });

      const order = orderRes.data;

      // Cashfree Flow (Full Online or ₹49 COD Advance)
      if (!window.Cashfree) {
        setErrorMsg("Cashfree payment gateway failed to load. Please refresh and try again.");
        setSubmitting(false);
        return;
      }

      const cfRes = await apiClient.post<{
        orderId: string;
        orderNumber: string;
        paymentSessionId: string;
        environment: "production" | "sandbox";
      }>("/payments/cashfree/create-order", { orderId: order.id });
      const cf = cfRes.data;

      const cashfree = window.Cashfree({ mode: cf.environment || "production" });
      const result = await cashfree.checkout({
        paymentSessionId: cf.paymentSessionId,
        redirectTarget: "_modal",
      });

      if (result.error) {
        setErrorMsg(result.error.message || "Payment was cancelled or declined.");
        setSubmitting(false);
        return;
      }

      const verifyRes = await apiClient.post<{
        verified: boolean;
        orderNumber: string;
      }>("/payments/cashfree/verify", { orderId: cf.orderId });

      clearCart();
      const paidAdvance = Math.min(49, Number(order.totalAmount));
      const remainingOnDelivery = Math.max(0, Number(order.totalAmount) - paidAdvance);
      setConfirmedOrder({
        orderNumber: verifyRes.data?.orderNumber || cf.orderNumber,
        totalAmount: Number(order.totalAmount),
        paymentMethod:
          order.paymentMethod === "COD"
            ? `COD (${formatINR(paidAdvance)} advance paid via Cashfree • ${formatINR(remainingOnDelivery)} on delivery)`
            : "Cashfree Online",
      });
      setSubmitting(false);
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError
          ? err.message
          : "Network error during checkout. Please try again.",
      );
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-gold/50 bg-surface p-10 shadow-lg">
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-700" aria-hidden="true" />
          <h1 className="mt-4 font-serif text-4xl font-semibold text-foreground">
            Thank You for Your Order!
          </h1>
          <p className="mt-2 text-sm text-taupe">
            Your gift order has been confirmed and is being lovingly prepared.
          </p>
          <div className="mt-6 rounded-2xl bg-surface-muted p-5 text-left text-sm">
            <div className="flex justify-between py-1">
              <span className="text-taupe">Order Number</span>
              <span className="font-bold text-foreground">{confirmedOrder.orderNumber}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-taupe">Payment Method</span>
              <span className="font-semibold text-foreground">{confirmedOrder.paymentMethod}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-taupe">Total Amount</span>
              <span className="font-bold text-burgundy">
                {formatINR(confirmedOrder.totalAmount)}
              </span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/account/orders"
              className="inline-flex items-center gap-2 rounded-full border border-burgundy px-6 py-3 text-sm font-semibold text-burgundy"
            >
              Track Order
            </Link>
            <Link
              href="/collections"
              className="inline-flex items-center gap-2 rounded-full bg-burgundy px-7 py-3 text-sm font-semibold text-background"
            >
              Continue Shopping
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-serif text-3xl font-semibold text-foreground">
          Your Gift Bag is Empty
        </h1>
        <p className="mt-2 text-sm text-taupe">Add a gift before proceeding to checkout.</p>
        <Link
          href="/collections"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-burgundy px-7 py-3 text-sm font-semibold text-background"
        >
          Explore Gifts
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Script src="https://sdk.cashfree.com/js/v3/cashfree.js" strategy="lazyOnload" />

      <div className="flex items-center justify-between border-b border-border pb-6">
        <h1 className="font-serif text-4xl font-semibold text-foreground">Secure Checkout</h1>
        <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-burgundy">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          256-Bit Encrypted
        </span>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Shipping & Payment Details */}
        <div className="space-y-8 lg:col-span-7">
          <section className="rounded-3xl border border-border bg-surface p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-semibold text-foreground">
              Delivery Information
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="fullname" className="block text-xs font-semibold text-foreground">
                  Full Name
                </label>
                <input
                  id="fullname"
                  name="fullname"
                  type="text"
                  required
                  minLength={2}
                  autoComplete="name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-burgundy focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="phone" className="block text-xs font-semibold text-foreground">
                  Mobile Number (10-digit)
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  required
                  pattern="[6-9][0-9]{9}"
                  autoComplete="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="9876543210"
                  className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-burgundy focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-xs font-semibold text-foreground">
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-burgundy focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="street-address" className="block text-xs font-semibold text-foreground">
                  Complete Shipping Address
                </label>
                <textarea
                  id="street-address"
                  name="address"
                  required
                  minLength={10}
                  rows={3}
                  autoComplete="street-address"
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="House/Flat No., Building, Street, Landmark"
                  className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-burgundy focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="city" className="block text-xs font-semibold text-foreground">
                  City
                </label>
                <input
                  id="city"
                  name="city"
                  type="text"
                  required
                  autoComplete="address-level2"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-burgundy focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="state" className="block text-xs font-semibold text-foreground">
                  State
                </label>
                <input
                  id="state"
                  name="state"
                  type="text"
                  required
                  autoComplete="address-level1"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-burgundy focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="pincode" className="block text-xs font-semibold text-foreground">
                  Pincode
                </label>
                <input
                  id="pincode"
                  name="pincode"
                  type="text"
                  required
                  pattern="\d{6}"
                  inputMode="numeric"
                  maxLength={6}
                  autoComplete="postal-code"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="110001"
                  className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-burgundy focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="gift-notes" className="block text-xs font-semibold text-foreground">
                  Gift Note (Optional)
                </label>
                <input
                  id="gift-notes"
                  name="notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add a personal message for the card"
                  className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-burgundy focus:outline-none"
                />
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-border bg-surface p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-semibold text-foreground">
              Shipping method
            </h2>
            <div className="mt-4 overflow-hidden rounded-2xl border border-border">
              <label
                className={`flex cursor-pointer items-center justify-between border-b border-border p-4 transition ${
                  shippingMethod === "STANDARD"
                    ? "bg-burgundy/5 ring-1 ring-inset ring-burgundy"
                    : "hover:bg-surface-muted/40"
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="shippingMethod"
                    value="STANDARD"
                    checked={shippingMethod === "STANDARD"}
                    onChange={() => setShippingMethod("STANDARD")}
                    className="h-4 w-4 accent-burgundy"
                  />
                  <div>
                    <p className="text-sm font-semibold text-foreground">Standard</p>
                    <p className="text-xs text-taupe">
                      2 to 3 business days{discountedSubtotal < 999 ? " • Free above ₹999" : ""}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-bold text-foreground">
                  {discountedSubtotal < 999 ? "₹49.00" : "FREE"}
                </span>
              </label>

              <label
                className={`flex cursor-pointer items-center justify-between p-4 transition ${
                  shippingMethod === "QUICK"
                    ? "bg-burgundy/5 ring-1 ring-inset ring-burgundy"
                    : "hover:bg-surface-muted/40"
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="shippingMethod"
                    value="QUICK"
                    checked={shippingMethod === "QUICK"}
                    onChange={() => setShippingMethod("QUICK")}
                    className="h-4 w-4 accent-burgundy"
                  />
                  <div>
                    <p className="text-sm font-semibold text-foreground">Quick</p>
                    <p className="text-xs text-taupe">1 business day</p>
                  </div>
                </div>
                <span className="text-sm font-bold text-foreground">₹49.00</span>
              </label>
            </div>
          </section>

          <section className="rounded-3xl border border-border bg-surface p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-semibold text-foreground">
              Payment Method
            </h2>
            <div className="mt-4 space-y-3">
              <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-border p-4 transition hover:border-burgundy">
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="CASHFREE"
                    checked={paymentMethod === "CASHFREE"}
                    onChange={() => setPaymentMethod("CASHFREE")}
                    className="h-4 w-4 accent-burgundy"
                  />
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Pay Online via Cashfree
                    </p>
                    <p className="text-xs text-taupe">
                      UPI (GPay, PhonePe), Credit/Debit Cards, NetBanking &amp; Wallets
                    </p>
                  </div>
                </div>
                <ShieldCheck className="h-5 w-5 text-burgundy" aria-hidden="true" />
              </label>

              {codEnabled && (
                <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-border p-4 transition hover:border-burgundy">
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="COD"
                      checked={paymentMethod === "COD"}
                      onChange={() => setPaymentMethod("COD")}
                      className="h-4 w-4 accent-burgundy"
                    />
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        COD – Rs 49 advance via Cashfree (remaining on delivery)
                      </p>
                      <p className="text-xs text-taupe">
                        Pay ₹49 advance now via UPI/Card &amp; remaining{" "}
                        {formatINR(Math.max(0, totalAmount - Math.min(49, totalAmount)))} on delivery
                      </p>
                    </div>
                  </div>
                </label>
              )}
            </div>
          </section>
        </div>

        {/* Order Summary */}
        <aside className="lg:col-span-5">
          <div className="sticky top-28 rounded-3xl border border-border bg-surface p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-semibold text-foreground">
              Order Summary
            </h2>

            <ul className="mt-5 divide-y divide-border">
              {cart.map((item) => (
                <li
                  key={`${item.productId}-${item.variantId || "default"}`}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-foreground">
                      {item.title} × {item.quantity}
                    </p>
                    {item.variantLabel && (
                      <p className="text-xs text-taupe">{item.variantLabel}</p>
                    )}
                  </div>
                  <span className="font-semibold text-foreground">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            {/* Coupon */}
            <div className="mt-4 border-t border-border pt-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Coupon code (e.g. SANTA10)"
                  aria-label="Coupon code"
                  className="flex-1 rounded-full border border-border bg-background px-4 py-2 text-xs uppercase focus:border-burgundy focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="inline-flex items-center gap-1 rounded-full bg-foreground px-4 py-2 text-xs font-semibold text-background"
                >
                  <Tag className="h-3 w-3" aria-hidden="true" />
                  Apply
                </button>
              </div>
              {couponFeedback && (
                <p className="mt-1.5 text-xs font-medium text-burgundy">{couponFeedback}</p>
              )}
            </div>

            <div className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex justify-between text-taupe">
                <span>Subtotal</span>
                <span className="font-medium text-foreground">{formatINR(cartSubtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-800">
                  <span>Coupon Discount</span>
                  <span>−{formatINR(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-taupe">
                <span>Shipping</span>
                <span className="font-medium text-foreground">
                  {shippingCost === 0 ? "Complimentary" : formatINR(shippingCost)}
                </span>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-lg font-bold text-foreground">
                <span>Total Order Value</span>
                <span>{formatINR(totalAmount)}</span>
              </div>
              {paymentMethod === "COD" && (
                <>
                  <div className="flex justify-between text-xs font-semibold text-burgundy">
                    <span>Advance Payable Now (via Cashfree)</span>
                    <span>{formatINR(Math.min(49, totalAmount))}</span>
                  </div>
                  <div className="flex justify-between text-xs text-taupe">
                    <span>Remaining on Delivery (COD)</span>
                    <span>{formatINR(Math.max(0, totalAmount - Math.min(49, totalAmount)))}</span>
                  </div>
                </>
              )}
            </div>

            {errorMsg && (
              <div role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-xs font-medium text-red-800">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-burgundy py-4 text-sm font-semibold text-background shadow-md transition hover:bg-burgundy-dark disabled:opacity-60"
            >
              {submitting
                ? "Processing Order..."
                : paymentMethod === "CASHFREE"
                ? `Proceed to Pay ${formatINR(totalAmount)}`
                : `Pay ${formatINR(Math.min(49, totalAmount))} Advance & Place COD Order`}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-taupe">
          Loading checkout...
        </div>
      }
    >
      <CheckoutFormContent />
    </Suspense>
  );
}
