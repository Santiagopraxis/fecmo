import type { Metadata } from "next";
import Link from "next/link";
import { getAllCategories, getProductsByCategory } from "@/lib/products";
import { CATEGORY_GROUPS } from "@/lib/category-groups";
import { CollectionHero } from "@/components/products/CollectionHero";
import { ProductTile, TileGrid } from "@/components/products/ProductTile";
import { LineReveal } from "@/components/site/Motion";
import { SearchTrigger } from "@/components/search/SearchTrigger";

export const metadata: Metadata = {
  title: "Catálogo de productos",
  description:
    "Todo el catálogo de maquinaria industrial de Industrias FECMO: hornos, freidoras, molinos, túneles para arepas, estufas, fogones de leña y más.",
};

export default function ProductosPage() {
  const categories = getAllCategories();
  const bySlug = new Map(categories.map((c) => [c.slug, c]));
  const total = categories.reduce((s, c) => s + c.count, 0);

  return (
    <>
      <CollectionHero
        crumbs={[{ label: "Inicio", href: "/" }, { label: "Catálogo" }]}
        label={`${total} equipos · ${categories.length} categorías`}
        title="Todos los equipos"
        lead="Hornos, arepas, asaderos, cocción, procesamiento y panadería. Todo fabricado en acero en nuestro taller de Armenia."
        image="/editorial/horno-detalle.jpg"
      />

      {/* Familias + buscador */}
      <div className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur-md">
        <div className="wrap flex items-center justify-between gap-6 py-4">
          <nav className="no-scrollbar -mx-5 flex gap-7 overflow-x-auto px-5 sm:mx-0 sm:px-0" aria-label="Familias">
            {CATEGORY_GROUPS.map((g) => (
              <a key={g.name} href={`#${g.slugs[0]}`} className="lbl shrink-0 text-ink-2 transition-colors hover:text-brand-navy-dark">
                {g.name}
              </a>
            ))}
          </nav>
          <div className="hidden shrink-0 xl:block">
            <SearchTrigger />
          </div>
        </div>
      </div>

      <div className="pb-16">
        {CATEGORY_GROUPS.map((group) => {
          const cats = group.slugs.map((s) => bySlug.get(s)).filter((c): c is NonNullable<typeof c> => Boolean(c));
          const products = group.slugs.flatMap((s) => getProductsByCategory(s));
          if (products.length === 0) return null;
          return (
            <section key={group.name} id={group.slugs[0]} className="scroll-mt-40 pt-20 sm:pt-28">
              <div className="wrap mb-10 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
                <div className="lg:col-span-7">
                  <p className="lbl text-ink-3">{products.length} equipos</p>
                  <LineReveal lines={[group.name]} className="t-big mt-3 text-brand-navy-dark" />
                </div>
                <div className="flex flex-wrap gap-x-6 gap-y-2 lg:col-span-5 lg:justify-end">
                  {cats.map((c) => (
                    <Link key={c.slug} href={`/productos/${c.slug}`} className="lbl border-b border-transparent pb-0.5 text-ink-2 transition-colors hover:border-brand-navy-dark hover:text-brand-navy-dark">
                      {c.name}
                    </Link>
                  ))}
                </div>
              </div>
              <TileGrid>
                {products.map((p, i) => (
                  <ProductTile key={p.id} product={p} tall priority={i < 4 && group === CATEGORY_GROUPS[0]} />
                ))}
              </TileGrid>
            </section>
          );
        })}
      </div>
    </>
  );
}
