"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { ClipboardList } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import type { AdminActivityLog } from "@/lib/api-types";
import { EmptyState, TableSkeleton } from "@/components/dashboard/DashboardPrimitives";

export default function AdminAuditLogsPage() {
  const logsQuery = useQuery({
    queryKey: ["admin", "activities"],
    queryFn: ({ signal }) =>
      apiClient.get<AdminActivityLog[]>("/admin/activities", signal),
  });

  const logs = logsQuery.data?.data || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-foreground">
          Admin Audit Logs
        </h1>
        <p className="text-sm text-taupe">
          Immutable, read-only record of sensitive administrative actions.
        </p>
      </div>

      {logsQuery.isLoading ? (
        <TableSkeleton rows={6} />
      ) : logs.length === 0 ? (
        <EmptyState
          title="No audit events recorded yet"
          description="Inventory adjustments, refunds, and settings updates will appear here."
        />
      ) : (
        <div className="overflow-hidden rounded-3xl border border-border bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-muted/50 text-xs uppercase text-taupe">
                <tr>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Admin</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Target</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-4 py-3 text-xs text-taupe">
                      {new Date(log.createdAt).toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3 font-medium">
                      {log.admin.name} ({log.admin.email})
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-2.5 py-0.5 text-xs font-semibold text-burgundy">
                        <ClipboardList className="h-3 w-3" aria-hidden="true" />
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-taupe">
                      {log.target || "—"}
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
