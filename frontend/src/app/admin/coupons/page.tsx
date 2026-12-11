"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import type { ApiCoupon } from "@/lib/api-types";
import { TableSkeleton } from "@/components/dashboard/DashboardPrimitives";

export default function AdminCouponsPage() {
  const queryClient = useQueryClient();
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"PERCENTAGE" | "FIXED">("PERCENTAGE");
  const [discountValue, setDiscountValue] = useState("10");
  const [minOrderValue, setMinOrderValue] = useState("499");
  const [maxDiscount, setMaxDiscount] = useState("250");
  const [perUserLimit, setPerUserLimit] = useState("1");

  const couponsQuery = useQuery({
    queryKey: ["admin", "coupons"],
    queryFn: ({ signal }) => apiClient.get<ApiCoupon[]>("/coupons", signal),
  });

  const createMut = useMutation({
    mutationFn: () =>
      apiClient.post("/coupons", {
        code,
        discountType,
        discountValue: Number(discountValue),
        minOrderValue: Number(minOrderValue),
        maxDiscount: maxDiscount ? Number(maxDiscount) : undefined,
        perUserLimit: Number(perUserLimit),
      }),
    onSuccess: () => {
      setCode("");
      void queryClient.invalidateQueries({ queryKey: ["admin", "coupons"] });
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/coupons/${id}`),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: ["admin", "coupons"] }),
  });

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-semibold text-foreground">
        Coupons &amp; Promotions
      </h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMut.mutate();
          }}
          className="space-y-4 rounded-3xl border border-border bg-surface p-6 lg:col-span-5"
        >
          <h2 className="flex items-center gap-2 font-serif text-xl font-semibold">
            <Plus className="h-4 w-4 text-burgundy" aria-hidden="true" />
            Create Coupon
          </h2>
          <input
            type="text"
            required
            placeholder="Code (e.g. DIWALI15)"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            className="w-full rounded-xl border border-border bg-background px-4 py-2 text-sm uppercase"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={discountType}
              onChange={(e) =>
                setDiscountType(e.target.value as "PERCENTAGE" | "FIXED")
              }
              className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
            >
              <option value="PERCENTAGE">Percentage (%)</option>
              <option value="FIXED">Fixed (₹)</option>
            </select>
            <input
              type="number"
              required
              placeholder="Discount Value"
              value={discountValue}
              onChange={(e) => setDiscountValue(e.target.value)}
              className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <input
              type="number"
              placeholder="Min ₹"
              value={minOrderValue}
              onChange={(e) => setMinOrderValue(e.target.value)}
              className="rounded-xl border border-border bg-background px-3 py-2 text-xs"
            />
            <input
              type="number"
              placeholder="Max Disc ₹"
              value={maxDiscount}
              onChange={(e) => setMaxDiscount(e.target.value)}
              className="rounded-xl border border-border bg-background px-3 py-2 text-xs"
            />
            <input
              type="number"
              placeholder="Per User"
              value={perUserLimit}
              onChange={(e) => setPerUserLimit(e.target.value)}
              className="rounded-xl border border-border bg-background px-3 py-2 text-xs"
            />
          </div>
          <button
            type="submit"
            disabled={createMut.isPending}
            className="rounded-full bg-burgundy px-6 py-2.5 text-xs font-semibold text-background"
          >
            Create Coupon
          </button>
        </form>

        <div className="rounded-3xl border border-border bg-surface p-6 lg:col-span-7">
          {couponsQuery.isLoading ? (
            <TableSkeleton rows={4} />
          ) : (
            <ul className="divide-y divide-border text-sm">
              {(couponsQuery.data?.data || []).map((c) => (
                <li key={c.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-bold text-burgundy">{c.code}</p>
                    <p className="text-xs text-taupe">
                      {c.discountType === "PERCENTAGE"
                        ? `${c.discountValue}%`
                        : `₹${c.discountValue}`}{" "}
                      • Min ₹{c.minOrderValue} • Used {c.usedCount}x
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteMut.mutate(c.id)}
                    className="rounded-full p-2 text-taupe hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
