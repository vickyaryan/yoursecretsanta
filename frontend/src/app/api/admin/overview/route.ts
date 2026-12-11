import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [
      totalOrders,
      salesAgg,
      totalProducts,
      pendingReviews,
      recentOrders,
      customers,
    ] = await Promise.all([
      prisma.order.count(),
      prisma.order.aggregate({
        where: { orderStatus: { not: "CANCELLED" } },
        _sum: { totalAmount: true },
      }),
      prisma.product.count(),
      prisma.review.count({ where: { isApproved: false } }),
      prisma.order.findMany({
        take: 10,
        orderBy: { createdAt: "desc" },
        include: { items: true },
      }),
      prisma.user.findMany({
        where: { role: "CUSTOMER" },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          createdAt: true,
          _count: { select: { orders: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
    ]);

    return NextResponse.json({
      totalOrders,
      totalSales: salesAgg._sum.totalAmount || 0,
      totalProducts,
      pendingReviews,
      recentOrders,
      customers,
    });
  } catch {
    return NextResponse.json({ error: "Database unavailable." }, { status: 500 });
  }
}
