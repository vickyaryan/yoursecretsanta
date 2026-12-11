import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { productUpsertSchema } from "@/lib/validators";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = productUpsertSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const product = await prisma.$transaction(async (tx) => {
      if (d.images) {
        await tx.productImage.deleteMany({ where: { productId: id } });
      }
      return tx.product.update({
        where: { id },
        data: {
          ...(d.title !== undefined ? { title: d.title } : {}),
          ...(d.slug !== undefined ? { slug: d.slug } : {}),
          ...(d.sku !== undefined ? { sku: d.sku } : {}),
          ...(d.shortDescription !== undefined ? { shortDescription: d.shortDescription } : {}),
          ...(d.description !== undefined ? { description: d.description } : {}),
          ...(d.price !== undefined ? { price: d.price } : {}),
          ...(d.compareAtPrice !== undefined ? { compareAtPrice: d.compareAtPrice } : {}),
          ...(d.stock !== undefined ? { stock: d.stock } : {}),
          ...(d.categoryId !== undefined ? { categoryId: d.categoryId } : {}),
          ...(d.isActive !== undefined ? { isActive: d.isActive } : {}),
          ...(d.isFeatured !== undefined ? { isFeatured: d.isFeatured } : {}),
          ...(d.isBestseller !== undefined ? { isBestseller: d.isBestseller } : {}),
          ...(d.isTrending !== undefined ? { isTrending: d.isTrending } : {}),
          ...(d.tags !== undefined ? { tags: d.tags } : {}),
          ...(d.seoTitle !== undefined ? { seoTitle: d.seoTitle } : {}),
          ...(d.seoDescription !== undefined ? { seoDescription: d.seoDescription } : {}),
          ...(d.images ? { images: { create: d.images } } : {}),
        },
        include: { images: true, category: true },
      });
    });

    return NextResponse.json({ product });
  } catch {
    return NextResponse.json({ error: "Unable to update product." }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await params;
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json(
      { error: "Cannot delete product (it may be referenced by existing orders)." },
      { status: 400 }
    );
  }
}
