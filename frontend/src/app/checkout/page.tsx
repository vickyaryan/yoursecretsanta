"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import Script from "next/script";
import { useSearchParams } from "next/navigation";
import { ShieldCheck, Lock, CheckCircle2, ArrowRight, Tag, X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatINR, calculateShipping } from "@/lib/format";
import { apiClient, ApiError, setStoredTokens } from "@/lib/api-client";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (resp: { error?: { description?: string } }) => void) => void;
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
  const [paymentMethod, setPaymentMethod] = useState<"RAZORPAY" | "COD">("RAZORPAY");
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
    customerEmail?: string;
    customerName?: string;
    customerPhone?: string;
  } | null>(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [setupPassword, setSetupPassword] = useState("");
  const [setupConfirm, setSetupConfirm] = useState("");
  const [setupErr, setSetupErr] = useState<string | null>(null);
  const [setupSaving, setSetupSaving] = useState(false);
  const [accountCreated, setAccountCreated] = useState(false);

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
  const shippingCost = calculateShipping(discountedSubtotal);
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

      if (order.paymentMethod === "COD") {
        clearCart();
        setConfirmedOrder({
          orderNumber: order.orderNumber,
          totalAmount: Number(order.totalAmount),
          paymentMethod: "Cash on Delivery",
          customerEmail,
          customerName,
          customerPhone,
        });
        if (order.requiresAccountSetup) {
          setShowPasswordModal(true);
        }
        setSubmitting(false);
        return;
      }

      // Razorpay Flow
      if (!window.Razorpay) {
        setErrorMsg("Razorpay payment gateway failed to load. Please refresh and try again.");
        setSubmitting(false);
        return;
      }

      const rpRes = await apiClient.post<{
        orderId: string;
        orderNumber: string;
        razorpayOrderId: string;
        amount: number;
        currency: string;
        keyId: string;
      }>("/payments/create-order", { orderId: order.id });
      const rp = rpRes.data;

      const rzp = new window.Razorpay({
        key: rp.keyId,
        amount: rp.amount,
        currency: rp.currency,
        name: "YourSecretSanta",
        description: `Order ${rp.orderNumber}`,
        order_id: rp.razorpayOrderId,
        prefill: {
          name: customerName,
          email: customerEmail,
          contact: customerPhone,
        },
        theme: {
          color: "#6B1D2F",
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await apiClient.post<{
              verified: boolean;
              orderNumber: string;
            }>("/payments/verify", {
              orderId: rp.orderId,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            clearCart();
            setConfirmedOrder({
              orderNumber: verifyRes.data?.orderNumber || rp.orderNumber,
              totalAmount: Number(order.totalAmount),
              paymentMethod: "Razorpay Online",
              customerEmail,
              customerName,
              customerPhone,
            });
            if (order.requiresAccountSetup) {
              setShowPasswordModal(true);
            }
          } catch (err) {
            setErrorMsg(
              err instanceof ApiError ? err.message : "Payment verification failed.",
            );
          } finally {
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
          },
        },
      });

      rzp.on("payment.failed", (resp) => {
        setErrorMsg(resp.error?.description || "Payment was declined. Please try again.");
        setSubmitting(false);
      });

      rzp.open();
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError
          ? err.message
          : "Network error during checkout. Please try again.",
      );
      setSubmitting(false);
    }
  };

  const handleCreateAccountFromOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSetupErr(null);
    if (setupPassword.length < 8) {
      setSetupErr("Password must be at least 8 characters.");
      return;
    }
    if (setupPassword !== setupConfirm) {
      setSetupErr("Passwords do not match.");
      return;
    }
    setSetupSaving(true);
    try {
      const res = await apiClient.post<{
        accessToken: string;
        refreshToken: string;
      }>("/auth/register", {
        name: confirmedOrder?.customerName || customerName,
        email: confirmedOrder?.customerEmail || customerEmail,
        phone: confirmedOrder?.customerPhone || customerPhone,
        password: setupPassword,
      });
      if (res.data?.accessToken && res.data?.refreshToken) {
        setStoredTokens(res.data.accessToken, res.data.refreshToken);
      }
      setAccountCreated(true);
      setShowPasswordModal(false);
    } catch (err) {
      setSetupErr(
        err instanceof ApiError ? err.message : "Could not create account."
      );
    } finally {
      setSetupSaving(false);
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

          {accountCreated && (
            <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
              Profile created & order linked! You can track your order anytime in{" "}
              <Link href="/account/orders" className="underline">
                My Orders
              </Link>
              .
            </p>
          )}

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

        {showPasswordModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
            <div className="relative w-full max-w-md rounded-3xl border border-gold/40 bg-surface p-7 text-left shadow-2xl">
              <button
                type="button"
                onClick={() => setShowPasswordModal(false)}
                className="absolute right-4 top-4 rounded-full p-1.5 text-taupe hover:bg-surface-muted"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-burgundy text-gold">
                  <Lock className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-serif text-xl font-semibold text-foreground">
                    Set a Password to Save Your Profile
                  </h2>
                  <p className="text-xs text-taupe">
                    {confirmedOrder.customerEmail}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-xs text-taupe">
                Create a password now to track this order, save addresses, and manage returns.
              </p>

              <form onSubmit={handleCreateAccountFromOrder} className="mt-5 space-y-3">
                <div>
                  <label className="block text-xs font-semibold">Password (min 8 chars)</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={setupPassword}
                    onChange={(e) => setSetupPassword(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Confirm Password</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={setupConfirm}
                    onChange={(e) => setSetupConfirm(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm"
                  />
                </div>
                {setupErr && (
                  <p className="rounded-xl bg-red-50 p-2.5 text-xs text-red-800">{setupErr}</p>
                )}
                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    disabled={setupSaving}
                    className="flex-1 rounded-full bg-burgundy py-2.5 text-xs font-semibold text-background"
                  >
                    {setupSaving ? "Saving..." : "Set Password & Save Profile"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPasswordModal(false)}
                    className="rounded-full border border-border px-4 py-2.5 text-xs font-semibold text-taupe"
                  >
                    Later
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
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
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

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
              Payment Method
            </h2>
            <div className="mt-4 space-y-3">
              <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-border p-4 transition hover:border-burgundy">
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="RAZORPAY"
                    checked={paymentMethod === "RAZORPAY"}
                    onChange={() => setPaymentMethod("RAZORPAY")}
                    className="h-4 w-4 accent-burgundy"
                  />
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Pay Online via Razorpay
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
                        Cash on Delivery (COD)
                      </p>
                      <p className="text-xs text-taupe">
                        Pay in cash or UPI upon delivery at your doorstep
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
                <span>Total Payable</span>
                <span>{formatINR(totalAmount)}</span>
              </div>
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
                : paymentMethod === "RAZORPAY"
                ? `Proceed to Pay ${formatINR(totalAmount)}`
                : `Place COD Order (${formatINR(totalAmount)})`}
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
