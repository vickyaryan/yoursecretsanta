"use client";

import React from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Layers,
  Boxes,
  ShoppingCart,
  Users,
  CreditCard,
  RotateCcw,
  Tag,
  MessageSquare,
  Image as ImageIcon,
  Truck,
  BarChart3,
  Globe,
  UserCog,
  Settings,
  ClipboardList,
  ShieldAlert,
} from "lucide-react";
import {
  DashboardProviders,
  useDashboardAuth,
} from "@/components/providers/DashboardAuthProvider";
import { DashboardShell, type NavItem } from "@/components/dashboard/DashboardShell";
import { AuthGateCard } from "@/components/dashboard/AuthGateCard";
import { TableSkeleton } from "@/components/dashboard/DashboardPrimitives";

const ADMIN_NAV: NavItem[] = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  {
    label: "Products",
    href: "/admin/products",
    icon: Package,
    roles: ["SUPER_ADMIN", "ADMIN", "PRODUCT_MANAGER"],
  },
  {
    label: "Categories",
    href: "/admin/categories",
    icon: FolderTree,
    roles: ["SUPER_ADMIN", "ADMIN", "PRODUCT_MANAGER"],
  },
  {
    label: "Collections",
    href: "/admin/collections",
    icon: Layers,
    roles: ["SUPER_ADMIN", "ADMIN", "PRODUCT_MANAGER"],
  },
  {
    label: "Inventory",
    href: "/admin/inventory",
    icon: Boxes,
    roles: ["SUPER_ADMIN", "ADMIN", "PRODUCT_MANAGER"],
  },
  {
    label: "Orders",
    href: "/admin/orders",
    icon: ShoppingCart,
    roles: ["SUPER_ADMIN", "ADMIN", "ORDER_MANAGER"],
  },
  {
    label: "Customers",
    href: "/admin/customers",
    icon: Users,
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    label: "Payments",
    href: "/admin/payments",
    icon: CreditCard,
    roles: ["SUPER_ADMIN", "ADMIN", "ORDER_MANAGER"],
  },
  {
    label: "Refunds",
    href: "/admin/refunds",
    icon: RotateCcw,
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    label: "Coupons",
    href: "/admin/coupons",
    icon: Tag,
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    label: "Reviews",
    href: "/admin/reviews",
    icon: MessageSquare,
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    label: "Homepage Banners",
    href: "/admin/banners",
    icon: ImageIcon,
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    label: "Shipping",
    href: "/admin/shipping",
    icon: Truck,
    roles: ["SUPER_ADMIN", "ADMIN", "ORDER_MANAGER"],
  },
  {
    label: "Analytics",
    href: "/admin/analytics",
    icon: BarChart3,
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    label: "SEO Manager",
    href: "/admin/seo",
    icon: Globe,
    roles: ["SUPER_ADMIN", "ADMIN", "PRODUCT_MANAGER"],
  },
  {
    label: "Staff & Roles",
    href: "/admin/staff",
    icon: UserCog,
    roles: ["SUPER_ADMIN"],
  },
  {
    label: "Settings",
    href: "/admin/settings",
    icon: Settings,
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    label: "Audit Logs",
    href: "/admin/audit-logs",
    icon: ClipboardList,
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
];

function AdminGate({ children }: { children: React.ReactNode }) {
  const { isLoading, isAuthenticated, isAdmin, logout } = useDashboardAuth();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <TableSkeleton rows={6} />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthGateCard adminOnly />;
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="rounded-3xl border border-border bg-surface p-10 shadow-sm">
          <ShieldAlert className="mx-auto h-12 w-12 text-burgundy" aria-hidden="true" />
          <h1 className="mt-4 font-serif text-3xl font-semibold text-foreground">
            Administrator Access Required
          </h1>
          <p className="mt-2 text-sm text-taupe">
            Your account does not have staff privileges. Please sign in with an authorized
            administrator account.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/account"
              className="rounded-full border border-border px-6 py-2.5 text-xs font-semibold text-foreground"
            >
              Customer Account
            </Link>
            <button
              type="button"
              onClick={() => void logout()}
              className="rounded-full bg-burgundy px-6 py-2.5 text-xs font-semibold text-background"
            >
              Switch Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <DashboardShell
      title="Admin Suite"
      subtitle="YourSecretSanta"
      navItems={ADMIN_NAV}
      basePath="/admin"
    >
      {children}
    </DashboardShell>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardProviders>
      <AdminGate>{children}</AdminGate>
    </DashboardProviders>
  );
}
