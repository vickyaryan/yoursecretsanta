"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle2, Trash2, Upload } from "lucide-react";
import Link from "next/link";
import { apiClient, ApiError, resolveApiImageUrl } from "@/lib/api-client";
import type { ApiProduct } from "@/lib/api-types";
import {
  TableSkeleton,
  ErrorState,
  ConfirmDialog,
} from "@/components/dashboard/DashboardPrimitives";

const TAG_OPTIONS = [
  { label: "For Him", value: "for-him" },
  { label: "For Her", value: "for-her" },
  { label: "Romantic", value: "romantic" },
  { label: "Birthday", value: "birthday" },
  { label: "Cute", value: "cute" },
];

export default function AdminEditProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const productsQuery = useQuery({
    queryKey: ["admin", "products"],
    queryFn: ({ signal }) => apiClient.get<ApiProduct[]>("/products?limit=100", signal),
  });

  const product = (productsQuery.data?.data || []).find((p) => p.id === id);

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [compareAtPrice, setCompareAtPrice] = useState("");
  const [status, setStatus] = useState<"DRAFT" | "ACTIVE" | "ARCHIVED">("ACTIVE");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isBestseller, setIsBestseller] = useState(false);
  const [tags, setTags] = useState<string[]>([]);
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [initializedId, setInitializedId] = useState<string | null>(null);

  if (product && initializedId !== product.id) {
    setInitializedId(product.id);
    setName(product.name);
    setPrice(String(product.price));
    setCompareAtPrice(product.compareAtPrice ? String(product.compareAtPrice) : "");
    setStatus(product.status);
    setIsFeatured(product.isFeatured);
    setIsBestseller(product.isBestseller);
    setTags(product.tags || []);
    setShortDescription(product.shortDescription || "");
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
        status,
        isFeatured,
        isBestseller,
        tags,
        shortDescription: shortDescription || undefined,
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

  const handleUploadImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    setErr(null);
    setMsg(null);
    try {
      const fd = new FormData();
      files.slice(0, 8).forEach((f) => fd.append("files", f));
      await apiClient.post(`/products/${product.id}/images`, fd);
      await queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      setMsg("Images uploaded successfully.");
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : "Image upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleDeleteImage = async (imageId: string) => {
    setErr(null);
    setMsg(null);
    try {
      await apiClient.delete(`/products/${product.id}/images/${imageId}`);
      await queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      setMsg("Image deleted.");
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : "Failed to delete image");
    }
  };

  const handleDeleteProduct = async () => {
    try {
      await apiClient.delete(`/products/${product.id}`);
      await queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      router.push("/admin/products");
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : "Failed to delete product");
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1 text-xs font-semibold text-burgundy hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Products
        </Link>

        <ConfirmDialog
          title="Delete Product?"
          message={`Archive and remove "${product.name}" from the storefront?`}
          confirmLabel="Delete Product"
          onConfirm={() => void handleDeleteProduct()}
          trigger={(open) => (
            <button
              type="button"
              onClick={open}
              className="inline-flex items-center gap-1.5 rounded-full border border-red-200 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Delete Product
            </button>
          )}
        />
      </div>

      <h1 className="font-serif text-3xl font-semibold text-foreground">
        Edit: {product.name}
      </h1>

      {/* Image Gallery Manager */}
      <div className="space-y-4 rounded-3xl border border-border bg-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-semibold text-foreground">
              Product Images
            </h2>
            <p className="text-xs text-taupe">
              Upload new images or remove existing ones (JPEG, PNG, WebP, AVIF up to 4MB).
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-burgundy px-4 py-2 text-xs font-semibold text-background">
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            {uploading ? "Uploading..." : "Upload Images"}
            <input
              type="file"
              multiple
              disabled={uploading}
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handleUploadImages}
              className="hidden"
            />
          </label>
        </div>

        {product.images && product.images.length > 0 ? (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
            {product.images.map((img) => (
              <div
                key={img.id}
                className="group relative aspect-square overflow-hidden rounded-2xl border border-border bg-background"
              >
                <img
                  src={resolveApiImageUrl(img.url)}
                  alt={img.alt || product.name}
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => void handleDeleteImage(img.id)}
                  className="absolute right-1.5 top-1.5 rounded-full bg-black/75 p-1.5 text-white opacity-90 hover:bg-red-700"
                  aria-label="Delete product image"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-border p-6 text-center text-xs text-taupe">
            No images uploaded yet for this product.
          </p>
        )}
      </div>

      {/* Product Details Form */}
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
          <div>
            <label className="block text-xs font-semibold">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as "DRAFT" | "ACTIVE" | "ARCHIVED")}
              className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
            >
              <option value="ACTIVE">Published (ACTIVE)</option>
              <option value="DRAFT">Draft</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold">Gift Tags & Occasions</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {TAG_OPTIONS.map((t) => {
              const active = tags.includes(t.value);
              return (
                <button
                  key={t.value}
                  type="button"
                  onClick={() =>
                    setTags((prev) =>
                      active ? prev.filter((x) => x !== t.value) : [...prev, t.value]
                    )
                  }
                  className={`rounded-full border px-3.5 py-1 text-xs font-semibold ${
                    active
                      ? "border-gold bg-gold/20 text-foreground"
                      : "border-border bg-background text-taupe"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap gap-6">
          <label className="inline-flex items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="rounded border-border text-burgundy"
            />
            Featured Product
          </label>
          <label className="inline-flex items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={isBestseller}
              onChange={(e) => setIsBestseller(e.target.checked)}
              className="rounded border-border text-burgundy"
            />
            Bestseller
          </label>
        </div>

        <div>
          <label className="block text-xs font-semibold">Short Description</label>
          <input
            type="text"
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
          />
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
