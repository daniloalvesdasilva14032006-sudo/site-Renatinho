import { NextRequest, NextResponse } from "next/server";
import { getDynamicProducts, saveDynamicProducts } from "@/lib/store-db";
import type { Product } from "@/lib/catalog";

function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function GET() {
  const products = await getDynamicProducts();
  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const products = await getDynamicProducts();

    const name = String(body?.name || "").trim();
    if (!name) {
      return NextResponse.json({ error: "Informe o nome do produto." }, { status: 400 });
    }

    const id = `prod-${Date.now().toString(36)}`;
    const baseSlug = slugify(name) || id;
    const slug = products.some((p) => p.slug === baseSlug) ? `${baseSlug}-${id.slice(-4)}` : baseSlug;
    const department =
      body.department === "bebe" ||
      body.department === "infantil" ||
      body.department === "calcados" ||
      body.department === "brinquedos"
        ? body.department
        : "infantil";

    const price = Math.max(1, Number(body.price) || 99.9);
    const originalPrice = Math.max(price, Number(body.originalPrice) || price);

    const parsedSizes = Array.isArray(body.sizes) && body.sizes.length > 0
      ? body.sizes
      : String(body.sizesText || (department === "brinquedos" ? "Único" : "P, M, G"))
          .split(",")
          .map((s: string) => s.trim())
          .filter(Boolean)
          .map((label: string) => ({ label, inStock: true }));

    const newProduct: Product = {
      id,
      slug,
      sku: String(body.sku || `CIR-${Date.now().toString().slice(-4)}`),
      name,
      shortDescription: String(body.shortDescription || "Produto selecionado com qualidade garantida."),
      description: String(body.description || body.shortDescription || name),
      department,
      categories: Array.from(
        new Set([
          department,
          ...(Array.isArray(body.categories) ? body.categories : []),
          ...(body.isOutlet ? ["outlet"] : []),
        ])
      ),
      brand: String(body.brand || "Marca Própria"),
      ageRanges: Array.isArray(body.ageRanges) && body.ageRanges.length > 0
        ? body.ageRanges
        : department === "bebe"
          ? ["RN (0-3m)", "3-6m", "6-12m"]
          : ["3-5 anos", "6-8 anos"],
      gender: body.gender || "Unissex",
      price,
      originalPrice,
      rating: Number(body.rating) || 5.0,
      reviewCount: Number(body.reviewCount) || 1,
      soldCount: Number(body.soldCount) || 10,
      highlightTag: body.highlightTag ? String(body.highlightTag) : "Lançamento",
      badges: Array.isArray(body.badges)
        ? body.badges
        : department === "brinquedos"
          ? ["Selo INMETRO"]
          : ["100% Algodão"],
      freeShipping: Boolean(body.freeShipping),
      isNew: body.isNew !== false,
      isBestSeller: Boolean(body.isBestSeller),
      isOutlet: Boolean(body.isOutlet) || originalPrice > price * 1.15,
      image: String(body.image || "/images/prod-body-kit.jpg"),
      colors:
        Array.isArray(body.colors) && body.colors.length > 0
          ? body.colors
          : [{ name: String(body.colorName || "Padrão"), hex: String(body.colorHex || "#E31C25") }],
      sizes: parsedSizes,
      specs: Array.isArray(body.specs) && body.specs.length > 0
        ? body.specs
        : [
            { label: "Departamento", value: department.toUpperCase() },
            { label: "Marca", value: String(body.brand || "Marca Própria") },
          ],
      reviews: [],
      weightKg: Number(body.weightKg) || 0.35,
      inmetroCode: body.inmetroCode ? String(body.inmetroCode) : undefined,
    };

    const next = [newProduct, ...products];
    await saveDynamicProducts(next);
    return NextResponse.json({ product: newProduct, products: next }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Erro ao criar produto." }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const id = String(body?.id || "");
    if (!id) {
      return NextResponse.json({ error: "ID do produto obrigatório." }, { status: 400 });
    }
    const products = await getDynamicProducts();
    const idx = products.findIndex((p) => p.id === id);
    if (idx < 0) {
      return NextResponse.json({ error: "Produto não encontrado." }, { status: 404 });
    }

    const current = products[idx];
    const parsedSizes = body.sizesText
      ? String(body.sizesText)
          .split(",")
          .map((s: string) => s.trim())
          .filter(Boolean)
          .map((label: string) => ({ label, inStock: true }))
      : body.sizes || current.sizes;

    products[idx] = {
      ...current,
      name: body.name !== undefined ? String(body.name) : current.name,
      shortDescription:
        body.shortDescription !== undefined ? String(body.shortDescription) : current.shortDescription,
      description: body.description !== undefined ? String(body.description) : current.description,
      brand: body.brand !== undefined ? String(body.brand) : current.brand,
      department: body.department || current.department,
      price: body.price !== undefined ? Math.max(1, Number(body.price)) : current.price,
      originalPrice:
        body.originalPrice !== undefined
          ? Math.max(1, Number(body.originalPrice))
          : current.originalPrice,
      image: body.image !== undefined ? String(body.image) : current.image,
      highlightTag:
        body.highlightTag !== undefined ? String(body.highlightTag) : current.highlightTag,
      freeShipping:
        body.freeShipping !== undefined ? Boolean(body.freeShipping) : current.freeShipping,
      isOutlet: body.isOutlet !== undefined ? Boolean(body.isOutlet) : current.isOutlet,
      isNew: body.isNew !== undefined ? Boolean(body.isNew) : current.isNew,
      isBestSeller:
        body.isBestSeller !== undefined ? Boolean(body.isBestSeller) : current.isBestSeller,
      sizes: parsedSizes,
    };

    await saveDynamicProducts(products);
    return NextResponse.json({ product: products[idx], products });
  } catch {
    return NextResponse.json({ error: "Erro ao atualizar produto." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "ID obrigatório." }, { status: 400 });
    }
    const products = await getDynamicProducts();
    const next = products.filter((p) => p.id !== id);
    await saveDynamicProducts(next);
    return NextResponse.json({ deleted: id, products: next });
  } catch {
    return NextResponse.json({ error: "Erro ao remover produto." }, { status: 500 });
  }
}
