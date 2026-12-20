"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Search, RotateCw } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import type { ApiOrder } from "@/lib/api-types";
import { formatINR } from "@/lib/format";
import { useStore } from "@/components/providers/StoreProvider";
import { useDashboardAuth } from "@/components/providers/DashboardAuthProvider";
import {
  StatusBadge,
  TableSkeleton,
  EmptyState,
  ErrorState,
  ConfirmDialog,
} from "@/components/dashboard/DashboardPrimitives";

export default function CustomerOrdersPage() {
  const queryClient = useQueryClient();
  const { addToCart, showToast } = useStore();
  const { user } = useDashboardAuth();
  const isAdmin = ["SUPER_ADMIN", "ADMIN", "ORDER_MANAGER"].includes(
    user?.role?.name || ""
  );
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const ordersQuery = useQuery({
    queryKey: ["customer", "orders"],
    queryFn: ({ signal }) => apiClient.get<ApiOrder[]>("/orders", signal),
  });

  const cancelMutation = useMutation({
    mutationFn: (orderId: string) => apiClient.post(`/orders/${orderId}/cancel`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["customer", "orders"] });
      showToast("Order cancelled successfully");
    },
  });

  const filtered = useMemo(() => {
    const list = ordersQuery.data?.data || [];
    return list.filter((o) => {
      if (statusFilter && o.status !== statusFilter) return false;
      if (
        search.trim() &&
        !o.orderNumber.toLowerCase().includes(search.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [ordersQuery.data, search, statusFilter]);

  const handleReorder = (order: ApiOrder) => {
    for (const item of order.items) {
      addToCart(
        {
          productId: item.productId,
          slug: item.productSlug,
          title: item.productName,
          price: Number(item.unitPrice),
          imageUrl: "/images/hero-gifting.svg",
          maxStock: 20,
        },
        item.quantity,
        false
      );
    }
    showToast(`Added ${order.items.length} item(s) from ${order.orderNumber} to your bag`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-foreground">My Orders</h1>
          <p className="text-sm text-taupe">
            Track deliveries, download invoices, or reorder past gifts.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-taupe"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order #..."
              aria-label="Search by order number"
              className="rounded-full border border-border bg-surface py-2 pl-9 pr-4 text-xs focus:border-burgundy focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by order status"
            className="rounded-full border border-border bg-surface px-4 py-2 text-xs font-medium focus:border-burgundy focus:outline-none"
          >
            <option value="">All Statuses</option>
            {[
              "PENDING",
              "CONFIRMED",
              "PROCESSING",
              "PACKED",
              "SHIPPED",
              "OUT_FOR_DELIVERY",
              "DELIVERED",
              "CANCELLED",
            ].map((s) => (
              <option key={s} value={s}>
                {s.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        </div>
      </div>

      {ordersQuery.isLoading ? (
        <TableSkeleton rows={5} />
      ) : ordersQuery.isError ? (
        <ErrorState
          message="Could not load your orders."
          onRetry={() => void ordersQuery.refetch()}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No matching orders"
          description="Try clearing your search or status filter."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl border border-border bg-surface p-5 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
                <div>
                  <p className="text-sm font-bold text-foreground">{order.orderNumber}</p>
                  <p className="text-xs text-taupe">
                    {new Date(order.createdAt).toLocaleString("en-IN")} •{" "}
                    {order.paymentMethod}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={order.status} />
                  <span className="text-base font-bold text-burgundy">
                    {formatINR(Number(order.totalAmount))}
                  </span>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-taupe">
                  {order.items.map((i) => `${i.productName} ×${i.quantity}`).join(", ")}
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/account/orders/${order.id}`}
                    className="rounded-full border border-border px-4 py-1.5 text-xs font-semibold text-foreground hover:border-burgundy"
                  >
                    View Details
                  </Link>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => handleReorder(order)}
                      className="inline-flex items-center gap-1 rounded-full border border-border px-4 py-1.5 text-xs font-semibold text-foreground hover:border-burgundy"
                    >
                      <RotateCw className="h-3 w-3" aria-hidden="true" />
                      Reorder
                    </button>
                  )}
                  {isAdmin && ["PENDING", "CONFIRMED"].includes(order.status) && (
                    <ConfirmDialog
                      title="Cancel Order?"
                      message={`Are you sure you want to cancel ${order.orderNumber}? Reserved stock will be released.`}
                      confirmLabel="Yes, Cancel Order"
                      onConfirm={() => cancelMutation.mutate(order.id)}
                      trigger={(open) => (
                        <button
                          type="button"
                          onClick={open}
                          className="rounded-full border border-red-200 px-4 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                        >
                          Cancel
                        </button>
                      )}
                    />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
