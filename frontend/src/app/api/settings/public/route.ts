import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const codSetting = await prisma.siteSetting.findUnique({
      where: { key: "cod_enabled" },
    });
    return NextResponse.json({
      codEnabled: codSetting ? codSetting.value !== "false" : true,
    });
  } catch {
    return NextResponse.json({ codEnabled: true });
  }
}
