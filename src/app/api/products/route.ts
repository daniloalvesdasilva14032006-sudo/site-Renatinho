import { NextRequest, NextResponse } from "next/server";
import { getDynamicProducts } from "@/lib/store-db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  let list = await getDynamicProducts();

  const q = searchParams.get("q")?.toLowerCase().trim();
  const dept = searchParams.get("dept");
  const category = searchParams.get("categoria");
  const brand = searchParams.get("marca");
  const age = searchParams.get("idade");
  const maxPrice = searchParams.get("maxPreco") ? Number(searchParams.get("maxPreco")) : undefined;

  if (q) {
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.categories.some((c) => c.toLowerCase().includes(q))
    );
  }
  if (dept && dept !== "todos") list = list.filter((p) => p.department === dept);
  if (category && category !== "todos") {
    list = list.filter((p) => p.categories.includes(category) || p.department === category);
  }
  if (brand) list = list.filter((p) => p.brand.toLowerCase() === brand.toLowerCase());
  if (age) list = list.filter((p) => p.ageRanges.includes(age));
  if (maxPrice && !Number.isNaN(maxPrice)) list = list.filter((p) => p.price <= maxPrice);

  return NextResponse.json({
    total: list.length,
    products: list,
  });
}
