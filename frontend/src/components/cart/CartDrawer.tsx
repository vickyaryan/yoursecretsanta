"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { X, Trash2, ShoppingBag, ArrowRight, Sparkles } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import {
  formatINR,
  FREE_SHIPPING_THRESHOLD,
  calculateShipping,
} from "@/lib/format";

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    closeCart,
    removeFromCart,
    updateQuantity,
    cartSubtotal,
  } = useStore();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isCartOpen) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isCartOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onCancel = (e: Event) => {
      e.preventDefault();
      closeCart();
    };
    const onClick = (e: MouseEvent) => {
      if (e.target === dialog) closeCart();
    };
    dialog.addEventListener("cancel", onCancel);
    dialog.addEventListener("click", onClick);
    return () => {
      dialog.removeEventListener("cancel", onCancel);
      dialog.removeEventListener("click", onClick);
    };
  }, [closeCart]);

  const shipping = calculateShipping(cartSubtotal);
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);
  const progressPct = Math.min(100, Math.round((cartSubtotal / FREE_SHIPPING_THRESHOLD) * 100));

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cart-drawer-title"
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-md border-l border-border bg-background p-0 shadow-2xl"
    >
      <div className="flex h-full flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-burgundy" aria-hidden="true" />
            <h1 id="cart-drawer-title" className="font-serif text-2xl font-semibold text-foreground">
              Your Gift Bag
            </h1>
          </div>
          <button
            type="button"
            onClick={closeCart}
            autoFocus
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-foreground transition hover:bg-surface-muted"
            aria-label="Close gift bag"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        <div className="border-b border-border bg-surface-muted/70 px-6 py-3">
          <p className="flex items-center gap-1.5 text-xs font-medium text-foreground">
            <Sparkles className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            {remainingForFreeShipping > 0 ? (
              <span>
                Add <strong>{formatINR(remainingForFreeShipping)}</strong> more for complimentary
                pan-India shipping
              </span>
            ) : (
              <span>You unlocked complimentary pan-India shipping!</span>
            )}
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-border">
            <div
              className="h-full rounded-full bg-burgundy transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface-muted text-burgundy">
                <ShoppingBag className="h-7 w-7" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-serif text-xl font-semibold text-foreground">
                Your gift bag is empty
              </h2>
              <p className="mt-1 max-w-xs text-sm text-taupe">
                Explore our curated keepsakes, romantic tokens, and birthday gifts.
              </p>
              <Link
                href="/collections"
                onClick={closeCart}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-burgundy px-6 py-3 text-sm font-semibold text-background transition hover:bg-burgundy-dark"
              >
                Explore Gifts
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {cart.map((item) => (
                <li
                  key={`${item.productId}-${item.variantId || "default"}`}
                  className="flex gap-4 py-4"
                >
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={closeCart}
                    className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl border border-border bg-surface-muted"
                  >
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={closeCart}
                          className="font-serif text-base font-semibold text-foreground hover:text-burgundy"
                        >
                          {item.title}
                        </Link>
                        {item.variantLabel && (
                          <p className="text-xs text-taupe">{item.variantLabel}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId, item.variantId)}
                        className="text-taupe transition hover:text-red-700"
                        aria-label={`Remove ${item.title}`}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center rounded-full border border-border bg-surface">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity - 1, item.variantId)
                          }
                          className="h-7 w-7 text-xs font-semibold hover:bg-surface-muted"
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="w-7 text-center text-xs font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity + 1, item.variantId)
                          }
                          className="h-7 w-7 text-xs font-semibold hover:bg-surface-muted"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>

                      <span className="text-sm font-bold text-foreground">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="border-t border-border bg-surface p-6">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-taupe">
                <span>Subtotal</span>
                <span className="font-medium text-foreground">{formatINR(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between text-taupe">
                <span>Shipping</span>
                <span className="font-medium text-foreground">
                  {shipping === 0 ? "Complimentary" : formatINR(shipping)}
                </span>
              </div>
              <div className="flex justify-between border-t border-border pt-2 text-base font-bold text-foreground">
                <span>Estimated Total</span>
                <span>{formatINR(cartSubtotal + shipping)}</span>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <Link
                href="/cart"
                onClick={closeCart}
                className="flex items-center justify-center rounded-full border border-border bg-background px-4 py-3 text-sm font-semibold text-foreground transition hover:bg-surface-muted"
              >
                View Bag
              </Link>
              <Link
                href="/checkout"
                onClick={closeCart}
                className="flex items-center justify-center gap-1.5 rounded-full bg-burgundy px-4 py-3 text-sm font-semibold text-background shadow-sm transition hover:bg-burgundy-dark"
              >
                Checkout
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
