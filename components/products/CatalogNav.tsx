import Link from "next/link";
import { CATEGORY_GROUPS } from "@/lib/category-groups";
import type { Category } from "@/lib/types";

/** Filtro por categoría: barra lateral en escritorio, fila de chips en móvil. */
export function CatalogNav({ categories, active }: { categories: Category[]; active?: string }) {
  const bySlug = new Map(categories.map((c) => [c.slug, c]));
  const total = categories.reduce((s, c) => s + c.count, 0);
  const chip = (on: boolean) =>
    `shrink-0 rounded-full border px-4 py-2 text-[14px] transition-colors ${on ? "border-brand-navy-dark bg-brand-navy-dark text-white" : "border-line text-brand-navy-dark hover:border-brand-navy-dark"}`;

  return (
    <>
      <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:-mx-8 sm:px-8 lg:hidden">
        <Link href="/productos" className={chip(!active)}>
          Todo <span className="ml-1 opacity-60">{total}</span>
        </Link>
        {CATEGORY_GROUPS.flatMap((g) => g.slugs).map((slug) => {
          const cat = bySlug.get(slug);
          if (!cat) return null;
          return (
            <Link key={slug} href={`/productos/${slug}`} className={chip(active === slug)}>
              {cat.name}
            </Link>
          );
        })}
      </div>

      <nav aria-label="Categorías" className="sticky top-28 hidden max-h-[calc(100vh-8rem)] overflow-y-auto pb-10 pr-2 lg:block">
        <p className="font-heading text-[18px] font-semibold text-brand-navy-dark">Categorías</p>
        <Link
          href="/productos"
          className={`mt-4 flex items-center justify-between rounded-md px-3 py-2 text-[14.5px] transition-colors ${!active ? "bg-paper-2 font-medium text-brand-navy-dark" : "text-ink-2 hover:text-brand-navy-dark"}`}
        >
          Todos los equipos
          <span className="text-[12.5px] text-ink-3">{total}</span>
        </Link>
        {CATEGORY_GROUPS.map((group) => (
          <div key={group.name} className="mt-6">
            <p className="px-3 text-[12px] font-medium uppercase tracking-[0.12em] text-ink-3">{group.name}</p>
            <ul className="mt-1.5">
              {group.slugs.map((slug) => {
                const cat = bySlug.get(slug);
                if (!cat) return null;
                const isActive = active === slug;
                return (
                  <li key={slug}>
                    <Link
                      href={`/productos/${slug}`}
                      aria-current={isActive ? "page" : undefined}
                      className={`flex items-center justify-between rounded-md px-3 py-[7px] text-[14.5px] transition-colors ${
                        isActive ? "bg-paper-2 font-medium text-brand-navy-dark" : "text-ink-2 hover:text-brand-navy-dark"
                      }`}
                    >
                      {cat.name}
                      <span className="text-[12.5px] text-ink-3">{cat.count}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </>
  );
}
