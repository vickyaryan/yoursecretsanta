"use client";

import React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RotateCcw } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import type { ApiOrder } from "@/lib/api-types";
import { formatINR } from "@/lib/format";
import {
  StatusBadge,
  TableSkeleton,
  ConfirmDialog,
  EmptyState,
} from "@/components/dashboard/DashboardPrimitives";

export default function AdminRefundsPage() {
  const queryClient = useQueryClient();
  const ordersQuery = useQuery({
    queryKey: ["admin", "orders"],
    queryFn: ({ signal }) => apiClient.get<ApiOrder[]>("/admin/orders", signal),
  });

  const refundMut = useMutation({
    mutationFn: (paymentId: string) =>
      apiClient.post(`/admin/payments/${paymentId}/refund`, {}),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: ["admin", "orders"] }),
  });

  const refundable = (ordersQuery.data?.data || []).flatMap((o) =>
    o.payments
      .filter((p) => p.method === "RAZORPAY" && ["CAPTURED", "REFUNDED"].includes(p.status))
      .map((p) => ({ ...p, orderNumber: o.orderNumber, customerName: o.customerName }))
  );

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-semibold text-foreground">
        Refund Management
      </h1>

      {ordersQuery.isLoading ? (
        <TableSkeleton rows={4} />
      ) : refundable.length === 0 ? (
        <EmptyState
          title="No refundable Razorpay payments"
          description="Captured Razorpay transactions eligible for refund will appear here."
        />
      ) : (
        <div className="space-y-3">
          {refundable.map((p) => (
            <div
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-5"
            >
              <div>
                <p className="font-semibold text-foreground">
                  {p.orderNumber} — {p.customerName}
                </p>
                <p className="text-xs text-taupe">
                  Payment ID: {p.razorpayPaymentId} • {formatINR(Number(p.amount))}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={p.status} />
                {p.status === "CAPTURED" && (
                  <ConfirmDialog
                    title="Confirm Razorpay Refund"
                    message={`Refund ${formatINR(Number(p.amount))} for ${p.orderNumber}?`}
                    confirmLabel="Refund Now"
                    onConfirm={() => refundMut.mutate(p.id)}
                    trigger={(open) => (
                      <button
                        type="button"
                        onClick={open}
                        className="inline-flex items-center gap-1.5 rounded-full border border-red-200 px-4 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        Refund
                      </button>
                    )}
                  />
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
