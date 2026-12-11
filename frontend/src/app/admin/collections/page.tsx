"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import type { ApiCollection } from "@/lib/api-types";
import { slugify } from "@/lib/format";
import { TableSkeleton } from "@/components/dashboard/DashboardPrimitives";

export default function AdminCollectionsPage() {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [ruleMaxPrice, setRuleMaxPrice] = useState("");
  const [ruleTag, setRuleTag] = useState("");

  const colsQuery = useQuery({
    queryKey: ["admin", "collections"],
    queryFn: ({ signal }) => apiClient.get<ApiCollection[]>("/collections", signal),
  });

  const createMut = useMutation({
    mutationFn: () =>
      apiClient.post("/collections", {
        name,
        slug: slugify(name),
        ruleMaxPrice: ruleMaxPrice ? Number(ruleMaxPrice) : undefined,
        ruleTag: ruleTag || undefined,
      }),
    onSuccess: () => {
      setName("");
      setRuleMaxPrice("");
      setRuleTag("");
      void queryClient.invalidateQueries({ queryKey: ["admin", "collections"] });
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/collections/${id}`),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: ["admin", "collections"] }),
  });

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-semibold text-foreground">Collections</h1>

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
            Create Collection
          </h2>
          <input
            type="text"
            required
            placeholder="Collection Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
          />
          <input
            type="number"
            placeholder="Dynamic Max Price Rule (₹, optional)"
            value={ruleMaxPrice}
            onChange={(e) => setRuleMaxPrice(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Dynamic Tag Rule (e.g. romantic, for-him)"
            value={ruleTag}
            onChange={(e) => setRuleTag(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={createMut.isPending}
            className="rounded-full bg-burgundy px-6 py-2.5 text-xs font-semibold text-background"
          >
            Create Collection
          </button>
        </form>

        <div className="rounded-3xl border border-border bg-surface p-6 lg:col-span-7">
          {colsQuery.isLoading ? (
            <TableSkeleton rows={4} />
          ) : (
            <ul className="divide-y divide-border text-sm">
              {(colsQuery.data?.data || []).map((c) => (
                <li key={c.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-semibold text-foreground">{c.name}</p>
                    <p className="text-xs text-taupe">
                      /{c.slug}
                      {c.ruleMaxPrice ? ` • Max ₹${c.ruleMaxPrice}` : ""}
                      {c.ruleTag ? ` • Tag: ${c.ruleTag}` : ""}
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
