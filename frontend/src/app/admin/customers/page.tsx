"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import type { AdminCustomerRow } from "@/lib/api-types";
import { TableSkeleton, ErrorState } from "@/components/dashboard/DashboardPrimitives";

export default function AdminCustomersPage() {
  const [search, setSearch] = useState("");
  const customersQuery = useQuery({
    queryKey: ["admin", "customers"],
    queryFn: ({ signal }) =>
      apiClient.get<AdminCustomerRow[]>("/admin/customers", signal),
  });

  const filtered = useMemo(() => {
    const list = customersQuery.data?.data || [];
    if (!search.trim()) return list;
    const q = search.trim().toLowerCase();
    return list.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.phone || "").includes(q)
    );
  }, [customersQuery.data, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-3xl font-semibold text-foreground">
          Customer Directory
        </h1>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-taupe"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers..."
            className="rounded-full border border-border bg-surface py-2 pl-9 pr-4 text-xs"
          />
        </div>
      </div>

      {customersQuery.isLoading ? (
        <TableSkeleton rows={5} />
      ) : customersQuery.isError ? (
        <ErrorState
          message="Could not load customers."
          onRetry={() => void customersQuery.refetch()}
        />
      ) : (
        <div className="overflow-hidden rounded-3xl border border-border bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-muted/50 text-xs uppercase text-taupe">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Orders</th>
                  <th className="px-4 py-3 text-right">Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-3 font-semibold">{c.name}</td>
                    <td className="px-4 py-3 text-taupe">{c.email}</td>
                    <td className="px-4 py-3 text-taupe">{c.phone || "—"}</td>
                    <td className="px-4 py-3 font-semibold">{c._count.orders}</td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/customers/${c.id}`}
                        className="text-xs font-semibold text-burgundy hover:underline"
                      >
                        View →
                      </Link>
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
