"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { Package, Heart, Clock, ArrowRight, Tag, Sparkles } from "lucide-react";
import { useDashboardAuth } from "@/components/providers/DashboardAuthProvider";
import { useStore } from "@/components/providers/StoreProvider";
import { apiClient } from "@/lib/api-client";
import type { ApiOrder, ApiProduct, ApiWishlistItem } from "@/lib/api-types";
import { formatINR } from "@/lib/format";
import {
  StatCard,
  StatusBadge,
  TableSkeleton,
  EmptyState,
} from "@/components/dashboard/DashboardPrimitives";

export default function CustomerOverviewPage() {
  const { user } = useDashboardAuth();
  const { recentlyViewed, addToCart } = useStore();

  const ordersQuery = useQuery({
    queryKey: ["customer", "orders"],
    queryFn: ({ signal }) => apiClient.get<ApiOrder[]>("/orders", signal),
  });

  const wishlistQuery = useQuery({
    queryKey: ["customer", "wishlist"],
    queryFn: ({ signal }) => apiClient.get<ApiWishlistItem[]>("/wishlist", signal),
  });

  const recommendedQuery = useQuery({
    queryKey: ["customer", "recommended"],
    queryFn: ({ signal }) =>
      apiClient.get<ApiProduct[]>("/products?featured=true&limit=4", signal),
  });

  const orders = ordersQuery.data?.data || [];
  const wishlist = wishlistQuery.data?.data || [];
  const recommended = recommendedQuery.data?.data || [];
  const activeOrders = orders.filter(
    (o) => !["DELIVERED", "CANCELLED", "RETURNED", "REFUNDED"].includes(o.status)
  );

  return (
    <div className="space-y-8">
      {/* Greeting Banner */}
      <div className="rounded-3xl border border-gold/40 bg-gradient-to-r from-burgundy to-burgundy-dark p-6 text-background shadow-md sm:p-8">
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold-soft">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Welcome Back
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
          Hello, {user?.name}
        </h1>
        <p className="mt-1 text-sm text-background/80">
          {user?.email} {user?.phone ? `• ${user.phone}` : ""}
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Orders"
          value={orders.length}
          hint="All-time gift orders"
          icon={Package}
        />
        <StatCard
          label="Active Orders"
          value={activeOrders.length}
          hint="In progress or transit"
          icon={Clock}
        />
        <StatCard
          label="Saved Wishlist"
          value={wishlist.length}
          hint="Keepsakes you love"
          icon={Heart}
        />
      </div>

      {/* Recent Orders */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-semibold text-foreground">Recent Orders</h2>
          <Link
            href="/account/orders"
            className="inline-flex items-center gap-1 text-xs font-semibold text-burgundy hover:underline"
          >
            View All Orders
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {ordersQuery.isLoading ? (
          <TableSkeleton rows={3} />
        ) : orders.length === 0 ? (
          <EmptyState
            title="No orders placed yet"
            description="Explore our curated gift collections to place your first unforgettable order."
            action={
              <Link
                href="/collections"
                className="inline-block rounded-full bg-burgundy px-6 py-2.5 text-xs font-semibold text-background"
              >
                Explore Gifts
              </Link>
            }
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-border bg-surface">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-surface-muted/50 text-xs uppercase text-taupe">
                  <tr>
                    <th className="px-4 py-3">Order #</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Total</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {orders.slice(0, 5).map((o) => (
                    <tr key={o.id} className="hover:bg-surface-muted/30">
                      <td className="px-4 py-3 font-semibold text-foreground">
                        {o.orderNumber}
                      </td>
                      <td className="px-4 py-3 text-taupe">
                        {new Date(o.createdAt).toLocaleDateString("en-IN")}
                      </td>
                      <td className="px-4 py-3 font-semibold">
                        {formatINR(Number(o.totalAmount))}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={o.status} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/account/orders/${o.id}`}
                          className="text-xs font-semibold text-burgundy hover:underline"
                        >
                          Details →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* Coupon Quick Highlight */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-gold/50 bg-surface-muted/70 p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Tag className="h-5 w-5 text-burgundy" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-foreground">
              Check Eligible Gifting Coupons
            </p>
            <p className="text-xs text-taupe">
              Verify active promotional codes against your cart subtotal.
            </p>
          </div>
        </div>
        <Link
          href="/account/coupons"
          className="rounded-full bg-burgundy px-5 py-2 text-xs font-semibold text-background"
        >
          View Coupons
        </Link>
      </div>

      {/* Recently Viewed Products */}
      {recentlyViewed.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-foreground">
            Recently Viewed
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {recentlyViewed.slice(0, 4).map((p) => (
              <Link
                key={p.id}
                href={`/products/${p.slug}`}
                className="group overflow-hidden rounded-2xl border border-border bg-surface p-3 transition hover:border-burgundy"
              >
                <div className="relative aspect-square overflow-hidden rounded-xl bg-surface-muted">
                  <Image
                    src={p.images[0]?.url || "/images/hero-gifting.svg"}
                    alt={p.title}
                    fill
                    sizes="200px"
                    className="object-cover transition group-hover:scale-105"
                  />
                </div>
                <p className="mt-2 truncate font-serif text-base font-semibold text-foreground">
                  {p.title}
                </p>
                <p className="text-xs font-bold text-burgundy">{formatINR(p.price)}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Recommended Gifts */}
      {recommended.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-foreground">
            Recommended Gifts for You
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {recommended.map((p) => (
              <div
                key={p.id}
                className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-3"
              >
                <Link href={`/products/${p.slug}`}>
                  <div className="relative aspect-square overflow-hidden rounded-xl bg-surface-muted">
                    <Image
                      src={p.images[0]?.url || "/images/hero-gifting.svg"}
                      alt={p.name}
                      fill
                      sizes="200px"
                      className="object-cover"
                    />
                  </div>
                  <p className="mt-2 truncate font-serif text-base font-semibold text-foreground">
                    {p.name}
                  </p>
                </Link>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-xs font-bold text-foreground">
                    {formatINR(Number(p.price))}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      addToCart({
                        productId: p.id,
                        slug: p.slug,
                        title: p.name,
                        price: Number(p.price),
                        imageUrl: p.images[0]?.url || "/images/hero-gifting.svg",
                        maxStock: p.inventory?.quantityAvailable ?? 10,
                      })
                    }
                    className="rounded-full bg-burgundy px-3 py-1 text-[11px] font-semibold text-background"
                  >
                    Add
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
