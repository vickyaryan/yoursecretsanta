"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Search, Trash2, Edit } from "lucide-react";
import { apiClient, resolveApiImageUrl } from "@/lib/api-client";
import type { ApiProduct } from "@/lib/api-types";
import { formatINR } from "@/lib/format";
import {
  StatusBadge,
  TableSkeleton,
  ErrorState,
  ConfirmDialog,
} from "@/components/dashboard/DashboardPrimitives";

export default function AdminProductsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const productsQuery = useQuery({
    queryKey: ["admin", "products", search],
    queryFn: ({ signal }) =>
      apiClient.get<ApiProduct[]>(
        `/products?limit=100${search ? `&search=${encodeURIComponent(search)}` : ""}`,
        signal
      ),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/products/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
    },
  });

  const bulkArchive = async () => {
    for (const id of selectedIds) {
      await apiClient.delete(`/products/${id}`);
    }
    setSelectedIds([]);
    void queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
  };

  const products = productsQuery.data?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-foreground">Products</h1>
          <p className="text-sm text-taupe">
            Manage gift catalogue, pricing, SKUs, and availability.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {selectedIds.length > 0 && (
            <ConfirmDialog
              title="Archive Selected Products?"
              message={`Archive ${selectedIds.length} selected product(s)?`}
              confirmLabel="Archive"
              onConfirm={() => void bulkArchive()}
              trigger={(open) => (
                <button
                  type="button"
                  onClick={open}
                  className="rounded-full border border-red-200 px-4 py-2 text-xs font-semibold text-red-700"
                >
                  Archive Selected ({selectedIds.length})
                </button>
              )}
            />
          )}

          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-1.5 rounded-full bg-burgundy px-5 py-2.5 text-xs font-semibold text-background"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Product
          </Link>
        </div>
      </div>

      <div className="relative max-w-sm">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-taupe"
          aria-hidden="true"
        />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products by name or SKU..."
          className="w-full rounded-full border border-border bg-surface py-2 pl-10 pr-4 text-sm"
        />
      </div>

      {productsQuery.isLoading ? (
        <TableSkeleton rows={6} />
      ) : productsQuery.isError ? (
        <ErrorState
          message="Could not load products."
          onRetry={() => void productsQuery.refetch()}
        />
      ) : (
        <div className="overflow-hidden rounded-3xl border border-border bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-muted/50 text-xs uppercase text-taupe">
                <tr>
                  <th className="px-4 py-3">
                    <input
                      type="checkbox"
                      aria-label="Select all"
                      checked={
                        products.length > 0 && selectedIds.length === products.length
                      }
                      onChange={(e) =>
                        setSelectedIds(
                          e.target.checked ? products.map((p) => p.id) : []
                        )
                      }
                    />
                  </th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {products.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center">
                      <p className="font-serif text-lg font-semibold text-foreground">
                        No products uploaded yet
                      </p>
                      <p className="mt-1 text-xs text-taupe">
                        Upload your first gift product with images to show it on the storefront.
                      </p>
                      <Link
                        href="/admin/products/new"
                        className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-burgundy px-5 py-2 text-xs font-semibold text-background"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        Add First Product
                      </Link>
                    </td>
                  </tr>
                )}
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-surface-muted/20">
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(p.id)}
                        onChange={(e) =>
                          setSelectedIds((prev) =>
                            e.target.checked
                              ? [...prev, p.id]
                              : prev.filter((id) => id !== p.id)
                          )
                        }
                        aria-label={`Select ${p.name}`}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={resolveApiImageUrl(p.images?.[0]?.url)}
                          alt={p.name}
                          className="h-11 w-11 shrink-0 rounded-xl border border-border object-cover bg-surface-muted"
                        />
                        <span className="font-semibold text-foreground">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-taupe">{p.sku}</td>
                    <td className="px-4 py-3 font-semibold">
                      {formatINR(Number(p.price))}
                    </td>
                    <td className="px-4 py-3">
                      {p.inventory?.quantityAvailable ?? 0}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/admin/products/${p.id}`}
                          className="rounded-full p-1.5 text-taupe hover:bg-surface-muted hover:text-burgundy"
                          aria-label={`Edit ${p.name}`}
                        >
                          <Edit className="h-4 w-4" aria-hidden="true" />
                        </Link>
                        <ConfirmDialog
                          title="Archive Product?"
                          message={`Soft-delete "${p.name}" from active catalogue?`}
                          confirmLabel="Archive"
                          onConfirm={() => deleteMutation.mutate(p.id)}
                          trigger={(open) => (
                            <button
                              type="button"
                              onClick={open}
                              className="rounded-full p-1.5 text-taupe hover:bg-red-50 hover:text-red-700"
                              aria-label={`Delete ${p.name}`}
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          )}
                        />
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
