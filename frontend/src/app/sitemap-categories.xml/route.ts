import { NextResponse } from "next/server";
import { getCategories } from "@/lib/data/store";
import { getSiteUrl } from "@/lib/format";

export async function GET() {
  const siteUrl = getSiteUrl();
  const categories = await getCategories();

  const urls = categories
    .map(
      (c) => `
  <url>
    <loc>${siteUrl}/collections/${c.slug}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.85</priority>
  </url>`
    )
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}
</urlset>`;

  return new NextResponse(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
