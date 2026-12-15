import productsData from "@/data/products.json";
import categoriesData from "@/data/categories.json";
import type { Product, Category } from "@/lib/types";
import { imageQuality } from "@/lib/images";

const products = productsData as unknown as Product[];
const categories = categoriesData as unknown as Category[];

export function getAllProducts(): Product[] {
  return products;
}

export function getAllCategories(): Category[] {
  return categories;
}

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}

export function getProductsByCategory(categorySlug: string): Product[] {
  return products.filter((p) => p.categorySlug === categorySlug);
}

export function getProduct(categorySlug: string, slug: string): Product | undefined {
  return products.find((p) => p.categorySlug === categorySlug && p.slug === slug);
}

export function getProductById(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}

/** La foto de mejor resolución de la categoría (para portadas y menús, donde se ve en grande). */
export function getCategoryImage(categorySlug: string): string | null {
  const candidates = products.filter((p) => p.categorySlug === categorySlug && p.images.length > 0);
  const best = [...candidates].sort((a, b) => imageQuality(b.images[0]) - imageQuality(a.images[0]))[0];
  return best?.images[0] ?? null;
}

/** Precio más bajo de la categoría, para mostrar "desde". */
export function getCategoryFromPrice(categorySlug: string): number | null {
  const prices = products.filter((p) => p.categorySlug === categorySlug && p.price != null).map((p) => p.price as number);
  return prices.length ? Math.min(...prices) : null;
}

export function getFeaturedProducts(count = 8): Product[] {
  // Prioriza productos con precio y con mas de una foto (mejor presentacion).
  const scored = [...products].sort((a, b) => {
    const scoreA = (a.price ? 2 : 0) + (a.images.length > 1 ? 1 : 0);
    const scoreB = (b.price ? 2 : 0) + (b.images.length > 1 ? 1 : 0);
    return scoreB - scoreA;
  });
  return scored.slice(0, count);
}

export function formatCOP(value: number | null | undefined): string {
  if (value == null) return "Precio a cotizar";
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(value);
}

/** Un producto por categoría (con foto y precio si es posible), en el orden dado.
 * Evita que la vitrina muestre siete "Horno panadero" seguidos. */
export function getShowcaseProducts(categorySlugs: string[], count = 8): Product[] {
  const picked: Product[] = [];
  for (const slug of categorySlugs) {
    // Con precio y con la foto de mejor resolución: la vitrina se ve en grande.
    const inCat = products
      .filter((p) => p.categorySlug === slug && p.images.length > 0)
      .sort((a, b) => Number(b.price != null) - Number(a.price != null) || imageQuality(b.images[0]) - imageQuality(a.images[0]));
    const best = inCat[0];
    if (best) picked.push(best);
    if (picked.length >= count) break;
  }
  return picked;
}

export function getGroupImage(slugs: string[]): string | null {
  const imgs = slugs.map((s) => getCategoryImage(s)).filter((x): x is string => Boolean(x));
  return imgs.sort((a, b) => imageQuality(b) - imageQuality(a))[0] ?? null;
}
