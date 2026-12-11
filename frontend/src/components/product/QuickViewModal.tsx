"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, ShoppingBag, Heart, ArrowRight } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatINR, getDiscountPercent } from "@/lib/format";

export function QuickViewModal() {
  const {
    quickViewProduct,
    closeQuickView,
    addToCart,
    toggleWishlist,
    isWishlisted,
  } = useStore();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [qty, setQty] = useState(1);
  const [lastProductId, setLastProductId] = useState<string | null>(null);

  if (quickViewProduct && quickViewProduct.id !== lastProductId) {
    setLastProductId(quickViewProduct.id);
    setQty(1);
  }

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (quickViewProduct) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [quickViewProduct]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onCancel = (e: Event) => {
      e.preventDefault();
      closeQuickView();
    };
    const onClick = (e: MouseEvent) => {
      if (e.target === dialog) closeQuickView();
    };
    dialog.addEventListener("cancel", onCancel);
    dialog.addEventListener("click", onClick);
    return () => {
      dialog.removeEventListener("cancel", onCancel);
      dialog.removeEventListener("click", onClick);
    };
  }, [closeQuickView]);

  if (!quickViewProduct) {
    return <dialog ref={dialogRef} className="hidden" aria-label="Product Quick View" />;
  }

  const image = quickViewProduct.images[0]?.url || "/images/hero-gifting.svg";
  const discount = getDiscountPercent(
    quickViewProduct.price,
    quickViewProduct.compareAtPrice
  );
  const inStock = quickViewProduct.stock > 0;
  const wishlisted = isWishlisted(quickViewProduct.id);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="quickview-title"
      className="m-auto w-[92vw] max-w-3xl overflow-hidden rounded-3xl border border-border bg-background p-0 shadow-2xl"
    >
      <div className="grid grid-cols-1 md:grid-cols-2">
        <div className="relative aspect-[4/5] bg-surface-muted">
          <Image
            src={image}
            alt={quickViewProduct.images[0]?.alt || quickViewProduct.title}
            fill
            sizes="(max-width: 768px) 92vw, 380px"
            className="object-cover"
          />
          {discount > 0 && (
            <span className="absolute left-4 top-4 rounded-full bg-burgundy px-3 py-1 text-xs font-semibold text-background">
              {discount}% OFF
            </span>
          )}
        </div>

        <div className="flex flex-col justify-between p-6 sm:p-8">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-widest text-burgundy">
                  {quickViewProduct.category.name}
                </p>
                <h1
                  id="quickview-title"
                  className="mt-1 font-serif text-2xl font-semibold text-foreground sm:text-3xl"
                >
                  {quickViewProduct.title}
                </h1>
              </div>
              <button
                type="button"
                onClick={closeQuickView}
                autoFocus
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border text-foreground transition hover:bg-surface-muted"
                aria-label="Close quick view"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-2xl font-bold text-foreground">
                {formatINR(quickViewProduct.price)}
              </span>
              {quickViewProduct.compareAtPrice &&
                quickViewProduct.compareAtPrice > quickViewProduct.price && (
                  <span className="text-sm text-taupe line-through">
                    {formatINR(quickViewProduct.compareAtPrice)}
                  </span>
                )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-taupe">
              {quickViewProduct.shortDescription || quickViewProduct.description}
            </p>
          </div>

          <div className="mt-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center rounded-full border border-border bg-surface px-2 py-1">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="h-8 w-8 rounded-full text-sm font-semibold hover:bg-surface-muted"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="w-8 text-center text-sm font-semibold">{qty}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQty((q) => Math.min(quickViewProduct.stock || 10, q + 1))
                  }
                  className="h-8 w-8 rounded-full text-sm font-semibold hover:bg-surface-muted"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                disabled={!inStock}
                onClick={() => {
                  addToCart(
                    {
                      productId: quickViewProduct.id,
                      slug: quickViewProduct.slug,
                      title: quickViewProduct.title,
                      price: quickViewProduct.price,
                      compareAtPrice: quickViewProduct.compareAtPrice,
                      imageUrl: image,
                      maxStock: quickViewProduct.stock,
                    },
                    qty
                  );
                  closeQuickView();
                }}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-burgundy px-5 py-3 text-sm font-semibold text-background transition hover:bg-burgundy-dark disabled:bg-taupe/50"
              >
                <ShoppingBag className="h-4 w-4 text-gold-soft" aria-hidden="true" />
                {inStock ? "Add to Bag" : "Out of Stock"}
              </button>

              <button
                type="button"
                onClick={() =>
                  toggleWishlist(quickViewProduct.id, quickViewProduct.title)
                }
                className={`inline-flex h-11 w-11 items-center justify-center rounded-full border transition ${
                  wishlisted
                    ? "border-burgundy bg-burgundy text-background"
                    : "border-border text-foreground hover:border-burgundy"
                }`}
                aria-label="Toggle wishlist"
              >
                <Heart
                  className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`}
                  aria-hidden="true"
                />
              </button>
            </div>

            <Link
              href={`/products/${quickViewProduct.slug}`}
              onClick={closeQuickView}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-burgundy hover:underline"
            >
              View Full Product Details
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </dialog>
  );
}
