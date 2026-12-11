"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Bell, CheckCheck } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import type { ApiOrder } from "@/lib/api-types";
import { formatINR } from "@/lib/format";
import { EmptyState, TableSkeleton } from "@/components/dashboard/DashboardPrimitives";

export default function CustomerNotificationsPage() {
  const [readIds, setReadIds] = useState<string[]>([]);

  const ordersQuery = useQuery({
    queryKey: ["customer", "orders"],
    queryFn: ({ signal }) => apiClient.get<ApiOrder[]>("/orders", signal),
  });

  const orders = ordersQuery.data?.data || [];

  const markRead = (id: string) => {
    setReadIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-foreground">
            Notifications
          </h1>
          <p className="text-sm text-taupe">
            Order confirmations, payment receipts, and shipment updates.
          </p>
        </div>
        {orders.length > 0 && (
          <button
            type="button"
            onClick={() => setReadIds(orders.map((o) => o.id))}
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-1.5 text-xs font-semibold text-foreground hover:border-burgundy"
          >
            <CheckCheck className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
            Mark All Read
          </button>
        )}
      </div>

      {ordersQuery.isLoading ? (
        <TableSkeleton rows={4} />
      ) : orders.length === 0 ? (
        <EmptyState
          title="You're all caught up"
          description="Order, payment, and delivery alerts will appear here."
        />
      ) : (
        <div className="space-y-3">
          {orders.map((o) => {
            const isRead = readIds.includes(o.id);
            return (
              <div
                key={o.id}
                onClick={() => markRead(o.id)}
                className={`flex cursor-pointer items-start justify-between gap-4 rounded-2xl border p-4 transition ${
                  isRead
                    ? "border-border bg-surface opacity-75"
                    : "border-gold/60 bg-surface shadow-xs"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-muted text-burgundy">
                    <Bell className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Order {o.orderNumber} — {o.status.replace(/_/g, " ")}
                    </p>
                    <p className="text-xs text-taupe">
                      Total {formatINR(Number(o.totalAmount))} • {o.paymentMethod} •{" "}
                      {new Date(o.createdAt).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                </div>
                <Link
                  href={`/account/orders/${o.id}`}
                  className="shrink-0 text-xs font-semibold text-burgundy hover:underline"
                >
                  View
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
