import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/format";

const DISALLOWED = ["/admin", "/api/", "/checkout", "/cart", "/account"];

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: DISALLOWED,
      },
      {
        userAgent: [
          "Googlebot",
          "Bingbot",
          "GPTBot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "ClaudeBot",
          "PerplexityBot",
          "Google-Extended",
          "Applebot-Extended",
        ],
        allow: ["/", "/collections", "/products", "/faq", "/about", "/llms.txt", "/llms-full.txt"],
        disallow: DISALLOWED,
      },
    ],
    sitemap: [
      `${siteUrl}/sitemap.xml`,
      `${siteUrl}/sitemap-products.xml`,
      `${siteUrl}/sitemap-categories.xml`,
    ],
  };
}
