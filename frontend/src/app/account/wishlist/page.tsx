"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2, ShoppingBag } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import type { ApiWishlistItem } from "@/lib/api-types";
import { formatINR } from "@/lib/format";
import { useStore } from "@/components/providers/StoreProvider";
import {
  EmptyState,
  TableSkeleton,
  ErrorState,
} from "@/components/dashboard/DashboardPrimitives";

export default function CustomerWishlistPage() {
  const queryClient = useQueryClient();
  const { showToast } = useStore();

  const wishlistQuery = useQuery({
    queryKey: ["customer", "wishlist"],
    queryFn: ({ signal }) => apiClient.get<ApiWishlistItem[]>("/wishlist", signal),
  });

  const removeMutation = useMutation({
    mutationFn: (productId: string) => apiClient.delete(`/wishlist/${productId}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["customer", "wishlist"] });
      showToast("Removed from wishlist");
    },
  });

  const moveMutation = useMutation({
    mutationFn: (productId: string) =>
      apiClient.post(`/wishlist/${productId}/move-to-cart`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["customer", "wishlist"] });
      showToast("Moved to your gift bag");
    },
  });

  const items = wishlistQuery.data?.data || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-foreground">My Wishlist</h1>
        <p className="text-sm text-taupe">
          Your saved keepsakes with live pricing and availability.
        </p>
      </div>

      {wishlistQuery.isLoading ? (
        <TableSkeleton rows={4} />
      ) : wishlistQuery.isError ? (
        <ErrorState
          message="Could not load wishlist."
          onRetry={() => void wishlistQuery.refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          title="Your wishlist is empty"
          description="Save gifts you love while browsing our collections."
          action={
            <Link
              href="/collections"
              className="inline-block rounded-full bg-burgundy px-6 py-2.5 text-xs font-semibold text-background"
            >
              Browse Gifts
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const p = item.product;
            const inStock = (p.inventory?.quantityAvailable ?? 1) > 0;
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-4"
              >
                <Link href={`/products/${p.slug}`}>
                  <div className="relative aspect-[5/4] overflow-hidden rounded-xl bg-surface-muted">
                    <Image
                      src={p.images[0]?.url || "/images/hero-gifting.svg"}
                      alt={p.name}
                      fill
                      sizes="300px"
                      className="object-cover"
                    />
                  </div>
                  <h2 className="mt-3 font-serif text-lg font-semibold text-foreground">
                    {p.name}
                  </h2>
                </Link>

                <div className="mt-2 flex items-center justify-between text-sm">
                  <span className="font-bold text-burgundy">
                    {formatINR(Number(p.price))}
                  </span>
                  <span
                    className={`text-xs font-semibold ${
                      inStock ? "text-emerald-700" : "text-red-700"
                    }`}
                  >
                    {inStock ? "In Stock" : "Out of Stock"}
                  </span>
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    disabled={!inStock || moveMutation.isPending}
                    onClick={() => moveMutation.mutate(p.id)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-burgundy py-2 text-xs font-semibold text-background disabled:opacity-50"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                    Move to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => removeMutation.mutate(p.id)}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-taupe hover:text-red-700"
                    aria-label={`Remove ${p.name}`}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
