"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Printer, Truck, ArrowLeft, RotateCw } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import type { ApiOrder } from "@/lib/api-types";
import { formatINR } from "@/lib/format";
import { useStore } from "@/components/providers/StoreProvider";
import { useDashboardAuth } from "@/components/providers/DashboardAuthProvider";
import {
  StatusBadge,
  TableSkeleton,
  ErrorState,
  ConfirmDialog,
} from "@/components/dashboard/DashboardPrimitives";

export default function CustomerOrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const queryClient = useQueryClient();
  const { addToCart, showToast } = useStore();
  const { user } = useDashboardAuth();
  const isAdmin = ["SUPER_ADMIN", "ADMIN", "ORDER_MANAGER"].includes(
    user?.role?.name || ""
  );

  const orderQuery = useQuery({
    queryKey: ["customer", "order", orderId],
    queryFn: ({ signal }) => apiClient.get<ApiOrder>(`/orders/${orderId}`, signal),
  });

  const cancelMutation = useMutation({
    mutationFn: () => apiClient.post(`/orders/${orderId}/cancel`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["customer", "order", orderId] });
      showToast("Order cancelled");
    },
  });

  if (orderQuery.isLoading) return <TableSkeleton rows={6} />;
  if (orderQuery.isError || !orderQuery.data?.data) {
    return (
      <ErrorState
        message="Order not found or you do not have permission to view it."
        onRetry={() => void orderQuery.refetch()}
      />
    );
  }

  const order = orderQuery.data.data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/account/orders"
            className="inline-flex items-center gap-1 text-xs font-semibold text-burgundy hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Orders
          </Link>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-foreground">
            Order {order.orderNumber}
          </h1>
          <p className="text-xs text-taupe">
            Placed on {new Date(order.createdAt).toLocaleString("en-IN")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={order.status} />
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold text-foreground hover:border-burgundy"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            Download Invoice
          </button>
          <Link
            href={`/account/track-order?orderId=${order.id}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-burgundy px-4 py-2 text-xs font-semibold text-background"
          >
            <Truck className="h-3.5 w-3.5" aria-hidden="true" />
            Track Order
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Items */}
        <div className="rounded-2xl border border-border bg-surface p-6 lg:col-span-2">
          <h2 className="font-serif text-xl font-semibold text-foreground">Ordered Gifts</h2>
          <ul className="mt-4 divide-y divide-border text-sm">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center justify-between py-3">
                <div>
                  <Link
                    href={`/products/${item.productSlug}`}
                    className="font-semibold text-foreground hover:text-burgundy"
                  >
                    {item.productName}
                  </Link>
                  <p className="text-xs text-taupe">
                    SKU: {item.sku} • Qty: {item.quantity} ×{" "}
                    {formatINR(Number(item.unitPrice))}
                  </p>
                </div>
                <span className="font-bold text-foreground">
                  {formatINR(Number(item.totalPrice))}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 space-y-1.5 border-t border-border pt-4 text-sm">
            <div className="flex justify-between text-taupe">
              <span>Subtotal</span>
              <span>{formatINR(Number(order.subtotal))}</span>
            </div>
            {Number(order.discountAmount) > 0 && (
              <div className="flex justify-between text-emerald-800">
                <span>Discount ({order.couponCode})</span>
                <span>−{formatINR(Number(order.discountAmount))}</span>
              </div>
            )}
            <div className="flex justify-between text-taupe">
              <span>Shipping</span>
              <span>{formatINR(Number(order.shippingCost))}</span>
            </div>
            <div className="flex justify-between border-t border-border pt-2 text-base font-bold text-foreground">
              <span>Total</span>
              <span>{formatINR(Number(order.totalAmount))}</span>
            </div>
          </div>
        </div>

        {/* Shipping & Payment */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-border bg-surface p-6 text-sm">
            <h2 className="font-serif text-xl font-semibold text-foreground">
              Shipping Address
            </h2>
            <p className="mt-3 font-semibold text-foreground">{order.customerName}</p>
            <p className="text-taupe">{order.shippingAddress?.line1}</p>
            {order.shippingAddress?.line2 && (
              <p className="text-taupe">{order.shippingAddress.line2}</p>
            )}
            <p className="text-taupe">
              {order.shippingAddress?.city}, {order.shippingAddress?.state} —{" "}
              {order.shippingAddress?.pincode}
            </p>
            <p className="mt-2 text-xs text-taupe">Phone: {order.customerPhone}</p>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6 text-sm">
            <h2 className="font-serif text-xl font-semibold text-foreground">Payment</h2>
            <p className="mt-2 text-taupe">Method: {order.paymentMethod}</p>
            {order.payments[0] && (
              <div className="mt-2 flex items-center gap-2">
                <span className="text-taupe">Status:</span>
                <StatusBadge status={order.payments[0].status} />
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2">
            {isAdmin && (
              <button
                type="button"
                onClick={() => {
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
                  showToast("Items added to bag for reorder");
                }}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-surface py-2.5 text-xs font-semibold text-foreground hover:border-burgundy"
              >
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                Reorder All Items
              </button>
            )}

            {isAdmin && ["PENDING", "CONFIRMED"].includes(order.status) && (
              <ConfirmDialog
                title="Cancel Order?"
                message={`Cancel ${order.orderNumber}? Reserved stock will be released.`}
                confirmLabel="Cancel Order"
                onConfirm={() => cancelMutation.mutate()}
                trigger={(open) => (
                  <button
                    type="button"
                    onClick={open}
                    className="rounded-full border border-red-200 py-2.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                  >
                    Cancel Order
                  </button>
                )}
              />
            )}

            {order.status === "DELIVERED" && (
              <Link
                href={`/account/support?order=${order.orderNumber}`}
                className="rounded-full border border-border bg-surface py-2.5 text-center text-xs font-semibold text-foreground hover:border-burgundy"
              >
                Request Return / Refund
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
