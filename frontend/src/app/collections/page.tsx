import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { getAllActiveProducts, getCategories } from "@/lib/data/store";
import { getSiteUrl } from "@/lib/format";
import { CollectionCatalogueClient } from "@/components/catalogue/CollectionCatalogueClient";

export const metadata: Metadata = {
  title: "All Curated Gifts & Keepsakes",
  description:
    "Browse our complete collection of romantic gifts, birthday surprises, cute plush toys, and affordable gifts under ₹499 & ₹999 in India.",
  alternates: {
    canonical: "/collections",
  },
};

async function CollectionsContent() {
  const [products, categories] = await Promise.all([
    getAllActiveProducts(),
    getCategories(),
  ]);

  return (
    <CollectionCatalogueClient products={products} categories={categories} />
  );
}

export default function CollectionsPage() {
  const siteUrl = getSiteUrl();
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "All Gifts", item: `${siteUrl}/collections` },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <section className="border-b border-border bg-surface-muted/50 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-xs text-taupe">
            <Link href="/" className="hover:text-burgundy">
              Home
            </Link>{" "}
            / <span className="text-foreground">All Gifts</span>
          </nav>
          <h1 className="mt-3 font-serif text-4xl font-semibold text-foreground sm:text-5xl">
            Curated Gift Collection
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-taupe sm:text-base">
            Explore thoughtfully chosen keepsakes, romantic tokens, and birthday gifts
            crafted for unforgettable moments across India.
          </p>
        </div>
      </section>

      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-taupe">
            Loading curated gifts...
          </div>
        }
      >
        <CollectionsContent />
      </Suspense>
    </>
  );
}
