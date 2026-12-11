import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { productUpsertSchema } from "@/lib/validators";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const products = await prisma.product.findMany({
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ products });
  } catch {
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const parsed = productUpsertSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid product payload." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const product = await prisma.product.create({
      data: {
        title: d.title,
        slug: d.slug,
        sku: d.sku || null,
        shortDescription: d.shortDescription || null,
        description: d.description,
        specifications: d.specifications ?? undefined,
        price: d.price,
        compareAtPrice: d.compareAtPrice || null,
        stock: d.stock,
        categoryId: d.categoryId,
        isActive: d.isActive,
        isFeatured: d.isFeatured,
        isBestseller: d.isBestseller,
        isTrending: d.isTrending,
        tags: d.tags,
        seoTitle: d.seoTitle || null,
        seoDescription: d.seoDescription || null,
        images: {
          create: d.images,
        },
      },
      include: { images: true, category: true },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    console.error("Create product error:", err);
    return NextResponse.json({ error: "Unable to create product (slug/SKU may exist)." }, { status: 400 });
  }
}
