"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, X } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import type { ApiProduct, ApiReview } from "@/lib/api-types";
import { EmptyState, TableSkeleton } from "@/components/dashboard/DashboardPrimitives";

export default function AdminReviewsPage() {
  const queryClient = useQueryClient();
  const [selectedProductId, setSelectedProductId] = useState("");

  const productsQuery = useQuery({
    queryKey: ["admin", "products"],
    queryFn: ({ signal }) => apiClient.get<ApiProduct[]>("/products?limit=100", signal),
  });

  const products = productsQuery.data?.data || [];
  const activeProductId = selectedProductId || products[0]?.id || "";

  const reviewsQuery = useQuery({
    queryKey: ["admin", "reviews", activeProductId],
    enabled: Boolean(activeProductId),
    queryFn: ({ signal }) =>
      apiClient.get<ApiReview[]>(`/reviews/product/${activeProductId}`, signal),
  });

  const moderateMut = useMutation({
    mutationFn: ({ id, isApproved }: { id: string; isApproved: boolean }) =>
      apiClient.patch(`/reviews/${id}/moderate`, { isApproved }),
    onSuccess: () =>
      void queryClient.invalidateQueries({
        queryKey: ["admin", "reviews", activeProductId],
      }),
  });

  const reviews = reviewsQuery.data?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-3xl font-semibold text-foreground">
          Reviews Moderation
        </h1>
        <select
          value={activeProductId}
          onChange={(e) => setSelectedProductId(e.target.value)}
          className="rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold"
        >
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {reviewsQuery.isLoading ? (
        <TableSkeleton rows={4} />
      ) : reviews.length === 0 ? (
        <EmptyState
          title="No reviews for this product"
          description="Approved and customer-submitted reviews for the selected product appear here."
        />
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div
              key={r.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-5"
            >
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {r.user?.name || "Customer"} • {r.rating} ★
                </p>
                {r.title && <p className="text-xs font-semibold">{r.title}</p>}
                <p className="mt-1 text-sm text-taupe">{r.comment}</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => moderateMut.mutate({ id: r.id, isApproved: true })}
                  className="inline-flex items-center gap-1 rounded-full bg-burgundy px-4 py-1.5 text-xs font-semibold text-background"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => moderateMut.mutate({ id: r.id, isApproved: false })}
                  className="inline-flex items-center gap-1 rounded-full border border-border px-4 py-1.5 text-xs font-semibold text-red-700"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
