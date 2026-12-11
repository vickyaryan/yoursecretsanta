"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import type { ApiOrder } from "@/lib/api-types";
import { formatINR } from "@/lib/format";
import { StatusBadge, TableSkeleton } from "@/components/dashboard/DashboardPrimitives";

export default function AdminPaymentsPage() {
  const [filter, setFilter] = useState("");
  const ordersQuery = useQuery({
    queryKey: ["admin", "orders"],
    queryFn: ({ signal }) => apiClient.get<ApiOrder[]>("/admin/orders", signal),
  });

  const payments = (ordersQuery.data?.data || [])
    .flatMap((o) =>
      o.payments.map((p) => ({
        ...p,
        orderNumber: o.orderNumber,
        customerName: o.customerName,
      }))
    )
    .filter((p) => !filter || p.status === filter || p.method === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-3xl font-semibold text-foreground">
          Payments &amp; Reconciliation
        </h1>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold"
        >
          <option value="">All Transactions</option>
          <option value="RAZORPAY">Razorpay</option>
          <option value="COD">COD</option>
          <option value="CAPTURED">Captured</option>
          <option value="FAILED">Failed</option>
          <option value="REFUNDED">Refunded</option>
        </select>
      </div>

      {ordersQuery.isLoading ? (
        <TableSkeleton rows={5} />
      ) : (
        <div className="overflow-hidden rounded-3xl border border-border bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-muted/50 text-xs uppercase text-taupe">
                <tr>
                  <th className="px-4 py-3">Order #</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3">Razorpay Payment ID</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-semibold">{p.orderNumber}</td>
                    <td className="px-4 py-3">{p.customerName}</td>
                    <td className="px-4 py-3">{p.method}</td>
                    <td className="px-4 py-3 text-xs text-taupe">
                      {p.razorpayPaymentId || "—"}
                    </td>
                    <td className="px-4 py-3 font-bold">
                      {formatINR(Number(p.amount))}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={p.status} />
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
