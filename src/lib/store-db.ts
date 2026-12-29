import fs from "fs/promises";
import os from "os";
import path from "path";
import { STORE_CONFIG } from "./store-config";
import { PRODUCTS, HERO_SLIDES, type Product } from "./catalog";

export interface DynamicStoreConfig {
  name: string;
  fullName: string;
  tagline: string;
  logoUrl: string;
  primaryColor: string;
  primaryColorDark: string;
  domain: string;
  email: string;
  whatsapp: string;
  cnpj: string;
  address: string;
  pixKey: string;
  pixDiscountPercent: number;
  boletoDiscountPercent: number;
  maxInstallments: number;
  minInstallmentValue: number;
  freeShippingThreshold: number;
  promoStripText: string;
  promoStripCoupon: string;
  heroSlides: {
    id: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    ctaLabel: string;
    ctaHref: string;
    secondaryLabel: string;
    secondaryHref: string;
    image: string;
  }[];
}

export const DEFAULT_DYNAMIC_CONFIG: DynamicStoreConfig = {
  name: STORE_CONFIG.name,
  fullName: STORE_CONFIG.fullName,
  tagline: STORE_CONFIG.tagline,
  logoUrl: "/images/logo-kiko-e-kika-wide.png",
  primaryColor: "#E5AC12",
  primaryColorDark: "#C48B00",
  domain: STORE_CONFIG.domain,
  email: STORE_CONFIG.email,
  whatsapp: STORE_CONFIG.whatsapp,
  cnpj: STORE_CONFIG.cnpj,
  address: STORE_CONFIG.address,
  pixKey: process.env.STORE_PIX_KEY || "11944659630",
  pixDiscountPercent: STORE_CONFIG.pixDiscountPercent,
  boletoDiscountPercent: STORE_CONFIG.boletoDiscountPercent,
  maxInstallments: STORE_CONFIG.maxInstallments,
  minInstallmentValue: STORE_CONFIG.minInstallmentValue,
  freeShippingThreshold: STORE_CONFIG.freeShippingThreshold,
  promoStripText: "GANHE 10% OFF NA 1ª COMPRA COM O CUPOM BEMVINDO10 • PIX COM +10% DE DESCONTO",
  promoStripCoupon: "BEMVINDO10",
  heroSlides: HERO_SLIDES,
};

const IS_VERCEL = Boolean(process.env.VERCEL);
const REPO_DATA_DIR = path.join(process.cwd(), "data");
const RUNTIME_DATA_DIR = IS_VERCEL
  ? path.join(os.tmpdir(), "kikoekika-data")
  : REPO_DATA_DIR;

const REPO_CONFIG_FILE = path.join(REPO_DATA_DIR, "store-config.json");
const RUNTIME_CONFIG_FILE = path.join(RUNTIME_DATA_DIR, "store-config.json");

const REPO_PRODUCTS_FILE = path.join(REPO_DATA_DIR, "products.json");
const RUNTIME_PRODUCTS_FILE = path.join(RUNTIME_DATA_DIR, "products.json");

async function readJsonSafe<T>(filePath: string): Promise<T | null> {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

async function writeJsonSafe(filePath: string, data: unknown): Promise<void> {
  try {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
  } catch {
    // Em ambientes serverless somente leitura, ignora erro de disco silenciosamente
  }
}

export async function getStoreConfig(): Promise<DynamicStoreConfig> {
  const parsed =
    (await readJsonSafe<Partial<DynamicStoreConfig>>(RUNTIME_CONFIG_FILE)) ||
    (IS_VERCEL ? await readJsonSafe<Partial<DynamicStoreConfig>>(REPO_CONFIG_FILE) : null);

  if (parsed) {
    return {
      ...DEFAULT_DYNAMIC_CONFIG,
      ...parsed,
      heroSlides:
        Array.isArray(parsed.heroSlides) && parsed.heroSlides.length > 0
          ? parsed.heroSlides
          : DEFAULT_DYNAMIC_CONFIG.heroSlides,
    };
  }

  if (!IS_VERCEL) {
    await writeJsonSafe(RUNTIME_CONFIG_FILE, DEFAULT_DYNAMIC_CONFIG);
  }
  return DEFAULT_DYNAMIC_CONFIG;
}

export async function saveStoreConfig(
  partial: Partial<DynamicStoreConfig>
): Promise<DynamicStoreConfig> {
  const current = await getStoreConfig();
  const next: DynamicStoreConfig = {
    ...current,
    ...partial,
  };
  await writeJsonSafe(RUNTIME_CONFIG_FILE, next);
  return next;
}

export async function getDynamicProducts(): Promise<Product[]> {
  const parsed =
    (await readJsonSafe<Product[]>(RUNTIME_PRODUCTS_FILE)) ||
    (IS_VERCEL ? await readJsonSafe<Product[]>(REPO_PRODUCTS_FILE) : null);

  if (Array.isArray(parsed) && parsed.length > 0) {
    return parsed;
  }

  if (!IS_VERCEL) {
    await writeJsonSafe(RUNTIME_PRODUCTS_FILE, PRODUCTS);
  }
  return PRODUCTS;
}

export async function saveDynamicProducts(products: Product[]): Promise<Product[]> {
  await writeJsonSafe(RUNTIME_PRODUCTS_FILE, products);
  return products;
}
