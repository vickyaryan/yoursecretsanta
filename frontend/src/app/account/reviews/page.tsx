"use client";

import React, { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Star, CheckCircle2 } from "lucide-react";
import { apiClient, ApiError } from "@/lib/api-client";
import type { ApiOrder } from "@/lib/api-types";
import { EmptyState, TableSkeleton } from "@/components/dashboard/DashboardPrimitives";

export default function CustomerReviewsPage() {
  const [selectedProductId, setSelectedProductId] = useState("");
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const ordersQuery = useQuery({
    queryKey: ["customer", "orders"],
    queryFn: ({ signal }) => apiClient.get<ApiOrder[]>("/orders", signal),
  });

  const deliveredItems = (ordersQuery.data?.data || [])
    .filter((o) => o.status === "DELIVERED")
    .flatMap((o) => o.items);

  const uniqueProducts = Array.from(
    new Map(deliveredItems.map((i) => [i.productId, i])).values()
  );

  const submitMutation = useMutation({
    mutationFn: () =>
      apiClient.post("/reviews", {
        productId: selectedProductId || uniqueProducts[0]?.productId,
        rating,
        title: title || undefined,
        comment,
      }),
    onSuccess: () => {
      setFeedback({
        ok: true,
        msg: "Thank you! Your verified purchase review is pending moderation.",
      });
      setTitle("");
      setComment("");
    },
    onError: (err) => {
      setFeedback({
        ok: false,
        msg: err instanceof ApiError ? err.message : "Could not submit review.",
      });
    },
  });

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-foreground">
          My Product Reviews
        </h1>
        <p className="text-sm text-taupe">
          Share verified feedback on gifts delivered to you.
        </p>
      </div>

      {ordersQuery.isLoading ? (
        <TableSkeleton rows={4} />
      ) : uniqueProducts.length === 0 ? (
        <EmptyState
          title="No delivered purchases yet"
          description="Verified reviews unlock once your order has been delivered."
        />
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setFeedback(null);
            submitMutation.mutate();
          }}
          className="space-y-4 rounded-3xl border border-border bg-surface p-6 sm:p-8"
        >
          <div>
            <label htmlFor="rev-prod" className="block text-xs font-semibold">
              Purchased Product
            </label>
            <select
              id="rev-prod"
              value={selectedProductId || uniqueProducts[0]?.productId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm"
            >
              {uniqueProducts.map((item) => (
                <option key={item.productId} value={item.productId}>
                  {item.productName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold">Rating</label>
            <div className="mt-1.5 flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-full border ${
                    star <= rating
                      ? "border-gold bg-gold/20 text-burgundy"
                      : "border-border text-taupe"
                  }`}
                  aria-label={`${star} stars`}
                >
                  <Star className={`h-4 w-4 ${star <= rating ? "fill-current" : ""}`} />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="rev-title" className="block text-xs font-semibold">
              Review Title (Optional)
            </label>
            <input
              id="rev-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="rev-body" className="block text-xs font-semibold">
              Your Experience
            </label>
            <textarea
              id="rev-body"
              required
              minLength={10}
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm"
            />
          </div>

          {feedback && (
            <p
              className={`flex items-center gap-1.5 text-xs font-medium ${
                feedback.ok ? "text-emerald-800" : "text-red-700"
              }`}
            >
              {feedback.ok && <CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
              {feedback.msg}
            </p>
          )}

          <button
            type="submit"
            disabled={submitMutation.isPending}
            className="rounded-full bg-burgundy px-7 py-2.5 text-sm font-semibold text-background"
          >
            {submitMutation.isPending ? "Submitting..." : "Submit Verified Review"}
          </button>
        </form>
      )}
    </div>
  );
}
