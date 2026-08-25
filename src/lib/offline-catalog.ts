import type { Product } from "@/lib/products";

const CACHE_KEY = "grostock.products.v2";

type CatalogCache = {
  at: number;
  products: Product[];
};

export function cacheProducts(products: Product[]): void {
  if (typeof window === "undefined") return;
  try {
    const payload: CatalogCache = { at: Date.now(), products };
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    /* quota / private mode */
  }
}

export function getCachedProducts(): Product[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CatalogCache;
    return Array.isArray(parsed.products) ? parsed.products : [];
  } catch {
    return [];
  }
}

export function findCachedByBarcode(barcode: string): Product | null {
  const needle = barcode.trim();
  if (!needle) return null;
  return getCachedProducts().find((p) => p.barcode === needle) ?? null;
}

export function upsertCachedProduct(product: Product): void {
  const current = getCachedProducts();
  const next = current.some((p) => p.id === product.id)
    ? current.map((p) => (p.id === product.id ? product : p))
    : [...current, product];
  cacheProducts(next);
}

export function clearCachedProducts(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(CACHE_KEY);
    window.localStorage.removeItem("grostock.products.v1");
  } catch {
    /* ignore */
  }
}
