import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/format";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api/", "/checkout", "/cart", "/account"],
      },
    ],
    sitemap: [
      `${siteUrl}/sitemap.xml`,
      `${siteUrl}/sitemap-products.xml`,
      `${siteUrl}/sitemap-categories.xml`,
    ],
  };
}
