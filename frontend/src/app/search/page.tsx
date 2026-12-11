import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { getAllActiveProducts, getCategories } from "@/lib/data/store";
import { CollectionCatalogueClient } from "@/components/catalogue/CollectionCatalogueClient";

export const metadata: Metadata = {
  title: "Search Gifts",
  description:
    "Search our curated Indian gifting boutique for romantic gifts, birthday keepsakes, lamps, mugs, and plush companions.",
  alternates: {
    canonical: "/search",
  },
  robots: {
    index: false,
    follow: true,
  },
};

async function SearchResultsContent() {
  const [products, categories] = await Promise.all([
    getAllActiveProducts(),
    getCategories(),
  ]);
  return <CollectionCatalogueClient products={products} categories={categories} />;
}

export default function SearchPage() {
  return (
    <>
      <section className="border-b border-border bg-surface-muted/50 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-xs text-taupe">
            <Link href="/" className="hover:text-burgundy">
              Home
            </Link>{" "}
            / <span className="text-foreground">Search</span>
          </nav>
          <h1 className="mt-3 font-serif text-3xl font-semibold text-foreground sm:text-4xl">
            Search Our Gift Boutique
          </h1>
        </div>
      </section>

      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-taupe">
            Searching gifts...
          </div>
        }
      >
        <SearchResultsContent />
      </Suspense>
    </>
  );
}
