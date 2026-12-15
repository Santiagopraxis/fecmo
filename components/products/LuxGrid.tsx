"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { ProductTile, TileGrid } from "@/components/products/ProductTile";
import type { Product } from "@/lib/types";

type SortKey = "relevancia" | "precio-asc" | "precio-desc" | "nombre";
const SORT_LABELS: Record<SortKey, string> = {
  relevancia: "Destacados",
  "precio-asc": "Precio: menor a mayor",
  "precio-desc": "Precio: mayor a menor",
  nombre: "Nombre A–Z",
};

export type Tab = { href: string; label: string; active?: boolean };

/** Barra de pestañas tipo casa de lujo + orden + rejilla de borde a borde. */
export function LuxGrid({
  products,
  tabs,
  showCategory = true,
  emptyText = "No hay productos en esta categoría todavía.",
}: {
  products: Product[];
  tabs?: Tab[];
  showCategory?: boolean;
  emptyText?: string;
}) {
  const [sort, setSort] = useState<SortKey>("relevancia");
  const sorted = useMemo(() => {
    const list = [...products];
    if (sort === "precio-asc") return list.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
    if (sort === "precio-desc") return list.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    if (sort === "nombre") return list.sort((a, b) => a.title.localeCompare(b.title, "es"));
    return list;
  }, [products, sort]);

  return (
    <div>
      {tabs && tabs.length > 0 && (
        <div className="wrap">
          <nav className="no-scrollbar -mx-5 flex gap-7 overflow-x-auto px-5 py-5 sm:mx-0 sm:px-0" aria-label="Categorías">
            {tabs.map((t) => (
              <Link
                key={t.href}
                href={t.href}
                aria-current={t.active ? "page" : undefined}
                className={`lbl shrink-0 border-b pb-1 transition-colors ${t.active ? "border-brand-navy-dark text-brand-navy-dark" : "border-transparent text-ink-3 hover:text-brand-navy-dark"}`}
              >
                {t.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
      <div className="wrap flex items-center justify-between gap-4 border-t border-line py-4">
        <p className="text-[13.5px] text-ink-2">
          {products.length} {products.length === 1 ? "equipo" : "equipos"}
        </p>
        <label className="relative flex items-center gap-2">
          <span className="lbl hidden text-ink-3 sm:inline">Ordenar</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="cursor-pointer appearance-none bg-transparent py-1 pr-6 text-[13.5px] font-medium text-brand-navy-dark focus:outline-none"
            aria-label="Ordenar productos"
          >
            {(Object.keys(SORT_LABELS) as SortKey[]).map((k) => (
              <option key={k} value={k}>
                {SORT_LABELS[k]}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-0 h-3.5 w-3.5 text-ink-2" />
        </label>
      </div>
      {sorted.length === 0 ? (
        <p className="border-t border-line py-24 text-center text-[15px] text-ink-2">{emptyText}</p>
      ) : (
        <TileGrid>
          {sorted.map((p, i) => (
            <ProductTile key={p.id} product={p} priority={i < 4} tall showCategory={showCategory} />
          ))}
        </TileGrid>
      )}
    </div>
  );
}
