"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Truck, MapPin } from "lucide-react";
import { apiClient, ApiError } from "@/lib/api-client";
import type { ApiOrder } from "@/lib/api-types";
import { StatusBadge, TableSkeleton } from "@/components/dashboard/DashboardPrimitives";

export default function AdminShippingPage() {
  const [pincode, setPincode] = useState("110001");
  const [pinResult, setPinResult] = useState<{
    serviceable: boolean;
    estimatedDays: number;
    provider: string;
  } | null>(null);
  const [pinError, setPinError] = useState<string | null>(null);

  const ordersQuery = useQuery({
    queryKey: ["admin", "orders"],
    queryFn: ({ signal }) => apiClient.get<ApiOrder[]>("/admin/orders", signal),
  });

  const checkServiceability = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError(null);
    setPinResult(null);
    try {
      const res = await apiClient.get<{
        serviceable: boolean;
        estimatedDays: number;
        provider: string;
      }>(`/shipping/serviceability?pincode=${encodeURIComponent(pincode)}`);
      setPinResult(res.data);
    } catch (err) {
      setPinError(err instanceof ApiError ? err.message : "Invalid pincode");
    }
  };

  const shipments = (ordersQuery.data?.data || []).filter((o) => o.shipment || o.status !== "CANCELLED");

  return (
    <div className="space-y-8">
      <h1 className="font-serif text-3xl font-semibold text-foreground">
        Shipping &amp; Fulfillment
      </h1>

      <form
        onSubmit={checkServiceability}
        className="max-w-lg space-y-3 rounded-3xl border border-border bg-surface p-6"
      >
        <p className="flex items-center gap-2 text-sm font-semibold">
          <MapPin className="h-4 w-4 text-burgundy" aria-hidden="true" />
          Pincode Serviceability Check (Shiprocket-Ready)
        </p>
        <div className="flex gap-2">
          <input
            type="text"
            maxLength={6}
            value={pincode}
            onChange={(e) => setPincode(e.target.value)}
            className="flex-1 rounded-full border border-border bg-background px-4 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded-full bg-burgundy px-5 py-2 text-xs font-semibold text-background"
          >
            Check
          </button>
        </div>
        {pinResult && (
          <p className="text-xs font-medium text-emerald-800">
            Serviceable • Estimated {pinResult.estimatedDays} days ({pinResult.provider})
          </p>
        )}
        {pinError && <p className="text-xs text-red-700">{pinError}</p>}
      </form>

      {ordersQuery.isLoading ? (
        <TableSkeleton rows={5} />
      ) : (
        <div className="rounded-3xl border border-border bg-surface p-6">
          <h2 className="flex items-center gap-2 font-serif text-xl font-semibold">
            <Truck className="h-5 w-5 text-burgundy" aria-hidden="true" />
            Active Shipments
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border text-xs uppercase text-taupe">
                <tr>
                  <th className="py-2 pr-4">Order #</th>
                  <th className="py-2 pr-4">Destination</th>
                  <th className="py-2 pr-4">Tracking #</th>
                  <th className="py-2">Shipment Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {shipments.map((o) => (
                  <tr key={o.id}>
                    <td className="py-3 pr-4 font-semibold">
                      <Link href={`/admin/orders/${o.id}`} className="hover:text-burgundy">
                        {o.orderNumber}
                      </Link>
                    </td>
                    <td className="py-3 pr-4 text-taupe">
                      {o.shippingAddress?.city}, {o.shippingAddress?.pincode}
                    </td>
                    <td className="py-3 pr-4 text-xs">
                      {o.shipment?.trackingNumber || "Not assigned"}
                    </td>
                    <td className="py-3">
                      <StatusBadge status={o.shipment?.status || o.status} />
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
