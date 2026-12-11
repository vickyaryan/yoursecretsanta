import type { MetadataRoute } from "next";
import { getAllActiveProducts, getCategories } from "@/lib/data/store";
import { getSiteUrl } from "@/lib/format";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const [products, categories] = await Promise.all([
    getAllActiveProducts(),
    getCategories(),
  ]);

  const staticRoutes = [
    "",
    "/collections",
    "/about",
    "/contact",
    "/faq",
    "/shipping-policy",
    "/return-refund-policy",
    "/privacy-policy",
    "/terms-and-conditions",
  ].map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1.0 : 0.7,
  }));

  const categoryRoutes = categories.map((c) => ({
    url: `${siteUrl}/collections/${c.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.85,
  }));

  const productRoutes = products.map((p) => ({
    url: `${siteUrl}/products/${p.slug}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: 0.9,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
