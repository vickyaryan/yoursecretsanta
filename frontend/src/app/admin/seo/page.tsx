"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Globe, Plus } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { TableSkeleton } from "@/components/dashboard/DashboardPrimitives";

export default function AdminSeoPage() {
  const queryClient = useQueryClient();
  const [source, setSource] = useState("");
  const [destination, setDestination] = useState("");

  const sitemapQuery = useQuery({
    queryKey: ["admin", "seo-sitemap"],
    queryFn: ({ signal }) =>
      apiClient.get<{
        products: { slug: string; updatedAt: string }[];
        categories: { slug: string; updatedAt: string }[];
        collections: { slug: string; updatedAt: string }[];
      }>("/seo/sitemap", signal),
  });

  const redirectsQuery = useQuery({
    queryKey: ["admin", "seo-redirects"],
    queryFn: ({ signal }) =>
      apiClient.get<{ id: string; source: string; destination: string }[]>(
        "/seo/redirects",
        signal
      ),
  });

  const createRedirect = useMutation({
    mutationFn: () =>
      apiClient.post("/seo/redirects", { source, destination, permanent: true }),
    onSuccess: () => {
      setSource("");
      setDestination("");
      void queryClient.invalidateQueries({ queryKey: ["admin", "seo-redirects"] });
    },
  });

  if (sitemapQuery.isLoading) return <TableSkeleton rows={5} />;

  const sm = sitemapQuery.data?.data;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-foreground">
          SEO &amp; Redirect Manager
        </h1>
        <p className="text-sm text-taupe">
          Monitor indexed sitemap URLs and manage 301 canonical redirects.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-surface p-5">
          <p className="text-xs font-semibold uppercase text-taupe">Indexed Products</p>
          <p className="mt-1 font-serif text-3xl font-bold text-burgundy">
            {sm?.products.length ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5">
          <p className="text-xs font-semibold uppercase text-taupe">Indexed Categories</p>
          <p className="mt-1 font-serif text-3xl font-bold text-foreground">
            {sm?.categories.length ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5">
          <p className="text-xs font-semibold uppercase text-taupe">Indexed Collections</p>
          <p className="mt-1 font-serif text-3xl font-bold text-foreground">
            {sm?.collections.length ?? 0}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createRedirect.mutate();
          }}
          className="space-y-4 rounded-3xl border border-border bg-surface p-6 lg:col-span-5"
        >
          <h2 className="flex items-center gap-2 font-serif text-xl font-semibold">
            <Plus className="h-4 w-4 text-burgundy" aria-hidden="true" />
            Add 301 Redirect
          </h2>
          <input
            type="text"
            required
            placeholder="Source path (e.g. /old-rose)"
            value={source}
            onChange={(e) => setSource(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Destination path (e.g. /products/golden-rose)"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={createRedirect.isPending}
            className="rounded-full bg-burgundy px-6 py-2.5 text-xs font-semibold text-background"
          >
            Create Redirect
          </button>
        </form>

        <div className="rounded-3xl border border-border bg-surface p-6 lg:col-span-7">
          <h2 className="flex items-center gap-2 font-serif text-xl font-semibold">
            <Globe className="h-5 w-5 text-burgundy" aria-hidden="true" />
            Active Redirect Rules
          </h2>
          <ul className="mt-4 divide-y divide-border text-sm">
            {(redirectsQuery.data?.data || []).map((r) => (
              <li key={r.id} className="flex justify-between py-2.5">
                <span className="font-mono text-xs text-taupe">{r.source}</span>
                <span className="font-mono text-xs font-semibold text-burgundy">
                  → {r.destination}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
