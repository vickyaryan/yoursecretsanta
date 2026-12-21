"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import type { ApiOrder, OrderStatus } from "@/lib/api-types";
import { formatINR } from "@/lib/format";
import {
  StatusBadge,
  TableSkeleton,
  ErrorState,
} from "@/components/dashboard/DashboardPrimitives";

const STATUSES: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "PACKED",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
  "RETURN_REQUESTED",
  "RETURNED",
  "REFUNDED",
];

export default function AdminOrdersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const ordersQuery = useQuery({
    queryKey: ["admin", "orders"],
    queryFn: ({ signal }) => apiClient.get<ApiOrder[]>("/admin/orders", signal),
  });

  const statusMut = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      apiClient.patch(`/orders/${id}/status`, { status }),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: ["admin", "orders"] }),
  });

  const filtered = useMemo(() => {
    const list = ordersQuery.data?.data || [];
    return list.filter((o) => {
      if (statusFilter && o.status !== statusFilter) return false;
      if (
        search.trim() &&
        !o.orderNumber.toLowerCase().includes(search.trim().toLowerCase()) &&
        !o.customerName.toLowerCase().includes(search.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [ordersQuery.data, search, statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-foreground">
            Order Management
          </h1>
          <p className="text-sm text-taupe">
            Monitor, update fulfillment status, and manage customer orders.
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
              placeholder="Search order # or customer..."
              className="rounded-full border border-border bg-surface py-2 pl-9 pr-4 text-xs"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold"
          >
            <option value="">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        </div>
      </div>

      {ordersQuery.isLoading ? (
        <TableSkeleton rows={6} />
      ) : ordersQuery.isError ? (
        <ErrorState
          message="Could not load orders."
          onRetry={() => void ordersQuery.refetch()}
        />
      ) : (
        <div className="overflow-hidden rounded-3xl border border-border bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-muted/50 text-xs uppercase text-taupe">
                <tr>
                  <th className="px-4 py-3">Order #</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Products</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((o) => (
                  <tr key={o.id}>
                    <td className="px-4 py-3 font-semibold">{o.orderNumber}</td>
                    <td className="px-4 py-3">
                      {o.customerName}
                      <div className="text-xs text-taupe">{o.customerPhone}</div>
                    </td>
                    <td className="px-4 py-3">
                      <ul className="space-y-0.5 text-xs">
                        {o.items?.length ? (
                          o.items.map((item) => (
                            <li key={item.id} className="font-medium text-foreground">
                              {item.productName}
                              {item.variantLabel ? ` (${item.variantLabel})` : ""} × {item.quantity}
                            </li>
                          ))
                        ) : (
                          <li className="text-taupe">—</li>
                        )}
                      </ul>
                    </td>
                    <td className="px-4 py-3">
                      {o.paymentMethod}
                      {o.payments[0] && (
                        <div className="mt-0.5">
                          <StatusBadge status={o.payments[0].status} />
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-bold">
                      {formatINR(Number(o.totalAmount))}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={o.status}
                        onChange={(e) =>
                          statusMut.mutate({
                            id: o.id,
                            status: e.target.value as OrderStatus,
                          })
                        }
                        className="rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-semibold"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/orders/${o.id}`}
                        className="text-xs font-semibold text-burgundy hover:underline"
                      >
                        Manage →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
