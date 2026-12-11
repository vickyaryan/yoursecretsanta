"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { apiClient, ApiError } from "@/lib/api-client";
import type { ApiProduct } from "@/lib/api-types";
import { TableSkeleton, ErrorState } from "@/components/dashboard/DashboardPrimitives";

export default function AdminEditProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const productsQuery = useQuery({
    queryKey: ["admin", "products"],
    queryFn: ({ signal }) => apiClient.get<ApiProduct[]>("/products?limit=100", signal),
  });

  const product = (productsQuery.data?.data || []).find((p) => p.id === id);

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [compareAtPrice, setCompareAtPrice] = useState("");
  const [description, setDescription] = useState("");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [initializedId, setInitializedId] = useState<string | null>(null);

  if (product && initializedId !== product.id) {
    setInitializedId(product.id);
    setName(product.name);
    setPrice(String(product.price));
    setCompareAtPrice(product.compareAtPrice ? String(product.compareAtPrice) : "");
    setDescription(product.description);
    setSeoTitle(product.seoTitle || "");
    setSeoDescription(product.seoDescription || "");
  }

  if (productsQuery.isLoading) return <TableSkeleton rows={5} />;
  if (!product) {
    return (
      <ErrorState
        message="Product not found."
        onRetry={() => router.push("/admin/products")}
      />
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    try {
      await apiClient.patch(`/products/${product.id}`, {
        name,
        price: Number(price),
        compareAtPrice: compareAtPrice ? Number(compareAtPrice) : undefined,
        description,
        seoTitle: seoTitle || undefined,
        seoDescription: seoDescription || undefined,
      });
      await queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      setMsg("Product updated successfully.");
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : "Update failed");
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <Link
        href="/admin/products"
        className="inline-flex items-center gap-1 text-xs font-semibold text-burgundy hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Back to Products
      </Link>

      <h1 className="font-serif text-3xl font-semibold text-foreground">
        Edit: {product.name}
      </h1>

      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-3xl border border-border bg-surface p-6 sm:p-8"
      >
        <div>
          <label className="block text-xs font-semibold">Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold">Price (₹)</label>
            <input
              type="number"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Compare-at Price (₹)</label>
            <input
              type="number"
              value={compareAtPrice}
              onChange={(e) => setCompareAtPrice(e.target.value)}
              className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold">Description</label>
          <textarea
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold">SEO Title</label>
            <input
              type="text"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">SEO Description</label>
            <input
              type="text"
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
            />
          </div>
        </div>

        {msg && (
          <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            {msg}
          </p>
        )}
        {err && <p className="text-xs text-red-700">{err}</p>}

        <button
          type="submit"
          className="rounded-full bg-burgundy px-7 py-2.5 text-sm font-semibold text-background"
        >
          Save Product Changes
        </button>
      </form>
    </div>
  );
}
