"use client";

import React, { useMemo, useRef } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { SlidersHorizontal, X, Search } from "lucide-react";
import type { CategoryDTO, ProductCardDTO } from "@/lib/data/store";
import { ProductCard } from "@/components/product/ProductCard";

const PAGE_SIZE = 12;

interface FilterControlsProps {
  categories: CategoryDTO[];
  activeCategorySlug?: string;
  maxPrice: number;
  tag: string;
  q: string;
  onNavigateCategory: (slug?: string) => void;
  onUpdateParam: (key: string, value: string | null) => void;
  onClearAll: () => void;
}

function FilterControls({
  categories,
  activeCategorySlug,
  maxPrice,
  tag,
  q,
  onNavigateCategory,
  onUpdateParam,
  onClearAll,
}: FilterControlsProps) {
  return (
    <div className="space-y-7">
      {/* Categories */}
      <div>
        <h3 className="font-serif text-lg font-semibold text-foreground">Categories</h3>
        <ul className="mt-3 space-y-2 text-sm">
          <li>
            <button
              type="button"
              onClick={() => onNavigateCategory(undefined)}
              className={`transition hover:text-burgundy ${
                !activeCategorySlug ? "font-semibold text-burgundy" : "text-taupe"
              }`}
            >
              All Gifts
            </button>
          </li>
          {categories.map((cat) => (
            <li key={cat.id}>
              <button
                type="button"
                onClick={() => onNavigateCategory(cat.slug)}
                className={`transition hover:text-burgundy ${
                  activeCategorySlug === cat.slug
                    ? "font-semibold text-burgundy"
                    : "text-taupe"
                }`}
              >
                {cat.name}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Price Budget */}
      <div>
        <h3 className="font-serif text-lg font-semibold text-foreground">Price Budget</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {[
            { label: "All Prices", val: "" },
            { label: "Under ₹499", val: "499" },
            { label: "Under ₹999", val: "999" },
            { label: "Under ₹1,499", val: "1499" },
          ].map((opt) => {
            const active = String(maxPrice || "") === opt.val;
            return (
              <button
                key={opt.label}
                type="button"
                onClick={() => onUpdateParam("maxPrice", opt.val || null)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? "border-burgundy bg-burgundy text-background"
                    : "border-border bg-surface text-foreground hover:border-burgundy"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Recipient / Occasion */}
      <div>
        <h3 className="font-serif text-lg font-semibold text-foreground">Occasion &amp; Recipient</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {[
            { label: "All", val: "" },
            { label: "For Him", val: "for-him" },
            { label: "For Her", val: "for-her" },
            { label: "Romantic", val: "romantic" },
            { label: "Birthday", val: "birthday" },
            { label: "Cute", val: "cute" },
          ].map((opt) => {
            const active = tag === opt.val;
            return (
              <button
                key={opt.label}
                type="button"
                onClick={() => onUpdateParam("tag", opt.val || null)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? "border-burgundy bg-burgundy text-background"
                    : "border-border bg-surface text-foreground hover:border-burgundy"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {(maxPrice > 0 || tag || q || activeCategorySlug) && (
        <button
          type="button"
          onClick={onClearAll}
          className="text-xs font-semibold text-burgundy underline underline-offset-4"
        >
          Clear All Filters
        </button>
      )}
    </div>
  );
}

export function CollectionCatalogueClient({
  products,
  categories,
  activeCategorySlug,
}: {
  products: ProductCardDTO[];
  categories: CategoryDTO[];
  activeCategorySlug?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const filterDialogRef = useRef<HTMLDialogElement>(null);

  const q = searchParams.get("q") || "";
  const maxPrice = Number(searchParams.get("maxPrice") || "0");
  const tag = searchParams.get("tag") || "";
  const sort = searchParams.get("sort") || "popular";
  const page = Math.max(1, Number(searchParams.get("page") || "1"));

  const updateParam = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (!value) {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    if (key !== "page") params.delete("page");
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const clearAllFilters = () => {
    router.push("/collections");
  };

  const filtered = useMemo(() => {
    let list = [...products];

    if (activeCategorySlug) {
      list = list.filter((p) => p.category.slug === activeCategorySlug);
    }
    if (q.trim()) {
      const needle = q.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(needle) ||
          (p.shortDescription || "").toLowerCase().includes(needle) ||
          p.description.toLowerCase().includes(needle) ||
          p.category.name.toLowerCase().includes(needle)
      );
    }
    if (maxPrice > 0) {
      list = list.filter((p) => p.price <= maxPrice);
    }
    if (tag) {
      list = list.filter((p) => p.tags.includes(tag));
    }

    if (sort === "price-asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (sort === "price-desc") {
      list.sort((a, b) => b.price - a.price);
    } else if (sort === "newest") {
      list.sort((a, b) => Number(b.isTrending) - Number(a.isTrending));
    } else {
      list.sort((a, b) => Number(b.isBestseller) - Number(a.isBestseller));
    }

    return list;
  }, [products, activeCategorySlug, q, maxPrice, tag, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleNavigateCategory = (slug?: string) => {
    router.push(slug ? `/collections/${slug}` : "/collections");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Toolbar */}
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => filterDialogRef.current?.showModal()}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4 text-burgundy" aria-hidden="true" />
            Filters
          </button>
          <p className="text-sm text-taupe">
            Showing <strong className="text-foreground">{filtered.length}</strong> curated gifts
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-taupe"
              aria-hidden="true"
            />
            <input
              type="search"
              value={q}
              onChange={(e) => updateParam("q", e.target.value || null)}
              placeholder="Filter by keyword..."
              aria-label="Filter products by keyword"
              className="w-48 rounded-full border border-border bg-surface py-2 pl-9 pr-4 text-sm text-foreground placeholder:text-taupe/70 focus:border-burgundy focus:outline-none sm:w-60"
            />
          </div>

          <label htmlFor="sort-select" className="visually-hidden">
            Sort gifts
          </label>
          <select
            id="sort-select"
            value={sort}
            onChange={(e) => updateParam("sort", e.target.value)}
            className="rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground focus:border-burgundy focus:outline-none"
          >
            <option value="popular">Sort: Popularity</option>
            <option value="newest">Sort: Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Main Grid + Sidebar */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-28 rounded-2xl border border-border bg-surface p-6">
            <FilterControls
              categories={categories}
              activeCategorySlug={activeCategorySlug}
              maxPrice={maxPrice}
              tag={tag}
              q={q}
              onNavigateCategory={handleNavigateCategory}
              onUpdateParam={updateParam}
              onClearAll={clearAllFilters}
            />
          </div>
        </aside>

        <div className="lg:col-span-9">
          {paginated.length === 0 ? (
            <div className="rounded-3xl border border-border bg-surface p-12 text-center">
              <h2 className="font-serif text-2xl font-semibold text-foreground">
                No matching gifts found
              </h2>
              <p className="mt-2 text-sm text-taupe">
                Try adjusting your price range or clearing filters to explore our full collection.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-6 rounded-full bg-burgundy px-6 py-2.5 text-sm font-semibold text-background"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3">
              {paginated.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <nav
              aria-label="Pagination"
              className="mt-10 flex items-center justify-center gap-2"
            >
              {Array.from({ length: totalPages }).map((_, idx) => {
                const p = idx + 1;
                const active = p === safePage;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => updateParam("page", p === 1 ? null : String(p))}
                    className={`h-10 w-10 rounded-full text-sm font-semibold transition ${
                      active
                        ? "bg-burgundy text-background"
                        : "border border-border bg-surface text-foreground hover:border-burgundy"
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer (<dialog>) */}
      <dialog
        ref={filterDialogRef}
        aria-label="Filter Gifts"
        className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-80 max-w-[85vw] border-r border-border bg-background p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-border pb-4">
          <h2 className="font-serif text-xl font-semibold text-foreground">Filter Gifts</h2>
          <button
            type="button"
            onClick={() => filterDialogRef.current?.close()}
            autoFocus
            className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-surface-muted"
            aria-label="Close filters"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="mt-6">
          <FilterControls
            categories={categories}
            activeCategorySlug={activeCategorySlug}
            maxPrice={maxPrice}
            tag={tag}
            q={q}
            onNavigateCategory={(slug) => {
              filterDialogRef.current?.close();
              handleNavigateCategory(slug);
            }}
            onUpdateParam={updateParam}
            onClearAll={() => {
              filterDialogRef.current?.close();
              clearAllFilters();
            }}
          />
        </div>
      </dialog>
    </div>
  );
}
