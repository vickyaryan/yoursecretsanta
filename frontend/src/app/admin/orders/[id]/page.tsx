"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Printer, Truck, RotateCcw } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import type { ApiOrder, OrderStatus } from "@/lib/api-types";
import { formatINR } from "@/lib/format";
import {
  StatusBadge,
  TableSkeleton,
  ErrorState,
  ConfirmDialog,
} from "@/components/dashboard/DashboardPrimitives";

export default function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [trackingNumber, setTrackingNumber] = useState("");
  const [trackingUrl, setTrackingUrl] = useState("");
  const [shipStatus, setShipStatus] = useState("SHIPPED");

  const orderQuery = useQuery({
    queryKey: ["admin", "order", id],
    queryFn: ({ signal }) => apiClient.get<ApiOrder>(`/orders/${id}`, signal),
  });

  const statusMut = useMutation({
    mutationFn: (status: OrderStatus) =>
      apiClient.patch(`/orders/${id}/status`, { status }),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: ["admin", "order", id] }),
  });

  const shipMut = useMutation({
    mutationFn: () =>
      apiClient.post(`/shipping/${id}/shipment`, {
        trackingNumber: trackingNumber || undefined,
        trackingUrl: trackingUrl || undefined,
        status: shipStatus,
      }),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: ["admin", "order", id] }),
  });

  const refundMut = useMutation({
    mutationFn: (paymentId: string) =>
      apiClient.post(`/admin/payments/${paymentId}/refund`, {}),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: ["admin", "order", id] }),
  });

  if (orderQuery.isLoading) return <TableSkeleton rows={6} />;
  if (orderQuery.isError || !orderQuery.data?.data) {
    return (
      <ErrorState
        message="Order not found."
        onRetry={() => void orderQuery.refetch()}
      />
    );
  }

  const order = orderQuery.data.data;
  const payment = order.payments[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1 text-xs font-semibold text-burgundy hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Orders
          </Link>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-foreground">
            {order.orderNumber}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <StatusBadge status={order.status} />
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            Invoice
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-3xl border border-border bg-surface p-6">
            <h2 className="font-serif text-xl font-semibold">Line Items</h2>
            <ul className="mt-4 divide-y divide-border text-sm">
              {order.items.map((item) => (
                <li key={item.id} className="flex justify-between py-3">
                  <div>
                    <p className="font-semibold">{item.productName}</p>
                    <p className="text-xs text-taupe">
                      SKU: {item.sku} • Qty {item.quantity} ×{" "}
                      {formatINR(Number(item.unitPrice))}
                    </p>
                  </div>
                  <span className="font-bold">{formatINR(Number(item.totalPrice))}</span>
                </li>
              ))}
            </ul>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              shipMut.mutate();
            }}
            className="space-y-4 rounded-3xl border border-border bg-surface p-6"
          >
            <h2 className="flex items-center gap-2 font-serif text-xl font-semibold">
              <Truck className="h-5 w-5 text-burgundy" aria-hidden="true" />
              Shipment &amp; Tracking
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                placeholder="Tracking Number"
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                className="rounded-xl border border-border bg-background px-3 py-2 text-xs"
              />
              <input
                type="url"
                placeholder="Tracking URL"
                value={trackingUrl}
                onChange={(e) => setTrackingUrl(e.target.value)}
                className="rounded-xl border border-border bg-background px-3 py-2 text-xs"
              />
              <select
                value={shipStatus}
                onChange={(e) => setShipStatus(e.target.value)}
                className="rounded-xl border border-border bg-background px-3 py-2 text-xs"
              >
                {[
                  "LABEL_CREATED",
                  "PICKED_UP",
                  "IN_TRANSIT",
                  "OUT_FOR_DELIVERY",
                  "DELIVERED",
                ].map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              disabled={shipMut.isPending}
              className="rounded-full bg-burgundy px-5 py-2 text-xs font-semibold text-background"
            >
              Save Tracking Info
            </button>
          </form>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-3xl border border-border bg-surface p-6 text-sm">
            <h2 className="font-serif text-xl font-semibold">Customer &amp; Shipping</h2>
            <p className="mt-2 font-semibold">{order.customerName}</p>
            <p className="text-xs text-taupe">{order.customerEmail}</p>
            <p className="text-xs text-taupe">{order.customerPhone}</p>
            <p className="mt-3 text-taupe">
              {order.shippingAddress?.line1}, {order.shippingAddress?.city},{" "}
              {order.shippingAddress?.state} — {order.shippingAddress?.pincode}
            </p>
          </div>

          <div className="rounded-3xl border border-border bg-surface p-6 space-y-4">
            <h2 className="font-serif text-xl font-semibold">Order Actions</h2>
            <select
              value={order.status}
              onChange={(e) => statusMut.mutate(e.target.value as OrderStatus)}
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm font-semibold"
            >
              {[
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
              ].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            {payment && payment.status === "CAPTURED" && (
              <ConfirmDialog
                title="Issue Full Refund?"
                message={`Refund ${formatINR(Number(payment.amount))} via Razorpay?`}
                confirmLabel="Process Refund"
                onConfirm={() => refundMut.mutate(payment.id)}
                trigger={(open) => (
                  <button
                    type="button"
                    onClick={open}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-red-200 py-2.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Process Razorpay Refund
                  </button>
                )}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
