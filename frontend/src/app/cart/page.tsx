"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Trash2, ShoppingBag, ArrowRight, Tag, CheckCircle2 } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatINR, calculateShipping, FREE_SHIPPING_THRESHOLD } from "@/lib/format";

export default function CartPage() {
  const { cart, cartSubtotal, updateQuantity, removeFromCart } = useStore();
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discount: number;
    description?: string | null;
  } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [validating, setValidating] = useState(false);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setValidating(true);
    setCouponError(null);

    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput.trim(), subtotal: cartSubtotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCouponError(data.error || "Invalid coupon.");
        setAppliedCoupon(null);
      } else {
        setAppliedCoupon({
          code: data.code,
          discount: data.discount,
          description: data.description,
        });
      }
    } catch {
      setCouponError("Unable to validate coupon.");
    } finally {
      setValidating(false);
    }
  };

  const discount = appliedCoupon?.discount || 0;
  const discountedSubtotal = Math.max(0, cartSubtotal - discount);
  const shipping = calculateShipping(discountedSubtotal);
  const total = discountedSubtotal + shipping;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-serif text-4xl font-semibold text-foreground">Your Gift Bag</h1>

      {cart.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-border bg-surface p-12 text-center">
          <ShoppingBag className="mx-auto h-12 w-12 text-burgundy" aria-hidden="true" />
          <h2 className="mt-4 font-serif text-2xl font-semibold text-foreground">
            Your gift bag is currently empty
          </h2>
          <p className="mt-2 text-sm text-taupe">
            Explore our curated keepsakes and find something unforgettable.
          </p>
          <Link
            href="/collections"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-burgundy px-7 py-3 text-sm font-semibold text-background transition hover:bg-burgundy-dark"
          >
            Browse All Gifts
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Items List */}
          <div className="lg:col-span-8">
            <div className="overflow-hidden rounded-3xl border border-border bg-surface">
              <ul className="divide-y divide-border">
                {cart.map((item) => (
                  <li
                    key={`${item.productId}-${item.variantId || "default"}`}
                    className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
                  >
                    <Link
                      href={`/products/${item.slug}`}
                      className="relative h-28 w-24 shrink-0 overflow-hidden rounded-2xl border border-border bg-surface-muted"
                    >
                      <Image
                        src={item.imageUrl}
                        alt={item.title}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    </Link>

                    <div className="flex flex-1 flex-col justify-between gap-2 sm:flex-row sm:items-center">
                      <div>
                        <Link
                          href={`/products/${item.slug}`}
                          className="font-serif text-xl font-semibold text-foreground hover:text-burgundy"
                        >
                          {item.title}
                        </Link>
                        {item.variantLabel && (
                          <p className="text-xs text-taupe">{item.variantLabel}</p>
                        )}
                        <p className="mt-1 text-sm font-medium text-taupe">
                          {formatINR(item.price)} each
                        </p>
                      </div>

                      <div className="flex items-center gap-5">
                        <div className="flex items-center rounded-full border border-border bg-background">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.productId, item.quantity - 1, item.variantId)
                            }
                            className="h-9 w-9 text-sm font-semibold hover:bg-surface-muted"
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <span className="w-8 text-center text-sm font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.productId, item.quantity + 1, item.variantId)
                            }
                            className="h-9 w-9 text-sm font-semibold hover:bg-surface-muted"
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>

                        <span className="min-w-20 text-right text-base font-bold text-foreground">
                          {formatINR(item.price * item.quantity)}
                        </span>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId, item.variantId)}
                          className="text-taupe transition hover:text-red-700"
                          aria-label={`Remove ${item.title}`}
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Summary Column */}
          <aside className="lg:col-span-4">
            <div className="rounded-3xl border border-border bg-surface p-6 shadow-xs">
              <h2 className="font-serif text-2xl font-semibold text-foreground">
                Order Summary
              </h2>

              {/* Coupon Form */}
              <form onSubmit={handleApplyCoupon} className="mt-5">
                <label htmlFor="cart-coupon" className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-taupe">
                  <Tag className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
                  Coupon Code
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    id="cart-coupon"
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Try SANTA10"
                    className="flex-1 rounded-full border border-border bg-background px-4 py-2 text-sm uppercase focus:border-burgundy focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={validating}
                    className="rounded-full bg-foreground px-5 py-2 text-xs font-semibold text-background transition hover:bg-burgundy"
                  >
                    {validating ? "..." : "Apply"}
                  </button>
                </div>
                {appliedCoupon && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Code {appliedCoupon.code} applied (−{formatINR(appliedCoupon.discount)})
                  </p>
                )}
                {couponError && (
                  <p className="mt-2 text-xs font-medium text-red-700">{couponError}</p>
                )}
              </form>

              <div className="mt-6 space-y-3 border-t border-border pt-5 text-sm">
                <div className="flex justify-between text-taupe">
                  <span>Subtotal</span>
                  <span className="font-medium text-foreground">{formatINR(cartSubtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-800">
                    <span>Discount ({appliedCoupon?.code})</span>
                    <span className="font-semibold">−{formatINR(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-taupe">
                  <span>
                    Shipping{" "}
                    {discountedSubtotal < FREE_SHIPPING_THRESHOLD && (
                      <span className="text-xs">(Free above ₹999)</span>
                    )}
                  </span>
                  <span className="font-medium text-foreground">
                    {shipping === 0 ? "Complimentary" : formatINR(shipping)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-border pt-3 text-lg font-bold text-foreground">
                  <span>Total</span>
                  <span>{formatINR(total)}</span>
                </div>
              </div>

              <Link
                href={
                  appliedCoupon
                    ? `/checkout?coupon=${encodeURIComponent(appliedCoupon.code)}`
                    : "/checkout"
                }
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-burgundy py-3.5 text-sm font-semibold text-background shadow-md transition hover:bg-burgundy-dark"
              >
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
