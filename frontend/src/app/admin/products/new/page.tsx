"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { Upload } from "lucide-react";
import { apiClient, ApiError } from "@/lib/api-client";
import type { ApiCategory, ApiProduct } from "@/lib/api-types";
import { slugify } from "@/lib/format";

const schema = z.object({
  name: z.string().min(2),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  sku: z.string().min(2),
  shortDescription: z.string().optional(),
  description: z.string().min(10),
  price: z.coerce.number().positive(),
  compareAtPrice: z.coerce.number().optional(),
  costPrice: z.coerce.number().optional(),
  stock: z.coerce.number().int().nonnegative(),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
});

export default function AdminNewProductPage() {
  const router = useRouter();
  const [files, setFiles] = useState<FileList | null>(null);
  const [selectedCats, setSelectedCats] = useState<string[]>([]);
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

  const onSubmit = async (values: z.infer<typeof schema>) => {
    setErrorMsg(null);
    try {
      const res = await apiClient.post<ApiProduct>("/products", {
        ...values,
        categoryIds: selectedCats,
      });
      if (files && files.length > 0) {
        const fd = new FormData();
        Array.from(files).forEach((f) => fd.append("files", f));
        await apiClient.post(`/products/${res.data.id}/images`, fd);
      }
      router.push("/admin/products");
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : "Failed to create product");
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="font-serif text-3xl font-semibold text-foreground">
        Create New Gift Product
      </h1>

      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-5 rounded-3xl border border-border bg-surface p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold">Product Name</label>
            <input
              type="text"
              {...form.register("name")}
              onChange={(e) => {
                form.setValue("name", e.target.value);
                form.setValue("slug", slugify(e.target.value));
              }}
              className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Slug</label>
            <input
              type="text"
              {...form.register("slug")}
              className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <label className="block text-xs font-semibold">SKU</label>
            <input
              type="text"
              {...form.register("sku")}
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Price (₹)</label>
            <input
              type="number"
              {...form.register("price")}
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Compare-at (₹)</label>
            <input
              type="number"
              {...form.register("compareAtPrice")}
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Initial Stock</label>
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
          <label className="block text-xs font-semibold">Description</label>
          <textarea
            rows={4}
            {...form.register("description")}
            className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold">Product Images (Cloudinary)</label>
          <label className="mt-1 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-burgundy/40 bg-background px-4 py-3 text-xs font-semibold text-burgundy">
            <Upload className="h-4 w-4" aria-hidden="true" />
            {files ? `${files.length} image(s) selected` : "Select up to 8 images"}
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={(e) => setFiles(e.target.files)}
              className="hidden"
            />
          </label>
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
          {form.formState.isSubmitting ? "Creating..." : "Create Product"}
        </button>
      </form>
    </div>
  );
}
