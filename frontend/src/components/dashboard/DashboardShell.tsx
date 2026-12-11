"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Bell,
  LogOut,
  User as UserIcon,
  Gift,
} from "lucide-react";
import { useDashboardAuth } from "@/components/providers/DashboardAuthProvider";

export interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles?: string[];
}

function SidebarContent({
  title,
  subtitle,
  basePath,
  visibleNav,
  pathname,
  collapsed,
  isMobile = false,
  onToggleCollapse,
  onCloseMobile,
  onLogout,
}: {
  title: string;
  subtitle: string;
  basePath: string;
  visibleNav: NavItem[];
  pathname: string;
  collapsed: boolean;
  isMobile?: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
  onLogout: () => void;
}) {
  return (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex items-center justify-between border-b border-border px-4 py-4">
          <Link
            href={basePath}
            className="flex items-center gap-2.5 overflow-hidden"
            onClick={() => isMobile && onCloseMobile()}
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-burgundy text-gold">
              <Gift className="h-4 w-4" aria-hidden="true" />
            </span>
            {(!collapsed || isMobile) && (
              <div className="min-w-0">
                <p className="truncate font-serif text-lg font-semibold text-foreground">
                  {title}
                </p>
                <p className="truncate text-[10px] font-medium uppercase tracking-widest text-taupe">
                  {subtitle}
                </p>
              </div>
            )}
          </Link>

          {!isMobile ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="hidden h-7 w-7 items-center justify-center rounded-full border border-border text-taupe hover:bg-surface-muted lg:inline-flex"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? (
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={onCloseMobile}
              autoFocus
              className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-surface-muted"
              aria-label="Close navigation"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <nav className="mt-3 space-y-1 px-2.5" aria-label={`${title} navigation`}>
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === basePath
                ? pathname === basePath
                : pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => isMobile && onCloseMobile()}
                title={collapsed && !isMobile ? item.label : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-burgundy text-background shadow-xs"
                    : "text-foreground/80 hover:bg-surface-muted hover:text-burgundy"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${active ? "text-gold-soft" : "text-taupe"}`}
                  aria-hidden="true"
                />
                {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-border p-3">
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-taupe transition hover:bg-red-50 hover:text-red-700"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          {(!collapsed || isMobile) && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );
}

export function DashboardShell({
  title,
  subtitle,
  navItems,
  basePath,
  children,
}: {
  title: string;
  subtitle: string;
  navItems: NavItem[];
  basePath: "/account" | "/admin";
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user, role, logout } = useDashboardAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const mobileDrawerRef = useRef<HTMLDialogElement>(null);

  const visibleNav = navItems.filter(
    (item) => !item.roles || (role && item.roles.includes(role))
  );

  const segments = pathname.split("/").filter(Boolean);

  return (
    <div className="min-h-[calc(100vh-7rem)] bg-background">
      <div className="mx-auto flex max-w-[1440px]">
        {/* Desktop Sidebar */}
        <aside
          className={`hidden shrink-0 border-r border-border bg-surface transition-all duration-300 lg:block ${
            collapsed ? "w-18" : "w-64"
          }`}
        >
          <div className="sticky top-20 h-[calc(100vh-5rem)] overflow-y-auto">
            <SidebarContent
              title={title}
              subtitle={subtitle}
              basePath={basePath}
              visibleNav={visibleNav}
              pathname={pathname}
              collapsed={collapsed}
              onToggleCollapse={() => setCollapsed((c) => !c)}
              onCloseMobile={() => mobileDrawerRef.current?.close()}
              onLogout={() => void logout()}
            />
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Dashboard Topbar */}
          <div className="flex items-center justify-between gap-4 border-b border-border bg-surface/80 px-4 py-3.5 backdrop-blur-xs sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => mobileDrawerRef.current?.showModal()}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-foreground lg:hidden"
                aria-label="Open dashboard menu"
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </button>

              <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-taupe">
                <Link href="/" className="hover:text-burgundy">
                  Store
                </Link>
                {segments.map((seg, i) => {
                  const href = "/" + segments.slice(0, i + 1).join("/");
                  const isLast = i === segments.length - 1;
                  return (
                    <React.Fragment key={href}>
                      <span>/</span>
                      {isLast ? (
                        <span className="font-semibold capitalize text-foreground">
                          {seg.replace(/-/g, " ")}
                        </span>
                      ) : (
                        <Link href={href} className="capitalize hover:text-burgundy">
                          {seg.replace(/-/g, " ")}
                        </Link>
                      )}
                    </React.Fragment>
                  );
                })}
              </nav>
            </div>

            <div className="relative flex items-center gap-2.5">
              {/* Notification Bell */}
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileOpen(false);
                }}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-foreground hover:border-burgundy"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
              </button>

              {notifOpen && (
                <div className="absolute right-12 top-11 z-30 w-72 rounded-2xl border border-border bg-surface p-4 shadow-xl">
                  <p className="font-serif text-base font-semibold text-foreground">
                    Notification Center
                  </p>
                  <p className="mt-1 text-xs text-taupe">
                    View order, payment, and shipment alerts in your notifications feed.
                  </p>
                  <Link
                    href={basePath === "/account" ? "/account/notifications" : "/admin/audit-logs"}
                    onClick={() => setNotifOpen(false)}
                    className="mt-3 inline-block text-xs font-semibold text-burgundy hover:underline"
                  >
                    Open Full Feed →
                  </Link>
                </div>
              )}

              {/* Profile Menu */}
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:border-burgundy"
              >
                <UserIcon className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
                <span className="hidden max-w-28 truncate sm:inline">
                  {user?.name || "Account"}
                </span>
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-11 z-30 w-56 rounded-2xl border border-border bg-surface p-3 shadow-xl">
                  <div className="border-b border-border pb-2.5">
                    <p className="truncate text-xs font-semibold text-foreground">{user?.name}</p>
                    <p className="truncate text-[11px] text-taupe">{user?.email}</p>
                    <span className="mt-1 inline-block rounded-full bg-surface-muted px-2 py-0.5 text-[10px] font-bold uppercase text-burgundy">
                      {role}
                    </span>
                  </div>
                  <div className="mt-2 space-y-1 text-xs">
                    <Link
                      href={basePath === "/account" ? "/account/profile" : "/admin/settings"}
                      onClick={() => setProfileOpen(false)}
                      className="block rounded-lg px-2.5 py-1.5 hover:bg-surface-muted"
                    >
                      {basePath === "/account" ? "My Profile" : "Store Settings"}
                    </Link>
                    <button
                      type="button"
                      onClick={() => void logout()}
                      className="block w-full rounded-lg px-2.5 py-1.5 text-left text-red-700 hover:bg-red-50"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="flex-1 p-4 sm:p-6 lg:p-8"
          >
            {children}
          </motion.div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <dialog
        ref={mobileDrawerRef}
        aria-label="Dashboard Navigation"
        className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-72 max-w-[85vw] border-r border-border bg-surface p-0 shadow-2xl"
      >
        <SidebarContent
          title={title}
          subtitle={subtitle}
          basePath={basePath}
          visibleNav={visibleNav}
          pathname={pathname}
          collapsed={collapsed}
          isMobile
          onToggleCollapse={() => setCollapsed((c) => !c)}
          onCloseMobile={() => mobileDrawerRef.current?.close()}
          onLogout={() => void logout()}
        />
      </dialog>
    </div>
  );
}
