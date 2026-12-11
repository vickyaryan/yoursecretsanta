import { NextResponse } from "next/server";
import { getAllActiveProducts } from "@/lib/data/store";
import { getSiteUrl } from "@/lib/format";

export async function GET() {
  const siteUrl = getSiteUrl();
  const products = await getAllActiveProducts();

  const urls = products
    .map(
      (p) => `
  <url>
    <loc>${siteUrl}/products/${p.slug}</loc>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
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
