"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import type { AdminCustomerRow, ApiOrder } from "@/lib/api-types";
import { formatINR } from "@/lib/format";
import { StatusBadge, TableSkeleton } from "@/components/dashboard/DashboardPrimitives";

export default function AdminCustomerDetailPage() {
  const { id } = useParams<{ id: string }>();

  const customersQuery = useQuery({
    queryKey: ["admin", "customers"],
    queryFn: ({ signal }) =>
      apiClient.get<AdminCustomerRow[]>("/admin/customers", signal),
  });

  const ordersQuery = useQuery({
    queryKey: ["admin", "orders"],
    queryFn: ({ signal }) => apiClient.get<ApiOrder[]>("/admin/orders", signal),
  });

  if (customersQuery.isLoading || ordersQuery.isLoading) {
    return <TableSkeleton rows={5} />;
  }

  const customer = (customersQuery.data?.data || []).find((c) => c.id === id);
  const orders = (ordersQuery.data?.data || []).filter((o) => o.userId === id);
  const lifetimeValue = orders
    .filter((o) => o.status !== "CANCELLED")
    .reduce((sum, o) => sum + Number(o.totalAmount), 0);

  return (
    <div className="space-y-6">
      <Link
        href="/admin/customers"
        className="inline-flex items-center gap-1 text-xs font-semibold text-burgundy hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Back to Customers
      </Link>

      <div className="rounded-3xl border border-border bg-surface p-6">
        <h1 className="font-serif text-3xl font-semibold text-foreground">
          {customer?.name || "Customer"}
        </h1>
        <p className="text-sm text-taupe">
          {customer?.email} • {customer?.phone || "No phone"}
        </p>
        <p className="mt-3 text-sm font-semibold text-burgundy">
          Lifetime Purchase Value: {formatINR(lifetimeValue)} ({orders.length} orders)
        </p>
      </div>

      <div className="rounded-3xl border border-border bg-surface p-6">
        <h2 className="font-serif text-xl font-semibold">Order History</h2>
        <div className="mt-4 divide-y divide-border text-sm">
          {orders.map((o) => (
            <div key={o.id} className="flex items-center justify-between py-3">
              <div>
                <Link
                  href={`/admin/orders/${o.id}`}
                  className="font-semibold hover:text-burgundy"
                >
                  {o.orderNumber}
                </Link>
                <p className="text-xs text-taupe">
                  {new Date(o.createdAt).toLocaleDateString("en-IN")}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={o.status} />
                <span className="font-bold">{formatINR(Number(o.totalAmount))}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
