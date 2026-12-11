import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { bannerUpsertSchema } from "@/lib/validators";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [banners, settings, redirects] = await Promise.all([
    prisma.banner.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.siteSetting.findMany(),
    prisma.redirectRule.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  return NextResponse.json({ banners, settings, redirects });
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();

    if (body.type === "redirect") {
      const rule = await prisma.redirectRule.create({
        data: {
          source: String(body.source),
          destination: String(body.destination),
          permanent: body.permanent !== false,
        },
      });
      return NextResponse.json({ rule }, { status: 201 });
    }

    const parsed = bannerUpsertSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid banner payload." }, { status: 400 });
    }
    const banner = await prisma.banner.create({ data: parsed.data });
    return NextResponse.json({ banner }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to save item." }, { status: 400 });
  }
}

export async function PUT(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { settings } = await request.json();
    if (Array.isArray(settings)) {
      for (const s of settings) {
        if (typeof s.key === "string" && typeof s.value === "string") {
          await prisma.siteSetting.upsert({
            where: { key: s.key },
            update: { value: s.value },
            create: { key: s.key, value: s.value },
          });
        }
      }
    }
    return NextResponse.json({ updated: true });
  } catch {
    return NextResponse.json({ error: "Failed to update settings." }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const type = searchParams.get("type");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  if (type === "redirect") {
    await prisma.redirectRule.delete({ where: { id } });
  } else {
    await prisma.banner.delete({ where: { id } });
  }
  return NextResponse.json({ deleted: true });
}
