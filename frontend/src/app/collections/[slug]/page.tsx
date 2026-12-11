import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import { getAllActiveProducts, getCategories } from "@/lib/data/store";
import { getSiteUrl } from "@/lib/format";
import { CollectionCatalogueClient } from "@/components/catalogue/CollectionCatalogueClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const categories = await getCategories();
  const category = categories.find((c) => c.slug === slug);

  if (!category) {
    return { title: "Collection Not Found" };
  }

  return {
    title: category.seoTitle || `${category.name} Online India`,
    description:
      category.seoDescription ||
      category.description ||
      `Shop curated ${category.name} online in India at YourSecretSanta.`,
    alternates: {
      canonical: `/collections/${category.slug}`,
    },
  };
}

async function CategoryPageContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [products, categories] = await Promise.all([
    getAllActiveProducts(),
    getCategories(),
  ]);
  const category = categories.find((c) => c.slug === slug);

  if (!category) {
    notFound();
  }

  const siteUrl = getSiteUrl();
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "Collections", item: `${siteUrl}/collections` },
      {
        "@type": "ListItem",
        position: 3,
        name: category.name,
        item: `${siteUrl}/collections/${category.slug}`,
      },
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
            /{" "}
            <Link href="/collections" className="hover:text-burgundy">
              Collections
            </Link>{" "}
            / <span className="text-foreground">{category.name}</span>
          </nav>
          <h1 className="mt-3 font-serif text-4xl font-semibold text-foreground sm:text-5xl">
            {category.name}
          </h1>
          {category.description && (
            <p className="mt-3 max-w-2xl text-sm text-taupe sm:text-base">
              {category.description}
            </p>
          )}
        </div>
      </section>

      <CollectionCatalogueClient
        products={products}
        categories={categories}
        activeCategorySlug={slug}
      />
    </>
  );
}

export default function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-taupe">
          Loading collection...
        </div>
      }
    >
      <CategoryPageContent params={params} />
    </Suspense>
  );
}
