"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, Eye, ShoppingBag } from "lucide-react";
import { motion } from "framer-motion";
import type { ProductCardDTO } from "@/lib/data/store";
import { formatINR, getDiscountPercent } from "@/lib/format";
import { useStore } from "@/components/providers/StoreProvider";

export function ProductCard({
  product,
  priority = false,
}: {
  product: ProductCardDTO;
  priority?: boolean;
}) {
  const { addToCart, toggleWishlist, isWishlisted, openQuickView } = useStore();
  const primaryImage = product.images[0]?.url || "/images/hero-gifting.svg";
  const primaryAlt = product.images[0]?.alt || product.title;
  const discount = getDiscountPercent(product.price, product.compareAtPrice);
  const wishlisted = isWishlisted(product.id);
  const inStock = product.stock > 0;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-border/80 bg-surface transition-shadow duration-300 hover:shadow-lg">
      {/* Image Container */}
      <div className="relative aspect-[5/6] w-full overflow-hidden bg-surface-muted">
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          <Image
            src={primaryImage}
            alt={primaryAlt}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            priority={priority}
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        </Link>

        {/* Badges */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
          {discount > 0 && (
            <span className="rounded-full bg-burgundy px-2.5 py-1 text-[11px] font-semibold tracking-wide text-background shadow-sm">
              {discount}% OFF
            </span>
          )}
          {!inStock && (
            <span className="rounded-full bg-foreground/85 px-2.5 py-1 text-[11px] font-medium text-background">
              Sold Out
            </span>
          )}
        </div>

        {/* Wishlist & Quick View Actions */}
        <div className="absolute right-3 top-3 flex flex-col gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.85 }}
            onClick={() => toggleWishlist(product.id, product.title)}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border shadow-sm backdrop-blur-sm transition ${
              wishlisted
                ? "border-burgundy bg-burgundy text-background"
                : "border-border/80 bg-surface/90 text-foreground hover:border-burgundy hover:text-burgundy"
            }`}
            aria-label={wishlisted ? `Remove ${product.title} from wishlist` : `Save ${product.title} to wishlist`}
            aria-pressed={wishlisted}
          >
            <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} aria-hidden="true" />
          </motion.button>

          <button
            type="button"
            onClick={() => openQuickView(product)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border/80 bg-surface/90 text-foreground shadow-sm backdrop-blur-sm transition hover:border-burgundy hover:text-burgundy sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100"
            aria-label={`Quick view ${product.title}`}
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Desktop Quick Add Bar */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 hidden translate-y-2 opacity-0 transition duration-300 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 sm:block">
          <button
            type="button"
            disabled={!inStock}
            onClick={() =>
              addToCart({
                productId: product.id,
                slug: product.slug,
                title: product.title,
                price: product.price,
                compareAtPrice: product.compareAtPrice,
                imageUrl: primaryImage,
                maxStock: product.stock,
              })
            }
            className="flex w-full items-center justify-center gap-2 rounded-full bg-burgundy px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-background shadow-md transition hover:bg-burgundy-dark disabled:cursor-not-allowed disabled:bg-taupe/50"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-gold-soft" aria-hidden="true" />
            {inStock ? "Add to Gift Bag" : "Out of Stock"}
          </button>
        </div>
      </div>

      {/* Product Info */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-taupe">
            {product.category.name}
          </p>
          <h3 className="mt-1 font-serif text-lg font-semibold leading-snug text-foreground">
            <Link href={`/products/${product.slug}`} className="hover:text-burgundy">
              {product.title}
            </Link>
          </h3>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold text-foreground">
              {formatINR(product.price)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-xs text-taupe line-through">
                {formatINR(product.compareAtPrice)}
              </span>
            )}
          </div>
          <span
            className={`text-[11px] font-medium ${
              inStock ? "text-emerald-700" : "text-red-700"
            }`}
          >
            {inStock ? "In Stock" : "Out of Stock"}
          </span>
        </div>

        {/* Mobile Add to Bag button */}
        <button
          type="button"
          disabled={!inStock}
          onClick={() =>
            addToCart({
              productId: product.id,
              slug: product.slug,
              title: product.title,
              price: product.price,
              compareAtPrice: product.compareAtPrice,
              imageUrl: primaryImage,
              maxStock: product.stock,
            })
          }
          className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-full bg-burgundy py-2 text-xs font-semibold text-background transition hover:bg-burgundy-dark disabled:bg-taupe/50 sm:hidden"
        >
          <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
          {inStock ? "Add to Bag" : "Out of Stock"}
        </button>
      </div>
    </article>
  );
}
