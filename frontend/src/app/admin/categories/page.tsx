"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import type { ApiCategory } from "@/lib/api-types";
import { slugify } from "@/lib/format";
import { TableSkeleton, ConfirmDialog } from "@/components/dashboard/DashboardPrimitives";

export default function AdminCategoriesPage() {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [seoTitle, setSeoTitle] = useState("");

  const catsQuery = useQuery({
    queryKey: ["admin", "categories"],
    queryFn: ({ signal }) => apiClient.get<ApiCategory[]>("/categories", signal),
  });

  const createMut = useMutation({
    mutationFn: () =>
      apiClient.post("/categories", {
        name,
        slug: slugify(name),
        description: description || undefined,
        seoTitle: seoTitle || undefined,
      }),
    onSuccess: () => {
      setName("");
      setDescription("");
      setSeoTitle("");
      void queryClient.invalidateQueries({ queryKey: ["admin", "categories"] });
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/categories/${id}`),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: ["admin", "categories"] }),
  });

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-semibold text-foreground">Categories</h1>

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
            Create Category
          </h2>
          <input
            type="text"
            required
            placeholder="Category Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
          />
          <textarea
            rows={3}
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="SEO Title (Optional)"
            value={seoTitle}
            onChange={(e) => setSeoTitle(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={createMut.isPending}
            className="rounded-full bg-burgundy px-6 py-2.5 text-xs font-semibold text-background"
          >
            Create Category
          </button>
        </form>

        <div className="rounded-3xl border border-border bg-surface p-6 lg:col-span-7">
          {catsQuery.isLoading ? (
            <TableSkeleton rows={4} />
          ) : (
            <ul className="divide-y divide-border text-sm">
              {(catsQuery.data?.data || []).map((c) => (
                <li key={c.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-semibold text-foreground">{c.name}</p>
                    <p className="text-xs text-taupe">/{c.slug}</p>
                  </div>
                  <ConfirmDialog
                    title="Delete Category?"
                    message={`Soft-delete category "${c.name}"?`}
                    confirmLabel="Delete"
                    onConfirm={() => deleteMut.mutate(c.id)}
                    trigger={(open) => (
                      <button
                        type="button"
                        onClick={open}
                        className="rounded-full p-2 text-taupe hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
