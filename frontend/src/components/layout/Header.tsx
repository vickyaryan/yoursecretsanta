"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  Gift,
  ChevronRight,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";

const NAV_LINKS = [
  { label: "All Gifts", href: "/collections" },
  { label: "Romantic", href: "/collections/romantic-gifts" },
  { label: "Birthday", href: "/collections/birthday-gifts" },
  { label: "Under ₹499", href: "/collections?maxPrice=499" },
  { label: "Under ₹999", href: "/collections?maxPrice=999" },
  { label: "For Him", href: "/collections?tag=for-him" },
  { label: "For Her", href: "/collections?tag=for-her" },
  { label: "About", href: "/about" },
];

export function Header() {
  const { cartCount, wishlist, openCart } = useStore();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const mobileDialogRef = useRef<HTMLDialogElement>(null);
  const router = useRouter();

  const openMobileMenu = () => {
    mobileDialogRef.current?.showModal();
  };

  const closeMobileMenu = () => {
    mobileDialogRef.current?.close();
  };

  useEffect(() => {
    const dialog = mobileDialogRef.current;
    if (!dialog) return;
    const handleClick = (e: MouseEvent) => {
      if (e.target === dialog) dialog.close();
    };
    dialog.addEventListener("click", handleClick);
    return () => dialog.removeEventListener("click", handleClick);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearchOpen(false);
    router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:h-20 sm:px-6 lg:px-8">
        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={openMobileMenu}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground transition hover:bg-surface-muted lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* Brand Wordmark */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 focus:outline-none"
          aria-label="YourSecretSanta Home"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-burgundy text-gold shadow-sm transition-transform duration-300 group-hover:scale-105">
            <Gift className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <div className="flex flex-col">
            <span className="font-serif text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              YourSecretSanta
            </span>
            <span className="hidden text-[10px] font-medium uppercase tracking-[0.22em] text-taupe sm:block">
              Curated Indian Gifting
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-foreground/85 transition hover:text-burgundy"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Action Icons */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground transition hover:bg-surface-muted"
            aria-label="Search gifts"
            aria-expanded={searchOpen}
          >
            <Search className="h-5 w-5" aria-hidden="true" />
          </button>

          <Link
            href="/wishlist"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground transition hover:bg-surface-muted"
            aria-label={`Wishlist (${wishlist.length} items)`}
          >
            <Heart className="h-5 w-5" aria-hidden="true" />
            {wishlist.length > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-foreground">
                {wishlist.length}
              </span>
            )}
          </Link>

          <Link
            href="/account"
            className="hidden h-10 w-10 items-center justify-center rounded-full text-foreground transition hover:bg-surface-muted sm:inline-flex"
            aria-label="My Account"
          >
            <User className="h-5 w-5" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={openCart}
            className="relative inline-flex h-10 items-center gap-2 rounded-full bg-burgundy px-3.5 text-sm font-medium text-background shadow-sm transition hover:bg-burgundy-dark"
            aria-label={`Shopping bag (${cartCount} items)`}
          >
            <ShoppingBag className="h-4 w-4 text-gold-soft" aria-hidden="true" />
            <span className="hidden sm:inline">Bag</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1.5 text-xs font-bold text-foreground">
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-border bg-surface px-4 py-3 sm:px-6">
          <form
            onSubmit={handleSearchSubmit}
            className="mx-auto flex max-w-2xl items-center gap-2"
            role="search"
          >
            <label htmlFor="header-search-input" className="visually-hidden">
              Search gifts
            </label>
            <input
              id="header-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for Golden Rose, Glowing Panda, Couple Gifts..."
              autoFocus
              className="w-full rounded-full border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-taupe/70 focus:border-burgundy focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 rounded-full bg-burgundy px-5 py-2.5 text-sm font-medium text-background transition hover:bg-burgundy-dark"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-taupe hover:bg-surface-muted"
              aria-label="Close search"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      )}

      {/* Native Accessible Mobile Navigation Drawer */}
      <dialog
        ref={mobileDialogRef}
        aria-label="Mobile Navigation"
        className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-80 max-w-[85vw] border-r border-border bg-background p-0 shadow-2xl"
      >
        <div className="flex h-full flex-col justify-between p-6">
          <div>
            <div className="flex items-center justify-between border-b border-border pb-4">
              <span className="font-serif text-xl font-semibold text-foreground">
                YourSecretSanta
              </span>
              <button
                type="button"
                onClick={closeMobileMenu}
                autoFocus
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-foreground hover:bg-surface-muted"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <nav className="mt-6 flex flex-col gap-1" aria-label="Mobile menu links">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMobileMenu}
                  className="flex items-center justify-between rounded-xl px-3 py-3 text-base font-medium text-foreground transition hover:bg-surface-muted"
                >
                  <span>{link.label}</span>
                  <ChevronRight className="h-4 w-4 text-taupe" aria-hidden="true" />
                </Link>
              ))}
            </nav>
          </div>
          <div className="border-t border-border pt-4">
            <div className="flex flex-col gap-2">
              <Link
                href="/account"
                onClick={closeMobileMenu}
                className="flex items-center justify-center gap-2 rounded-full border border-border bg-surface px-4 py-2.5 text-sm font-medium text-foreground"
              >
                <User className="h-4 w-4" aria-hidden="true" />
                My Account & Orders
              </Link>
              <Link
                href="/contact"
                onClick={closeMobileMenu}
                className="text-center text-xs text-taupe hover:text-burgundy"
              >
                Need help? Contact Concierge
              </Link>
            </div>
          </div>
        </div>
      </dialog>
    </header>
  );
}
