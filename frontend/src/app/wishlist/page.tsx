"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, ArrowRight } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import type { ProductCardDTO } from "@/lib/data/store";
import { ProductCard } from "@/components/product/ProductCard";

export default function WishlistPage() {
  const { wishlist } = useStore();
  const [products, setProducts] = useState<ProductCardDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => (r.ok ? r.json() : { products: [] }))
      .then((d) => {
        if (Array.isArray(d.products)) setProducts(d.products);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-serif text-4xl font-semibold text-foreground">Saved Wishlist</h1>
      <p className="mt-2 text-sm text-taupe">
        Your curated shortlist of gifts for upcoming celebrations.
      </p>

      {loading ? (
        <div className="mt-8 grid grid-cols-2 gap-6 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-[5/6] animate-pulse rounded-2xl bg-surface-muted" />
          ))}
        </div>
      ) : savedProducts.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-border bg-surface p-12 text-center">
          <Heart className="mx-auto h-12 w-12 text-burgundy" aria-hidden="true" />
          <h2 className="mt-4 font-serif text-2xl font-semibold text-foreground">
            Your wishlist is empty
          </h2>
          <p className="mt-2 text-sm text-taupe">
            Tap the heart icon on any gift to save it here for later.
          </p>
          <Link
            href="/collections"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-burgundy px-7 py-3 text-sm font-semibold text-background"
          >
            Explore Gifts
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {savedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
