"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Boxes } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import type { ApiProduct, LowStockItem } from "@/lib/api-types";
import { TableSkeleton } from "@/components/dashboard/DashboardPrimitives";

export default function AdminInventoryPage() {
  const queryClient = useQueryClient();
  const [deltas, setDeltas] = useState<Record<string, string>>({});

  const productsQuery = useQuery({
    queryKey: ["admin", "products"],
    queryFn: ({ signal }) => apiClient.get<ApiProduct[]>("/products?limit=100", signal),
  });

  const lowStockQuery = useQuery({
    queryKey: ["admin", "low-stock"],
    queryFn: ({ signal }) =>
      apiClient.get<LowStockItem[]>("/admin/inventory/low-stock", signal),
  });

  const adjustMut = useMutation({
    mutationFn: ({ productId, delta }: { productId: string; delta: number }) =>
      apiClient.post(`/admin/inventory/${productId}/adjust`, {
        delta,
        note: "Manual admin stock adjustment",
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "low-stock"] });
    },
  });

  const lowStock = lowStockQuery.data?.data || [];
  const products = productsQuery.data?.data || [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-foreground">
          Inventory &amp; Stock Control
        </h1>
        <p className="text-sm text-taupe">
          Atomic stock adjustments, reserved quantities, and low-stock alerts.
        </p>
      </div>

      {lowStock.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
          <p className="flex items-center gap-2 text-sm font-semibold text-amber-900">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            {lowStock.length} product(s) at or below low-stock threshold
          </p>
        </div>
      )}

      {productsQuery.isLoading ? (
        <TableSkeleton rows={6} />
      ) : (
        <div className="overflow-hidden rounded-3xl border border-border bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-muted/50 text-xs uppercase text-taupe">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Available</th>
                  <th className="px-4 py-3">Reserved</th>
                  <th className="px-4 py-3">Adjust (+/-)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-semibold text-foreground">{p.name}</td>
                    <td className="px-4 py-3 text-xs text-taupe">{p.sku}</td>
                    <td className="px-4 py-3 font-bold">
                      {p.inventory?.quantityAvailable ?? 0}
                    </td>
                    <td className="px-4 py-3 text-taupe">
                      {p.inventory?.quantityReserved ?? 0}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          placeholder="+10 or -2"
                          value={deltas[p.id] || ""}
                          onChange={(e) =>
                            setDeltas((prev) => ({ ...prev, [p.id]: e.target.value }))
                          }
                          className="w-24 rounded-lg border border-border bg-background px-2.5 py-1 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const d = Number(deltas[p.id]);
                            if (!Number.isNaN(d) && d !== 0) {
                              adjustMut.mutate({ productId: p.id, delta: d });
                              setDeltas((prev) => ({ ...prev, [p.id]: "" }));
                            }
                          }}
                          className="inline-flex items-center gap-1 rounded-full bg-burgundy px-3 py-1 text-xs font-semibold text-background"
                        >
                          <Boxes className="h-3 w-3" aria-hidden="true" />
                          Apply
                        </button>
                      </div>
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
