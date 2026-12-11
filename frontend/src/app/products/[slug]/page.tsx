import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import { getAllActiveProducts, getProductBySlug } from "@/lib/data/store";
import { getSiteUrl } from "@/lib/format";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return { title: "Product Not Found" };
  }

  const image = product.images[0]?.url || "/images/hero-gifting.svg";

  return {
    title: product.seoTitle || `${product.title} – Online Gift Shopping India`,
    description:
      product.seoDescription ||
      product.shortDescription ||
      product.description.slice(0, 155),
    alternates: {
      canonical: `/products/${product.slug}`,
    },
    openGraph: {
      title: product.seoTitle || product.title,
      description: product.shortDescription || product.description.slice(0, 155),
      images: [{ url: image, alt: product.title }],
    },
  };
}

async function ProductPageContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, allProducts] = await Promise.all([
    getProductBySlug(slug),
    getAllActiveProducts(),
  ]);

  if (!product) {
    notFound();
  }

  const related = allProducts.filter(
    (p) => p.id !== product.id && p.category.slug === product.category.slug
  );
  const relatedProducts =
    related.length >= 2
      ? related
      : allProducts.filter((p) => p.id !== product.id).slice(0, 4);

  const siteUrl = getSiteUrl();
  const primaryImage = product.images[0]?.url || "/images/hero-gifting.svg";

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: `${siteUrl}${primaryImage}`,
    url: `${siteUrl}/products/${product.slug}`,
    brand: {
      "@type": "Brand",
      name: "YourSecretSanta",
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: product.price,
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      url: `${siteUrl}/products/${product.slug}`,
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: product.category.name,
        item: `${siteUrl}/collections/${product.category.slug}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: product.title,
        item: `${siteUrl}/products/${product.slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="border-b border-border bg-surface-muted/40 py-3.5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-xs text-taupe">
            <Link href="/" className="hover:text-burgundy">
              Home
            </Link>{" "}
            /{" "}
            <Link
              href={`/collections/${product.category.slug}`}
              className="hover:text-burgundy"
            >
              {product.category.name}
            </Link>{" "}
            / <span className="font-medium text-foreground">{product.title}</span>
          </nav>
        </div>
      </div>

      <ProductDetailClient product={product} relatedProducts={relatedProducts} />
    </>
  );
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-taupe">
          Loading gift details...
        </div>
      }
    >
      <ProductPageContent params={params} />
    </Suspense>
  );
}
