"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Upload, X } from "lucide-react";
import { apiClient, ApiError } from "@/lib/api-client";
import type { ApiCategory, ApiProduct } from "@/lib/api-types";
import { slugify } from "@/lib/format";

const TAG_OPTIONS = [
  { label: "For Him", value: "for-him" },
  { label: "For Her", value: "for-her" },
  { label: "Romantic", value: "romantic" },
  { label: "Birthday", value: "birthday" },
  { label: "Cute", value: "cute" },
];

const schema = z.object({
  name: z.string().min(2, "Product name must be at least 2 characters"),
  slug: z.string().regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens"),
  sku: z.string().min(2, "SKU is required"),
  shortDescription: z.string().optional(),
  description: z.string().min(10, "Description must be at least 10 characters"),
  price: z.coerce.number().positive("Price must be greater than 0"),
  compareAtPrice: z.coerce.number().optional(),
  stock: z.coerce.number().int().nonnegative(),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
});

export default function AdminNewProductPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [files, setFiles] = useState<File[]>([]);
  const [selectedCats, setSelectedCats] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isFeatured, setIsFeatured] = useState(true);
  const [isBestseller, setIsBestseller] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const catsQuery = useQuery({
    queryKey: ["admin", "categories"],
    queryFn: ({ signal }) => apiClient.get<ApiCategory[]>("/categories", signal),
  });

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      slug: "",
      sku: "",
      shortDescription: "",
      description: "",
      price: 499,
      stock: 10,
      status: "ACTIVE" as const,
      seoTitle: "",
      seoDescription: "",
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files || []);
    setFiles((prev) => [...prev, ...picked].slice(0, 8));
  };

  const onSubmit = async (values: z.infer<typeof schema>) => {
    setErrorMsg(null);
    try {
      const res = await apiClient.post<ApiProduct>("/products", {
        ...values,
        compareAtPrice:
          values.compareAtPrice && values.compareAtPrice > 0
            ? values.compareAtPrice
            : undefined,
        categoryIds: selectedCats,
        tags: selectedTags,
        isFeatured,
        isBestseller,
      });
      if (files.length > 0) {
        const fd = new FormData();
        files.forEach((f) => fd.append("files", f));
        await apiClient.post(`/products/${res.data.id}/images`, fd);
      }
      await queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      router.push("/admin/products");
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : "Failed to create product");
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
        Create New Gift Product
      </h1>

      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-5 rounded-3xl border border-border bg-surface p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold">Product Name *</label>
            <input
              type="text"
              {...form.register("name")}
              onChange={(e) => {
                form.setValue("name", e.target.value);
                form.setValue("slug", slugify(e.target.value));
              }}
              className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
            />
            {form.formState.errors.name && (
              <p className="mt-1 text-xs text-red-700">{form.formState.errors.name.message}</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold">Slug *</label>
            <input
              type="text"
              {...form.register("slug")}
              className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
            />
            {form.formState.errors.slug && (
              <p className="mt-1 text-xs text-red-700">{form.formState.errors.slug.message}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <label className="block text-xs font-semibold">SKU *</label>
            <input
              type="text"
              placeholder="YSS-001"
              {...form.register("sku")}
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            />
            {form.formState.errors.sku && (
              <p className="mt-1 text-xs text-red-700">{form.formState.errors.sku.message}</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold">Price (₹) *</label>
            <input
              type="number"
              {...form.register("price")}
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">MRP / Compare-at (₹)</label>
            <input
              type="number"
              {...form.register("compareAtPrice")}
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Initial Stock *</label>
            <input
              type="number"
              {...form.register("stock")}
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold">Categories</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {(catsQuery.data?.data || []).map((c) => {
              const active = selectedCats.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() =>
                    setSelectedCats((prev) =>
                      active ? prev.filter((id) => id !== c.id) : [...prev, c.id]
                    )
                  }
                  className={`rounded-full border px-3.5 py-1 text-xs font-semibold ${
                    active
                      ? "border-burgundy bg-burgundy text-background"
                      : "border-border bg-background text-foreground"
                  }`}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold">Gift Tags & Occasions</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {TAG_OPTIONS.map((t) => {
              const active = selectedTags.includes(t.value);
              return (
                <button
                  key={t.value}
                  type="button"
                  onClick={() =>
                    setSelectedTags((prev) =>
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
            Featured Product (Homepage Trending)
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
            {...form.register("shortDescription")}
            className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold">Full Description *</label>
          <textarea
            rows={4}
            {...form.register("description")}
            className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
          />
          {form.formState.errors.description && (
            <p className="mt-1 text-xs text-red-700">
              {form.formState.errors.description.message}
            </p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold">
            Product Images (Max 8 · JPEG, PNG, WebP, AVIF up to 4MB)
          </label>
          <label className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-burgundy/40 bg-background px-4 py-5 text-xs font-semibold text-burgundy hover:bg-burgundy/5">
            <Upload className="h-4 w-4" aria-hidden="true" />
            {files.length > 0
              ? `${files.length} image(s) selected — click to add more`
              : "Click to upload product images"}
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          {files.length > 0 && (
            <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-6">
              {files.map((file, idx) => (
                <div
                  key={`${file.name}-${idx}`}
                  className="group relative aspect-square overflow-hidden rounded-xl border border-border bg-background"
                >
                  <img
                    src={URL.createObjectURL(file)}
                    alt={file.name}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                    className="absolute right-1 top-1 rounded-full bg-black/70 p-1 text-white"
                    aria-label="Remove image"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold">SEO Title</label>
            <input
              type="text"
              {...form.register("seoTitle")}
              className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Status</label>
            <select
              {...form.register("status")}
              className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
            >
              <option value="ACTIVE">Published (ACTIVE)</option>
              <option value="DRAFT">Draft</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>
        </div>

        {errorMsg && (
          <p className="rounded-xl bg-red-50 p-3 text-xs text-red-800">{errorMsg}</p>
        )}

        <button
          type="submit"
          disabled={form.formState.isSubmitting}
          className="rounded-full bg-burgundy px-8 py-3 text-sm font-semibold text-background"
        >
          {form.formState.isSubmitting ? "Creating & Uploading..." : "Create Product"}
        </button>
      </form>
    </div>
  );
}
