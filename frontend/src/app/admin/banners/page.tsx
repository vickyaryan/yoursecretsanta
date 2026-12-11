"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import type { ApiBanner } from "@/lib/api-types";
import { TableSkeleton } from "@/components/dashboard/DashboardPrimitives";

export default function AdminBannersPage() {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [ctaText, setCtaText] = useState("Shop Now");
  const [ctaHref, setCtaHref] = useState("/collections");
  const [placement, setPlacement] = useState("HERO");

  const bannersQuery = useQuery({
    queryKey: ["admin", "banners"],
    queryFn: ({ signal }) => apiClient.get<ApiBanner[]>("/banners", signal),
  });

  const createMut = useMutation({
    mutationFn: () =>
      apiClient.post("/banners", {
        title,
        subtitle: subtitle || undefined,
        ctaText: ctaText || undefined,
        ctaHref: ctaHref || undefined,
        placement,
      }),
    onSuccess: () => {
      setTitle("");
      setSubtitle("");
      void queryClient.invalidateQueries({ queryKey: ["admin", "banners"] });
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/banners/${id}`),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: ["admin", "banners"] }),
  });

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-semibold text-foreground">
        Homepage Banners &amp; Merchandising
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
            Add Banner
          </h2>
          <input
            type="text"
            required
            placeholder="Banner Headline"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Subtitle"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="CTA Text"
              value={ctaText}
              onChange={(e) => setCtaText(e.target.value)}
              className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
            />
            <select
              value={placement}
              onChange={(e) => setPlacement(e.target.value)}
              className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
            >
              <option value="HERO">HERO</option>
              <option value="PROMO">PROMO</option>
              <option value="ANNOUNCEMENT">ANNOUNCEMENT</option>
            </select>
          </div>
          <input
            type="text"
            placeholder="CTA Link (/collections)"
            value={ctaHref}
            onChange={(e) => setCtaHref(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={createMut.isPending}
            className="rounded-full bg-burgundy px-6 py-2.5 text-xs font-semibold text-background"
          >
            Save Banner
          </button>
        </form>

        <div className="rounded-3xl border border-border bg-surface p-6 lg:col-span-7">
          {bannersQuery.isLoading ? (
            <TableSkeleton rows={4} />
          ) : (
            <ul className="divide-y divide-border text-sm">
              {(bannersQuery.data?.data || []).map((b) => (
                <li key={b.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-semibold text-foreground">{b.title}</p>
                    <p className="text-xs text-taupe">
                      {b.placement} • {b.ctaHref || "/"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteMut.mutate(b.id)}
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
