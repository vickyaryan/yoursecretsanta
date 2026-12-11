"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  IndianRupee,
  ShoppingCart,
  Users,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";
import { apiClient } from "@/lib/api-client";
import type {
  AdminDashboardStats,
  LowStockItem,
  SalesReport,
} from "@/lib/api-types";
import { formatINR } from "@/lib/format";
import {
  StatCard,
  StatusBadge,
  TableSkeleton,
  ErrorState,
} from "@/components/dashboard/DashboardPrimitives";

const DATE_RANGES = [
  { id: "today", label: "Today" },
  { id: "yesterday", label: "Yesterday" },
  { id: "7d", label: "Last 7 Days" },
  { id: "30d", label: "Last 30 Days" },
  { id: "90d", label: "Last 90 Days" },
  { id: "custom", label: "Custom Range" },
];

export default function AdminOverviewPage() {
  const [range, setRange] = useState("30d");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");

  const dashboardQuery = useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: ({ signal }) =>
      apiClient.get<AdminDashboardStats>("/admin/dashboard", signal),
  });

  const salesQuery = useQuery({
    queryKey: ["admin", "sales"],
    queryFn: ({ signal }) => apiClient.get<SalesReport>("/analytics/sales", signal),
  });

  const lowStockQuery = useQuery({
    queryKey: ["admin", "low-stock"],
    queryFn: ({ signal }) =>
      apiClient.get<LowStockItem[]>("/admin/inventory/low-stock", signal),
  });

  const topProductsQuery = useQuery({
    queryKey: ["admin", "top-products"],
    queryFn: ({ signal }) =>
      apiClient.get<
        { id: string; name: string; slug: string; price: string | number; salesCount: number }[]
      >("/analytics/top-products", signal),
  });

  const stats = dashboardQuery.data?.data;
  const sales = salesQuery.data?.data;
  const lowStock = lowStockQuery.data?.data || [];
  const topProducts = topProductsQuery.data?.data || [];

  const filteredOrders = useMemo(() => {
    const list = stats?.recentOrders || [];
    const now = new Date();
    return list.filter((o) => {
      const created = new Date(o.createdAt);
      if (range === "today") {
        return created.toDateString() === now.toDateString();
      }
      if (range === "yesterday") {
        const y = new Date(now);
        y.setDate(now.getDate() - 1);
        return created.toDateString() === y.toDateString();
      }
      if (range === "7d") {
        return created >= new Date(now.getTime() - 7 * 86400000);
      }
      if (range === "30d") {
        return created >= new Date(now.getTime() - 30 * 86400000);
      }
      if (range === "90d") {
        return created >= new Date(now.getTime() - 90 * 86400000);
      }
      if (range === "custom" && customFrom && customTo) {
        return (
          created >= new Date(customFrom) &&
          created <= new Date(`${customTo}T23:59:59`)
        );
      }
      return true;
    });
  }, [stats, range, customFrom, customTo]);

  const paymentChartData = sales
    ? [
        { name: "Razorpay", value: sales.paymentBreakdown.razorpayOrders },
        { name: "COD", value: sales.paymentBreakdown.codOrders },
      ]
    : [];

  const orderBarData = filteredOrders.slice(0, 7).map((o) => ({
    name: o.orderNumber.slice(-5),
    amount: Number(o.totalAmount),
  }));

  if (dashboardQuery.isLoading) return <TableSkeleton rows={6} />;
  if (dashboardQuery.isError) {
    return (
      <ErrorState
        message="Unable to load admin overview from backend API."
        onRetry={() => void dashboardQuery.refetch()}
      />
    );
  }

  const pendingCount = (stats?.recentOrders || []).filter(
    (o) => o.status === "PENDING"
  ).length;
  const deliveredCount = (stats?.recentOrders || []).filter(
    (o) => o.status === "DELIVERED"
  ).length;
  const cancelledCount = (stats?.recentOrders || []).filter(
    (o) => o.status === "CANCELLED"
  ).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-foreground sm:text-4xl">
            Executive Overview
          </h1>
          <p className="text-sm text-taupe">
            Real-time store performance, inventory health, and order activity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            aria-label="Date range filter"
            className="rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold"
          >
            {DATE_RANGES.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
          {range === "custom" && (
            <>
              <input
                type="date"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
                className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs"
              />
              <input
                type="date"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
                className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs"
              />
            </>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Total Revenue"
          value={formatINR(sales?.grossRevenue ?? stats?.totalSales ?? 0)}
          hint="Confirmed & active orders"
          icon={IndianRupee}
        />
        <StatCard
          label="Total Orders"
          value={stats?.totalOrders ?? 0}
          hint={`${pendingCount} pending • ${deliveredCount} delivered • ${cancelledCount} cancelled`}
          icon={ShoppingCart}
        />
        <StatCard
          label="Avg. Order Value"
          value={formatINR(Math.round(sales?.averageOrderValue ?? 0))}
          hint="Across non-cancelled orders"
          icon={TrendingUp}
        />
        <StatCard
          label="Total Customers"
          value={stats?.totalCustomers ?? 0}
          hint={`${stats?.pendingReviews ?? 0} reviews pending moderation`}
          icon={Users}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-border bg-surface p-6 lg:col-span-8">
          <h2 className="font-serif text-xl font-semibold text-foreground">
            Recent Order Revenue
          </h2>
          <div className="mt-4 h-64 w-full">
            {orderBarData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-taupe">
                No order data in selected range
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={orderBarData}>
                  <XAxis dataKey="name" stroke="#5E504B" fontSize={12} />
                  <YAxis stroke="#5E504B" fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="amount" fill="#6B1D2F" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-surface p-6 lg:col-span-4">
          <h2 className="font-serif text-xl font-semibold text-foreground">
            Payment Split
          </h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={paymentChartData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                >
                  <Cell fill="#6B1D2F" />
                  <Cell fill="#C8A25A" />
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Low Stock & Top Selling */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-border bg-surface p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-foreground">
              <AlertTriangle className="h-5 w-5 text-amber-600" aria-hidden="true" />
              Low Stock Alerts ({lowStock.length})
            </h2>
            <Link
              href="/admin/inventory"
              className="text-xs font-semibold text-burgundy hover:underline"
            >
              Manage Stock →
            </Link>
          </div>
          {lowStock.length === 0 ? (
            <p className="mt-3 text-sm text-taupe">All products are well-stocked.</p>
          ) : (
            <ul className="mt-4 divide-y divide-border text-sm">
              {lowStock.slice(0, 5).map((item) => (
                <li key={item.id} className="flex justify-between py-2.5">
                  <span>{item.product.name}</span>
                  <span className="font-bold text-red-700">
                    {item.quantityAvailable} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-3xl border border-border bg-surface p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-semibold text-foreground">
              Top Selling Gifts
            </h2>
            <Link
              href="/admin/analytics"
              className="text-xs font-semibold text-burgundy hover:underline"
            >
              Full Analytics →
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-border text-sm">
            {topProducts.slice(0, 5).map((p) => (
              <li key={p.id} className="flex justify-between py-2.5">
                <span className="font-medium">{p.name}</span>
                <span className="text-taupe">
                  {p.salesCount} sold • {formatINR(Number(p.price))}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="rounded-3xl border border-border bg-surface p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold text-foreground">
            Recent Orders
          </h2>
          <Link
            href="/admin/orders"
            className="text-xs font-semibold text-burgundy hover:underline"
          >
            View All →
          </Link>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-xs uppercase text-taupe">
              <tr>
                <th className="py-2 pr-4">Order #</th>
                <th className="py-2 pr-4">Customer</th>
                <th className="py-2 pr-4">Payment</th>
                <th className="py-2 pr-4">Amount</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredOrders.slice(0, 8).map((o) => (
                <tr key={o.id}>
                  <td className="py-3 pr-4 font-semibold">
                    <Link href={`/admin/orders/${o.id}`} className="hover:text-burgundy">
                      {o.orderNumber}
                    </Link>
                  </td>
                  <td className="py-3 pr-4">{o.customerName}</td>
                  <td className="py-3 pr-4">{o.paymentMethod}</td>
                  <td className="py-3 pr-4 font-semibold">
                    {formatINR(Number(o.totalAmount))}
                  </td>
                  <td className="py-3">
                    <StatusBadge status={o.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
