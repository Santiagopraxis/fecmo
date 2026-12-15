"use client";

import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import type { Product } from "@/lib/types";

type SortKey = "relevancia" | "precio-asc" | "precio-desc" | "nombre";

const SORT_LABELS: Record<SortKey, string> = {
  relevancia: "Destacados",
  "precio-asc": "Precio: menor a mayor",
  "precio-desc": "Precio: mayor a menor",
  nombre: "Nombre A–Z",
};

export function ProductGrid({
  products,
  showCategory = true,
  emptyText = "No hay productos en esta categoría todavía.",
}: {
  products: Product[];
  showCategory?: boolean;
  emptyText?: string;
}) {
  const [sort, setSort] = useState<SortKey>("relevancia");

  const sorted = useMemo(() => {
    const list = [...products];
    switch (sort) {
      case "precio-asc":
        return list.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
      case "precio-desc":
        return list.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
      case "nombre":
        return list.sort((a, b) => a.title.localeCompare(b.title, "es"));
      default:
        return list;
    }
  }, [products, sort]);

  return (
    <div>
      <div className="flex items-center justify-between gap-4 border-b border-line pb-4">
        <p className="text-[14px] text-ink-2">
          {products.length} {products.length === 1 ? "equipo" : "equipos"}
        </p>
        <label className="relative flex items-center gap-2 text-[13.5px] text-ink">
          <span className="hidden text-ink-2 sm:inline">Ordenar por</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="cursor-pointer appearance-none rounded-full border border-line bg-white py-2 pl-4 pr-9 text-[14px] font-medium text-brand-navy-dark focus:border-brand-navy-dark focus:outline-none"
            aria-label="Ordenar productos"
          >
            {(Object.keys(SORT_LABELS) as SortKey[]).map((k) => (
              <option key={k} value={k}>
                {SORT_LABELS[k]}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3.5 h-3.5 w-3.5 text-ink-2" />
        </label>
      </div>

      {sorted.length === 0 ? (
        <p className="py-20 text-center text-[15px] text-ink-2">{emptyText}</p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:gap-y-12">
          {sorted.map((product, i) => (
            <ProductCard key={product.id} product={product} priority={i < 3} showCategory={showCategory} />
          ))}
        </div>
      )}
    </div>
  );
}
