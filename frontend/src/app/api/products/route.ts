import { NextResponse } from "next/server";
import { getAllActiveProducts } from "@/lib/data/store";

export async function GET() {
  const products = await getAllActiveProducts();
  return NextResponse.json({ products });
}
