"use client";

import React from "react";
import {
  LayoutDashboard,
  Package,
  Truck,
  User,
  MapPin,
  Heart,
  Star,
  Tag,
  Bell,
  LifeBuoy,
  Shield,
} from "lucide-react";
import {
  DashboardProviders,
  useDashboardAuth,
} from "@/components/providers/DashboardAuthProvider";
import { DashboardShell, type NavItem } from "@/components/dashboard/DashboardShell";
import { AuthGateCard } from "@/components/dashboard/AuthGateCard";
import { TableSkeleton } from "@/components/dashboard/DashboardPrimitives";

const CUSTOMER_NAV: NavItem[] = [
  { label: "Overview", href: "/account", icon: LayoutDashboard },
  { label: "My Orders", href: "/account/orders", icon: Package },
  { label: "Track Order", href: "/account/track-order", icon: Truck },
  { label: "Profile", href: "/account/profile", icon: User },
  { label: "Addresses", href: "/account/addresses", icon: MapPin },
  { label: "Wishlist", href: "/account/wishlist", icon: Heart },
  { label: "My Reviews", href: "/account/reviews", icon: Star },
  { label: "Coupons", href: "/account/coupons", icon: Tag },
  { label: "Notifications", href: "/account/notifications", icon: Bell },
  { label: "Support", href: "/account/support", icon: LifeBuoy },
  { label: "Security", href: "/account/security", icon: Shield },
];

function AccountGate({ children }: { children: React.ReactNode }) {
  const { isLoading, isAuthenticated } = useDashboardAuth();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <TableSkeleton rows={6} />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthGateCard />;
  }

  return (
    <DashboardShell
      title="My Account"
      subtitle="Gifting Concierge"
      navItems={CUSTOMER_NAV}
      basePath="/account"
    >
      {children}
    </DashboardShell>
  );
}

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardProviders>
      <AccountGate>{children}</AccountGate>
    </DashboardProviders>
  );
}
