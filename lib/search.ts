import type { Product } from "@/lib/types";
import { normalize } from "@/lib/format";

type Indexed = {
  product: Product;
  title: string;
  category: string;
  specs: string;
};

/** Sinónimos y formas comunes que la gente escribe y que no aparecen tal cual en el catálogo. */
const SYNONYMS: Record<string, string[]> = {
  pan: ["panadero", "panaderia"],
  panaderia: ["panadero", "crecimiento", "amasadora"],
  pollo: ["pollos"],
  pollos: ["pollos"],
  arepa: ["arepas"],
  pizza: ["pizzero", "pizza"],
  carne: ["carnes", "carne", "hueso", "hamburguesas"],
  asado: ["asador", "parrilla", "asados"],
  parrilla: ["parrilla", "asador"],
  cocina: ["estufa", "fogon", "olla", "plancha"],
  estufa: ["estufa", "estufas"],
  lena: ["leña", "lena"],
  gas: ["gas", "multigas", "glp"],
  electrica: ["electrica", "electrico", "110", "220"],
  bascula: ["bascula", "basculas", "pesa"],
  pesa: ["bascula"],
  jugo: ["jugo", "licuadora", "dispensador"],
  licuadora: ["licuadora", "licuadoras"],
  freidora: ["freidora", "fryer", "freidoras"],
  papas: ["papa", "papas"],
  molino: ["molino", "molinos"],
  maiz: ["maiz", "molino", "arepas"],
  lechona: ["lechonero", "lechonera"],
  tunel: ["tunel"],
  inox: ["inoxidable"],
  acero: ["acero", "inoxidable"],
};

let cache: Indexed[] | null = null;

function buildIndex(products: Product[]): Indexed[] {
  if (cache && cache.length === products.length) return cache;
  cache = products.map((product) => ({
    product,
    title: normalize(product.title),
    category: normalize(product.category),
    specs: normalize(Object.values(product.specs).join(" ")),
  }));
  return cache;
}

function expand(token: string): string[] {
  const forms = new Set([token]);
  // singular / plural sencillos
  if (token.endsWith("es") && token.length > 4) forms.add(token.slice(0, -2));
  if (token.endsWith("s") && token.length > 3) forms.add(token.slice(0, -1));
  for (const syn of SYNONYMS[token] ?? []) forms.add(normalize(syn));
  return [...forms];
}

function wordStarts(haystack: string, needle: string): boolean {
  return haystack.startsWith(needle) || haystack.includes(` ${needle}`);
}

export function searchProducts(products: Product[], query: string, limit = 60): Product[] {
  const q = normalize(query);
  if (!q) return [];
  const tokens = q.split(" ").filter((t) => t.length > 0);
  const index = buildIndex(products);

  const scored: { product: Product; score: number }[] = [];

  for (const item of index) {
    let total = 0;
    let allMatch = true;

    for (const token of tokens) {
      let best = 0;
      for (const form of expand(token)) {
        if (item.title.startsWith(form)) best = Math.max(best, form === token ? 15 : 11);
        else if (wordStarts(item.title, form)) best = Math.max(best, form === token ? 12 : 9);
        else if (item.title.includes(form)) best = Math.max(best, 7);
        if (wordStarts(item.category, form)) best = Math.max(best, 6);
        else if (item.category.includes(form)) best = Math.max(best, 4);
        if (form.length >= 2 && item.specs.includes(form)) best = Math.max(best, 2);
      }
      if (best === 0) {
        allMatch = false;
        break;
      }
      total += best;
    }

    if (allMatch) {
      if (item.title === q) total += 20;
      if (item.title.startsWith(q)) total += 6;
      if (item.product.price) total += 0.5;
      scored.push({ product: item.product, score: total });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score || a.product.title.localeCompare(b.product.title))
    .slice(0, limit)
    .map((s) => s.product);
}
