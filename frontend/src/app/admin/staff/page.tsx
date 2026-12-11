"use client";

import React from "react";
import { ShieldCheck } from "lucide-react";
import { useDashboardAuth } from "@/components/providers/DashboardAuthProvider";

const ROLE_MATRIX = [
  {
    role: "SUPER_ADMIN",
    desc: "Full unrestricted access across store, staff, billing, settings, and audit logs.",
    permissions: ["All Permissions", "Staff & Role Governance", "Refunds & Settings"],
  },
  {
    role: "ADMIN",
    desc: "Day-to-day store operations, orders, products, coupons, reviews, and analytics.",
    permissions: ["Products & Categories", "Orders & Refunds", "Coupons, Banners & SEO"],
  },
  {
    role: "PRODUCT_MANAGER",
    desc: "Catalogue, inventory, collections, and SEO metadata management.",
    permissions: ["Create/Edit Products", "Upload Images", "Adjust Inventory & SEO"],
  },
  {
    role: "ORDER_MANAGER",
    desc: "Order fulfillment, shipment tracking, and payment status monitoring.",
    permissions: ["View All Orders", "Update Order Status", "Manage Shipments"],
  },
];

export default function AdminStaffPage() {
  const { role } = useDashboardAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-foreground">
          Staff &amp; Role-Based Access Control
        </h1>
        <p className="text-sm text-taupe">
          Your active role: <strong className="text-burgundy">{role}</strong>. Permissions
          are enforced server-side on every NestJS route.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {ROLE_MATRIX.map((r) => (
          <div
            key={r.role}
            className="rounded-3xl border border-border bg-surface p-6 shadow-xs"
          >
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-burgundy" aria-hidden="true" />
              <h2 className="font-serif text-xl font-semibold text-foreground">
                {r.role}
              </h2>
            </div>
            <p className="mt-2 text-sm text-taupe">{r.desc}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {r.permissions.map((p) => (
                <li
                  key={p}
                  className="rounded-full bg-surface-muted px-3 py-1 text-xs font-medium text-foreground"
                >
                  {p}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
