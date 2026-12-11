"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { apiClient } from "@/lib/api-client";
import type { SalesReport } from "@/lib/api-types";
import { formatINR } from "@/lib/format";
import { StatCard, TableSkeleton } from "@/components/dashboard/DashboardPrimitives";

export default function AdminAnalyticsPage() {
  const salesQuery = useQuery({
    queryKey: ["admin", "sales"],
    queryFn: ({ signal }) => apiClient.get<SalesReport>("/analytics/sales", signal),
  });

  const topQuery = useQuery({
    queryKey: ["admin", "top-products"],
    queryFn: ({ signal }) =>
      apiClient.get<
        { id: string; name: string; price: string | number; salesCount: number }[]
      >("/analytics/top-products", signal),
  });

  if (salesQuery.isLoading || topQuery.isLoading) return <TableSkeleton rows={5} />;

  const sales = salesQuery.data?.data;
  const top = topQuery.data?.data || [];

  const chartData = top.slice(0, 6).map((p) => ({
    name: p.name.slice(0, 14),
    sales: p.salesCount,
  }));

  return (
    <div className="space-y-8">
      <h1 className="font-serif text-3xl font-semibold text-foreground">
        Store Analytics &amp; Performance
      </h1>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Gross Revenue"
          value={formatINR(sales?.grossRevenue ?? 0)}
        />
        <StatCard label="Total Orders" value={sales?.totalOrders ?? 0} />
        <StatCard
          label="Average Order Value"
          value={formatINR(Math.round(sales?.averageOrderValue ?? 0))}
        />
        <StatCard
          label="Total Discounts"
          value={formatINR(sales?.totalDiscounts ?? 0)}
        />
      </div>

      <div className="rounded-3xl border border-border bg-surface p-6">
        <h2 className="font-serif text-xl font-semibold">Bestselling Products (Units)</h2>
        <div className="mt-4 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="name" stroke="#5E504B" fontSize={12} />
              <YAxis stroke="#5E504B" fontSize={12} />
              <Tooltip />
              <Bar dataKey="sales" fill="#C8A25A" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
