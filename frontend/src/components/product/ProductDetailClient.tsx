"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart,
  ShoppingBag,
  Zap,
  Truck,
  RotateCcw,
  ShieldCheck,
  MapPin,
  ZoomIn,
  Star,
  CheckCircle2,
} from "lucide-react";
import type { ProductCardDTO } from "@/lib/data/store";
import { formatINR, getDiscountPercent } from "@/lib/format";
import { useStore } from "@/components/providers/StoreProvider";
import { ProductCard } from "@/components/product/ProductCard";

interface ReviewDTO {
  id: string;
  authorName: string;
  rating: number;
  title: string | null;
  comment: string;
  createdAt: string;
}

export function ProductDetailClient({
  product,
  relatedProducts,
}: {
  product: ProductCardDTO;
  relatedProducts: ProductCardDTO[];
}) {
  const router = useRouter();
  const {
    addToCart,
    toggleWishlist,
    isWishlisted,
    recentlyViewed,
    recordRecentlyViewed,
  } = useStore();

  const images =
    product.images.length > 0
      ? product.images
      : [{ id: "fallback", url: "/images/hero-gifting.svg", alt: product.title, sortOrder: 0 }];

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState<string | undefined>(
    product.variants && product.variants.length > 0 ? product.variants[0].id : undefined
  );
  const [qty, setQty] = useState(1);

  // Pincode checker
  const [pincode, setPincode] = useState("");
  const [pincodeResult, setPincodeResult] = useState<string | null>(null);
  const [pincodeError, setPincodeError] = useState<string | null>(null);

  // Reviews
  const [reviews, setReviews] = useState<ReviewDTO[]>([]);
  const [revName, setRevName] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState("");
  const [revComment, setRevComment] = useState("");
  const [revStatus, setRevStatus] = useState<"idle" | "submitting" | "submitted" | "error">("idle");
  const [revMsg, setRevMsg] = useState("");

  useEffect(() => {
    recordRecentlyViewed(product);
  }, [product, recordRecentlyViewed]);

  useEffect(() => {
    let active = true;
    fetch(`/api/reviews?productId=${encodeURIComponent(product.id)}`)
      .then((r) => (r.ok ? r.json() : { reviews: [] }))
      .then((data) => {
        if (active && Array.isArray(data.reviews)) setReviews(data.reviews);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [product.id]);

  const activeVariant = product.variants?.find((v) => v.id === selectedVariantId);
  const effectivePrice = product.price + (activeVariant?.priceDelta || 0);
  const effectiveStock = activeVariant ? activeVariant.stock : product.stock;
  const inStock = effectiveStock > 0;
  const discount = getDiscountPercent(effectivePrice, product.compareAtPrice);
  const wishlisted = isWishlisted(product.id);

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    setPincodeError(null);
    setPincodeResult(null);
    if (!/^[1-9]\d{5}$/.test(pincode.trim())) {
      setPincodeError("Please enter a valid 6-digit Indian pincode.");
      return;
    }
    const isMetro = /^(11|40|56|60|70|50|41|38)/.test(pincode.trim());
    setPincodeResult(
      isMetro
        ? `Express delivery available to ${pincode.trim()} — Estimated arrival in 2–4 business days.`
        : `Standard pan-India delivery available to ${pincode.trim()} — Estimated arrival in 4–6 business days.`
    );
  };

  const handleAddToCart = (goToCheckout = false) => {
    addToCart(
      {
        productId: product.id,
        slug: product.slug,
        title: product.title,
        price: effectivePrice,
        compareAtPrice: product.compareAtPrice,
        imageUrl: images[0].url,
        variantId: activeVariant?.id,
        variantLabel: activeVariant ? `${activeVariant.name}: ${activeVariant.value}` : undefined,
        maxStock: effectiveStock,
      },
      qty,
      !goToCheckout
    );
    if (goToCheckout) {
      router.push("/checkout");
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRevStatus("submitting");
    setRevMsg("");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          authorName: revName,
          rating: revRating,
          title: revTitle || undefined,
          comment: revComment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRevStatus("error");
        setRevMsg(data.error || "Could not submit review.");
        return;
      }
      setRevStatus("submitted");
      setRevMsg("Thank you! Your review has been submitted for moderation.");
      setRevName("");
      setRevTitle("");
      setRevComment("");
    } catch {
      setRevStatus("error");
      setRevMsg("Network error while submitting review.");
    }
  };

  const otherRecent = recentlyViewed.filter((p) => p.id !== product.id).slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Main Product Grid */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Gallery */}
        <div className="lg:col-span-6">
          <div className="relative aspect-[5/6] overflow-hidden rounded-3xl border border-border bg-surface-muted">
            <button
              type="button"
              onClick={() => setZoomed((z) => !z)}
              className="relative block h-full w-full cursor-zoom-in focus:outline-none"
              aria-label={zoomed ? "Zoom out product image" : "Zoom in product image"}
            >
              <Image
                src={images[selectedImageIdx].url}
                alt={images[selectedImageIdx].alt}
                fill
                priority
                fetchPriority="high"
                sizes="(max-width: 1024px) 100vw, 50vw"
                className={`object-cover transition-transform duration-500 ${
                  zoomed ? "scale-125 cursor-zoom-out" : "scale-100"
                }`}
              />
            </button>

            <span className="pointer-events-none absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-surface/90 px-3 py-1.5 text-xs font-medium text-foreground shadow-sm backdrop-blur-xs">
              <ZoomIn className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
              {zoomed ? "Click to reset" : "Click to zoom"}
            </span>

            {discount > 0 && (
              <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-burgundy px-3.5 py-1 text-xs font-semibold text-background">
                {discount}% OFF
              </span>
            )}
          </div>

          {images.length > 1 && (
            <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => {
                    setSelectedImageIdx(idx);
                    setZoomed(false);
                  }}
                  className={`relative h-20 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                    selectedImageIdx === idx
                      ? "border-burgundy"
                      : "border-border opacity-75 hover:opacity-100"
                  }`}
                >
                  <Image src={img.url} alt={img.alt} fill sizes="64px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details Column */}
        <div className="lg:col-span-6">
          <Link
            href={`/collections/${product.category.slug}`}
            className="text-xs font-semibold uppercase tracking-[0.2em] text-burgundy hover:underline"
          >
            {product.category.name}
          </Link>

          <h1 className="mt-2 font-serif text-3xl font-semibold text-foreground sm:text-4xl lg:text-5xl">
            {product.title}
          </h1>

          {/* Price & Stock */}
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <span className="text-3xl font-bold text-foreground">
              {formatINR(effectivePrice)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > effectivePrice && (
              <span className="text-lg text-taupe line-through">
                {formatINR(product.compareAtPrice)}
              </span>
            )}
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                inStock
                  ? "bg-emerald-50 text-emerald-800"
                  : "bg-red-50 text-red-800"
              }`}
            >
              {inStock ? "In Stock • Ready to Ship" : "Currently Out of Stock"}
            </span>
          </div>
          <p className="mt-1 text-xs text-taupe">Inclusive of all taxes • Free gift wrapping</p>

          <p className="mt-6 text-base leading-relaxed text-taupe">{product.description}</p>

          {/* Variants (only if present) */}
          {product.variants && product.variants.length > 0 && (
            <div className="mt-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-foreground">
                Select Option
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariantId(v.id)}
                    className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                      selectedVariantId === v.id
                        ? "border-burgundy bg-burgundy text-background"
                        : "border-border bg-surface text-foreground hover:border-burgundy"
                    }`}
                  >
                    {v.value}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="mt-8 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-full border border-border bg-surface px-2 py-1.5">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="h-9 w-9 rounded-full text-base font-semibold hover:bg-surface-muted"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="w-10 text-center text-sm font-semibold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(effectiveStock || 10, q + 1))}
                  className="h-9 w-9 rounded-full text-base font-semibold hover:bg-surface-muted"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                disabled={!inStock}
                onClick={() => handleAddToCart(false)}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-burgundy px-6 py-3.5 text-sm font-semibold text-background shadow-md transition hover:bg-burgundy-dark disabled:cursor-not-allowed disabled:bg-taupe/50"
              >
                <ShoppingBag className="h-4 w-4 text-gold-soft" aria-hidden="true" />
                {inStock ? "Add to Gift Bag" : "Out of Stock"}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id, product.title)}
                className={`inline-flex h-12 w-12 items-center justify-center rounded-full border transition ${
                  wishlisted
                    ? "border-burgundy bg-burgundy text-background"
                    : "border-border bg-surface text-foreground hover:border-burgundy"
                }`}
                aria-label="Save to wishlist"
                aria-pressed={wishlisted}
              >
                <Heart
                  className={`h-5 w-5 ${wishlisted ? "fill-current" : ""}`}
                  aria-hidden="true"
                />
              </button>
            </div>

            <button
              type="button"
              disabled={!inStock}
              onClick={() => handleAddToCart(true)}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-burgundy bg-gold/20 px-6 py-3.5 text-sm font-semibold text-foreground transition hover:bg-gold/35 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Zap className="h-4 w-4 text-burgundy" aria-hidden="true" />
              Buy Now — Express Checkout
            </button>
          </div>

          {/* Delivery Pincode Checker */}
          <div className="mt-8 rounded-2xl border border-border bg-surface p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <MapPin className="h-4 w-4 text-burgundy" aria-hidden="true" />
              Check Delivery Availability
            </p>
            <form onSubmit={handleCheckPincode} className="mt-3 flex gap-2">
              <label htmlFor="pincode-input" className="visually-hidden">
                6-digit Indian Pincode
              </label>
              <input
                id="pincode-input"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="Enter 6-digit pincode (e.g. 110001)"
                className="flex-1 rounded-full border border-border bg-background px-4 py-2 text-sm focus:border-burgundy focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-full bg-foreground px-5 py-2 text-xs font-semibold text-background transition hover:bg-burgundy"
              >
                Check
              </button>
            </form>
            {pincodeResult && (
              <p className="mt-2.5 text-xs font-medium text-emerald-800">{pincodeResult}</p>
            )}
            {pincodeError && (
              <p className="mt-2.5 text-xs font-medium text-red-700">{pincodeError}</p>
            )}
          </div>

          {/* Specifications (only if provided in DB) */}
          {product.specifications && Object.keys(product.specifications).length > 0 && (
            <div className="mt-8 rounded-2xl border border-border bg-surface p-5">
              <h2 className="font-serif text-xl font-semibold text-foreground">
                Specifications
              </h2>
              <dl className="mt-3 divide-y divide-border text-sm">
                {Object.entries(product.specifications).map(([key, val]) => (
                  <div key={key} className="flex justify-between py-2.5">
                    <dt className="text-taupe">{key}</dt>
                    <dd className="font-medium text-foreground">{val}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {/* Delivery & Return Accordions */}
          <div className="mt-6 space-y-3">
            <details className="group rounded-2xl border border-border bg-surface p-4" open>
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-foreground">
                <span className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-burgundy" aria-hidden="true" />
                  Delivery &amp; Gift Packaging Information
                </span>
                <span className="text-taupe transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-taupe">
                Complimentary signature gift wrapping is included with every order. Orders above
                ₹999 qualify for free pan-India shipping; standard shipping is ₹79.
              </p>
            </details>

            <details className="group rounded-2xl border border-border bg-surface p-4">
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-foreground">
                <span className="flex items-center gap-2">
                  <RotateCcw className="h-4 w-4 text-burgundy" aria-hidden="true" />
                  7-Day Easy Return &amp; Replacement Policy
                </span>
                <span className="text-taupe transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-taupe">
                If your gift arrives damaged or defective, we offer a hassle-free replacement or
                refund within 7 days of delivery. See our{" "}
                <Link href="/return-refund-policy" className="text-burgundy underline">
                  Return &amp; Refund Policy
                </Link>
                .
              </p>
            </details>

            <div className="flex items-center gap-2 pt-2 text-xs text-taupe">
              <ShieldCheck className="h-4 w-4 text-burgundy" aria-hidden="true" />
              <span>100% Authentic Quality Check before every dispatch.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Product Reviews Section */}
      <section className="mt-16 border-t border-border pt-14">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="font-serif text-3xl font-semibold text-foreground">
              Customer Reviews
            </h2>
            {reviews.length === 0 ? (
              <p className="mt-3 text-sm text-taupe">
                No published reviews yet for {product.title}. Be the first to share your gifting
                experience!
              </p>
            ) : (
              <div className="mt-6 space-y-4">
                {reviews.map((rev) => (
                  <article
                    key={rev.id}
                    className="rounded-2xl border border-border bg-surface p-5"
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-foreground">{rev.authorName}</p>
                      <div className="flex items-center gap-0.5 text-gold">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-current" aria-hidden="true" />
                        ))}
                      </div>
                    </div>
                    {rev.title && (
                      <h3 className="mt-2 text-sm font-semibold text-foreground">{rev.title}</h3>
                    )}
                    <p className="mt-1.5 text-sm leading-relaxed text-taupe">{rev.comment}</p>
                  </article>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-border bg-surface p-6">
              <h3 className="font-serif text-2xl font-semibold text-foreground">
                Write a Review
              </h3>
              <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
                <div>
                  <label htmlFor="rev-name" className="block text-xs font-semibold text-foreground">
                    Your Name
                  </label>
                  <input
                    id="rev-name"
                    type="text"
                    required
                    minLength={2}
                    value={revName}
                    onChange={(e) => setRevName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-burgundy focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="rev-rating" className="block text-xs font-semibold text-foreground">
                    Rating
                  </label>
                  <select
                    id="rev-rating"
                    value={revRating}
                    onChange={(e) => setRevRating(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-burgundy focus:outline-none"
                  >
                    <option value={5}>5 Stars — Loved It</option>
                    <option value={4}>4 Stars — Very Good</option>
                    <option value={3}>3 Stars — Good</option>
                    <option value={2}>2 Stars — Fair</option>
                    <option value={1}>1 Star — Needs Improvement</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="rev-title" className="block text-xs font-semibold text-foreground">
                    Headline (Optional)
                  </label>
                  <input
                    id="rev-title"
                    type="text"
                    value={revTitle}
                    onChange={(e) => setRevTitle(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-burgundy focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="rev-comment" className="block text-xs font-semibold text-foreground">
                    Your Review
                  </label>
                  <textarea
                    id="rev-comment"
                    required
                    minLength={10}
                    rows={3}
                    value={revComment}
                    onChange={(e) => setRevComment(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-burgundy focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={revStatus === "submitting"}
                  className="w-full rounded-full bg-burgundy py-3 text-sm font-semibold text-background transition hover:bg-burgundy-dark disabled:opacity-60"
                >
                  {revStatus === "submitting" ? "Submitting..." : "Submit Review"}
                </button>
                {revStatus === "submitted" && (
                  <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-800">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    {revMsg}
                  </p>
                )}
                {revStatus === "error" && (
                  <p className="text-xs font-medium text-red-700">{revMsg}</p>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 border-t border-border pt-14">
          <h2 className="font-serif text-3xl font-semibold text-foreground">
            You May Also Like
          </h2>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {relatedProducts.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed Products */}
      {otherRecent.length > 0 && (
        <section className="mt-16 border-t border-border pt-14">
          <h2 className="font-serif text-3xl font-semibold text-foreground">
            Recently Viewed
          </h2>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {otherRecent.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
