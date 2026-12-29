import { NextRequest, NextResponse } from "next/server";
import { getStoreConfig, saveStoreConfig } from "@/lib/store-db";

export async function GET() {
  const config = await getStoreConfig();
  return NextResponse.json({ config });
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const updated = await saveStoreConfig(body);
    return NextResponse.json({ config: updated });
  } catch {
    return NextResponse.json({ error: "Erro ao salvar configurações da loja." }, { status: 500 });
  }
}
