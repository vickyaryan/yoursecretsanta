"use client";

import React, { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Circle, Truck } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import type { ApiOrder, ApiShipment } from "@/lib/api-types";
import { EmptyState, TableSkeleton } from "@/components/dashboard/DashboardPrimitives";

const TIMELINE_STEPS = [
  { key: "PENDING", label: "Order Placed" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "PROCESSING", label: "Processing" },
  { key: "PACKED", label: "Packed" },
  { key: "SHIPPED", label: "Shipped" },
  { key: "OUT_FOR_DELIVERY", label: "Out for Delivery" },
  { key: "DELIVERED", label: "Delivered" },
];

export default function TrackOrderPage() {
  const searchParams = useSearchParams();
  const [selectedOrderId, setSelectedOrderId] = useState(
    searchParams.get("orderId") || ""
  );

  const ordersQuery = useQuery({
    queryKey: ["customer", "orders"],
    queryFn: ({ signal }) => apiClient.get<ApiOrder[]>("/orders", signal),
  });

  const orders = ordersQuery.data?.data || [];
  const activeOrderId = selectedOrderId || orders[0]?.id || "";
  const activeOrder = orders.find((o) => o.id === activeOrderId);

  const trackingQuery = useQuery({
    queryKey: ["customer", "tracking", activeOrderId],
    enabled: Boolean(activeOrderId),
    retry: false,
    queryFn: ({ signal }) =>
      apiClient.get<ApiShipment>(`/shipping/${activeOrderId}/tracking`, signal),
  });

  if (ordersQuery.isLoading) return <TableSkeleton rows={4} />;

  if (orders.length === 0) {
    return (
      <EmptyState
        title="No orders to track"
        description="Once you place an order, you can follow every step from packaging to doorstep delivery here."
      />
    );
  }

  const currentIdx = activeOrder
    ? TIMELINE_STEPS.findIndex((s) => s.key === activeOrder.status)
    : 0;
  const shipment = trackingQuery.data?.data || activeOrder?.shipment;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-foreground">Track Order</h1>
          <p className="text-sm text-taupe">
            Real-time order and shipment milestones from our fulfillment center.
          </p>
        </div>

        <select
          value={activeOrderId}
          onChange={(e) => setSelectedOrderId(e.target.value)}
          aria-label="Select order to track"
          className="rounded-full border border-border bg-surface px-4 py-2 text-sm font-semibold focus:border-burgundy focus:outline-none"
        >
          {orders.map((o) => (
            <option key={o.id} value={o.id}>
              {o.orderNumber} ({o.status})
            </option>
          ))}
        </select>
      </div>

      {activeOrder && (
        <div className="rounded-3xl border border-border bg-surface p-6 sm:p-8">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-7">
            {TIMELINE_STEPS.map((step, idx) => {
              const reached = currentIdx >= idx && activeOrder.status !== "CANCELLED";
              return (
                <div key={step.key} className="flex flex-col items-center text-center">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full border-2 ${
                      reached
                        ? "border-burgundy bg-burgundy text-background"
                        : "border-border bg-background text-taupe"
                    }`}
                  >
                    {reached ? (
                      <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <Circle className="h-4 w-4" aria-hidden="true" />
                    )}
                  </div>
                  <p
                    className={`mt-2 text-xs font-semibold ${
                      reached ? "text-foreground" : "text-taupe"
                    }`}
                  >
                    {step.label}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-8 rounded-2xl border border-border bg-surface-muted/50 p-5">
            <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-foreground">
              <Truck className="h-5 w-5 text-burgundy" aria-hidden="true" />
              Shipment Details
            </h2>
            {shipment ? (
              <div className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
                <div>
                  <p className="text-xs text-taupe">Carrier / Provider</p>
                  <p className="font-semibold text-foreground">{shipment.provider}</p>
                </div>
                <div>
                  <p className="text-xs text-taupe">Tracking Number</p>
                  <p className="font-semibold text-foreground">
                    {shipment.trackingNumber || "Awaiting dispatch"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-taupe">Shipment Status</p>
                  <p className="font-semibold text-burgundy">
                    {shipment.status.replace(/_/g, " ")}
                  </p>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-sm text-taupe">
                Your order is currently being prepared for dispatch. Tracking details will
                appear here once a shipping label is generated.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
